/* r318s：localStorage 里的「图片保险」瘦身。
   keep4 / cardface / avatarBak2 存的是头像、主页背景、字卡头像的最后一份兜底图，
   真图在 IndexedDB。以前为了修「头像不显示」把它们整段保留，结果没聊天也占 1MB+。
   这里只把这几份兜底图压到 200px / 0.6，能显示就行，占用降到原来的 1/20。 */
(function () {
  "use strict";
  var TAG = "r";
  try { if (localStorage.getItem("e11.insSlim.v1") === TAG) return; } catch (e) { return; }

  var KEYS = ["e11.keep4.v1", "e11.cardface.v1", "avatarBak2"];

  function shrinkOne(src, cb) {
    try {
      var img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          if (!w || !h) return cb(src);
          var m = Math.max(w, h);
          var sc = m > 200 ? 200 / m : 1;
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(w * sc));
          c.height = Math.max(1, Math.round(h * sc));
          var g = c.getContext("2d");
          try { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; } catch (_) {}
          g.drawImage(img, 0, 0, c.width, c.height);
          var out = c.toDataURL("image/jpeg", 0.6);
          cb(out && out.length && out.length < src.length ? out : src);
        } catch (_) { cb(src); }
      };
      img.onerror = function () { cb(src); };
      img.src = src;
    } catch (_) { cb(src); }
  }

  function slimValue(str) {
    try {
      var re = /data:image\/[a-z0-9.+\-]+;base64,[A-Za-z0-9+\/=]{2000,}/gi;
      var arr = String(str).match(re) || [];
      if (!arr.length) return Promise.resolve(str);
      return Promise.all(arr.map(function (s) {
        return new Promise(function (res) { shrinkOne(s, res); });
      })).then(function (list) {
        var i = 0;
        return String(str).replace(re, function () { return list[i++] || ""; });
      }).catch(function () { return str; });
    } catch (_) { return Promise.resolve(str); }
  }

  function run() {
    var jobs = KEYS.map(function (k) {
      var v = null;
      try { v = localStorage.getItem(k); } catch (_) { return Promise.resolve(0); }
      if (!v || v.length < 20000) return Promise.resolve(0);
      return slimValue(v).then(function (nv) {
        if (nv && nv !== v && nv.length < v.length) {
          try { localStorage.setItem(k, nv); } catch (_) {}
          return v.length - nv.length;
        }
        return 0;
      }).catch(function () { return 0; });
    });
    return Promise.all(jobs).then(function (saved) {
      var total = saved.reduce(function (a, b) { return a + (b || 0); }, 0);
      try { localStorage.setItem("e11.insSlim.v1", TAG); } catch (_) {}
      if (total > 200 * 1024) {
        try { window.toast && toast("已瘦身本地图片兜底，省出 " + Math.round(total / 1024) + " KB"); } catch (_) {}
      }
      return total;
    }).catch(function () { return 0; });
  }

  window.__e11InsuranceSlim = run;
  setTimeout(run, 6000);
  setTimeout(run, 16000);
})();
