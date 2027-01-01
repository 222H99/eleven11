/* r383：保证「一上线就是新版本」（含旧 PWA 自救）
   思路（不依赖 SW 自己换版快不快）：
   1) 自校：页面 meta 的 app-build 与实际跑起来的脚本版本（__E11_BUILD，来自 js-009.js）
      不一致，说明 HTML 与脚本是两次不同版本拼出来的 —— 立刻带随机参数硬跳一次拿干净的新壳。
   2) SW 就绪后主动 update()，让新 sw.js 尽早装上（新版 sw.js 会自己清旧壳缓存）。
   3) 打开前 8 秒内发现远端 ver.json 更新 → 直接硬跳（刚打开时跳不会有感知，绝不打断使用）。
   4) r383：如果发现「页面版本 != 脚本版本」而且已经跳过一次还是不一致，
      说明本机的 Service Worker 还在用旧壳（老 SW 会忽略 ?v= 直接把旧文件吐出来），
      这时直接注销 SW + 删掉 e11-shell-* 壳缓存，再重载一次从网络拿全套新文件。
   限制：每个会话最多自动跳 2 次，避免弱网下反复重载。 */
(function () {
  if (window.__e11Fresh382) return;
  window.__e11Fresh382 = 1;

  var K_HEAL = "e11.selfheal.v1";
  var K_UPD = "e11.fresh.upd.v1";
  var bootAt = Date.now();

  function meta() {
    try { return (document.querySelector('meta[name="app-build"]') || {}).content || ""; } catch (e) { return ""; }
  }
  function core() { try { return String(window.__E11_BUILD || ""); } catch (e) { return ""; } }
  function num(s) { var m = /r(\d+)/i.exec(s || ""); return m ? Number(m[1]) : -1; }

  function go(tag) {
    try {
      var n = Number(sessionStorage.getItem(K_HEAL) || 0);
      if (n >= 2) return false;
      sessionStorage.setItem(K_HEAL, String(n + 1));
      try { sessionStorage.setItem(K_UPD, tag || "1"); } catch (e) {}
      var base = location.pathname.replace(/index\.html$/i, "");
      if (!/\/$/.test(base)) base += "/";
      location.replace(base + "?_u=" + Date.now().toString(36));
      return true;
    } catch (e) { return false; }
  }

  /* 清壳：注销 SW + 删掉页面壳缓存（备份、背景图缓存不动），再用随机参数重载 */
  function nuke(tag) {
    (async function () {
      try {
        if ("serviceWorker" in navigator) {
          var rs = await navigator.serviceWorker.getRegistrations();
          for (var i = 0; i < rs.length; i++) { try { await rs[i].unregister(); } catch (e) {} }
        }
      } catch (e) {}
      try {
        if (window.caches && caches.keys) {
          var ks = await caches.keys();
          for (var j = 0; j < ks.length; j++) {
            if (ks[j].indexOf("e11-shell-") === 0) { try { await caches.delete(ks[j]); } catch (e) {} }
          }
        }
      } catch (e) {}
      go(tag || "nuke");
    })();
    return true;
  }

  /* 1) 自校：HTML 版本 != 正在跑的脚本版本 → 是一次混装，重拿一份 */
  function selfHeal() {
    var m = meta(), b = core();
    if (!m || !b) return false;
    if (num(m) > 0 && num(b) > 0 && num(m) !== num(b)) {
      var n = 0;
      try { n = Number(sessionStorage.getItem(K_HEAL) || 0); } catch (e) {}
      /* 已经软跳过一次还是半新半旧 → 旧 SW 在拦资源，直接清壳重来 */
      if (n >= 1) return nuke("mix2");
      return go("mix");
    }
    return false;
  }

  /* 2) 打开早期比对远端版本：只有真的更新才跳 */
  function checkRemote() {
    if (Date.now() - bootAt > 8000) return;
    var m = meta();
    try {
      fetch("./ver.json?t=" + Date.now().toString(36), { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          var v = j && j.build;
          if (!v || !m) return;
          if (num(v) > num(m) && Date.now() - bootAt < 8000) go("new");
        })
        .catch(function () {});
    } catch (e) {}
  }

  function run() {
    if (selfHeal()) return;
    checkRemote();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(run, 400); }, { once: true });
  } else {
    setTimeout(run, 400);
  }
  setTimeout(run, 1800);

  /* 3) SW 主动检查更新（不打扰、不重载，只让新 sw.js 尽快装上） */
  try {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then(function (reg) {
    function __e11Upd(reg){ if(!reg) return; try{ if(reg.installing||reg.waiting) return; var p=reg.update(); if(p&&p.catch)p.catch(function(){}); }catch(e){} } 
        __e11Upd(reg);
        setInterval(function () {
          if (document.hidden) return;
          __e11Upd(reg);
        }, 5 * 60 * 1000);
      }).catch(function () {});
    }
  } catch (e) {}

  window.__e11FreshCheck = run;
})();
