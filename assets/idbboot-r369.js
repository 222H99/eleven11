/* r364：数据全部改存 IndexedDB，localStorage 不再是仓库
   做法：本脚本在所有业务脚本之前执行，先把 IndexedDB 里的数据读进内存，
   再把 window.localStorage 换成一个“内存镜像 + 异步写 IDB”的替身，
   最后才按原顺序注入全部业务脚本 —— 业务代码一行都不用改，
   但真正落盘的地方变成了浏览器数据库，5MB 配额不再限制你。
   迁移是一次性的：老数据搬进 IDB 成功后才会清掉 localStorage；任何一步失败就整体回退，绝不丢数据。 */
(function () {
  var DB = "e11ls_v1", STORE = "kv", PRE = "ls:";
  // 这些键永远同步写一份到原生 localStorage：数据再大也不会因为它们被挤掉，
  // 万一 IndexedDB 打不开/被系统清掉，密码、锁状态、设置标记还能立刻读回来。
  var CRIT = ["e11.lockPwd.v1", "e11.pwPass.v1", "e11.lockPwd.bak.v2", "__pwForce", "__pwFixed",
    /* r404：免密标记与 gate 标记必须同步落原生 localStorage —— gateearly 在 IDB 打开前就要读它，
       读不到就会每次启动先闪一遍密码页 */
    "e11.pwDeviceOk.v1", "e11.gate.once.v1",
    "e11.forceLock.v1", "e11.aboutAckLocal.v1", "e11.resetLocalOnly.v1", "e11.localOnly.v1",
    "e11.lastAccount", "e11.knownDbNames.v1", "e11.buildSeen"];
  function isCrit(k) { return CRIT.indexOf(k) >= 0 }
  function nativePut(k, v) { try { native && native.setItem(k, String(v)) } catch (e) {} }
  // r397：预取改到 index.html 的 <head> 里写死（带 ?v=<build> 与 e11-q 引用完全同 URL）。
  // 原来这里用无版本号 URL 再 preload 一次，浏览器视为两个资源：
  // 同一份 2.1MB 的 bundle 被下载两遍（首屏白多 2MB）。这里不再重复预取。
  var PRELOAD = [];
  var native = null;
  try { native = window.localStorage } catch (e) { native = null }
  var mem = {}, dirty = {}, dels = {}, pending = null, db = null, ready = false;
  var fired = false, injected = false;

  // 先把 DOMContentLoaded 拦住，等业务脚本注入完再补发，避免初始化早于脚本
  function stop(e) { fired = true; if (!injected) { e.stopImmediatePropagation(); e.stopPropagation() } }
  document.addEventListener("DOMContentLoaded", stop, true);

  function open() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error("no-idb"));
      var r;
      try { r = indexedDB.open(DB, 1) } catch (e) { return rej(e) }
      r.onupgradeneeded = function () {
        var d = r.result;
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
      };
      r.onsuccess = function () { db = r.result; res(db) };
      r.onerror = function () { rej(r.error || new Error("idb-open")) };
      setTimeout(function () { if (!db) rej(new Error("idb-timeout")) }, 12000);
    });
  }

  function loadAll() {
    return new Promise(function (res, rej) {
      var out = {};
      try {
        var tx = db.transaction(STORE, "readonly"), st = tx.objectStore(STORE), rq = st.openCursor();
        rq.onsuccess = function () {
          var c = rq.result;
          if (!c) return res(out);
          var k = String(c.key || "");
          if (k.indexOf(PRE) === 0) out[k.slice(PRE.length)] = c.value;
          c.continue();
        };
        rq.onerror = function () { rej(rq.error) };
      } catch (e) { rej(e) }
    });
  }

  function put(k, v) {
    return new Promise(function (res, rej) {
      try {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(v, PRE + k);
        tx.oncomplete = function () { res(1) };
        tx.onerror = function () { rej(tx.error) };
        tx.onabort = function () { rej(tx.error) };
      } catch (e) { rej(e) }
    });
  }
  function del(k) {
    return new Promise(function (res) {
      try {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(PRE + k);
        tx.oncomplete = function () { res(1) };
        tx.onerror = function () { res(0) };
      } catch (e) { res(0) }
    });
  }

  // 批量落盘，写失败就把这份数据回写真 localStorage 当保险
  function flush() {
    if (!ready) {
      // IndexedDB 还没就绪/不可用：直接写原生 localStorage，绝不把数据只留在内存里
      Object.keys(dirty).forEach(function (k) { nativePut(k, mem[k]) });
      dirty = {};
      Object.keys(dels).forEach(function (k) { try { native && native.removeItem(k) } catch (e) {} });
      dels = {};
      return;
    }
    var ks = Object.keys(dirty), ds = Object.keys(dels);
    dirty = {}; dels = {};
    ks.forEach(function (k) {
      put(k, mem[k]).catch(function () { try { native && native.setItem(k, mem[k]) } catch (e) {} });
    });
    ds.forEach(function (k) { del(k) });
  }
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; flush() }, 60);
  }

  /* r413：私聊存档每 4 秒留一份「去掉图片的文字备份」到原生 localStorage。
     手机 IndexedDB 被系统清掉、隐私模式、打开超时时，靠这份把聊天和设置捡回来。 */
  /* r419：本机文字快照改成 3 个槽轮转，坏数据不许挤掉好快照 */
  var bkLast = 0, bkPending = 0, SLOT_N = 3, SLOT_MAX = 9e5;
  function slotKey(i) { return "e11.bak.pc." + i }
  function slotMeta() {
    var out = [];
    for (var i = 0; i < SLOT_N; i++) {
      var raw = null;
      try { raw = native.getItem(slotKey(i)) } catch (e) { raw = null }
      var m = { i: i, len: 0, msgs: -1, cards: -1, letters: -1, at: 0, exists: !!raw };
      if (raw) {
        m.len = raw.length;
        try {
          var o = parseJson(raw);
          m.msgs = Array.isArray(o.messages) ? o.messages.length : -1;
          m.cards = Array.isArray(o.cards) ? o.cards.length : -1;
          m.letters = Array.isArray(o.letters) ? o.letters.length : -1;
          m.at = Number(o.__savedAt || o.__bkAt || 0);
        } catch (e) { m.msgs = -2 }
      }
      out.push(m);
    }
    return out;
  }
  function slotWrite(i, slim) {
    try { native.setItem(slotKey(i), slim); return true } catch (e) {
      /* 配额满了：先腾最旧的一份再试一次 */
      try {
        var mt = slotMeta(), victim = -1, oldest = Infinity;
        mt.forEach(function (m) { if (m.exists && m.i !== i && m.at < oldest) { oldest = m.at; victim = m.i } });
        if (victim >= 0) native.removeItem(slotKey(victim));
        native.setItem(slotKey(i), slim);
        return true;
      } catch (e2) { return false }
    }
  }
  function bkSlim(force) {
    var v = mem["privateChat"];
    if (typeof v !== "string" || v.length < 512) return;
    var now = Date.now();
    if (!force && now - bkLast < 1500) {
      if (!bkPending) bkPending = setTimeout(function () { bkPending = 0; bkSlim() }, 1600);
      return;
    }
    bkLast = now;
    try {
      var slim = cleanJson(v.replace(/"data:[^"]{200,}"/g, '""'));
      if (slim.length > SLOT_MAX) return;      /* 宁可这次不留，也不要写半截 JSON */
      var nMsgs = -1;
      try { nMsgs = (JSON.parse(slim).messages || []).length } catch (e) {}
      var mt = slotMeta();
      /* 已经有一份几乎一样的，就不重复占用槽 */
      var same = false, bestMsgs = -1;
      mt.forEach(function (m) {
        if (!m.exists) return;
        if (Math.abs(m.len - slim.length) <= Math.max(300, slim.length * 0.03) && m.msgs === nMsgs) same = true;
        if (m.msgs > bestMsgs) bestMsgs = m.msgs;
      });
      if (!same) {
        /* 新数据比最好快照少一半以上（典型是启动读库失败写成空/极少）：只填空槽，绝不挤掉好快照 */
        var shrink = nMsgs >= 0 && bestMsgs >= 3 && nMsgs < bestMsgs * 0.5;
        var cand = -1;
        if (shrink) {
          for (var a = 0; a < SLOT_N; a++) { if (!mt[a].exists) { cand = a; break } }
          if (cand >= 0) slotWrite(cand, slim);
        } else {
          var oldest = Infinity;
          mt.forEach(function (m) {
            if (!m.exists) { if (cand < 0) cand = m.i }
            else if (m.at < oldest) { oldest = m.at; cand = m.i }
          });
          if (cand < 0) cand = 0;
          slotWrite(cand, slim);
        }
      }
      try { native.setItem("e11.bak.privateChat", slim) } catch (e) {}
    } catch (e) {}
  }
  /* r419：本机快照里最好的一份（条数最多、时间最新），给启动兜底和手动找回共用 */
  function bestSlot() {
    var mt = slotMeta(), best = null;
    mt.forEach(function (m) {
      if (!m.exists || m.msgs < 0) return;
      if (!best || m.msgs > best.msgs || (m.msgs === best.msgs && m.at > best.at)) best = m;
    });
    if (!best) return null;
    try { return { meta: best, raw: native.getItem(slotKey(best.i)) } } catch (e) { return null }
  }
  window.__e11SlotMeta = slotMeta;
  window.__e11BestSlot = bestSlot;

  /* r415：空存档保护 —— 任何一条路径把私聊存档写成「0 条消息」，都把上一份的消息搬回来。
     只有用户自己按了一键重置（resetLocalOnly=1）才允许真的清空。
     这是数据丢失的最后一道闸：宁可多留一份，也不要因为某次读库失败把聊天抹掉。 */
  var MSGK = ["messages", "cards", "letters", "diary", "guestbook", "favorites", "groups", "redpackets", "moments"];
  /* r419：站点存档里偶尔会出现裸 undefined（"avatar":undefined），
     这样的字符串 JSON.parse 一定失败 —— 备份能存却谁也恢复不了。
     所有写入/解析前先把它清成合法 JSON。 */
  function cleanJson(s) {
    if (typeof s !== "string" || s.indexOf("undefined") < 0) return s;
    return s.replace(/(:\s*)undefined(?=[,}\]])/g, "$1null").replace(/,undefined(?=[,}\]])/g, "");
  }
  function parseJson(s) {
    try { return JSON.parse(cleanJson(String(s))) } catch (e) { try { return JSON.parse(String(s)) } catch (e2) { return null } }
  }
  function cntMsgs(x) {
    try { var o = parseJson(x); return o && typeof o === "object" && Array.isArray(o.messages) ? o.messages.length : -1 } catch (e) { return -1 }
  }
  function eraseAllowed() {
    try { return /^(1|true)$/.test(String(mem["e11.resetLocalOnly.v1"] || "")) } catch (e) { return false }
  }
  function keepMsgs(newV, oldV) {
    try {
      var n = JSON.parse(String(newV)), o = JSON.parse(String(oldV));
      if (!n || typeof n !== "object" || !o || typeof o !== "object") return newV;
      MSGK.forEach(function (k) {
        if (Array.isArray(o[k]) && o[k].length && (!Array.isArray(n[k]) || !n[k].length)) n[k] = o[k];
      });
      if (o.__savedAt) n.__savedAt = Math.max(Number(n.__savedAt || 0), Number(o.__savedAt || 0));
      window.__e11EmptyBlocked = (window.__e11EmptyBlocked || 0) + 1;
      try { console.warn("[r415] 拦下一次空存档写入，已把上一份的消息搬回来") } catch (e) {}
      return JSON.stringify(n);
    } catch (e) { return newV }
  }

  function proxy() {
    var P = {
      getItem: function (k) { k = String(k); return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null },
      setItem: function (k, v) {
        k = String(k);
        if (k === "privateChat") {
          var ov = mem[k];
          v = cleanJson(String(v));
          if (ov && cntMsgs(ov) > 0 && cntMsgs(v) === 0 && !eraseAllowed()) v = keepMsgs(v, ov);
        }
        mem[k] = String(v); delete dels[k]; dirty[k] = 1;
        /* r377：只有关键键（密码/锁/标记）同步写一份原生 localStorage；
           其余键一律只进 IndexedDB，避免同一份数据在两边各存一份、改一处另一处还是旧值。
           IndexedDB 没就绪时 flush() 会整体回写原生 localStorage，数据不会只留在内存。 */
        if (isCrit(k)) nativePut(k, mem[k]);
        if (k === "privateChat") bkSlim();
        schedule();
      },
      removeItem: function (k) {
        k = String(k); delete mem[k]; delete dirty[k]; dels[k] = 1;
        /* r392：关键键在原生里也有一份，只删镜像会让「已清除」的标记在重启后复活 */
        if (isCrit(k)) { try { native && native.removeItem(k) } catch (e) {} }
        schedule()
      },
      clear: function () {
        Object.keys(mem).forEach(function (k) { dels[k] = 1 });
        mem = {}; dirty = {}; schedule();
      },
      key: function (i) { var ks = Object.keys(mem); return i >= 0 && i < ks.length ? ks[i] : null }
    };
    Object.defineProperty(P, "length", { get: function () { return Object.keys(mem).length } });
    return P;
  }

  function install() {
    var P = proxy();
    try {
      Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return P } });
    } catch (e) {
      try { window.localStorage = P } catch (e2) { return false }
    }
    window.__E11LS = { mem: mem, flush: flush, db: function () { return db }, isIdb: true, native: native };
    return true;
  }

  function migrate() {
    if (!native) return Promise.resolve(0);
    var keys = [], i;
    for (i = 0; i < native.length; i++) { try { keys.push(native.key(i)) } catch (e) {} }
    var jobs = [];
    keys.forEach(function (k) {
      if (k == null) return;
      var v = null;
      try { v = native.getItem(k) } catch (e) {}
      if (v == null) return;
      mem[k] = String(v);
      jobs.push(put(k, mem[k]));
    });
    return Promise.race([
      Promise.all(jobs),
      new Promise(function (res, rej) { setTimeout(function () { rej(new Error("migrate-timeout")) }, 8000) })
    ]).then(function () {
      // 不再 clear 整份 localStorage（清了以后 IndexedDB 一旦不可用就彻底没得救）。
      // 只把体积大的块删掉腾空间，密码/设定这些小键留着当保险。
      var big = 0;
      keys.forEach(function (k) {
        try {
          var v = native.getItem(k);
          if (v == null || String(v).length <= 8192 || isCrit(k)) return;
          /* r413：删大键之前先留一份「去掉图片后的文字备份」——
             手机一旦 IndexedDB 打不开/被系统清掉，靠这份就能把聊天和设置捡回来 */
          if (k === "privateChat") {
            try {
              var slim = cleanJson(String(v).replace(/"data:[^"]{200,}"/g, '""'));
              if (slim.length > 2.4e6) slim = slim.slice(0, 2.4e6);
              native.setItem("e11.bak.privateChat", slim);
            } catch (e) {}
          }
          native.removeItem(k); big++;
        } catch (e) {}
      });
      try { native.setItem("e11.idbMovedAt.v1", String(Date.now())) } catch (e) {}
      return keys.length;
    });
  }

  function queue() {
    var out = [], list = document.querySelectorAll('script[type="e11-q"]');
    for (var i = 0; i < list.length; i++) {
      var s = list[i], src = s.getAttribute("src");
      out.push(src ? { src: src } : { text: s.textContent || "" });
    }
    return out;
  }

  // 118 个分片并行下载、按原顺序执行（异步脚本按插入顺序排队），不再一个个等 onload
  function inject(list, done) {
    var left = list.length, finished = false;
    function tick() {
      if (finished) return;
      if (--left <= 0) { finished = true; done() }
    }
    if (!left) return done();
    for (var i = 0; i < list.length; i++) {
      var q = list[i], s = document.createElement("script");
      s.async = false;
      if (q.src) { s.src = q.src; s.onload = tick; s.onerror = tick }
      else { s.textContent = q.text }
      document.head.appendChild(s);
      if (!q.src) tick();
    }
    setTimeout(function () { if (!finished) { finished = true; done() } }, 15000);
  }

  function hint(on) {
    try {
      var el = document.getElementById("__r366_l");
      if (on) {
        if (el) return;
        el = document.createElement("div");
        el.id = "__r366_l";
        el.style.cssText = "position:fixed;left:0;right:0;top:44%;text-align:center;font:14px -apple-system,system-ui;color:#9aa0a6;z-index:9;pointer-events:none";
        el.textContent = "载入中…";
        document.body.appendChild(el);
      } else if (el) el.parentNode.removeChild(el);
    } catch (e) {}
  }
  function boot() {
    injected = true;
    hint(false);
    try { document.removeEventListener("DOMContentLoaded", stop, true) } catch (e) {}
    if (fired) {
      try { document.dispatchEvent(new Event("DOMContentLoaded", { bubbles: true })) } catch (e) {}
      setTimeout(function () {
        try { window.dispatchEvent(new Event("load")) } catch (e) {}
      }, 120);
    }
  }

  var parsed = false, idbReady = false;
  function tryGo() {
    if (!parsed || !idbReady) return;
    var list = queue();
    if (!list.length) { boot(); return }
    setTimeout(function () { if (!injected) hint(true) }, 1200);
    inject(list, boot);
  }

  function watchParse() {
    if (document.readyState === "loading") {
      document.addEventListener("readystatechange", function () {
        if (document.readyState !== "loading" && !parsed) { parsed = true; tryGo() }
      });
    } else { parsed = true; tryGo() }
  }

  open().then(loadAll).then(function (data) {
    var n = Object.keys(data || {}).length;
    if (n) {
      mem = data;
      for (var k in data) mem[k] = data[k];
      // 关键键以原生那份为准：它们是同步写的，一定比 IndexedDB 里那份新
      CRIT.forEach(function (ck) {
        try { var nv = native && native.getItem(ck); if (nv != null) mem[ck] = nv } catch (e) {}
      });
    }
    if (!n) {
      try {
        var bk2 = native && native.getItem("e11.bak.privateChat");
        if (bk2 && !data.privateChat) { mem.privateChat = String(bk2); try { console.warn("[r413] IndexedDB 是空的，已用本机文字备份恢复") } catch (e) {} }
      } catch (e) {}
      return migrate();
    }
    return 0;
  }).then(function () {
    if (!install()) throw new Error("install-fail");
    /* r404：老数据里免密标记可能只存在 IDB，这里补一份到原生 localStorage，
       这样下次启动 gateearly 一开始就能读到，不再闪密码页 */
    try {
      CRIT.forEach(function (ck) {
        if (Object.prototype.hasOwnProperty.call(mem, ck)) nativePut(ck, mem[ck]);
      });
    } catch (e) {}
    /* r419：主存档是空的/极少（典型是本次启动读库失败写成空），而本机快照里有更多 → 自动用最好那份顶上 */
    try {
      if (!eraseAllowed()) {
        var curN = cntMsgs(mem["privateChat"]);
        var bs = bestSlot();
        if (bs && bs.meta.msgs > 0 && (curN < 0 || curN < Math.max(1, Math.floor(bs.meta.msgs * 0.5)))) {
          mem["privateChat"] = bs.raw;
          window.__e11BkRestored = bs.meta.msgs;
          try { console.warn("[r419] 主存档为空/极少，已用本机快照还原 " + bs.meta.msgs + " 条") } catch (e) {}
        }
      }
    } catch (e) {}
    ready = true;
    idbReady = true;
    tryGo();
  }).catch(function (err) {
    // 任何异常：不迁移、不拦截，原样跑（localStorage 保持原状，数据不动）
    try { console.warn("[r364] 存储切换失败，回退原模式:", err && err.message) } catch (e) {}
    /* r413：手里还有文字备份就别让站点以空数据启动（空数据一保存就把真的覆盖了） */
    try {
      var bk = native && native.getItem("e11.bak.privateChat");
      if (bk) {
        var curPC = null;
        try { curPC = native.getItem("privateChat") } catch (e1) {}
        var cntJ = function (x) { try { var o = JSON.parse(x); return Array.isArray(o.messages) ? o.messages.length : 0 } catch (e4) { return -1 } };
        if (!curPC || cntJ(curPC) < cntJ(bk)) {
          try {
            native.setItem("privateChat", bk);
            window.__e11BkRestored = cntJ(bk);
            /* 站点启动时对「离站快照」优先级最高，顺手把备份塞进去，
               这样 IndexedDB 不可用时也能直接进到有消息的界面，而不是空白聊天页 */
            native.setItem("e11.exit.v1", JSON.stringify({ state: JSON.parse(bk), ts: Date.now(), v: 2, full: 1 }));
          } catch (e2) {}
        }
      }
    } catch (e) {}
    idbReady = true;
    window.__E11LSFallback = 1;
    /* r415：回退模式也走内存镜像，这样空存档保护、flush 到原生都能复用同一套路径 */
    try {
      if (native) {
        for (var fi = 0; fi < native.length; fi++) {
          var fk = native.key(fi);
          if (fk && fk.indexOf(PRE) !== 0) { var fv = native.getItem(fk); if (fv != null) mem[fk] = String(fv) }
        }
      }
      install();
    } catch (eF) {}
    try { window.__E11_IDB_FAIL = String((err && err.message) || "idb-unavailable") } catch (_) {}
    tryGo();
  });

  watchParse();
  function emergency() {
    try { bkSlim(true) } catch (eB) {}
    try {
      Object.keys(dirty).forEach(function (k) { nativePut(k, mem[k]) });
      Object.keys(mem).forEach(function (k) { if (isCrit(k)) nativePut(k, mem[k]) });
    } catch (e) {}
    try { flush() } catch (e) {}
  }
  window.addEventListener("pagehide", emergency);
  window.addEventListener("beforeunload", emergency);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") { try { bkSlim(true) } catch (eB) {} try { flush() } catch (e) {} } });
})();
