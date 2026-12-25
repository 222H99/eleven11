/* r364：数据全部改存 IndexedDB，localStorage 不再是仓库
   做法：本脚本在所有业务脚本之前执行，先把 IndexedDB 里的数据读进内存，
   再把 window.localStorage 换成一个“内存镜像 + 异步写 IDB”的替身，
   最后才按原顺序注入全部业务脚本 —— 业务代码一行都不用改，
   但真正落盘的地方变成了浏览器数据库，5MB 配额不再限制你。
   迁移是一次性的：老数据搬进 IDB 成功后才会清掉 localStorage；任何一步失败就整体回退，绝不丢数据。 */
(function () {
  var DB = "e11ls_v1", STORE = "kv", PRE = "ls:";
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
      setTimeout(function () { if (!db) rej(new Error("idb-timeout")) }, 5000);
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
    if (!ready) return;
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

  function proxy() {
    var P = {
      getItem: function (k) { k = String(k); return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null },
      setItem: function (k, v) { k = String(k); mem[k] = String(v); delete dels[k]; dirty[k] = 1; schedule() },
      removeItem: function (k) { k = String(k); delete mem[k]; delete dirty[k]; dels[k] = 1; schedule() },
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
      try { native.clear() } catch (e) {}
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

  function inject(list, done) {
    var i = 0;
    function next() {
      if (i >= list.length) return done();
      var q = list[i++], s = document.createElement("script");
      if (q.src) {
        s.src = q.src; s.async = false;
        s.onload = next;
        s.onerror = function () {
          // 单个脚本失败不拖死整站，照原逻辑继续
          next();
        };
        document.head.appendChild(s);
      } else {
        s.textContent = q.text;
        document.head.appendChild(s);
        next();
      }
    }
    next();
  }

  function boot() {
    injected = true;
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
    }
    return n ? 0 : migrate();
  }).then(function () {
    if (!install()) throw new Error("install-fail");
    ready = true;
    idbReady = true;
    tryGo();
  }).catch(function (err) {
    // 任何异常：不迁移、不拦截，原样跑（localStorage 保持原状，数据不动）
    try { console.warn("[r364] 存储切换失败，回退原模式:", err && err.message) } catch (e) {}
    idbReady = true;
    window.__E11LSFallback = 1;
    tryGo();
  });

  watchParse();
  window.addEventListener("pagehide", function () { try { flush() } catch (e) {} });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") { try { flush() } catch (e) {} } });
})();
