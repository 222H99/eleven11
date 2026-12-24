/* r353：回响界面看不全
   排查结果：#tp-echo-layer 的 z-index 实际只有 1，页面里更高的层（聊天窗、通话浮窗等）会压在上面，
   看起来就是“回响只露出一块”。而且高度靠 auto 撑，iOS 地址栏伸缩时会矮一截，底部被切。
   这里在打开时强制：铺满视口 + 置顶层级 + iframe 100%，并跟随 visualViewport 重算高度。 */
(function () {
  if (window.__r353echo) return;
  window.__r353echo = 1;

  var TOP = 2147482000;

  function fit() {
    var l = document.getElementById("tp-echo-layer");
    if (!l) return;
    var on = l.classList.contains("show") ||
      (getComputedStyle(l).display !== "none" && getComputedStyle(l).visibility !== "hidden");
    if (!on) return;
    var vv = window.visualViewport;
    var h = Math.round((vv ? vv.height : window.innerHeight) || window.innerHeight);
    var w = Math.round((vv ? vv.width : window.innerWidth) || window.innerWidth);
    l.style.setProperty("position", "fixed", "important");
    l.style.setProperty("left", "0", "important");
    l.style.setProperty("top", "0", "important");
    l.style.setProperty("right", "auto", "important");
    l.style.setProperty("bottom", "auto", "important");
    l.style.setProperty("width", w + "px", "important");
    l.style.setProperty("height", h + "px", "important");
    l.style.setProperty("z-index", String(TOP), "important");
    l.style.setProperty("overflow", "hidden", "important");
    var f = document.getElementById("tp-echo-frame");
    if (f) {
      f.style.setProperty("width", "100%", "important");
      f.style.setProperty("height", "100%", "important");
      f.style.setProperty("border", "0", "important");
      f.style.setProperty("display", "block", "important");
      try {
        var d = f.contentDocument, b = d && d.body;
        if (b) { b.style.overflow = "auto"; b.style.webkitOverflowScrolling = "touch"; }
      } catch (e) {}
    }
    try { document.body.style.setProperty("--e11-echo-h", h + "px"); } catch (e) {}
  }

  function loop() { fit(); }
  function start() {
    fit(); setTimeout(fit, 80); setTimeout(fit, 300); setTimeout(fit, 900);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", loop);
      window.visualViewport.addEventListener("scroll", loop);
    }
    window.addEventListener("resize", loop);
    window.addEventListener("orientationchange", function () { setTimeout(fit, 300) });
  }

  var l = document.getElementById("tp-echo-layer");
  if (l) {
    new MutationObserver(function () { start() }).observe(l, { attributes: true, attributeFilter: ["class", "style"] });
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    while (t && t !== document.body) {
      if (t.id === "tp-echo-layer" || (t.closest && t.closest("#tp-echo-layer"))) break;
      t = t.parentNode;
    }
    setTimeout(fit, 60);
  }, true);
  setInterval(fit, 1500);
  window.__e11EchoFit = fit;
})();
