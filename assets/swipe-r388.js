/* r388：横向翻页兜底（个别机型/WebView 手指滑不动）
   症状：某些安卓机、vivo/OPPO 自带浏览器、旧 WebView 里，三页横滑卡在第一页，
        scrollLeft 一直是 0；同页面在 Chrome 里正常。
   原因：这些内核里 overflow:scroll + scroll-snap 被父层 overflow-x:hidden 或
        触摸层抢占，原生横向滚动不响应（程序设 scrollLeft 仍有效）。
   做法：不删任何原生配置，只加一层“检测式兜底”——
       手指横滑时，若发现原生 scrollLeft 完全没动，就由 JS 按 1:1 跟手改 scrollLeft，
       松手吸附到最近整页。原生本来就正常的机型，检测到 scrollLeft 在动就直接退出，绝不插手。 */
(function () {
  if (window.__e11SwipeFix) return;
  window.__e11SwipeFix = 1;

  var pager = null;
  function getPager() {
    if (pager && pager.isConnected) return pager;
    pager = document.getElementById("me-pager");
    return pager;
  }
  function pageW(p) { return p.clientWidth || window.innerWidth || 1 }
  function maxScroll(p) { return Math.max(0, p.scrollWidth - p.clientWidth) }

  var st = null;      // {x,y,sl,nativeMoved,manual,w}
  function onStart(e) {
    var p = getPager();
    if (!p || !e.touches || e.touches.length !== 1) { st = null; return }
    st = { x: e.touches[0].clientX, y: e.touches[0].clientY, sl: p.scrollLeft, moved: 0, manual: false, judged: false, w: pageW(p) };
  }
  function onMove(e) {
    if (!st || !e.touches) return;
    var p = getPager();
    if (!p) return;
    var dx = st.x - e.touches[0].clientX;
    var dy = st.y - e.touches[0].clientY;
    if (Math.abs(dx) < 6 && !st.judged) return;
    if (Math.abs(dx) <= Math.abs(dy) && !st.manual) return;   /* 竖滑交给页面 */
    if (!st.judged) {
      st.judged = true;
      var nat = Math.abs(p.scrollLeft - st.sl) > 4;
      st.manual = !nat;                                       /* 原生没动 → 由我们接管 */
    }
    if (!st.manual) return;
    var target = st.sl + dx;
    if (target < 0) target = target * 0.35;
    if (target > maxScroll(p)) target = maxScroll(p) + (target - maxScroll(p)) * 0.35;
    try { p.scrollLeft = target } catch (e2) {}
    try { e.preventDefault() } catch (e3) {}
  }
  function onEnd() {
    if (!st) return;
    var p = getPager();
    var manual = st.manual, w = st.w || 1, cur = p ? p.scrollLeft : 0, sl0 = st.sl;
    st = null;
    if (!p || !manual) return;
    /* 松手：小于 1/4 页宽就回原位，否则吸附到目标页 */
    var idx = Math.round(cur / w);
    if (Math.abs(cur - sl0) < w * 0.22) idx = Math.round(sl0 / w);
    if (idx < 0) idx = 0;
    var maxIdx = Math.round(maxScroll(p) / w);
    if (idx > maxIdx) idx = maxIdx;
    var dest = idx * w;
    try {
      if ("scrollTo" in p) p.scrollTo({ left: dest, behavior: "smooth" });
      else p.scrollLeft = dest;
    } catch (e) { try { p.scrollLeft = dest } catch (e2) {} }
  }

  document.addEventListener("touchstart", onStart, { passive: true, capture: true });
  document.addEventListener("touchmove", onMove, { passive: false, capture: true });
  document.addEventListener("touchend", onEnd, { passive: true, capture: true });
  document.addEventListener("touchcancel", onEnd, { passive: true, capture: true });

  /* 键盘/程序翻页也保证整页对齐（个别机型 snap 不生效） */
  window.__e11SwipeGo = function (n) {
    var p = getPager(); if (!p) return;
    p.scrollTo ? p.scrollTo({ left: n * pageW(p), behavior: "smooth" }) : (p.scrollLeft = n * pageW(p));
  };
})();
