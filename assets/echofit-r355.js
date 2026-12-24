/* r355：回响顶部被状态栏压住 + 键盘弹起时被压塌
   1) 顶部：回响是全屏层，内容从 y=0 开始，被手机状态栏/刘海盖住（标题栏那行看不见）。
      在层上加 safe-area 内边距，把内容让到状态栏下面（普通浏览器里 env 为 0，不影响）。
   2) 键盘：回响自身已有 v48 的 visualViewport 键盘适配，外层再缩高度会双重压缩，
      表现为输入那行被顶到最上、下面一片黑。这里撤掉外层压缩，只在整屏下保证铺满；
      内部样式一概不动。 */
(function () {
  if (window.__r355) return;
  window.__r355 = 1;

  var TOP = 2147482000;

  function visible(l) {
    var c = getComputedStyle(l);
    return l.classList.contains("show") || (c.display !== "none" && c.visibility !== "hidden");
  }

  function fit() {
    var l = document.getElementById("tp-echo-layer");
    if (!l || !visible(l)) return;
    var w = window.innerWidth || 0, h = window.innerHeight || 0;
    var v = window.visualViewport;
    /* 只在“键盘没弹”的时候按整屏铺；键盘弹起时保持原尺寸，交给回响自己跟随，
       避免外层压缩 + 内部跟随 = 双重压塌 */
    var kb = !!(v && ((h - v.height) > 140));
    if (!kb && v && v.height > 200) h = Math.max(h, Math.round(v.height));
    l.style.setProperty("position", "fixed", "important");
    l.style.setProperty("left", "0", "important");
    l.style.setProperty("top", "0", "important");
    l.style.setProperty("right", "auto", "important");
    l.style.setProperty("bottom", "auto", "important");
    l.style.setProperty("width", w + "px", "important");
    l.style.setProperty("height", (h || 0) + "px", "important");
    l.style.setProperty("box-sizing", "border-box", "important");
    l.style.setProperty("padding-top", "env(safe-area-inset-top, 0px)", "important");
    l.style.setProperty("padding-bottom", "env(safe-area-inset-bottom, 0px)", "important");
    l.style.setProperty("z-index", String(TOP), "important");
    l.style.setProperty("overflow", "hidden", "important");
    var f = document.getElementById("tp-echo-frame");
    if (f) {
      f.style.setProperty("width", "100%", "important");
      f.style.setProperty("height", "100%", "important");
      f.style.setProperty("border", "0", "important");
      f.style.setProperty("display", "block", "important");
    }
  }

  var l = document.getElementById("tp-echo-layer");
  if (l) {
    new MutationObserver(function () { setTimeout(fit, 30); setTimeout(fit, 260) })
      .observe(l, { attributes: true, attributeFilter: ["class", "style"] });
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", fit);
    window.visualViewport.addEventListener("scroll", fit);
  }
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", function () { setTimeout(fit, 320) });
  document.addEventListener("click", function () { setTimeout(fit, 60) }, true);
  setInterval(fit, 1500);
  window.__e11EchoFit = fit;
})();
