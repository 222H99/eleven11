/* r322：自动更新
   背景：页面之前只认 {type:'build',ver} 这条消息，而 sw.js 发的是
         {type:'e11-newer',build} —— 类型对不上，页面永远收不到"有新版本"，
         所以不管推多少版，用户那边一直是旧的，必须手动刷新。
   做法：1) 对齐 SW 的消息类型；2) 收到新版后自动重载（保存数据 → 空闲时 reload），
         不再只提示"下次打开生效"；3) 每 10 分钟主动 update()，回前台也查一次；
         4) 同一版本只自动重载一次，避免死循环；输入中/开屏中/编辑中不打断。
*/
(function () {
  if (window.__e11AutoUpdate) return;
  window.__e11AutoUpdate = 1;
  if (!("serviceWorker" in navigator)) return;

  var bootAt = Date.now();
  var K_LAST = "e11.autoupd.last";
  var K_TRIED = "e11.autoupd.tried";

  function curBuild() {
    try { return (document.querySelector('meta[name="app-build"]') || {}).content || "" } catch (e) { return "" }
  }
  function tried(b) {
    try {
      var a = JSON.parse(sessionStorage.getItem(K_TRIED) || "[]");
      return a.indexOf(b) > -1;
    } catch (e) { return false }
  }
  function markTried(b) {
    try {
      var a = JSON.parse(sessionStorage.getItem(K_TRIED) || "[]");
      if (a.indexOf(b) < 0) a.push(b);
      sessionStorage.setItem(K_TRIED, JSON.stringify(a.slice(-6)));
    } catch (e) {}
  }
  function busy() {
    try {
      var a = document.activeElement;
      if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.isContentEditable)) return true;
      if (document.querySelector("#me-page-3.h3-editing,.cp-jiggle,.h3-editing")) return true;
      if (document.getElementById("e11-intro-ov")) return true;
      if (document.body.classList.contains("auth-locked")) return true;
    } catch (e) {}
    return false;
  }
  function whenIdle(fn, n) {
    n = n || 0;
    if (n > 90) return;
    if (busy() || document.hidden) { setTimeout(function () { whenIdle(fn, n + 1) }, 1000); return }
    fn();
  }
  function reloadFor(build) {
    build = String(build || "sw");
    if (tried(build)) return;
    var last = 0;
    try { last = Number(sessionStorage.getItem(K_LAST) || 0) } catch (e) {}
    if (Date.now() - last < 20000) return;
    markTried(build);
    try { sessionStorage.setItem(K_LAST, String(Date.now())) } catch (e) {}
    try { window.__commitSettingsActive && window.__commitSettingsActive() } catch (e) {}
    try { window.__e11PersistNow && window.__e11PersistNow() } catch (e) {}
    try { window.__flushSave && window.__flushSave(!0) } catch (e) {}
    try { save && save() } catch (e) {}
    try { window.__emergencySnapshot && window.__emergencySnapshot() } catch (e) {}
    setTimeout(function () { location.reload() }, 260);
  }

  /* 0) 带版本号注册 SW：GitHub Pages 的 CDN 会把 sw.js 缓存十分钟以上，
        浏览器拿到的永远是旧 SW，于是"怎么推都不更新"。加上 ?v=<build> 后
        每次换版都是新脚本 URL，能立刻绕过缓存装上最新 SW。 */
  try {
    if (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1") {
      var vq = curBuild() || String(Date.now());
      navigator.serviceWorker.register("./sw.js?v=" + encodeURIComponent(vq), { scope: "./", updateViaCache: "none" }).catch(function () {});
    }
  } catch (e) {}

  /* 1) SW 通知：新版本可用 */
  navigator.serviceWorker.addEventListener("message", function (e) {
    var d = e && e.data || {};
    if (d.type !== "e11-newer" && d.type !== "build") return;
    var ver = String(d.build || d.ver || "");
    if (!ver) return;
    var cur = curBuild();
    if (cur && ver === cur) return;
    window.__pendingBuild = ver;
    var fast = Date.now() - bootAt < 10000;
    setTimeout(function () { whenIdle(function () { reloadFor(ver) }) }, fast ? 500 : 1500);
  });

  /* 2) 新 SW 接管（skipWaiting + claim 之后）→ 重载拿新壳；首次安装不重载 */
  var hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (!hadCtrl) { hadCtrl = true; return }
    whenIdle(function () { reloadFor("sw-" + curBuild()) });
  });

  /* 3) 主动检查 + 周期检查 */
  navigator.serviceWorker.ready.then(function (reg) {
    try { reg.update() } catch (e) {}
    setInterval(function () {
      if (document.hidden) return;
      try { reg.update() } catch (e) {}
    }, 10 * 60 * 1000);
    reg.addEventListener("updatefound", function () {
      var w = reg.installing;
      if (!w) return;
      w.addEventListener("statechange", function () {
        if (w.state === "installed" && navigator.serviceWorker.controller) {
          whenIdle(function () { reloadFor("sw-" + curBuild()) });
        }
      });
    });
  }).catch(function () {});

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    try { navigator.serviceWorker.getRegistration().then(function (r) { r && r.update() }) } catch (e) {}
  });
})();
