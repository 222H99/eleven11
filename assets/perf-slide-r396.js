/* r396：滑动/滚动时的流畅度优化（真机手感）
   症状：中低端安卓（vivo/OPPO 等）上首页横滑、聊天列表滚动发涩、掉帧。
   原因：页面上有十几处 backdrop-filter 磨砂（底栏、卡片、提示条）。滚动时每一帧都要
        重新对背景做一次高斯模糊，低端机只能走软件合成，于是越滑越卡。
   做法：1) 滚动/滑动期间临时把磨砂降级为纯色（去掉 blur，底色与边框都还在，观感几乎不变）；
        2) 手指离开 180ms 后立刻恢复磨砂；
        3) 图片统一改成异步解码（decoding=async），避免大图解码阻塞滚动帧。
   只动渲染，不动任何数据结构与布局尺寸。 */
(function () {
  if (window.__e11SlidePerf) return;
  window.__e11SlidePerf = 1;

  var html = document.documentElement;
  var on = false, timer = null;

  var st = document.createElement("style");
  st.id = "e11-fastfx-css";
  st.textContent =
    "html.e11-fastfx *,html.e11-fastfx *::before,html.e11-fastfx *::after{" +
    "-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
    /* 首页三页各自提升为独立合成层：横滑时浏览器只做图层位移，
       不再整页重绘，这是中低端安卓机上收益最大的一条 */
    "#me-pager>.me-page{transform:translateZ(0);backface-visibility:hidden}" +
    "#me-pager{overscroll-behavior-x:contain}" +
    ".me-scroll,.msg-scroll,.v-body{-webkit-overflow-scrolling:touch}";
  try { (document.head || html).appendChild(st) } catch (e) {}

  function fast() {
    if (on) return;
    on = true;
    try { html.classList.add("e11-fastfx") } catch (e) {}
  }
  function calm() {
    if (!on) return;
    on = false;
    try { html.classList.remove("e11-fastfx") } catch (e) {}
  }
  function bump() {
    fast();
    if (timer) clearTimeout(timer);
    timer = setTimeout(calm, 180);
  }

  /* 所有滚动容器（含首页三页横滑 #me-pager、聊天列表）统一走 capture */
  document.addEventListener("scroll", bump, { passive: true, capture: true });
  document.addEventListener("touchmove", bump, { passive: true });
  document.addEventListener("wheel", bump, { passive: true });

  /* 图片异步解码：大图不再阻塞滚动帧 */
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

  /* 调试开关：__e11SlidePerfOff() 关掉本优化，__e11SlidePerfOn() 恢复 */
  window.__e11SlidePerfOff = function () {
    calm();
    try { document.removeEventListener("scroll", bump, true) } catch (e) {}
    window.__e11SlidePerf = 0;
  };
})();
