/* r323：文字存储常态化瘦身
   背景：r318s 那次瘦身只跑一次（写了 e11.insSlim.v1 标记），之后只要再换头像、
         再存图，localStorage 里那些"兜底图"又会长回去，文字存储从 1.5MB 涨回 2MB。
   做法：每次进站空闲时扫一遍 localStorage，凡是体积 ≥40KB 的 data:image 就地压到
         200px / 0.62，主档 privateChat 也一起处理；已压过的（<40KB）不再动，天然幂等。
         真图在 IndexedDB，这里压的只是兜底副本，画质够用不丢数据。
*/
(function () {
  if (window.__e11StoreSlim) return;
  window.__e11StoreSlim = 1;

  var BIG=24000, MAXPX=160, Q = 0.62;
  var RE = /data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]+/g;
  var SKIP = { "e11.insSlim.v1": 1, "e11.photos.cleared.v1": 1 };

  function bytesOf() {
    var n = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        n += (k.length + String(localStorage.getItem(k) || "").length) * 2;
      }
    } catch (e) {}
    return n;
  }
  function shrink(url) {
    return new Promise(function (res) {
      var im = new Image();
      var done = false;
      function fin(v) { if (done) return; done = 1; res(v) }
      im.onload = function () {
        try {
          var s = Math.min(1, MAXPX / Math.max(im.width || 1, im.height || 1));
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round((im.width || 1) * s));
          c.height = Math.max(1, Math.round((im.height || 1) * s));
          var x = c.getContext("2d");
          x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
          x.drawImage(im, 0, 0, c.width, c.height);
          var out = c.toDataURL("image/jpeg", Q);
          fin(out.length < url.length * 0.8 ? out : url);
        } catch (e) { fin(url) }
      };
      im.onerror = function () { fin(url) };
      im.src = url;
      setTimeout(function () { fin(url) }, 4000);
    });
  }
  function slimString(str) {
    var hits = String(str).match(RE) || [];
    hits = hits.filter(function (u) { return u.length >= BIG });
    if (!hits.length) return Promise.resolve(null);
    var uniq = [], seen = {};
    hits.forEach(function (u) { if (!seen[u]) { seen[u] = 1; uniq.push(u) } });
    uniq = uniq.slice(0, 6);
    return Promise.all(uniq.map(function (u) {
      return shrink(u).then(function (n) { return { from: u, to: n } });
    })).then(function (pairs) {
      var out = String(str);
      var saved = 0;
      pairs.forEach(function (p) {
        if (p.to && p.to !== p.from) {
          out = out.split(p.from).join(p.to);
          saved += (p.from.length - p.to.length);
        }
      });
      return saved > 2048 ? { text: out, saved: saved } : null;
    });
  }
  function run() {
    var before = bytesOf(), jobs = [], keys = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || SKIP[k]) continue;
        var v = localStorage.getItem(k) || "";
        if (v.length < BIG) continue;
        if (v.indexOf("data:image") < 0) continue;
        keys.push(k);
      }
    } catch (e) { return }
    keys = keys.slice(0, 10);
    if (!keys.length) return;
    keys.forEach(function (k) {
      var v = "";
      try { v = localStorage.getItem(k) || "" } catch (e) { return }
      jobs.push(slimString(v).then(function (r) {
        if (!r) return 0;
        try {
          /* CAS：压缩期间这个键如果被主程序改过，放弃写回，绝不覆盖用户新数据 */
          if (String(localStorage.getItem(k) || "") !== v) return 0;
          localStorage.setItem(k, r.text);
          return r.saved;
        } catch (e) { return 0 }
      }).catch(function () { return 0 }));
    });
    Promise.all(jobs).then(function (arr) {
      var saved = arr.reduce(function (a, b) { return a + (b || 0) }, 0);
      if (saved <= 2048) return;
      try { window.__e11StorePaint && window.__e11StorePaint() } catch (e) {}
      try { window.renderStorageInfo && window.renderStorageInfo() } catch (e) {}
      try { console.log("[e11] 文字存储瘦身 省 " + Math.round(saved / 1024) + "KB（" + Math.round(before / 1024) + "KB → " + Math.round(bytesOf() / 1024) + "KB）") } catch (e) {}
    });
  }
  function idle() {
    try {
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 6000 });
      else setTimeout(run, 3500);
    } catch (e) { setTimeout(run, 3500) }
  }
  /* r357：不再进站自动跑（会与保存动作抢写同一键，表现为数据丢失）；
     只在用户点「整理空间」后由 dataguard 放行调用。 */
  window.__e11StoreSlimIdle = idle;
  window.__e11StoreSlimRun = run;
})();
