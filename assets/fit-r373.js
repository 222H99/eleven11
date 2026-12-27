/* r373：屏幕自适应（顶栏贴顶、底栏贴底，不留空白）+ 点击兜底 + 旧 PWA 强制更新 */
(function () {
  if (window.__fit373) return;
  window.__fit373 = 1;

  var D = document.documentElement;

  /* ---------- 1. 高度严格跟着可视区（iOS 地址栏展开/收起不派发 resize 也跟得上） ---------- */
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
    if (!h || h < 300 || window.__fitH === h) return h;
    window.__fitH = h;
    try { window.__e11AppHLast = h } catch (e) {}
    D.style.setProperty("--e11-app-h", h + "px");
    D.style.setProperty("--e11-vh", (h / 100) + "px");
    D.style.setProperty("--e11-vv-h", h + "px");
    try { setTimeout(window.__e11ReflowScroll, 60) } catch (e) {}
    return h;
  }
  window.__e11SyncAppH = sync;

  function listen() {
    try {
      window.addEventListener("resize", sync, { passive: true });
      window.addEventListener("orientationchange", function () { setTimeout(sync, 260); setTimeout(sync, 700) }, { passive: true });
      window.addEventListener("pageshow", function () { setTimeout(sync, 40) }, { passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", sync, { passive: true });
        window.visualViewport.addEventListener("scroll", sync, { passive: true });
      }
      document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(sync, 60) }, { passive: true });
    } catch (e) {}
  }

  /* ---------- 2. 样式：贴边、安全区、装饰层不拦截点击 ---------- */
  function css() {
    try {
      if (document.getElementById("__fit373css")) return;
      var st = document.createElement("style");
      st.id = "__fit373css";
      st.textContent = [
        "html,body{height:100%!important;overflow:hidden!important;overscroll-behavior:none}",
        "#app,#ui-root{position:fixed!important;left:0!important;right:0!important;top:0!important;bottom:auto!important;width:100%!important;height:var(--e11-app-h,100dvh)!important;max-height:100dvh!important}",
        "@supports not (height:100dvh){#app,#ui-root{height:var(--e11-app-h,100%)!important;max-height:var(--e11-app-h,100%)!important}}",
        ":root{--sab:env(safe-area-inset-bottom,0px);--sat:env(safe-area-inset-top,0px)}",
        /* 顶栏贴顶，刘海区留出来 */
        ".topbar,.e11s-head,.ios-nav,.me-topbar{padding-top:calc(var(--sat) + 4px)!important}",
        /* 底栏贴底，home indicator 区留出来 */
        ".bottombar,#me-dock-wrap{padding-bottom:calc(var(--sab) + 6px)!important}",
        /* 纯装饰背景层不再吃点击 */
        ".me-bg,.feed-bg,.chat-bg,.home-bg,.page-bg,.wallpaper,.bg-layer{pointer-events:none!important}",
        /* 顶栏底栏压在内容之上，避免被滚动区盖住点不动 */
        ".topbar,.bottombar,.e11s-head,.ios-nav{z-index:60!important}",
        /* 安全区那条用页面底色，别露别的颜色 */
        "body::after{content:'';position:fixed;left:0;right:0;bottom:0;height:var(--sab);background:var(--bg,#fff);pointer-events:none;z-index:0}"
      ].join("\n");
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  /* ---------- 3. 旧 PWA 也要更新：主动问 SW + 比对 ver.json，必要时注销重装 ---------- */
  function curBuild() {
    try { var m = document.querySelector('meta[name="app-build"]'); if (m && m.content) return m.content } catch (e) {}
    try { return window.__E11_BUILD || "" } catch (e) {}
    return "";
  }
  function numOf(s) { var m = /r(\d+)/i.exec(String(s || "")); return m ? Number(m[1]) : -1 }

  var busy = false;
  function askSW() {
    try {
      if (!navigator.serviceWorker) return;
      var c = navigator.serviceWorker.controller;
      if (c) { c.postMessage({ type: "e11-check" }); c.postMessage({ type: "e11-refresh-shell" }) }
      navigator.serviceWorker.getRegistration && navigator.serviceWorker.getRegistration().then(function (r) {
        if (r && r.update) r.update().catch(function () {});
      });
    } catch (e) {}
  }

  function checkUpdate(force) {
    if (busy || document.hidden) return;
    var cur = curBuild();
    if (!cur) return;
    busy = true;
    fetch("ver.json?t=" + Date.now().toString(36), { cache: "no-store" })
      .then(function (r) { return r.text() })
      .then(function (txt) {
        var b = "";
        try { b = String(JSON.parse(txt).build || "") } catch (e) {
          var m = /v\d+r\d+[a-z0-9]*/.exec(String(txt || "")); b = m ? m[0] : "";
        }
        if (!b || b === cur) return;
        var n1 = numOf(b), n2 = numOf(cur);
        if (!(n1 > n2 || (n1 < 0 && b !== cur))) return;

        var key = "__up_" + b, went = 0;
        try { went = Number(sessionStorage.getItem(key) || 0) } catch (e) {}

        if (went >= 1 || force) {
          // 跳过一次还是旧版：旧 SW 把入口缓存死了。注销所有 SW + 清壳缓存，再跳，必定走网络
          try { sessionStorage.removeItem(key) } catch (e) {}
          var go = function () { location.replace("index.html?u=" + Date.now().toString(36)) };
          try {
            var jobs = [];
            if (window.caches && caches.keys) jobs.push(caches.keys().then(function (ks) {
              return Promise.all(ks.filter(function (k) { return k.indexOf("e11-shell-") === 0 }).map(function (k) { return caches.delete(k) }));
            }));
            if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
              jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
                return Promise.all(rs.map(function (r) { return r.unregister().catch(function () {}) }));
              }));
            }
            if (jobs.length) { Promise.all(jobs).then(go, go); return }
          } catch (e) {}
          go();
          return;
        }

        try { sessionStorage.setItem(key, "1") } catch (e) {}
        askSW();
        location.replace("index.html?u=" + encodeURIComponent(b));
      })
      .catch(function () {})
      .then(function () { busy = false });
  }

  css();
  listen();
  sync();
  [30, 200, 600, 1500, 3000].forEach(function (t) { setTimeout(sync, t) });
  setInterval(function () { if (!document.hidden) sync() }, 1500);

  try {
    if ("serviceWorker" in navigator) {
      setTimeout(askSW, 1200);
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        // 新 SW 接管：只在一次会话里跳一次，避免循环
        try { if (sessionStorage.getItem("__swReload")) return; sessionStorage.setItem("__swReload", "1") } catch (e) {}
        setTimeout(function () { try { location.reload() } catch (e) {} }, 300);
      });
    }
  } catch (e) {}

  setTimeout(function () { checkUpdate(false) }, 2000);
  setTimeout(function () { checkUpdate(false) }, 8000);
  try {
    document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(function () { checkUpdate(false) }, 900) }, { passive: true });
    window.addEventListener("online", function () { setTimeout(function () { checkUpdate(false) }, 600) }, { passive: true });
  } catch (e) {}
  setInterval(function () { checkUpdate(false) }, 60000);
})();
