/* r344：修「作者声明 / 更新公告」点了打不开
   原因：app.css 里 .announce-screen 被一条 display:none!important 永久压住，
        点按钮虽然走了原逻辑，但样式优先级更高，元素始终不出现（visory 也常被父级继承成 hidden）。
   做法：点按钮时用 inline !important 强制显示，关闭时还原；不动原有逻辑。 */
(function () {
  if (window.__e11PanelFix) return;
  window.__e11PanelFix = 1;

  var SHOW = [["display", "flex"], ["visibility", "visible"], ["opacity", "1"], ["pointer-events", "auto"], ["z-index", "100003"]];

  function paint(el) {
    for (var i = 0; i < SHOW.length; i++) {
      try { el.style.setProperty(SHOW[i][0], SHOW[i][1], "important") } catch (e) {}
    }
  }
  /* 打开后原逻辑有可能再把元素关掉（原来的绑定会 reset 类/内联样式），
     所以短时间内补几次，并挂一个观察器当类被摘掉时立刻补回。 */
  function guard(el, ms) {
    var end = Date.now() + ms;
    var mo = null;
    function again() {
      if (!el.classList.contains("show")) return;
      paint(el);
      if (Date.now() < end) setTimeout(again, 70);
      else if (mo) { mo.disconnect(); mo = null }
    }
    try {
      mo = new MutationObserver(function () { if (el.classList.contains("show")) paint(el) });
      mo.observe(el, { attributes: true, attributeFilter: ["class", "style"] });
    } catch (e) {}
    again();
  }
  function show(id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (id === "about-screen") { window.__e11AboutForce = 1; try { window.__aboutDone = 1 } catch (e) {} }
    el.classList.add("show");
    paint(el);
    guard(el, 1500);
    try { el.scrollTop = 0 } catch (e) {}
  }
  function hide(id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (id === "about-screen") window.__e11AboutForce = 0;
    el.classList.remove("show");
    for (var i = 0; i < SHOW.length; i++) {
      try { el.style.removeProperty(SHOW[i][0]) } catch (e) {}
    }
  }
  window.__e11ShowPanel = show;
  window.__e11HidePanel = hide;

  /* 更新公告里的版本号：显示当前 build，避免一直挂着很旧的版本 */
  function stampBuild() {
    try {
      var v = (document.querySelector('meta[name="app-build"]') || {}).content || "";
      var bd = document.getElementById("an-body");
      if (bd && !(bd.textContent || "").trim()) {
        bd.innerHTML = '<p><b>v384r343 / r344</b></p><p>· 修好头像换了不显示（12 个位置全部同步）</p><p>· 照片空框点了有提示，不再没反应</p><p>· 更新公告 / 作者声明可以正常打开了</p><p>· 更新不再因为备份写不进去而中止</p>';
      }
      var el = document.getElementById("an-ver");
      if (v && el && el.textContent.indexOf(v) < 0) {
        el.textContent = el.textContent ? (el.textContent.replace(/v\d+r\d+/i, v)) : ("当前版本 " + v);
      }
    } catch (e) {}
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("#btn-about")) { e.preventDefault(); e.stopPropagation(); show("about-screen"); return; }
    if (t.closest("#btn-announce")) { stampBuild(); e.preventDefault(); e.stopPropagation(); show("announce-screen"); return; }
    if (t.closest("#about-x")) { hide("about-screen"); return; }
    if (t.closest("#an-ok")) { hide("announce-screen"); return; }
    /* 点遮罩空白处关闭 */
    if (t.id === "about-screen") { hide("about-screen"); return; }
    if (t.id === "announce-screen") { hide("announce-screen"); return; }
  }, true);

  /* 首次进入时把公告版本号对齐，并保证公告不再自动弹 */
  setTimeout(function () { try { hide("announce-screen") } catch (e) {} stampBuild() }, 1500);
})();
