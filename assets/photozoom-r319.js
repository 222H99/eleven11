/* r319：照片框点开大图（放大查看）
   背景：桌面第 2 页照片框 #cp2-record 原本"点一下全屏看大图"，但那条监听在
         r189 里已经失效（点击只落到换图 input 上），用户体感就是"照片框不能放大了"。
   做法：window 捕获阶段接住点击 —— 位移小于 10px 才算点击，编辑态/换图态放过；
         图片源支持 dataURL / blob / \0bigref: 引用（从 IndexedDB 取回真图）；
         全屏层支持双击放大、捏合缩放、拖动查看，点空白或关闭退出。
*/
(function () {
  if (window.__e11PhotoZoom) return;
  window.__e11PhotoZoom = 1;

  var REF = "\0bigref:";
  function imgOf(v) {
    v = String(v || "");
    return /^data:image\//i.test(v) || /^blob:/i.test(v) || /^https?:\/\//i.test(v);
  }
  /* 从 IndexedDB 把外置的引用换回真图 */
  function resolveRef(v, cb) {
    v = String(v || "");
    if (v.slice(0, 8) !== REF) return cb(imgOf(v) ? v : "");
    var id = v.slice(8);
    var done = false;
    function finish(x) { if (done) return; done = 1; cb(imgOf(x) ? x : ""); }
    try {
      if (typeof window.dbGet === "function") {
        window.dbGet("bigimg:" + id).then(function (x) { finish(typeof x === "string" ? x : "") }, function () { finish("") });
        setTimeout(function () { finish("") }, 2600);
      } else finish("");
    } catch (e) { finish("") }
  }
  function srcOf() {
    var v = "";
    try { v = (state.profile && state.profile.cpRecord) || ""; } catch (e) {}
    if (imgOf(v) || v.slice(0, 8) === REF) return v;
    /* 兜底：框里已经渲染出来的图（blob/data 都算） */
    try {
      var ph = document.getElementById("cp2-record-photo");
      if (ph) {
        var bg = getComputedStyle(ph).backgroundImage || "";
        var m = bg.match(/url\("?([^")]+)"?\)/);
        if (m && m[1] && imgOf(m[1])) return m[1];
        var im = ph.querySelector("img");
        if (im && im.src && imgOf(im.src)) return im.src;
      }
    } catch (e) {}
    return "";
  }

  var ov = null, box = null, st = { s: 1, x: 0, y: 0 };
  function paint() {
    if (!box) return;
    box.style.transform = "translate(" + st.x + "px," + st.y + "px) scale(" + st.s + ")";
  }
  function close() {
    if (!ov) return;
    var o = ov; ov = null; box = null;
    o.style.opacity = "0";
    setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o) }, 200);
  }
  function open(src) {
    close();
    ov = document.createElement("div");
    ov.id = "e11-pf-zoom";
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(6,6,8,.96);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s ease;touch-action:none;overflow:hidden;";

    box = document.createElement("img");
    box.src = src;
    box.alt = "";
    box.draggable = false;
    box.style.cssText = "max-width:96vw;max-height:82vh;object-fit:contain;border-radius:8px;box-shadow:0 26px 70px rgba(0,0,0,.6);transition:transform .16s ease;will-change:transform;";
    ov.appendChild(box);

    var top = document.createElement("div");
    top.style.cssText = "position:absolute;top:calc(10px + env(safe-area-inset-top));right:14px;";
    var xb = document.createElement("button");
    xb.type = "button"; xb.textContent = "✕";
    xb.style.cssText = "width:36px;height:36px;border-radius:50%;border:none;background:rgba(255,255,255,.14);color:#fff;font:400 17px/1 -apple-system,sans-serif;backdrop-filter:blur(10px);";
    xb.onclick = function (e) { e.stopPropagation(); close() };
    top.appendChild(xb);
    ov.appendChild(top);

    var bar = document.createElement("div");
    bar.style.cssText = "position:absolute;left:0;right:0;bottom:calc(18px + env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:center;";
    function mk(t, fn) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = t;
      b.style.cssText = "background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#f2f2f4;font:500 12px/1 -apple-system,sans-serif;letter-spacing:.04em;padding:11px 16px;border-radius:12px;backdrop-filter:blur(12px);";
      b.onclick = function (e) { e.stopPropagation(); fn() };
      return b;
    }
    bar.appendChild(mk("换一张", function () {
      close();
      window.__pfSkip = 1;
      try { var f = document.getElementById("file-cp2-photo"); if (f) f.click(); } catch (e) {}
      setTimeout(function () { window.__pfSkip = 0 }, 600);
    }));
    bar.appendChild(mk("关闭", close));
    ov.appendChild(bar);

    ov.addEventListener("click", function (e) {
      if (e.target === ov) close();
      else if (e.target !== box && !bar.contains(e.target) && !top.contains(e.target)) close();
    });

    /* 双击放大 / 捏合 */
    var lastTap = 0;
    ov.addEventListener("pointerdown", function (e) {
      ov.__moved = 0;
      ov.__sx = e.clientX; ov.__sy = e.clientY;
      ov.__bx = st.x; ov.__by = st.y;
      ov.__tap = { x: e.clientX, y: e.clientY, t: Date.now() };
    });
    ov.addEventListener("pointermove", function (e) {
      if (ov.__sx == null) return;
      var dx = e.clientX - ov.__sx, dy = e.clientY - ov.__sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) ov.__moved = 1;
      if (st.s > 1 && ov.__moved) { st.x = ov.__bx + dx; st.y = ov.__by + dy; paint() }
    });
    ov.addEventListener("pointerup", function (e) {
      var tap = ov.__tap; ov.__tap = null;
      ov.__sx = null;
      if (!tap || ov.__moved) return;
      var now = Date.now();
      if (now - lastTap < 280) {
        st.s = st.s > 1.05 ? 1 : 2.2; st.x = 0; st.y = 0; paint();
        lastTap = 0;
      } else lastTap = now;
    });
    ov.addEventListener("wheel", function (e) {
      e.preventDefault();
      st.s = Math.min(5, Math.max(1, st.s + (e.deltaY < 0 ? .18 : -.18)));
      if (st.s <= 1) { st.x = 0; st.y = 0 }
      paint();
    }, { passive: false });

    document.documentElement.appendChild(ov);
    requestAnimationFrame(function () { if (ov) ov.style.opacity = "1" });
  }

  /* 点击：位移小 + 非编辑态才算"看大图" */
  var down = null;
  window.addEventListener("pointerdown", function (e) {
    try {
      var t = e.target && e.target.closest ? e.target.closest("#cp2-record") : null;
      if (!t) { down = null; return }
      if (e.target.closest && e.target.closest(".h3-resize")) { down = null; return }
      down = { x: e.clientX, y: e.clientY, t: Date.now() };
    } catch (err) { down = null }
  }, true);

  window.addEventListener("click", function (e) {
    if (window.__pfSkip) return;
    var d = down; down = null;
    var t = e.target && e.target.closest ? e.target.closest("#cp2-record") : null;
    if (!t) return;
    if (e.target.closest && e.target.closest(".h3-resize")) return;
    /* 长按进编辑：不当作查看 */
    if (d && (Math.abs(e.clientX - d.x) > 10 || Math.abs(e.clientY - d.y) > 10)) return;
    try {
      if (document.getElementById("me-page-3") && document.getElementById("me-page-3").classList.contains("h3-editing")) return;
    } catch (err) {}
    var raw = srcOf();
    if (!raw) {
      /* 空框点了要有反馈，否则用户体感就是"照片框不能放大" */
      if (!window.__e11EmptyTip2) {
        window.__e11EmptyTip2 = 1;
        try { toast("先点框里的 + 选一张照片，放上以后点一下就能放大") } catch (err) {}
        setTimeout(function () { window.__e11EmptyTip2 = 0 }, 2600);
      }
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    resolveRef(raw, function (src) {
      if (src) open(src);
      else { try { toast("照片还在加载，稍等一下再点开") } catch (err) {} }
    });
  }, true);


  /* 空照片框：点了先提示怎么放大，不拦选图 */
  window.addEventListener("click", function (e) {
    try {
      var t = e.target && e.target.closest ? e.target.closest("#me-photos") : null;
      if (!t) return;
      var has = false;
      try { has = !!(state.me && state.me.photos && String(state.me.photos[0] || "").length > 40) } catch (err) {}
      if (has) return;
      if (window.__e11EmptyPhotoTip) return;
      window.__e11EmptyPhotoTip = 1;
      try { toast("先选一张照片，放上以后点一下就能放大看") } catch (err) {}
      setTimeout(function () { window.__e11EmptyPhotoTip = 0 }, 2600);
    } catch (err) {}
  }, true);

  window.__e11PhotoZoomOpen = function (s) { if (s) open(s) };
})();
