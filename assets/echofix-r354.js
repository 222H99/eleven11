/* r354：回响聊天窗“与 TA 聊天中”那一行不在
   实测：聊天窗打开时 .qq-titlebar 的 flex-basis 是 26px 但实际 rect 高度可能是 0，
   被上层挤压/被遮挡后就等于“标题行没有”。
   这里低频自检：一旦聊天窗显示，标题行必须≥26px、visible、且层级压住内部内容；
   顺带把窗口夹进视口，避免顶部/底部被切。 */
(function () {
  if (window.__r354) return;
  window.__r354 = 1;

  function fix() {
    var l = document.getElementById("tp-echo-layer");
    if (!l) return;
    var lc = getComputedStyle(l);
    if (lc.display === "none" || lc.visibility === "hidden") return;
    var f = document.getElementById("tp-echo-frame");
    if (!f) return;
    var d = null;
    try { d = f.contentDocument } catch (e) { return }
    if (!d || !d.body) return;

    var ov = d.querySelector(".tw-overlay");
    if (ov) {
      var oc = getComputedStyle(ov);
      if (oc.display !== "none" && oc.visibility !== "hidden") {
        var vh = d.documentElement.clientHeight || f.clientHeight || window.innerHeight;
        var ow = d.documentElement.clientWidth || f.clientWidth || window.innerWidth;
        var r0 = ov.getBoundingClientRect();
        if (r0.top < -1) { ov.style.setProperty("top", "0", "important"); ov.style.setProperty("margin-top", "0", "important") }
        if (r0.height > vh + 1 || r0.bottom > vh + 1) {
          ov.style.setProperty("height", vh + "px", "important");
          ov.style.setProperty("max-height", vh + "px", "important");
        }
        if (r0.width > ow + 1) { ov.style.setProperty("width", ow + "px", "important"); ov.style.setProperty("max-width", ow + "px", "important") }
      }
    }

    var tb = d.querySelector(".qq-titlebar");
    if (!tb) return;
    var r = tb.getBoundingClientRect();
    var cs = getComputedStyle(tb);
    var bad = r.height < 20 || r.bottom < 2 || cs.visibility === "hidden" || Number(cs.opacity) < 0.2;
    if (bad) {
      tb.style.setProperty("display", "flex", "important");
      tb.style.setProperty("flex", "0 0 26px", "important");
      tb.style.setProperty("min-height", "26px", "important");
      tb.style.setProperty("height", "26px", "important");
      tb.style.setProperty("position", "relative", "important");
      tb.style.setProperty("z-index", "99", "important");
      tb.style.setProperty("visibility", "visible", "important");
      tb.style.setProperty("opacity", "1", "important");
      tb.style.setProperty("overflow", "visible", "important");
      var part = tb.parentElement;
      if (part && getComputedStyle(part).display === "none") {
        part.style.setProperty("display", "flex", "important");
        part.style.setProperty("flex-direction", "column", "important");
      }
    }
    var title = d.getElementById("qq-tb-title");
    if (title && !String(title.textContent || "").trim()) title.textContent = "与 TA 聊天中";
  }

  setInterval(fix, 1200);
  window.__e11EchoInnerFix = fix;
})();
