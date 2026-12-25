/* r365：数据已迁到 IndexedDB，但「数据与备份」页还在按 localStorage 5MB 上限报警。
   这里把那一行改成真实读数：文字数据大小 / 浏览器总占用与配额 / 手动备份份数，
   并明确写出存储位置是 IndexedDB、不再受 5MB 限制。原来那套“空间快满了”的警告只在浏览器配额真超过 85% 时才出现。 */
(function () {
  function fmt(n) {
    n = Number(n) || 0;
    if (n >= 1073741824) return (n / 1073741824).toFixed(1) + "GB";
    if (n >= 1048576) return (n / 1048576).toFixed(1) + "MB";
    return Math.max(0, Math.round(n / 1024)) + "KB";
  }
  async function info() {
    var o = { usage: 0, quota: 0, slots: 0, ls: 0, pct: 0 };
    try {
      if (navigator.storage && navigator.storage.estimate) {
        var e = await navigator.storage.estimate();
        o.usage = e.usage || 0;
        o.quota = e.quota || 0;
      }
    } catch (_) {}
    try {
      var n = 0;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), v = localStorage.getItem(k) || "";
        n += (k.length + v.length) * 2;
      }
      o.ls = n;
    } catch (_) { o.ls = 0 }
    try {
      var m = typeof __bkMeta === "function" ? await __bkMeta() : null;
      o.slots = (m || []).length;
    } catch (_) { o.slots = 0 }
    o.pct = o.quota ? Math.min(100, Math.round(o.usage / o.quota * 1000) / 10) : 0;
    return o;
  }
  function line(o) {
    var t = "文字数据 " + fmt(o.ls) + " · 浏览器总占用 " + fmt(o.usage) +
      (o.quota ? "（配额 " + fmt(o.quota) + "，已用 " + o.pct + "%）" : "") +
      " · 手动备份 " + o.slots + " 份";
    t += "\n存储位置：浏览器数据库 IndexedDB，已经不再受 5MB 限制。";
    if (o.quota && o.usage / o.quota > 0.85) t += "\n⚠️ 浏览器配额快满了，建议点下面整理一次。";
    return t;
  }

  var last = "", writing = false;
  async function paint() {
    var el = document.getElementById("e11-store-line");
    if (!el) return null;
    var o = await info(), t = line(o);
    last = t;
    if (el.textContent !== t) {
      writing = true;
      el.textContent = t;
      setTimeout(function () { writing = false }, 30);
    }
    return o;
  }

  try { window.__e11StoreInfo = info } catch (e) {}
  try { window.__e11StorePaint = function () { return paint() } } catch (e) {}

  function hook() {
    var el = document.getElementById("e11-store-line");
    if (!el || el.__r365) return;
    el.__r365 = 1;
    try {
      new MutationObserver(function () {
        if (writing) return;
        if (last && el.textContent !== last) setTimeout(paint, 10);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }

  function boot() {
    hook();
    setTimeout(function () { hook(); paint() }, 600);
    setTimeout(paint, 3000);
    setTimeout(paint, 8000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setInterval(function () { if (!writing) { hook(); paint() } }, 5000);
})();
