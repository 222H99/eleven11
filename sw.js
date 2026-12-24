/* Eleven×11 根路径 Service Worker —— 自注销引导版
   目的：让还卡在旧壳（缓存优先）的设备尽快脱身，把入口让给 /app/。
   原则：只注销自己 + 删 e11 相关 cache，绝不碰 localStorage / IndexedDB。 */
self.addEventListener("install", function (e) { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil((async function () {
    try {
      var ks = await caches.keys();
      await Promise.all(ks.map(function (k) {
        return (k.indexOf("e11-shell-") === 0 || k.indexOf("eleven11-runtime-") === 0)
          ? caches.delete(k).catch(function () {}) : Promise.resolve();
      }));
    } catch (_) {}
    try {
      var ws = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (var i = 0; i < ws.length; i++) {
        try { ws[i].navigate("/eleven11/app/"); } catch (_) {}
      }
    } catch (_) {}
    try { await self.registration.unregister(); } catch (_) {}
  })());
});
/* 不拦截任何请求：让浏览器直连网络 */
