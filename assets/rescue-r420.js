/* r420：两件事
   1) 强制更新 —— 手机上旧 PWA 停在老版本（页面空白、顶栏只剩头像、显示旧文案）时，
      注销 Service Worker + 清空所有缓存 + 带时间戳重开，一次到位。
     地址加 ?fresh=1 也能触发（只跑一次，避免死循环）。
   2) 数据没加载出来的自救条 —— 打开发现聊天/主页是空的，顶部直接给一条红条，
      点一下就从本机快照找回，不用先摸进设置。 */
(function () {
  if (window.__e11Rescue420) return;
  window.__e11Rescue420 = 1;

  function toastMsg(t) { try { typeof toast === "function" && toast(t) } catch (e) {} }

  function hardFresh() {
    var jobs = [];
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          (rs || []).forEach(function (r) { try { r.unregister() } catch (e) {} });
        }).catch(function () {}));
      }
    } catch (e) {}
    try {
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all((ks || []).map(function (k) { return caches.delete(k) }));
        }).catch(function () {}));
      }
    } catch (e) {}
    Promise.all(jobs).catch(function () {}).then(function () {
      try {
        var u = location.origin + location.pathname + "?v=" + Date.now();
        location.replace(u);
      } catch (e) { try { location.reload() } catch (e2) {} }
    });
  }
  window.__e11HardFresh = hardFresh;

  try {
    if (/[?&](fresh|forceupdate)=1/.test(location.search) || /#fresh/.test(location.hash)) {
      if (!sessionStorage.getItem("e11.freshOnce.v1")) {
        sessionStorage.setItem("e11.freshOnce.v1", "1");
        hardFresh();
        return;
      }
    }
  } catch (e) {}

  /* ---- 设置页按钮 ---- */
  function bindBtn() {
    if (document.getElementById("btn-hard-fresh")) return;
    var panel = document.querySelector(".data-panel");
    if (!panel) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "data-sub-btn"; b.id = "btn-hard-fresh";
    b.textContent = "强制更新到最新版（清缓存重开）";
    var tip = document.createElement("div");
    tip.className = "set-sub";
    tip.style.cssText = "margin:-2px 0 0;line-height:1.5;";
    tip.textContent = "页面样式错乱、停在旧版本、或者打开一片空白时点这个。只会清缓存和重装，不动你的聊天数据。";
    panel.appendChild(b); panel.appendChild(tip);
    b.addEventListener("click", function () {
      toastMsg("正在清缓存并重开…");
      setTimeout(hardFresh, 600);
    });
  }

  /* ---- 数据空的急救条 ---- */
  function stateLooksEmpty() {
    var s = null;
    try { s = window.__e11StateGet ? window.__e11StateGet() : null } catch (e) {}
    if (!s || typeof s !== "object") return true;
    var n = Array.isArray(s.messages) ? s.messages.length : 0;
    var name = String((s.me && s.me.name) || "").trim();
    var cards = Array.isArray(s.cards) ? s.cards.length : 0;
    return n === 0 && cards === 0 && (!name || name === "我");
  }

  function snapshotHasData() {
    try {
      var mt = window.__e11SlotMeta ? window.__e11SlotMeta() : null;
      if (!mt) return 0;
      var best = 0;
      mt.forEach(function (m) { if (m && m.exists && m.msgs > best) best = m.msgs });
      return best;
    } catch (e) { return 0 }
  }

  function showBar() {
    var slots = snapshotHasData();
    var existing = document.getElementById("e11-rescue-bar");
    /* 数据回来了就把条收掉，别一直挂着 */
    if (existing && (!stateLooksEmpty() || slots <= 0)) { existing.remove(); return }
    if (existing) return;
    /* 只有本机快照里真有东西才提示；全新账号空着也提示就成了骚扰 */
    if (!stateLooksEmpty() || slots <= 0) return;
    var bar = document.createElement("div");
    bar.id = "e11-rescue-bar";
    bar.style.cssText = "position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:2147483000;" +
      "background:#FFF3F0;border:1px solid #FFC7BC;border-radius:14px;padding:10px 12px;box-shadow:0 6px 20px rgba(0,0,0,.12);" +
      "font:600 13px/1.45 -apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;color:#8A2B16;";
    var txt = document.createElement("div");
    txt.textContent = "数据没加载出来 · 本机快照里有 " + slots + " 条聊天，点右边找回";
    txt.style.cssText = "margin-bottom:8px;";
    bar.appendChild(txt);
    var row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;";
    var b1 = document.createElement("button");
    b1.type = "button";
    b1.textContent = "从快照找回";
    b1.style.cssText = "flex:1;border:0;border-radius:10px;padding:9px 10px;font:700 13px/1 inherit;background:#E8452C;color:#fff;";
    b1.addEventListener("click", function () {
      if (window.__e11SnapRestoreRun) { window.__e11SnapRestoreRun(); return }
      try { location.replace(location.origin + location.pathname + "?v=" + Date.now()) } catch (e) {}
    });
    var b2 = document.createElement("button");
    b2.type = "button";
    b2.textContent = "清缓存重开";
    b2.style.cssText = "flex:1;border:1px solid #E8B4A8;border-radius:10px;padding:9px 10px;font:700 13px/1 inherit;background:#fff;color:#8A2B16;";
    b2.addEventListener("click", hardFresh);
    row.appendChild(b1); row.appendChild(b2);
    bar.appendChild(row);
    var x = document.createElement("button");
    x.type = "button"; x.textContent = "×";
    x.style.cssText = "position:absolute;right:6px;top:2px;border:0;background:transparent;font:400 18px/1 inherit;color:#B4705F;padding:4px 6px;";
    x.addEventListener("click", function () { bar.remove() });
    bar.appendChild(x);
    bar.style.position = "fixed";
    document.body.appendChild(bar);
  }

  function tick() {
    try { bindBtn() } catch (e) {}
    try { if (document.body) showBar() } catch (e) {}
  }
  var n = 0;
  var t = setInterval(function () { n++; tick(); if (n > 40) clearInterval(t) }, 1500);
  setTimeout(tick, 4200);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { tick() });
  else tick();
})();
