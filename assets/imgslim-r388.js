/* r388：图片瘦身（“文字存储”真正变小的唯一办法）
   「文字数据」统计的是全部键的字符量，里面最大的一块是头像 / 主页背景 / 表情 / 字卡
   这些图片的 base64 副本 —— 一张 200KB 的图就顶 40 万字。所以想让这个数字变小，
   只能压图，不能删文字。
   做法：进站空闲时（以及点「整理空间」之后）扫一遍内存镜像，把超过 150KB 的 data:image
       重新编码为长边 1080、jpeg 质量 0.78（png 走 png，尺寸照压），再写回原键。
       只动图串本身，不碰结构、不删条目，最多一次处理 6 张，7 天内不重复跑。 */
(function () {
  if (window.__e11SlimImg) return;
  window.__e11SlimImg = 1;

  var MAXPX = 1080, Q = 0.78, MINCHARS = 150000, PER_RUN = 6, COOLDOWN = 7 * 24 * 3600e3;
  var FLAG = "e11.slimImgAt.v1";
  var busy = false;

  function mem() {
    try { return (window.__E11LS && window.__E11LS.mem) || null } catch (e) { return null }
  }
  function reUrl(u) { return /^data:image\/([a-z0-9.+-]+);base64,/i }

  function shrink(dataUrl) {
    return new Promise(function (res) {
      var m = reUrl(dataUrl);
      if (!m) return res(null);
      var kind = (m[1] || "jpeg").toLowerCase();
      var outKind = kind === "png" ? "png" : "jpeg";
      var im = new Image();
      im.onload = function () {
        try {
          var w = im.naturalWidth, h = im.naturalHeight;
          var k = Math.min(1, MAXPX / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
          var c = document.createElement("canvas");
          c.width = cw; c.height = ch;
          var cx = c.getContext("2d");
          if (!cx) return res(null);
          if (outKind === "jpeg") { cx.fillStyle = "#fff"; cx.fillRect(0, 0, cw, ch) }
          cx.drawImage(im, 0, 0, cw, ch);
          var out = c.toDataURL("image/" + outKind, Q);
          if (!out || out.length >= dataUrl.length * 0.92) return res(null);   /* 没省到 8% 就算了 */
          res(out);
        } catch (e) { res(null) }
      };
      im.onerror = function () { res(null) };
      im.src = dataUrl;
    });
  }

  function collect() {
    var M = mem(), out = [];
    if (!M) return out;
    var keys = Object.keys(M);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], v = String(M[k] == null ? "" : M[k]);
      if (v.length < MINCHARS) continue;
      if (v.indexOf("data:image") < 0) continue;
      out.push({ k: k, len: v.length });
    }
    out.sort(function (a, b) { return b.len - a.len });
    return out;
  }

  /* 把一个键里所有够大的 data:image 串替换掉，返回 {value, saved} */
  async function slimValue(v) {
    var saved = 0, done = 0;
    var RE = /data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{40000,}/gi;
    var list = v.match(RE) || [];
    if (!list.length) return { value: v, saved: 0 };
    var out = v;
    for (var i = 0; i < list.length && done < PER_RUN; i++) {
      var src = list[i];
      var small = await shrink(src);
      if (!small) continue;
      var idx = out.indexOf(src);
      if (idx < 0) continue;
      out = out.slice(0, idx) + small + out.slice(idx + src.length);
      saved += (src.length - small.length);
      done++;
    }
    return { value: out, saved: saved, done: done };
  }

  async function run(force) {
    if (busy) return { busy: true };
    var lastAt = 0;
    try { lastAt = Number(localStorage.getItem(FLAG) || 0) } catch (e) {}
    if (!force && lastAt && Date.now() - lastAt < COOLDOWN) return { skipped: "cooldown" };
    busy = true;
    var cands = collect(), total = 0, touched = 0;
    try {
      for (var i = 0; i < cands.length; i++) {
        var c = cands[i];
        var M = mem();
        if (!M || M[c.k] == null) continue;
        var cur = String(M[c.k]);
        var r = await slimValue(cur);
        if (!r.saved) continue;
        try { localStorage.setItem(c.k, r.value) } catch (e) {}
        total += r.saved; touched++;
      }
      try { localStorage.setItem(FLAG, String(Date.now())) } catch (e) {}
      if (touched) {
        try { window.__e11RefreshAllViews && window.__e11RefreshAllViews() } catch (e) {}
        try { window.__e11StorePaint && window.__e11StorePaint() } catch (e) {}
        try { console.log("[e11] 图片瘦身 省 " + Math.round(total / 1024) + "KB（" + touched + " 个键）") } catch (e) {}
      }
    } finally { busy = false }
    return { saved: total, keys: touched };
  }

  window.__e11SlimImages = run;

  /* 进站空闲跑一次；并挂到「整理空间」后面 */
  function idle() {
    try {
      if (window.requestIdleCallback) requestIdleCallback(function () { run(false) }, { timeout: 8000 });
      else setTimeout(function () { run(false) }, 5000);
    } catch (e) { setTimeout(function () { run(false) }, 5000) }
  }
  var t = setInterval(function () {
    if (!window.__E11LS || !window.__E11LS.mem) return;
    if (Object.keys(window.__E11LS.mem).length < 8) return;
    clearInterval(t);
    idle();
  }, 800);
  setTimeout(function () { try { clearInterval(t); idle() } catch (e) {} }, 9000);

  /* 用户点「整理空间」时强制压一次，并把结果写进结果框 */
  try {
    var tidy = window.__e11StoreTidy;
    if (typeof tidy === "function" && !tidy.__slimWrapped) {
      window.__e11StoreTidy = function () {
        var p = Promise.resolve().then(function () { return tidy.apply(this, arguments) });
        return p.then(function (r) {
          return run(true).then(function (s) {
            var extra = s && s.saved ? "（图片再压一次，省 " + Math.round(s.saved / 1024) + "KB）" : "";
            if (extra) { try { toast("整理完成" + extra) } catch (e) {} }
            return r;
          }).catch(function () { return r });
        });
      };
      window.__e11StoreTidy.__slimWrapped = 1;
    }
  } catch (e) {}
})();
