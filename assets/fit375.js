/* r375：所有机型同一套屏幕适配（在 r374 基础上只做“贴合屏幕”，不改变任何交互与视觉）
   要点：
   1) 页面高度严格等于当前可视区：优先 visualViewport（iOS 地址栏收起/展开不派发 resize 也能跟上），
      再用 100dvh 兜底，任何机型都不会出现“顶栏上方、底栏下方空一片”；
   2) app 根节点固定贴住视口四边，内容区自己滚；
   3) 顶部只给刘海/状态栏留 env(safe-area-inset-top)，底部只给 home indicator 留 env(safe-area-inset-bottom)，
      安全区那条用页面底色填满，不露别的颜色。 */
(function () {
  if (window.__fit375) return;
  window.__fit375 = 1;

  var D = document.documentElement;

  function calcH() {
    var vv = window.visualViewport;
    var ih = Math.round(window.innerHeight || 0);
    var vh = vv && vv.height ? Math.round(vv.height) : 0;
    var ae = document.activeElement;
    var typing = !!(ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName || "") || ae.isContentEditable));
    var h = ih;
    if (vh > 200) {
      if (typing) h = Math.min(ih || vh, vh);
      else h = (ih && vh < ih) ? vh : (ih || vh);
    }
    if (!h || h < 300) h = Math.round(window.innerHeight || 0);
    return h;
  }

  function sync() {
    var h = calcH();
    if (!h || h < 300) return h;
    if (window.__fitH === h) return h;
    window.__fitH = h;
    try { window.__e11AppHLast = h } catch (e) {}
    D.style.setProperty("--e11-app-h", h + "px");
    D.style.setProperty("--e11-vh", (h / 100) + "px");
    try { setTimeout(window.__e11ReflowScroll, 60) } catch (e) {}
    return h;
  }
  window.__e11SyncAppH = sync;

  function css() {
    try {
      if (document.getElementById("__fit375css")) return;
      var st = document.createElement("style");
      st.id = "__fit375css";
      st.textContent = [
        ":root{--sat:env(safe-area-inset-top,0px);--sab:env(safe-area-inset-bottom,0px)}",
        "html,body{height:100%;overscroll-behavior-y:none}",
        "#app,#ui-root{position:fixed;left:0;right:0;top:0;bottom:auto;width:100%;height:var(--e11-app-h,100dvh);max-height:100dvh}",
        "@supports not (height:100dvh){#app,#ui-root{height:var(--e11-app-h,100%);max-height:var(--e11-app-h,100%)}}",
        ".topbar,.me-topbar,.ios-nav{padding-top:calc(var(--sat) + 2px)}",
        ".bottombar,#me-dock-wrap{padding-bottom:calc(var(--sab) + 6px)}",
        "body::after{content:'';position:fixed;left:0;right:0;bottom:0;height:var(--sab);background:var(--bg,#fff);pointer-events:none;z-index:0}"
      ].join("\n");
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  function listen() {
    try {
      window.addEventListener("resize", sync, { passive: true });
      window.addEventListener("orientationchange", function () { setTimeout(sync, 250); setTimeout(sync, 700) }, { passive: true });
      window.addEventListener("pageshow", function () { setTimeout(sync, 40) }, { passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", sync, { passive: true });
        window.visualViewport.addEventListener("scroll", sync, { passive: true });
      }
      document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(sync, 60) }, { passive: true });
    } catch (e) {}
  }

  css();
  listen();
  sync();
  [30, 200, 600, 1500, 3000].forEach(function (t) { setTimeout(sync, t) });
  setInterval(function () { if (!document.hidden) sync() }, 1500);
})();
