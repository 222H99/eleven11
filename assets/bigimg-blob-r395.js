/* r395：大图不再以 base64 文本存盘，改存本地二进制（Blob）
   背景：图片被外置到 IndexedDB 的 bigimg:<id> 键里，但存的是 data:image/... 的 base64 文本。
        IndexedDB 存文本按 UTF-16 计，一段 3MB 字符的 base64 实际要占约 6MB 磁盘，
        而且 base64 本身比原始字节多出 33% —— 这就是「本机占用几十 MB」的主要来源。
   做法：1) bundle 的写入端把 bigimg: 的 dataURL 解码成 Blob 再存（省 60%+，且不再是文本）；
        2) bundle 的读取端遇到 Blob 自动转回 dataURL，所有读图代码一行都不用改；
        3) 本脚本负责把「以前已经存成 base64 的老图」逐个转成 Blob（惰性、分批、7 天冷却），
           也可以从设置页手动触发一次。
   任何一步失败都保持原样，绝不删图、绝不动 state。 */
(function () {
  "use strict";
  if (window.__e11BigBlob) return;
  window.__e11BigBlob = 1;

  var FLAG = "e11.bigBlob.v1";
  var PER_RUN = 150, COOLDOWN = 7 * 24 * 3600e3;
  var busy = false;

  function d2b(u) {
    try {
      var m = /^data:([^;,]*)(;base64)?,/i.exec(String(u || ""));
      if (!m) return null;
      var ty = m[1] || "image/jpeg";
      var body = String(u).slice(m[0].length);
      if (m[2]) {
        var bin = atob(body), n = bin.length, a = new Uint8Array(n);
        for (var i = 0; i < n; i++) a[i] = bin.charCodeAt(i);
        return new Blob([a], { type: ty });
      }
      return new Blob([decodeURIComponent(body)], { type: ty });
    } catch (e) { return null }
  }

  function dbNames() {
    return new Promise(function (res) {
      var out = [];
      try {
        if (!indexedDB.databases) return res(out);
        indexedDB.databases().then(function (list) {
          (list || []).forEach(function (d) {
            var n = String((d && d.name) || "");
            if (n.indexOf("privateChatDB_v1") === 0) out.push(n);
          });
          res(out);
        }, function () { res(out) });
      } catch (e) { res(out) }
    });
  }

  function openDB(name) {
    return new Promise(function (res) {
      try {
        var rq = indexedDB.open(name);
        rq.onupgradeneeded = function () {
          try { if (!rq.result.objectStoreNames.contains("kv")) rq.result.createObjectStore("kv") } catch (e) {}
        };
        rq.onsuccess = function () { res(rq.result) };
        rq.onerror = function () { res(null) };
        rq.onblocked = function () { res(null) };
        setTimeout(function () { res(rq.result || null) }, 3000);
      } catch (e) { res(null) }
    });
  }

  /* 一个库里把 bigimg: 的 base64 文本换成 Blob */
  function convertDB(db, limit) {
    return new Promise(function (res) {
      var stat = { scanned: 0, changed: 0, before: 0, after: 0 };
      if (!db) return res(stat);
      try {
        var tx = db.transaction("kv", "readwrite");
        var st = tx.objectStore("kv");
        var rq = st.openCursor();
        rq.onsuccess = function (e) {
          var c = e.target.result;
          if (!c || stat.changed >= limit) return;
          var k = c.key, v = c.value;
          stat.scanned++;
          try {
            if (typeof k === "string" && k.indexOf("bigimg:") === 0 && typeof v === "string" &&
                v.length > 2000 && /^data:image\//i.test(v)) {
              var b = d2b(v);
              if (b && b.size > 1000) {
                stat.before += v.length;
                stat.after += b.size;
                c.update(b);
                stat.changed++;
                window.__e11BigBlobProgress = { changed: stat.changed, scanned: stat.scanned, at: Date.now() };
              }
            }
          } catch (_) {}
          c.continue();
        };
        tx.oncomplete = function () { res(stat) };
        tx.onerror = function () { res(stat) };
        tx.onabort = function () { res(stat) };
      } catch (e) { res(stat) }
    });
  }

  function migrate(limit) {
    if (busy) return Promise.resolve({ busy: 1 });
    busy = true;
    var left = Math.max(1, Math.min(600, Number(limit) || PER_RUN));
    var total = { scanned: 0, changed: 0, before: 0, after: 0, dbs: 0 };
    return dbNames().then(function (names) {
      var i = 0;
      function step() {
        if (i >= names.length || left <= 0) return Promise.resolve(total);
        var nm = names[i++];
        return openDB(nm).then(function (db) {
          if (!db) return step();
          total.dbs++;
          return convertDB(db, left).then(function (r) {
            total.scanned += r.scanned;
            total.changed += r.changed;
            total.before += r.before;
            total.after += r.after;
            left -= r.changed;
            try { db.close() } catch (e) {}
            return new Promise(function (res) { setTimeout(res, 30) }).then(step);
          }, function () { return step() });
        }, function () { return step() });
      }
      return step();
    }).then(function (r) {
      busy = false;
      r.saved = Math.max(0, r.before - r.after);
      try { localStorage.setItem(FLAG, String(Date.now())) } catch (e) {}
      try { window.__e11BigBlobLast = r } catch (e) {}
      if (r.changed) {
        try { window.toast && window.toast("已把 " + r.changed + " 张图改成二进制存储") } catch (e) {}
      }
      return r;
    }).catch(function () { busy = false; return { err: 1 } });
  }

  window.__e11BigBlobMigrate = migrate;

  function auto() {
    var last = 0;
    try { last = Number(localStorage.getItem(FLAG) || 0) || 0 } catch (e) {}
    if (Date.now() - last < COOLDOWN) return;
    /* 进站 9 秒后、页面空闲才动手，绝不拖慢启动 */
    setTimeout(function () {
      try { if (document.visibilityState === "hidden") return } catch (e) {}
      migrate(PER_RUN);
    }, 9000);
  }

  /* 设置页「把图片换成二进制存储」 */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest("#btn-blobify")) return;
    try {
      window.toast && window.toast("正在转换，稍等一下…");
    } catch (x) {}
    migrate(600).then(function (r) {
      var kb = Math.round((r.saved || 0) / 1024);
      try {
        window.toast && window.toast(r.changed
          ? "已转换 " + r.changed + " 张图，省下约 " + (kb > 1024 ? (kb / 1024).toFixed(1) + "MB" : kb + "KB")
          : "没有需要转换的图，已经是二进制存储");
      } catch (x) {}
    });
  }, true);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto, { once: true });
  else auto();
})();
