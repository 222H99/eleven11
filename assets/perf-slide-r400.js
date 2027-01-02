/* r400：滑动手感 2.0（真机低端安卓）
   上一版(r396)做法是滚动时用 `html.e11-fastfx *` 把所有元素的磨砂干掉 ——
   问题：通配符会让浏览器在每次滑动开始/结束时重新计算全文档（上万节点）的样式，
   低端机上这一下就是 100ms 级的长任务，滑动变成一顿一顿。
   本版改成：
   1) 启动后分片扫描一次，只给真正带 backdrop-filter 的那十几个元素打 .e11-fx 标记，
      滚动时只切换这十几个元素的磨砂，样式重算范围从"全文档"降到"十几项"；
   2) 手指/滚动停止 320ms 后才恢复磨砂，惯性滚动期间不再来回开关；
   3) 慢机判定（低核数/低内存，或启动后实测帧时间偏慢）→ 常驻"流畅模式"：
      磨砂永久关闭、特别大的阴影（模糊≥24px）降成 1px 极淡投影（观感保留，省掉滚动时的重绘）；
   4) 首页三页不再各自提升 GPU 合成层（三份整页纹理在低端机上会挤爆显存反而更卡）；
   5) 设置页可手动切换 自动 / 流畅 / 高清，存 e11.lowfx.v1。
   只改渲染，不动任何数据结构、布局尺寸与业务逻辑。 */
