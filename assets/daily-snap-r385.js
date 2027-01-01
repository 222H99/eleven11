/* r385：每日自动快照
   为什么加：换版前的快照只在"换版第一次打开"存一份，而且只留 2 份，
   日常误删（点重置、改设置、清数据）没有回滚点。
   这里每天首次打开存一份全量快照，放同一个 e11preupd 库，但用 day: 前缀
   （不以 snap: 开头，所以不会被换版快照的轮转删掉），保留最近 5 天。
   采集口径和 r384 修好的一样：IDB e11ls_v1 的 ls:* 全量 + 内存镜像覆盖。 */
(function () {
  if (window.__e11DailySnap) return;
  window.__e11DailySnap = 1;

  var DB = "e11preupd", ST = "snaps", PRE = "day:", KEEP = 5;

  function open() {
    return new Promise(function (res, rej) {
      var rq = indexedDB.open(DB, 1);
      rq.onupgradeneeded = function () { try { rq.result.createObjectStore(ST) } catch (e) {} };
      rq.onsuccess = function () { res(rq.result) };
      rq.onerror = function () { rej(rq.error) };
    });
  }
  function put(key, val) {
    return open().then(function (db) { return new Promise(function (res, rej) {
      var tx = db.transaction(ST, "readwrite");
      tx.objectStore(ST).put(val, key);
      tx.oncomplete = function () { try { db.close() } catch (e) {} res(1) };
      tx.onerror = function () { try { db.close() } catch (e) {} rej(tx.error) };
    }) });
  }
  function del(key) {
    return open().then(function (db) { return new Promise(function (res) {
      var tx = db.transaction(ST, "readwrite");
      try { tx.objectStore(ST).delete(key) } catch (e) {}
      tx.oncomplete = function () { try { db.close() } catch (e) {} res(1) };
      tx.onerror = function () { res(0) };
    }) });
  }
  function keys() {
    return open().then(function (db) { return new Promise(function (res) {
      var q = db.transaction(ST, "readonly").objectStore(ST).getAllKeys();
      q.onsuccess = function () { try { db.close() } catch (e) {} res(q.result || []) };
      q.onerror = function () { res([]) };
    }) });
  }
  function get(key) {
    return open().then(function (db) { return new Promise(function (res) {
      var q = db.transaction(ST, "readonly").objectStore(ST).get(key);
      q.onsuccess = function () { try { db.close() } catch (e) {} res(q.result || null) };
      q.onerror = function () { res(null) };
    }) });
  }

  function collectMem() {
    var out = {};
    try {
      var m = window.__E11LS && window.__E11LS.mem;
      if (m && typeof m === "object") {
        for (var k in m) {
          if (!Object.prototype.hasOwnProperty.call(m, k)) continue;
          var v = m[k];
          if (v == null) continue;
          out[k] = typeof v === "string" ? v : String(v);
        }
      }
    } catch (e) {}
    try {
      var st = (window.__E11LS && window.__E11LS.native) || null;
      if (!st && !(window.__E11LS && window.__E11LS.isIdb)) st = window.localStorage;
      if (st && typeof st.length === "number") {
        for (var i = 0; i < st.length; i++) {
          var k2 = st.key(i);
          if (!k2 || (k2 in out)) continue;
          var v2 = st.getItem(k2);
          if (v2 != null) out[k2] = String(v2);
        }
      }
    } catch (e) {}
    return out;
  }

  function collectIdb() {
    return new Promise(function (res) {
      try {
        var q = indexedDB.open("e11ls_v1");
        q.onerror = function () { res({}) };
        q.onsuccess = function () {
          var db = q.result, out = {};
          try {
            var rq = db.transaction("kv").objectStore("kv").openCursor();
            rq.onerror = function () { try { db.close() } catch (e) {} res(out) };
            rq.onsuccess = function () {
              var c = rq.result;
              if (!c) { try { db.close() } catch (e) {} res(out); return }
              try {
                var k = String(c.key);
                if (k.indexOf("ls:") === 0) {
                  var v = c.value;
                  out[k.slice(3)] = typeof v === "string" ? v : String(v);
                }
              } catch (e) {}
              c.continue();
            };
          } catch (e) { try { db.close() } catch (_) {} res({}) }
        };
      } catch (e) { res({}) }
    });
  }

  function today() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  function rotate() {
    return keys().then(function (ks) {
      var mine = ks.filter(function (k) { return String(k).indexOf(PRE) === 0 }).sort();
      var drop = mine.slice(0, Math.max(0, mine.length - KEEP));
      return Promise.all(drop.map(function (k) { return del(k) }));
    });
  }

  function snapshot(force) {
    var key = PRE + today();
    var first = force ? Promise.resolve(null) : get(key);
    return first.then(function (exist) {
      if (exist && !force) return { skipped: true, key: key, n: exist.n || 0 };
      return collectIdb().then(function (extra) {
        var base = collectMem();
        try { for (var k in extra) { if (!(k in base)) base[k] = extra[k] } } catch (e) {}
        var n = 0; try { n = Object.keys(base).length } catch (e) {}
        var payload = {
          build: (document.querySelector('meta[name="app-build"]') || {}).content || "",
          ts: Date.now(), day: today(), ls: base, n: n, kind: "daily"
        };
        return put(key, payload).then(rotate).then(function () {
          try { localStorage.setItem("e11.dailySnap.last.v1", today()) } catch (e) {}
          return { ok: true, key: key, n: n, bytes: JSON.stringify(payload).length };
        });
      });
    }).catch(function (e) { return { ok: false, err: String(e) } });
  }

  /* 等真实数据从 IDB 载入（内存镜像有内容）再拍，避免又拍成空壳 */
  function ready() {
    return new Promise(function (res) {
      var t0 = Date.now();
      (function tick() {
        var n = 0;
        try { n = Object.keys((window.__E11LS || {}).mem || {}).length } catch (e) {}
        if (n >= 15 || Date.now() - t0 > 30000) return res(n);
        setTimeout(tick, 800);
      })();
    });
  }

  ready().then(function () { setTimeout(function () { snapshot(false) }, 2500) });
  setTimeout(function () { snapshot(false) }, 12000);

  window.__e11DailySnapNow = function (force) { return snapshot(force !== false) };
  window.__e11DailyList = function () {
    return keys().then(function (ks) {
      return ks.filter(function (k) { return String(k).indexOf(PRE) === 0 }).sort();
    });
  };
  window.__e11RestoreDaily = function (key, opts) {
    var q = key ? Promise.resolve(key) : window.__e11DailyList().then(function (ks) {
      return ks.length ? ks[ks.length - 1] : "";
    });
    return q.then(function (k) {
      if (!k) return { ok: false, msg: "没有每日快照" };
      return get(k).then(function (v) {
        if (!v || !v.ls) return { ok: false, msg: "读不到这份快照" };
        var n = 0, force = !!(opts && opts.force);
        for (var kk in v.ls) {
          try {
            var cur = localStorage.getItem(kk);
            if (force ? cur !== v.ls[kk] : cur === null) { localStorage.setItem(kk, v.ls[kk]); n++ }
          } catch (e) {}
        }
        try { if (window.__E11LS && window.__E11LS.flush) window.__E11LS.flush() } catch (e) {}
        return { ok: true, key: k, day: v.day, restored: n };
      });
    });
  };
})();
