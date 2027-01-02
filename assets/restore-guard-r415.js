/* r415：启动后的最后一道找回闸
   场景：手机 IndexedDB 打不开 / 被系统清掉 / 打开超时，站点会以「0 条消息」的空状态启动，
        用户看到的就是「数据丢了」。
   做法：进站后再确认两次（3.5s、7.5s）——如果聊天还是 0 条，而本机存档里还有消息，
        就直接用 __e11StateSet 把存档灌回运行中的 state，并重渲染 + 提示。
        有消息、或本机也没有可用的存档，绝不插手。 */
(function () {
  if (window.__e11RestoreGuard) return;
  window.__e11RestoreGuard = 1;

  /* r416：向浏览器申请「持久存储」——拿到之后，系统空间紧张时不会优先清掉本站数据，
     PWA 装到桌面时多数安卓机还会自动授予。这是比备份更根本的一层。 */
  (function () {
    try {
      if (!navigator.storage || !navigator.storage.persist) return;
      navigator.storage.persisted().then(function (already) {
        if (already) { window.__e11Persist = 1; return }
        navigator.storage.persist().then(function (ok) {
          window.__e11Persist = ok ? 1 : 0;
          try { if (!ok) console.warn("[r416] 浏览器没给持久存储，数据仍可能被系统清理") } catch (e) {}
        }).catch(function () { window.__e11Persist = 0 });
      }).catch(function () {});
    } catch (e) {}
  })();

  function cnt(x) {
    try { var o = JSON.parse(String(x || "null")); return o && Array.isArray(o.messages) ? o.messages.length : 0 } catch (e) { return 0 }
  }
  function pick() {
    var a = null, b = null;
    try { a = localStorage.getItem("privateChat") } catch (e) {}
    try { b = localStorage.getItem("e11.bak.privateChat") } catch (e) {}
    return cnt(a) >= cnt(b) ? a : b;
  }
  function liveCount() {
    try {
      var s = window.__e11StateGet && window.__e11StateGet();
      return s && Array.isArray(s.messages) ? s.messages.length : 0;
    } catch (e) { return 0 }
  }
  function doRestore() {
    var src = pick();
    if (cnt(src) <= 0) return;
    try {
      var o = JSON.parse(src);
      if (!window.__e11StateSet || !window.__e11StateSet(o)) return;
      window.__e11RestoredCount = o.messages.length;
      try { window.__e11RenderChat && window.__e11RenderChat(true) } catch (e) {}
      try { window.__e11QuickSnap && window.__e11QuickSnap() } catch (e) {}
      try { typeof toast === "function" && toast("已从本机备份找回 " + o.messages.length + " 条聊天") } catch (e) {}
      try { console.warn("[r415] 已用本机备份找回", o.messages.length, "条聊天") } catch (e) {}
    } catch (e) {}
  }
  function second() {
    if (liveCount() > 0) return;
    doRestore();
  }
  function first() {
    if (liveCount() > 0) return;
    setTimeout(second, 4000);
  }
  setTimeout(first, 3500);
  /* 切回前台时再兜一次：后台被系统腾内存清过库的情况很常见 */
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") setTimeout(first, 400);
  });
})();
