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

  /* r329：构建号两边格式不一样 —— 页面 meta 是 "v384r328"，
     sw.js / ver.json 是 "2026-12-24v384r328"。直接 !== 比较永远不相等，
     于是每次 SW 通报都被当成"有新版本"，这就是"一直重载但版本没变"的真凶。 */
  /* r333：只比"不相等"是不够的。ver.json 在 CDN 上会滞后，返回比页面更旧的版本，
     被当成"有新版本" → 页面重载 → 还是同一版 → 再判 → 无限自己重载。
     必须只认"更高"的版本号。 */
  function cmp(a, b) {
    function parts(x) {
      try { return (norm(x).match(/\d+/g) || []).map(Number) } catch (e) { return [] }
    }
    var p = parts(a), q = parts(b);
    for (var i = 0; i < Math.max(p.length, q.length); i++) {
      var x = p[i] || 0, y = q[i] || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  }
  function isNewer(v, cur) { return !!v && !!cur && cmp(v, cur) > 0 }

  function norm(b) {
    var m = String(b || "").match(/v\d+r\d+[a-z0-9]*/i);
    return m ? m[0].toLowerCase() : String(b || "").toLowerCase();
  }
  function curBuild() {
    try { return (document.querySelector('meta[name="app-build"]') || {}).content || "" } catch (e) { return "" }
  }
  function tried(b) {
    b = norm(b);
    try {
      var a = JSON.parse(sessionStorage.getItem(K_TRIED) || "[]");
      return a.indexOf(b) > -1;
    } catch (e) { return false }
  }
  function markTried(b) {
    b = norm(b);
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
  var K_COUNT = "e11.autoupd.count";
  function countUp() {
    try {
      var n = Number(sessionStorage.getItem(K_COUNT) || 0) + 1;
      sessionStorage.setItem(K_COUNT, String(n));
      return n;
    } catch (e) { return 1 }
  }
  /* r330：普通 location.reload() 会被 SW/HTTP 缓存原样吐出旧 HTML —— 这就是
     "提示了新版、切后台回来还是旧的"。加随机 query 强制走网络。 */
  /* r348：跳之前先把 Service Worker 注销、把 e11 的缓存删掉。
     否则老 SW 会拿缓存里的旧 index.html 再顶回来 —— 那就是「跳了还是旧版」的真因。 */
  function hardGo() {
    var done = false;
    function go() {
      if (done) return; done = 1;
      try {
        var base = location.pathname.replace(/index\.html$/i, "");
        if (!/\/$/.test(base)) base += "/";
        location.replace(base + "?_u=" + Date.now().toString(36));
      } catch (e) { try { location.reload() } catch (_) {} }
    }
    try {
      var jobs = [];
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { try { return r.unregister() } catch (e) { return 0 } }));
        }).catch(function () {}));
      }
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all(ks.filter(function (k) { return /e11/i.test(k) }).map(function (k) { return caches.delete(k) }));
        }).catch(function () {}));
      }
      Promise.all(jobs).then(go, go);
    } catch (e) {}
    setTimeout(go, 1500);
  }
  window.__e11HardUpdate = hardGo;

  function reloadFor(build, force) {
    build = String(build || "sw");
    if (!force && tried(build)) return;
    var last = 0;
    try { last = Number(sessionStorage.getItem(K_LAST) || 0) } catch (e) {}
    /* r327：60 秒内不重复，且同一个会话里最多自动重载 2 次 ——
       之前只拦 20 秒，SW 一重新激活就被踢一次，看着就是"时不时重载"。 */
    if (!force && Date.now() - last < 60000) return;
    var cnt = 0;
    try { cnt = Number(sessionStorage.getItem(K_COUNT) || 0) } catch (e) {}
    if (!force && cnt >= 2) return;
    markTried(build);
    try {
      var k = "e11.jump." + norm(build);
      var prev = Number(localStorage.getItem(k) || 0);
      if (!force && prev && Date.now() - prev < 600000) return;   /* 同一版本 10 分钟内不再跳 */
      localStorage.setItem(k, String(Date.now()));
    } catch (e) {}
    countUp();
    try { sessionStorage.setItem(K_LAST, String(Date.now())) } catch (e) {}
    try { window.__commitSettingsActive && window.__commitSettingsActive() } catch (e) {}
    try { window.__e11PersistNow && window.__e11PersistNow() } catch (e) {}
    try { window.__flushSave && window.__flushSave(!0) } catch (e) {}
    try { save && save() } catch (e) {}
    try { window.__emergencySnapshot && window.__emergencySnapshot() } catch (e) {}
    setTimeout(hardGo, 260);
  }
  /* r327：重载前先问一句远端到底有没有新版，没有就什么都不做。
     这样"重载了但版本没变"的情况不会再出现。 */
  function confirmThenReload(hint) {
    var cur = curBuild();
    var done = false;
    function go(ver) {
      if (done) return; done = 1;
      if (!isNewer(ver, cur)) return;
      /* r348：用户要求「自己更新」——不再只提示。
         刚进站 8 秒内直接跳；之后若没在打字、没在通话、没在回响里，也自动跳一次；
         真正在忙时才退回提示条。跳转频率仍受 60s / 会话 2 次 / 同版本 10 分钟三道闸。 */
      var busy = false;
      try {
        var ae = document.activeElement;
        busy = !!(ae && /INPUT|TEXTAREA/.test(ae.tagName) && ae.type !== "checkbox");
      } catch (e) {}
      try { if (document.body.classList.contains("e11-echo-on")) busy = true } catch (e) {}
      try {
        var cm = document.querySelector(".call-mini");
        if (cm && getComputedStyle(cm).display !== "none") busy = true;
      } catch (e) {}
      if (Date.now() - bootAt < 8000 || hint === "visible" || !busy) reloadFor(ver);
      else showUpdateBar(ver);
    }
    try {
      fetch("./ver.json?t=" + Date.now().toString(36), { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null })
        .then(function (j) { go(j && j.build) })
        .catch(function () {});
    } catch (e) {}
    setTimeout(function () { go("") }, 4000);
  }


  /* r328：不自动刷新，改成一条可点的提示，用户自己决定什么时候更新 */
  function showUpdateBar(build) {
    try {
      if (document.getElementById("e11-upd-bar")) return;
      var d = document.createElement("div");
      d.id = "e11-upd-bar";
      d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(86px + env(safe-area-inset-bottom));z-index:2147483200;display:flex;align-items:center;gap:10px;padding:9px 14px;border-radius:999px;background:rgba(28,28,32,.92);color:#f2f2f4;font:500 12px/1 -apple-system,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.28);backdrop-filter:blur(14px);";
      var t = document.createElement("span");
      t.textContent = "有新版本可用";
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = "立即更新";
      b.style.cssText = "border:none;border-radius:999px;padding:6px 11px;background:#fff;color:#111;font:600 12px/1 -apple-system,sans-serif;";
      b.onclick = function () {
        try { sessionStorage.removeItem("e11.autoupd.count"); sessionStorage.removeItem("e11.autoupd.last"); } catch (e) {}
        reloadFor(build || "manual", true);
      };
      var x = document.createElement("button");
      x.type = "button"; x.textContent = "✕";
      x.style.cssText = "border:none;background:transparent;color:#8a8a92;font-size:13px;padding:2px 4px;";
      x.onclick = function () { try { d.remove() } catch (e) {} };
      d.appendChild(t); d.appendChild(b); d.appendChild(x);
      document.documentElement.appendChild(d);
      setTimeout(function () { try { d.remove() } catch (e) {} }, 20000);
    } catch (e) {}
  }

  /* r331：把页面里那条"发现新版本 X，切到后台再回来自动更新"改成可点。
     那段文案在压缩过的核心文件里，改源码风险大，就地接管更稳。 */
  function watchUpdToast() {
    var t = document.getElementById("toast");
    if (!t) { setTimeout(watchUpdToast, 1500); return; }
    function fix() {
      var s = (t.textContent || "");
      if (s.indexOf("发现新版本") < 0 || t.__e11UpdBind) return;
      t.__e11UpdBind = 1;
      t.textContent = "发现新版本 · 点这里立即更新";
      t.style.pointerEvents = "auto";
      t.style.cursor = "pointer";
      t.__e11UpdBind = 2;
      t.onclick = function () {
        try { sessionStorage.removeItem(K_TRIED) } catch (e) {}
        hardGo();
      };
    }
    try { new MutationObserver(fix).observe(t, { childList: true, characterData: true, subtree: true }) } catch (e) {}
    setInterval(fix, 2000);
  }
  watchUpdToast();

  /* r331：不依赖 SW 通报，自己每 90 秒问一次远端（页面可见时才问）。
     页面上有新版就弹自己的可点提示条 —— 这条链全在可控代码里。 */
  (function poll() {
    function tick() {
      if (document.hidden) return;
      var cur = curBuild();
      if (!cur) return;
      fetch("./ver.json?t=" + Date.now().toString(36), { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null })
        .then(function (j) {
          var v = j && j.build;
          if (!isNewer(v, cur)) {
            /* r337：确认自己就是最新，给核心的自动更新逻辑打个"刚更新过"的戳，
               免得它每次进站都自己强制跳一次（用户感知就是"打开就重载"）。 */
            try { localStorage.setItem("e11.updAt.v1", String(Date.now())) } catch (e) {}
            return;
          }
          window.__pendingBuild = v;
          showUpdateBar(v);   /* r335：轮询只提示，永不自己跳转 */
        })
        .catch(function () {});
    }
    setTimeout(tick, 6000);            /* 进站 6 秒先问一次 */
    setInterval(tick, 90000);          /* 之后每 90 秒问一次 */
  })();

  /* 0) 不再另注册带 ?v= 的 SW：同一 scope 上两个不同脚本 URL 会让
        registration.update() 一直报 "Failed to update a ServiceWorker"，
        反而拖住更新。sw.js 的 10 分钟 CDN 缓存由"导航网络优先"兜住即可。 */
  /* 1) SW 通知：新版本可用 */
  navigator.serviceWorker.addEventListener("message", function (e) {
    var d = e && e.data || {};
    if (d.type !== "e11-newer" && d.type !== "build") return;
    var ver = String(d.build || d.ver || "");
    if (!ver) return;
    var cur = curBuild();
    if (cur && !isNewer(ver, cur)) return;
    window.__pendingBuild = ver;
    var fast = Date.now() - bootAt < 10000;
    setTimeout(function () { whenIdle(function () { confirmThenReload(ver) }) }, fast ? 500 : 1500);
  });

  /* 2) 新 SW 接管（skipWaiting + claim 之后）→ 重载拿新壳；首次安装不重载 */
  var hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (!hadCtrl) { hadCtrl = true; return }
    whenIdle(function () { confirmThenReload("sw") });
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
          whenIdle(function () { confirmThenReload("sw") });
        }
      });
    });
  }).catch(function () {});

  /* r330：切回前台 = 用户已经离开过这个页面，重载不会打断操作，允许直接更新；
     后台常驻时仍然只提示，绝不自己刷新。 */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    try { navigator.serviceWorker.getRegistration().then(function (r) { r && r.update() }) } catch (e) {}
    whenIdle(function () {
      var p = window.__pendingBuild;
      if (!p) return;
      var cur = curBuild();
      if (cur && !isNewer(p, cur)) return;
      confirmThenReload("visible");
    });
  });
})();
