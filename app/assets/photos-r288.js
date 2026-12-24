/* r288：桌面照片框的「照片保险箱」
   背景：照片只存在 state.me.photos / state.partner.photos 里，任何一次
        存盘失败、快照精简、换版恢复、系统清理 localStorage，照片就永久空了
        （而且空数组会被当成"用户删掉了"，再也补不回来）。
   做法：1) 照片一变就同步到独立的 IndexedDB 保险箱（不占 localStorage 配额）；
        2) 每次进站在状态里照片为空 / 图片已坏时，用保险箱里的补回去；
        3) 用户显式删除（恢复图片 / 清空照片）才清保险箱，避免"越补越回魂"。
*/
(function () {
  "use strict";
  if (window.__e11PhotoVault) return;
  window.__e11PhotoVault = 1;

  var DB_NAME = "e11-photo-vault";
  var STORE = "kv";
  var CLEAR_KEY = "e11.photos.cleared.v1";
  var db = null, ready = false;

  function open() {
    return new Promise(function (res) {
      try {
        var rq = indexedDB.open(DB_NAME, 1);
        rq.onupgradeneeded = function () {
          try { rq.result.createObjectStore(STORE); } catch (e) {}
        };
        rq.onsuccess = function () { db = rq.result; res(db); };
        rq.onerror = function () { res(null); };
        rq.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function put(k, v) {
    return new Promise(function (res) {
      if (!db) return res(false);
      try {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(v, k);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
        tx.onabort = function () { res(false); };
      } catch (e) { res(false); }
    });
  }
  function get(k) {
    return new Promise(function (res) {
      if (!db) return res(null);
      try {
        var tx = db.transaction(STORE, "readonly");
        var rq = tx.objectStore(STORE).get(k);
        rq.onsuccess = function () { res(rq.result || null); };
        rq.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }

  function isRef(v) { return String(v || "").slice(0, 8) === "\0bigref:"; }
  function dataOnly(list) {
    return (list || []).filter(function (v) { return !isRef(v); });
  }
  function good(v) {
    /* r298：state 里被外置成大图引用（\0bigref:xxx）时，图还在 IndexedDB，
       绝不能当成"坏图/空照片"，否则会用保险箱里的旧图把新图顶掉 */
    if (isRef(v)) return true;
    return typeof v === "string" && v.length > 200 && /^data:image\//i.test(v) || /^https?:\/\//.test(String(v || ""));
  }
  function clean(arr) {
    return (Array.isArray(arr) ? arr : []).filter(good);
  }
  var last = {};
  /* r292：不再每 1.2s 把整串 base64 全量 stringify（几十上百 KB × 每次两遍
     → GC 抖动、界面卡住）。只需要一个"变没变"的廉价指纹。*/
  function sig(a) {
    try {
      var arr = a || [], out = arr.length + "|";
      for (var i = 0; i < arr.length; i++) {
        var v = String(arr[i] || "");
        /* JPEG/PNG 的 dataURL 头部固定，只看头和尾会漏判"同尺寸换图"：
           补一段数据中段 + 便宜哈希，长度相同也能分辨 */
        var mid = v.length > 400 ? v.slice((v.length >> 1) - 24, (v.length >> 1) + 24) : "";
        var h = 0, step = Math.max(1, (v.length / 40) | 0);
        for (var j = 0; j < v.length; j += step) h = (h * 31 + v.charCodeAt(j)) >>> 0;
        out += v.length + ":" + v.slice(0, 40) + ":" + mid + ":" + v.slice(-24) + ":" + h.toString(36) + ";";
      }
      return out;
    } catch (e) { return ""; }
  }
  function st() { try { return window.state || state; } catch (e) { return null; } }

  /* 要守住的图片字段：数组（照片框）和单图（情侣照片）都覆盖 */
  var FIELDS = [
    { key: "me.photos", arr: 1, get: function (s) { return (s.me || {}).photos; },
      set: function (s, v) { s.me = s.me || {}; s.me.photos = v; } },
    { key: "partner.photos", arr: 1, get: function (s) { return (s.partner || {}).photos; },
      set: function (s, v) { s.partner = s.partner || {}; s.partner.photos = v; } },
    { key: "profile.cpPhoto", get: function (s) { return (s.profile || {}).cpPhoto; },
      set: function (s, v) { s.profile = s.profile || {}; s.profile.cpPhoto = v; } },
    { key: "profile.cpPhotoCard", get: function (s) { return (s.profile || {}).cpPhotoCard; },
      set: function (s, v) { s.profile = s.profile || {}; s.profile.cpPhotoCard = v; } },
    { key: "profile.cpPhotoSub", get: function (s) { return (s.profile || {}).cpPhotoSub; },
      set: function (s, v) { s.profile = s.profile || {}; s.profile.cpPhotoSub = v; } },
    { key: "profile.cpRecord", get: function (s) { return (s.profile || {}).cpRecord; },
      set: function (s, v) { s.profile = s.profile || {}; s.profile.cpRecord = v; } }
  ];

  function val(f, s) {
    var v = f.get(s);
    if (f.arr) return clean(v);
    return good(v) ? [v] : [];
  }

  /* 一变就写保险箱 */
  function sync() {
    var s = st(); if (!s || !db) return;
    FIELDS.forEach(function (f) {
      var list = val(f, s);
      var g = sig(list);
      if (!list.length || g === last[f.key]) return;
      last[f.key] = g;
      /* r298：用户重新换了图 → 解除「已清除」标记，否则以后永远不再从保险箱恢复 */
      try { localStorage.removeItem(CLEAR_KEY + "|" + f.key); } catch (e) {}
      /* 只把真图（dataURL/http）写进保险箱；全是外置引用时别写成空数组 */
      var data = dataOnly(list);
      if (!data.length) return;
      put("img:" + f.key, { v: data, ts: Date.now() });
    });
  }
  window.__e11PhotoVaultSync = sync;

  var tries = 0;
  function restore() {
    var s = st(); if (!s || !db || tries > 8) return Promise.resolve(false);
    tries++;
    var jobs = [];
    FIELDS.forEach(function (f) {
      if (val(f, s).length) return;
      try { if (localStorage.getItem(CLEAR_KEY + "|" + f.key) === "1") return; } catch (e) {}
      jobs.push(get("img:" + f.key).then(function (row) {
        var v = clean(row && row.v);
        if (!v.length) return null;
        if (f.arr) f.set(s, v); else f.set(s, v[0]);
        last[f.key] = sig(v);
        return f.key;
      }));
    });
    return Promise.all(jobs).then(function (r) {
      var hit = r.filter(Boolean);
      if (!hit.length) return false;
      try { renderMePhotos(); } catch (e) {}
      try { renderMePhotos && renderMePhotos(); } catch (e) {}
      try { window.renderChat && window.renderChat(true); } catch (e) {}
      try { save(); } catch (e) {}
      try { window.__flushSave && window.__flushSave(true); } catch (e) {}
      try { window.toast && window.toast("已从备份恢复 " + hit.length + " 组照片"); } catch (e) {}
      return true;
    });
  }

  /* 用户主动清空：打标记，保险箱也清掉，避免"删了又回来" */
  function markCleared(key) {
    var keys = key ? [key] : FIELDS.map(function (f) { return f.key; });
    keys.forEach(function (k) {
      try { localStorage.setItem(CLEAR_KEY + "|" + k, "1"); } catch (e) {}
      last[k] = "";
      put("img:" + k, { v: [], ts: Date.now() });
    });
  }
  window.__e11PhotoVaultMarkCleared = markCleared;

  function boot() {
    open().then(function () {
      ready = !!db;
      restore().then(function () { sync(); });
    });
    /* 用户点「恢复图片」/「清空照片」时记一笔 */
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      try {
        if (t.closest("#me1-reset-img")) { markCleared("me.photos"); markCleared("profile.cpPhoto"); markCleared("profile.cpPhotoCard"); markCleared("profile.cpPhotoSub"); }
        if (t.closest("#cp-photo-clear") || t.closest("#btn-clear-photos") || t.closest("#cp2-photo-clear")) { markCleared("profile.cpPhoto"); markCleared("profile.cpPhotoCard"); markCleared("profile.cpPhotoSub"); markCleared("profile.cpRecord"); }
      } catch (x) {}
    }, true);

    /* 照片一变就同步（1.2s 轮询足够，开销很小） */
    setInterval(function () { try { sync(); } catch (e) {} }, 2500);
    /* 进站后再补一次：有些状态是异步恢复的 */
    setTimeout(function () { try { restore(); } catch (e) {} }, 3000);
    setTimeout(function () { try { restore(); } catch (e) {} }, 9000);
    try {
      window.addEventListener("pagehide", function () {
        try { sync(); } catch (e) {}
        var s = st(); if (!s) return;
        FIELDS.forEach(function (f) {
          var data = dataOnly(val(f, s));
          if (data.length) put("img:" + f.key, { v: data, ts: Date.now() });
        });
      });
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
