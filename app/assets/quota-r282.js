/* Eleven×11 · r282 存储守护（配额自愈 + 大图瘦身 + 大键瘦身）
   背景：图标图片 / 桌面壁纸 / 聊天背景都塞在 localStorage（每个 3~4 位小数的 dataURL 会存 2~3 份），
       总量逼近 5MB 后 setItem 抛 QuotaExceededError，而原代码统一 catch 吞掉 →
       当下看着正常，退出网站再进来图片全没了。
   做法：1) 写入前把大键里的冗余（主题存档缩略图 HTML、appearance 快照里的照片副本）剥掉；
       2) 配额报错时自动 sweep（删旧备份键 + 瘦身大键）再重试；
       3) 图片压缩再压一档（长边 1080 / q0.74，超过 280KB 再压到 900 / q0.6）；
       4) 真的存不下时 toast 提示，不再静默丢图。
*/
(function () {
  "use strict";
  if (window.__e11QuotaGuard) return;
  window.__e11QuotaGuard = 1;

  var OA = Storage.prototype.setItem;
  var OG = Storage.prototype.getItem;
  var OR = Storage.prototype.removeItem;

  /* ---------- 大键瘦身 ---------- */
  function stripPreviews(str) {
    if (!str || str.length < 120000) return null;
    if (str.indexOf('"preview"') < 0) return null;
    var o;
    try { o = JSON.parse(str); } catch (e) { return null; }
    var changed = false;
    (function walk(x, d) {
      if (!x || typeof x !== "object" || d > 7) return;
      if (Array.isArray(x)) { for (var i = 0; i < x.length; i++) walk(x[i], d + 1); return; }
      if (Object.prototype.toString.call(x.themeSaves) === "[object Array]") {
        x.themeSaves.forEach(function (s) {
          if (s && typeof s.preview === "string" && s.preview) { s.preview = ""; changed = true; }
        });
      }
      for (var k in x) if (Object.prototype.hasOwnProperty.call(x, k) && x[k] && typeof x[k] === "object") walk(x[k], d + 1);
    })(o, 0);
    return changed ? JSON.stringify(o) : null;
  }
  function stripAppearanceDisabled(str) {
    if (!str || str.length < 260000) return null;
    var o;
    try { o = JSON.parse(str); } catch (e) { return null; }
    var changed = false;
    if (o && o.photos && o.photos.length) { o.photos = []; changed = true; }
    try {
      if (o && o.pack && o.pack.me && o.pack.me.photos && o.pack.me.photos.length) { o.pack.me.photos = []; changed = true; }
      if (o && o.pack && o.pack.partner && o.pack.partner.photos && o.pack.partner.photos.length) { o.pack.partner.photos = []; changed = true; }
      if (o && o.me && o.me.photos && o.me.photos.length) { o.me.photos = []; changed = true; }
      if (o && o.partner && o.partner.photos && o.partner.photos.length) { o.partner.photos = []; changed = true; }
    } catch (e) {}
    return changed ? JSON.stringify(o) : null;
  }
  /* r289：离站快照 / 会话精简快照里不要再存一份照片（主状态 + 照片保险箱已经够了） */
  var SNAP_KEYS = /^(e11\.session\.lite\.v1|e11\.exit\.v1|e11\.appearanceMedia\.v1)$/;
  function stripPhotosIn(str) {
    if (!str || str.length < 60000) return null;
    if (str.indexOf('"photos"') < 0) return null;
    var o;
    try { o = JSON.parse(str); } catch (e) { return null; }
    var isFull = !!(o && Number(o.full) === 1);
    var changed = false;
    (function walk(x, d) {
      if (!x || typeof x !== "object" || d > 8) return;
      if (Array.isArray(x)) { for (var i = 0; i < x.length; i++) walk(x[i], d + 1); return; }
      if (Array.isArray(x.photos) && x.photos.length) { x.photos = []; changed = true; }
      if (isFull) return;                                 /* 完整档只去掉照片，壁纸等保留 */
      for (var k in x) if (Object.prototype.hasOwnProperty.call(x, k)) {
        var v = x[k];
        if (typeof v === "string" && v.length > 20000 && v.slice(0, 11) === "data:image/") { x[k] = ""; changed = true; continue; }
        if (v && typeof v === "object") walk(v, d + 1);
      }
    })(o, 0);
    return changed ? JSON.stringify(o) : null;
  }
  var BIGKEYS = /^(privateChat|e11\.exit\.v1|e11\.session\.v1|e11\.session\.lite\.v1|e11\.keep4\.v1|e11\.settings\.v1|e11\.userLook\.v1|e11\.preupdate\.core\.v1|e11\.autoBk\.v1|e11\.themeSaves\.v1)$/;
  function slim(key, val) {
    try {
      if (typeof val !== "string") return val;
      if (SNAP_KEYS.test(key)) { var sp = stripPhotosIn(val); if (sp) return sp; }
      if (BIGKEYS.test(key)) return stripPreviews(val) || val;
    } catch (e) {}
    return val;
  }

  /* ---------- 可删的旧备份键（都是"上一次/上上次"的冗余快照） ---------- */
  var KILL = [
    "e11.autoBk.v1", "e11.preupdate.core.v1", "e11.importStash.v1",
    "avatarBak2", "cpPhotoBak", "callSave", "e11.diaryBak.v1",
    "e11.cfgBak.v1", "e11.auth.bak.v1", "__e11ImportUpload", "cp2EmojiLib",
    "e11.diaryFeed.v1"
  ];
  function sweep() {
    var freed = 0, i, k, v, nv;
    for (i = 0; i < KILL.length; i++) {
      try {
        v = OG.call(localStorage, KILL[i]);
        if (v) { freed += v.length; OR.call(localStorage, KILL[i]); }
      } catch (e) {}
    }
    try {
      for (i = localStorage.length - 1; i >= 0; i--) {
        k = localStorage.key(i);
        if (!k) continue;
        try { v = OG.call(localStorage, k) || ""; } catch (e) { continue; }
        if (v.length < 120000) continue;
        nv = slim(k, v);
        if (nv && nv !== v) {
          freed += v.length - nv.length;
          try { OA.call(localStorage, k, nv); } catch (e) {}
        }
      }
    } catch (e) {}
    try { window.__e11QuotaFreed = (window.__e11QuotaFreed || 0) + freed; } catch (e) {}
    return freed;
  }
  window.__e11StorageSweep = sweep;

  function toastQuota() {
    try {
      if (window.__e11QuotaToasted) return;
      window.__e11QuotaToasted = 1;
      if (typeof window.toast === "function") window.toast("存储快满了，已清理旧备份。照片或主题存档太多时，删几张更稳");
    } catch (e) {}
  }

  /* ---------- 拦截写入 ---------- */
  Storage.prototype.setItem = function (key, value) {
    var v = slim(String(key), String(value));
    try {
      return OA.call(this, key, v);
    } catch (e) {
      sweep();
      try {
        return OA.call(this, key, v);
      } catch (e2) {
        try { window.__e11QuotaHit = 1; } catch (_) {}
        toastQuota();
        throw e2;
      }
    }
  };

  /* ---------- 图片再压一档 ---------- */
  function recompress(raw, max, q) {
    return new Promise(function (resolve) {
      if (!raw || !/^data:image\//.test(raw)) return resolve(raw);
      if (/^data:image\/(gif|svg)/i.test(raw)) return resolve(raw);
      var img = new Image(), done = false;
      var timer = setTimeout(function () { if (!done) { done = true; resolve(raw); } }, 6000);
      img.onload = function () {
        if (done) return; done = true; clearTimeout(timer);
        try {
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          if (!w || !h) return resolve(raw);
          var sc = Math.min(1, max / Math.max(w, h));
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(w * sc));
          c.height = Math.max(1, Math.round(h * sc));
          var x = c.getContext("2d");
          x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
          x.drawImage(img, 0, 0, c.width, c.height);
          var out = "";
          try { out = c.toDataURL("image/webp", q); } catch (e) {}
          if (!out || out.indexOf("data:image/webp") !== 0) {
            try { out = c.toDataURL("image/jpeg", q); } catch (e) { out = raw; }
          }
          resolve(out && out.length < raw.length ? out : raw);
        } catch (e) { resolve(raw); }
      };
      img.onerror = function () { if (!done) { done = true; clearTimeout(timer); resolve(raw); } };
      img.src = raw;
    });
  }

  function installCompressWrap() {
    var orig = window.__e11CompressDataURL;
    if (typeof orig !== "function" || orig.__e11Wrapped) return;
    var wrapped = function (raw, type) {
      return Promise.resolve(orig(raw, type)).then(function (out) {
        if (!out || out.length <= 280000) return out;
        return recompress(out, 980, 0.62);
      }).catch(function () { return raw; });
    };
    wrapped.__e11Wrapped = 1;
    window.__e11CompressDataURL = wrapped;
  }


  /* ---------- 写背景图前先腾地方 ----------
     原实现在 localStorage 快满时 setItem 抛错，然后 catch 里会把「其他所有背景键」removeItem 当兜底，
     结果换一张壁纸就把桌面壁纸/聊天背景一起清空。这里先瘦身，尽量不走到那条兜底路径。 */
  function totalChars() {
    var t = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        t += (k ? k.length : 0) + ((OG.call(localStorage, k) || "").length);
      }
    } catch (e) {}
    return t;
  }
  function guardBgSync() {
    var orig = window.__e11BgLocalSync;
    if (typeof orig !== "function" || orig.__e11Guarded) return;
    var wrapped = function () {
      try { if (totalChars() > 2600000) sweep(); } catch (e) {}
      return orig.apply(this, arguments);
    };
    wrapped.__e11Guarded = 1;
    window.__e11BgLocalSync = wrapped;
  }

  /* ---------- 启动后扫一次 ---------- */
  function boot() {
    installCompressWrap();
    guardBgSync();
    try { sweep(); } catch (e) {}
    // 压缩包装可能晚一拍才可用，补一次
    setTimeout(installCompressWrap, 1500);
    setTimeout(guardBgSync, 1500);
    setTimeout(function () { try { guardBgSync(); sweep(); } catch (e) {} }, 9000);
    setTimeout(function () { try { sweep(); } catch (e) {} }, 6000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
