/* r377：存储读数的口径统一 + 数据库不可用时明确提示
   背景：r364 起数据已经全部存进 IndexedDB，但「数据与备份」页这一行有两套文案在抢：
         bundle 里的旧 __storeLine 写「文字存储 X（约 5MB 上限，已用 N%）」，
         r365 的补丁又每 5 秒把它改成 IndexedDB 口径 —— 结果是数字每 5 秒跳一次，
         而且旧文案会把「5MB / 86%」这种早就不成立的告警闪回给用户。
   做法：
     1) __e11StoreInfo 统一按真实口径算：文字数据 = 内存镜像里全部键的字节数，
        百分比 = 浏览器总占用 / 真实配额（不再拿 5MB 当分母）。
     2) __e11StorePaint 用同一套文案输出，并且给那一行挂 MutationObserver，
        任何含「5MB 上限」的旧文本被写回来，立刻纠正。
     3) IndexedDB 打不开（隐私模式、数据库被系统清）时，顶栏下方挂一条黄色提示，
        告诉用户当前是降级模式、大图大消息可能存不住，而不是静默丢数据。
*/
(function () {
  if (window.__r377) return;
  window.__r377 = 1;

  function fmt(n) {
    n = Number(n) || 0;
    if (n >= 1073741824) return (n / 1073741824).toFixed(1) + "GB";
    if (n >= 1048576) return (n / 1048576).toFixed(1) + "MB";
    return Math.max(0, Math.round(n / 1024)) + "KB";
  }

  // 文字数据：镜像里有 mem 就用 mem（就是全部数据的真身），否则退回逐键遍历
  function textBytes() {
    var n = 0, k;
    try {
      var mem = window.__E11LS && window.__E11LS.mem;
      if (mem && typeof mem === "object") {
        for (k in mem) {
          if (!Object.prototype.hasOwnProperty.call(mem, k)) continue;
          var v = mem[k];
          n += (String(k).length + String(v == null ? "" : v).length) * 2;
        }
        return n;
      }
    } catch (_) {}
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var kk = localStorage.key(i), vv = localStorage.getItem(kk) || "";
        n += (String(kk).length + vv.length) * 2;
      }
    } catch (_) { n = 0 }
    return n;
  }

  async function info() {
    var o = { usage: 0, quota: 0, pct: 0, slots: 0, ls: 0, mini: 0, degraded: 0 };
    try {
      if (navigator.storage && navigator.storage.estimate) {
        var e = await navigator.storage.estimate();
        o.usage = e.usage || 0;
        o.quota = e.quota || 0;
      }
    } catch (_) {}
    o.ls = textBytes();
    o.pct = o.quota ? Math.min(100, Math.round(o.usage / o.quota * 1000) / 10) : 0;
    try {
      var m = typeof __bkMeta === "function" ? await __bkMeta() : null;
      o.slots = (m || []).length;
    } catch (_) { o.slots = 0 }
    try {
      var mt = JSON.parse(localStorage.getItem("e11.exit.meta.v1") || "null");
      if (mt && Number(mt.level) >= 4) o.mini = 1;
    } catch (_) {}
    o.degraded = window.__E11LSFallback ? 1 : 0;
    return o;
  }

  function line(o) {
    var t = "文字数据 " + fmt(o.ls) + " · 浏览器总占用 " + fmt(o.usage) +
      (o.quota ? "（配额 " + fmt(o.quota) + "，已用 " + o.pct + "%）" : "") +
      " · 手动备份 " + o.slots + " 份";
    t += o.degraded
      ? "\n存储位置：当前浏览器禁用了 IndexedDB，数据退回普通存储，大图与大段消息可能存不住。"
      : "\n存储位置：浏览器数据库 IndexedDB，已经不再受 5MB 限制。";
    if (o.quota && o.usage / o.quota > 0.85) t += "\n⚠️ 浏览器配额快满了，建议点下面整理一次。";
    if (o.mini) t += "\n上次退出时空间不足，只写进了精简档（部分早期消息和图片没进离站档）。";
    return t;
  }

  window.__e11StoreInfo = info;

  var last = "", writing = false;
  async function paint() {
    var el = document.getElementById("e11-store-line");
    if (!el) return null;
    var o = await info(), t = line(o);
    try { el.style.whiteSpace = "pre-line" } catch (_) {}
    last = t;
    if (el.textContent !== t) {
      writing = true;
      el.textContent = t;
      setTimeout(function () { writing = false }, 40);
    }
    return o;
  }
  window.__e11StorePaint = function () { return paint() };

  // 旧文案回写就纠正（只动这一行，别的地方不碰）
  function hook() {
    var el = document.getElementById("e11-store-line");
    if (!el || el.__r377) return;
    el.__r377 = 1;
    try {
      new MutationObserver(function () {
        if (writing) return;
        if (last && el.textContent !== last) setTimeout(paint, 10);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    } catch (_) {}
  }

  // 降级模式：顶栏下面一条黄条，可关闭，本会话记住
  function banner() {
    if (!window.__E11LSFallback) return;
    if (document.getElementById("e11-degraded-tip")) return;
    try { if (sessionStorage.getItem("e11.degradedTip.off") === "1") return } catch (_) {}
    var d = document.createElement("div");
    d.id = "e11-degraded-tip";
    d.textContent = "存储降级：当前浏览器用不了数据库，图片和大段消息可能存不住。换普通浏览器或无痕之外的模式打开就好了。";
    d.style.cssText = [
      "position:fixed", "left:8px", "right:8px",
      "top:calc(6px + env(safe-area-inset-top,0px))", "z-index:2147483000",
      "background:#FFF6DC", "color:#7A5300", "border:1px solid #F0D48A",
      "border-radius:12px", "padding:9px 34px 9px 12px",
      "font-size:12px", "line-height:1.45", "box-shadow:0 6px 18px rgba(0,0,0,.12)"
    ].join(";");
    var x = document.createElement("span");
    x.textContent = "×";
    x.style.cssText = "position:absolute;right:6px;top:4px;font-size:18px;padding:2px 8px;cursor:pointer;color:#9A7A2E";
    x.onclick = function () {
      try { sessionStorage.setItem("e11.degradedTip.off", "1") } catch (_) {}
      d.remove();
    };
    d.appendChild(x);
    (document.body || document.documentElement).appendChild(d);
  }

  function boot() {
    hook(); paint();
    // 降级标志可能晚到（IndexedDB 打开最多等 5 秒），所以这几处都顺手试一次
    setTimeout(function () { hook(); paint(); banner() }, 700);
    setTimeout(function () { paint(); banner() }, 3000);
    setTimeout(function () { hook(); paint(); banner() }, 8000);
    setInterval(function () { if (!writing) { hook(); paint(); banner() } }, 5000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
