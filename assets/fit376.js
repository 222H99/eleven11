/* r376：只做"高度贴合屏幕"，不再插手安全区
   上一版给顶栏底栏补了 padding-top/bottom，但站点自己已经用 --safe-top / env(safe-area-inset-*) 处理过，
   于是双层预留，真机上顶栏被顶高、内容往下压，底部就空出一片。这一版把那些覆盖全部去掉，
   只负责一件事：页面高度严格等于当前可视区（visualViewport 优先，100dvh 兜底）。 */
(function () {
  if (window.__fit376) return;
  window.__fit376 = 1;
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
      if (document.getElementById("__fit376css")) return;
      var st = document.createElement("style");
      st.id = "__fit376css";
      st.textContent = [
        "html,body{height:100%;overscroll-behavior-y:none}",
        "#app{height:var(--e11-app-h,100dvh);max-height:100dvh;overflow:hidden}",
        "@supports not (height:100dvh){#app{height:var(--e11-app-h,100%);max-height:var(--e11-app-h,100%)}}"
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

  css(); listen(); sync();
  [30, 200, 600, 1500, 3000].forEach(function (t) { setTimeout(sync, t) });
  setInterval(function () { if (!document.hidden) sync() }, 1500);
})();