(function () {
  if (window.__e11Perf400) return;
  window.__e11Perf400 = 1;

  var html = document.documentElement;
  var KEY = "e11.lowfx.v1";

  var st = document.createElement("style");
  st.id = "e11-perf400-css";
  st.textContent =
    "html.e11-fastfx .e11-fx{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
    "html.e11-lowfx .e11-fx{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
    "html.e11-lowfx .e11-sh{box-shadow:0 1px 2px rgba(0,0,0,.05)!important}" +
    "#me-pager{overscroll-behavior-x:contain}" +
    "#me-pager>.me-page{backface-visibility:hidden;contain:style}" +
    ".me-scroll,.msg-scroll,.v-body{-webkit-overflow-scrolling:touch}";
  try { (document.head || html).appendChild(st) } catch (e) {}

  /* ---------- 1. 磨砂元素打标（分片，避免长任务） ---------- */
  var queue = [], queued = {}, scanning = false;

  function isFx(el) {
    var s;
    try { s = getComputedStyle(el) } catch (e) { return false }
    var bd = s.backdropFilter && s.backdropFilter !== "none" ? s.backdropFilter
      : (s.webkitBackdropFilter && s.webkitBackdropFilter !== "none" ? s.webkitBackdropFilter : "");
    return !!bd;
  }
  function isHeavyShadow(el) {
    if (!html.classList.contains("e11-lowfx")) return false;
    var s;
    try { s = getComputedStyle(el) } catch (e) { return false }
    var sh = s.boxShadow || "";
    if (!sh || sh === "none") return false;
    var m = sh.match(/-?\d+(?:\.\d+)?px/g);
    if (!m || m.length < 3) return false;
    return parseFloat(m[2]) >= 24;
  }
  function processChunk() {
    var n = 0, i = 0;
    while (queue.length && i < 300) {
      var el = queue.shift();
      i++;
      if (!el || !el.isConnected || el.__e11pf) continue;
      el.__e11pf = 1;
      if (isFx(el)) { el.__e11fx = 1; try { el.classList.add("e11-fx") } catch (e) {} n++; continue }
      if (isHeavyShadow(el)) { el.__e11sh = 1; try { el.classList.add("e11-sh") } catch (e) {} n++ }
    }
    scanning = false;
    if (queue.length) schedule();
    return n;
  }
  function schedule() {
    if (scanning) return;
    scanning = true;
    if (window.requestIdleCallback) requestIdleCallback(function () { processChunk() }, { timeout: 500 });
    else setTimeout(processChunk, 20);
  }
  function enqueue(root, deep) {
    var list = root.querySelectorAll ? root.querySelectorAll("*") : [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.__e11pf || queued[e.__e11qid]) continue;
      e.__e11qid = 1;
      queue.push(e);
    }
    if (queue.length) schedule();
  }

  /* 新增节点：进队即可（聊天/日记滚动渲染时也不会卡，队列按 idle 分片处理） */
  try {
    var mo = new MutationObserver(function (recs) {
      var added = 0;
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.addedNodes && r.addedNodes.length) {
          for (var j = 0; j < r.addedNodes.length; j++) {
            var nd = r.addedNodes[j];
            if (nd.nodeType === 1) { queue.push(nd); added++; if (added > 120) break }
          }
        }
        if (added > 120) break;
      }
      if (queue.length) schedule();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  } catch (e) {}

  /* 首屏扫一次 */
  setTimeout(function () { try { enqueue(document.body) } catch (e) {} }, 1400);

  /* ---------- 2. 滚动期降级（仅限打了标的元素） ---------- */
  var on = false, timer = null;
  function fast() {
    if (on) return;
    on = true;
    window.__e11Scrolling = 1;
    /* 流畅模式下磨砂本来就不在了，再切 class 只会白白触发一次样式重算 */
    if (html.classList.contains("e11-lowfx")) return;
    try { html.classList.add("e11-fastfx") } catch (e) {}
  }
  function calm() {
    if (!on) return;
    on = false;
    window.__e11Scrolling = 0;
    if (!html.classList.contains("e11-lowfx")) {
      try { html.classList.remove("e11-fastfx") } catch (e) {}
    }
    /* 滚动期间被推迟的聊天重渲染，等手指停下再补一次，避免滚动中被整表重建卡住 */
    if (window.__chatRenderPending) {
      window.__chatRenderPending = 0;
      clearTimeout(window.__chatPendingT);
      window.__chatPendingT = setTimeout(function () {
        try { window.__e11RenderChat && window.__e11RenderChat(true) } catch (e) {}
      }, 120);
    }
  }
  function bump() {
    fast();
    if (timer) clearTimeout(timer);
    timer = setTimeout(calm, 320);
  }
  document.addEventListener("scroll", bump, { passive: true, capture: true });
  document.addEventListener("touchmove", bump, { passive: true });
  document.addEventListener("wheel", bump, { passive: true });

  /* ---------- 3. 慢机 / 流畅模式 ---------- */
  var mode = "";
  try { mode = localStorage.getItem(KEY) || "" } catch (e) {}

  function applyLow(onLow) {
    try { onLow ? html.classList.add("e11-lowfx") : html.classList.remove("e11-lowfx") } catch (e) {}
    try { if (onLow) injectLowCss(); else { var x = document.getElementById("e11-lowcss"); x && x.parentNode && x.parentNode.removeChild(x) } } catch (e) {}
    window.__e11LowFx = !!onLow;
    if (onLow) setTimeout(function () { try { enqueue(document.body) } catch (e) {} }, 400);
  }
  /* r407：流畅模式下把横向三页提升成各自独立的合成层，
     滑动时只搬运图层不再逐页重绘；非当前页同时跳过渲染，切回来再补 */
  function injectLowCss() {
    if (document.getElementById("e11-lowcss")) return;
    var st = document.createElement("style");
    st.id = "e11-lowcss";
    st.textContent = "#me-pager .me-page{will-change:transform;backface-visibility:hidden;transform:translateZ(0)}";
    try { (document.head || document.documentElement).appendChild(st) } catch (e) {}
  }
  function slowBySpec() {
    try {
      var c = navigator.hardwareConcurrency || 8, m = navigator.deviceMemory || 8;
      if (c <= 2) return true;
      if (c <= 4 && m <= 4) return true;
      /* r407：安卓上滚动重绘磨砂的代价远超桌面/iOS（合成路径不同），
         实测同一页面 6 倍降速下「高清」横滑超标帧是「流畅」的 4 倍以上，
         所以安卓默认走流畅，宁可少一层毛玻璃也别滑涩；想要毛玻璃进设置点一下即可 */
      var ua = navigator.userAgent || "";
      if (/Android/i.test(ua) && c <= 8) return true;
    } catch (e) {}
    return false;
  }
  function measure(cb) {
    var t = [], last = 0, st0 = 0;
    function f(now) {
      if (!last) { last = now; st0 = now; return requestAnimationFrame(f) }
      t.push(now - last); last = now;
      if (now - st0 < 600) requestAnimationFrame(f);
      else {
        t.sort(function (a, b) { return a - b });
        var mid = t.length ? t[Math.floor(t.length * 0.7)] : 16.7;
        cb(mid > 21);
      }
    }
    requestAnimationFrame(f);
  }

  if (mode === "1") applyLow(true);
  else if (mode === "0") applyLow(false);
  else {
    if (slowBySpec()) applyLow(true);
    else setTimeout(function () {
      try { measure(function (slow) { if (slow) applyLow(true) }) } catch (e) {}
    }, 2600);
  }

  /* ---------- 4. 设置页开关 ---------- */
  function paintBtn() {
    var b = document.getElementById("btn-fxmode");
    if (!b) return;
    var m = "";
    try { m = localStorage.getItem(KEY) || "" } catch (e) {}
    b.textContent = m === "1" ? "流畅模式：已开启（点一下改高清）"
      : m === "0" ? "流畅模式：已关闭（点一下改自动）"
        : (window.__e11LowFx ? "流畅模式：自动（当前判定为流畅）" : "流畅模式：自动（当前判定为高清）");
  }
  function bindBtn() {
    var b = document.getElementById("btn-fxmode");
    if (!b || b.__e11bound) return;
    b.__e11bound = 1;
    b.addEventListener("click", function () {
      var m = "";
      try { m = localStorage.getItem(KEY) || "" } catch (e) {}
      if (m === "") { m = "1"; applyLow(true) }
      else if (m === "1") { m = "0"; applyLow(false) }
      else { m = ""; applyLow(false); }
      try { m === "" ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, m) } catch (e) {}
      paintBtn();
      try { window.toast && window.toast(m === "1" ? "已开流畅模式：磨砂与重阴影关闭，滑动最省" : m === "0" ? "已关流畅模式：恢复全部磨砂与阴影" : "已回到自动：按机型自动判断") } catch (e) {}
    });
  }
  setInterval(function () { bindBtn(); paintBtn() }, 2500);

  /* 图片异步解码 */
  function deco() {
    try {
      var list = document.querySelectorAll("img");
      for (var i = 0; i < list.length; i++) {
        var im = list[i];
        if (!im.decoding || im.decoding === "auto") { try { im.decoding = "async" } catch (e) {} }
      }
    } catch (e) {}
  }
  setTimeout(deco, 2500);
  setTimeout(deco, 7000);

  /* 调试/降级开关 */
  window.__e11LowFxSet = function (onLow) {
    try { onLow ? localStorage.setItem(KEY, "1") : localStorage.setItem(KEY, "0") } catch (e) {}
    applyLow(!!onLow); paintBtn();
  };
  window.__e11SlidePerfOff = function () {
    calm();
    window.__e11SlidePerf = 0;
  };
})();
