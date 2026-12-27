/* r370：iPhone 上底部空出一片的修法
   根因：页面高度用的是 window.innerHeight，但 iOS Safari 收起/展开地址栏时不一定派发 resize，
   只派发 visualViewport 的 resize，于是 --e11-app-h 卡在旧值：容器比可视区高就裁掉底部，
   比可视区矮就在下面晾出一片空白。这里改成真正跟着 visualViewport 走，并把安全区底色补齐。 */
(function () {
  if (window.__r370) return;
  window.__r370 = 1;

  function typing() {
    var ae = document.activeElement;
    return !!(ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName || "") || ae.isContentEditable));
  }

  function calc() {
    var ih = Math.round(window.innerHeight || 0);
    var vv = window.visualViewport;
    var vh = vv && vv.height ? Math.round(vv.height) : 0;
    var h = ih;
    if (vh > 200) {
      if (typing()) h = Math.min(ih, vh);
      else h = (vh < ih) ? vh : ih;   // 地址栏展开时 vv 更小，用它
    }
    // 原生壳给的高度可信就优先（容差 200，避免键盘态误判）
    try {
      if (window.AndroidUI && window.AndroidUI.vhDp) {
        var a = Math.round(window.AndroidUI.vhDp() || 0);
        if (a > 300 && Math.abs(a - h) < 200) h = a;
      }
    } catch (e) {}
    return (h && h >= 300) ? h : 0;
  }

  function sync() {
    var h = calc();
    if (!h || window.__e11AppHLast === h) return h;
    window.__e11AppHLast = h;
    try { document.documentElement.style.setProperty("--e11-app-h", h + "px") } catch (e) {}
    try { document.documentElement.style.setProperty("--e11-vh", (h / 100) + "px") } catch (e) {}
    try { setTimeout(window.__e11ReflowScroll, 60) } catch (e) {}
    return h;
  }

  window.__e11SyncAppH = sync;

  function listen() {
    try {
      window.addEventListener("resize", sync, { passive: true });
      window.addEventListener("orientationchange", function () { setTimeout(sync, 260); setTimeout(sync, 700) }, { passive: true });
      window.addEventListener("pageshow", function () { setTimeout(sync, 30) }, { passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", sync, { passive: true });
        window.visualViewport.addEventListener("scroll", sync, { passive: true });
      }
      document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(sync, 60) }, { passive: true });
    } catch (e) {}
  }

  // 安全区那条：填页面底色，别在最后露出一条别的颜色
  function css() {
    try {
      if (document.getElementById("__r370css")) return;
      var st = document.createElement("style");
      st.id = "__r370css";
      st.textContent = [
        "html,body{overscroll-behavior-y:none}",
        "body::after{content:'';position:fixed;left:0;right:0;bottom:0;height:env(safe-area-inset-bottom,0px);background:var(--bg,#fff);pointer-events:none;z-index:0}",
        "html body #view-me>.me-scroll{height:calc(var(--e11-app-h,100vh) - 24px)!important;max-height:calc(var(--e11-app-h,100vh) - 24px)!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch}",
        "html body #view-settings{display:flex!important;flex-direction:column!important;height:var(--e11-app-h,100%)!important;overflow:hidden!important}",
        "html body #view-settings>#e11s-home{flex:1 1 auto!important;min-height:0!important;height:auto!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))!important}",
        ".e11s .e11s-home{padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))!important}",
        "html body .e11s .e11s-home{padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))!important}",
        ".set-pages>.set-page{padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}"
      ].join("\n");
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  css();
  listen();
  sync();
  [40, 200, 600, 1500, 3000].forEach(function (t) { setTimeout(sync, t) });
  setInterval(function () { if (!document.hidden) sync() }, 1500);
})();
