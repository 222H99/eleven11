/* r354：回响键盘遮挡 / 输入行被顶到最上
   现象：不点键盘时正常，一点键盘，输入框那一行跑到屏幕最上，下面一片黑。
   原因：键盘弹起时可视区变矮，但回响层和 iframe 仍然按整屏高度排版；
         浏览器为了让被聚焦的输入框露出来，把整块内容往上推 —— 于是变成“顶上一行、下面黑”。
   做法：盯住 visualViewport，键盘一弹就把层按“真实可视区”重新定位（top 用 offsetTop、height 用可视高度），
         iframe 始终 100%，内部 body 样式一概不碰；键盘收起立刻复原。 */
(function () {
  if (window.__r354) return;
  window.__r354 = 1;

  var TOP = 2147482000;

  function vv() { return window.visualViewport || null }

  function pick() {
    var v = vv(), ih = window.innerHeight || 0, iw = window.innerWidth || 0;
    var h = v ? Math.min(v.height || ih, ih) : ih;
    var w = v ? Math.min(v.width || iw, iw) : iw;
    var top = v ? Math.round(v.offsetTop || 0) : 0;
    var kb = (ih - h) > 140 || top > 40;
    return { h: Math.round(h), w: Math.round(w), top: kb ? top : 0, kb: kb };
  }

  function visible(l) {
    var c = getComputedStyle(l);
    return l.classList.contains("show") || (c.display !== "none" && c.visibility !== "hidden");
  }

  function fit() {
    var l = document.getElementById("tp-echo-layer");
    if (!l || !visible(l)) return;
    var s = pick();
    l.style.setProperty("position", "fixed", "important");
    l.style.setProperty("left", "0", "important");
    l.style.setProperty("right", "auto", "important");
    l.style.setProperty("bottom", "auto", "important");
    l.style.setProperty("top", s.top + "px", "important");
    l.style.setProperty("width", s.w + "px", "important");
    l.style.setProperty("height", s.h + "px", "important");
    l.style.setProperty("z-index", String(TOP), "important");
    l.style.setProperty("overflow", "hidden", "important");
    var f = document.getElementById("tp-echo-frame");
    if (f) {
      f.style.setProperty("width", "100%", "important");
      f.style.setProperty("height", "100%", "important");
      f.style.setProperty("border", "0", "important");
      f.style.setProperty("display", "block", "important");
      try {
        var b = f.contentDocument && f.contentDocument.body;
        if (b) {
          if (b.__r353fixed !== 1) { b.style.overflow = ""; b.__r353fixed = 1 }
          b.style.height = "100%";
        }
      } catch (e) {}
    }
    try { document.body.style.setProperty("--e11-echo-h", s.h + "px"); } catch (e) {}
  }

  var lastKb = null;
  function tick() {
    var s = pick();
    if (s.kb !== lastKb) { lastKb = s.kb; fit() }
    else fit();
  }

  var l = document.getElementById("tp-echo-layer");
  if (l) {
    new MutationObserver(function () { setTimeout(fit, 30); setTimeout(fit, 240) })
      .observe(l, { attributes: true, attributeFilter: ["class", "style"] });
  }

  // iframe 内部的输入框获得/失去焦点时，键盘会在几十毫秒后动，等它动完再算
  function hookFrame() {
    var f = document.getElementById("tp-echo-frame");
    if (!f) return;
    try {
      var d = f.contentDocument;
      if (!d || d.__r354) return;
      d.__r354 = 1;
      d.addEventListener("focusin", function () {
        [80, 240, 520, 900].forEach(function (t) { setTimeout(fit, t) });
      }, true);
      d.addEventListener("focusout", function () {
        [80, 260, 600].forEach(function (t) { setTimeout(fit, t) });
      }, true);
    } catch (e) {}
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", tick);
    window.visualViewport.addEventListener("scroll", tick);
  }
  window.addEventListener("resize", tick);
  window.addEventListener("orientationchange", function () { setTimeout(fit, 320) });
  document.addEventListener("click", function () { setTimeout(fit, 60); setTimeout(fit, 300) }, true);
  setInterval(function () { if (visible(document.getElementById("tp-echo-layer") || document.body)) { hookFrame(); fit() } }, 1200);
  hookFrame();
  window.__e11EchoFit = fit;
})();
