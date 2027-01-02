/* Eleven×11 Service Worker — r259
   目标：
   1) 打开要快：有缓存就直接用缓存，绝不在导航时重新下载整页（旧版每次导航 no-store 重下 3.4MB，这是“进不去”的主因）。
   2) 要能自动更新：后台拉 version.json（几百字节）比对构建号，只有真的换版才重新抓一次 HTML 并写缓存；
      新版在“刚打开的那几秒”内自动生效，其它时间只提示“下次打开自动生效”，绝不在用户玩到一半时打断。
   3) 只清自己的页面壳缓存，备份（e11-backup）、背景图（e11-bg）、表情缓存永不删。 */
const E11_BUILD = "2026-12-24v384r426";
const E11_CACHE = "e11-shell-" + E11_BUILD;
const E11_INDEX = "./index.html";
const E11_VERJSON = "./ver.json";

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    let html = "";
    try {
      const c = await caches.open(E11_CACHE);
      const r = await c.add(new Request(E11_INDEX, { cache: "reload" }));
      try {
        const hit = await c.match(E11_INDEX);
        if (hit) html = await hit.text();
      } catch (_) {}
      /* r426：顺手把首屏要用的脚本/样式一起缓存，之后打开就是纯本地读，不再等网络 */
      try {
        const list = Array.from(new Set((html.match(/assets\/[A-Za-z0-9._-]+\.(?:js|css)(?:\?v=[^"]+)?/g) || [])));
        const key = list.find((u) => /bundle-r\d+\.js/.test(u)) || "";
        const pick = list.filter((u) => u === key).concat(list.filter((u) => u !== key).slice(0, 12));
        for (const u of pick) {
          try { await c.add(new Request(u, { cache: "reload" })); } catch (_) {}
        }
      } catch (_) {}
    } catch (_) {}
    try { await self.skipWaiting(); } catch (_) {}
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      const stale = keys.filter((k) => k.indexOf("e11-shell-") === 0 && k !== E11_CACHE);
      await Promise.all(stale.map((k) => caches.delete(k).catch(() => null)));
    } catch (_) {}
    try { await self.clients.claim(); } catch (_) {}
    /* r327：不再由 SW 自己 navigate。之前每次 SW 重新激活都会把页面踢一次，
       表现就是"时不时重载一下但版本根本没变"。现在只把构建号通报给页面，
       由页面确认远端确实有新版本后再重载。 */
    try {
      const ws = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of ws) { try { c.postMessage({ type: "e11-newer", build: shortBuild(E11_BUILD) }) } catch (_) {} }
    } catch (_) {}
  })());
});

function offlineResponse() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<body style="margin:0;background:#000;color:#fff;font:15px -apple-system,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh">网络不可用，请连网后重试</body>',
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

function buildOf(text) {
  const m = String(text || "").match(/name="app-build"\s+content="([^"]+)"/);
  return m ? m[1] : "";
}

/* 后台比对版本：只有换版才重下一份 HTML
   注意 version.json 可能被 CDN / 中间层缓存成旧值，所以判定"没新版"时
   再抓一次 index.html 的 app-build 复核，避免永远停留在旧版本。 */
function buildOfHtml(text) {
  const m = String(text || "").match(/name="app-build"\s+content="([^"]+)"/);
  return m ? m[1] : "";
}
function numOf(s) { const m = /r(\d+)/i.exec(s || ""); return m ? Number(m[1]) : -1; }
function isNewer(remote) {
  if (!remote || remote === E11_BUILD) return false;
  const a = numOf(remote), b = numOf(E11_BUILD);
  if (a > 0 && b > 0) return a > b;
  return true;
}

async function checkUpdate() {
  let remote = "";
  try {
    const r = await fetch(E11_VERJSON + "?t=" + Date.now().toString(36), { cache: "no-store" });
    if (r && r.ok) {
      const txt = await r.text();
      try { remote = String(JSON.parse(txt).build || ""); } catch (_) { remote = buildOfHtml(txt); }
    }
  } catch (_) {}

  if (!isNewer(remote)) {
    /* 复核：直接读线上 index.html 里的 app-build（这次请求总是不带缓存） */
    try {
      const rh = await fetch(E11_INDEX + "?t=" + Date.now().toString(36), { cache: "no-store" });
      if (rh && rh.ok) {
        const html = await rh.clone().text();
        const b2 = buildOfHtml(html);
        if (isNewer(b2)) {
          const c = await caches.open(E11_CACHE);
          await c.put(E11_INDEX, rh.clone());
          notifyClients(b2);
          return;
        }
      }
    } catch (_) {}
    return;
  }

  try {
    const r = await fetch(E11_INDEX + "?t=" + Date.now().toString(36), { cache: "no-store" });
    if (!r || !r.ok) return;
    const c = await caches.open(E11_CACHE);
    await c.put(E11_INDEX, r.clone());
    notifyClients(remote);
  } catch (_) {}
}

function shortBuild(b) { return String(b || "").replace(/^[0-9][0-9\-]*/, ""); }

async function notifyClients(build) {
  try {
    const ws = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const sb = shortBuild(build);
    for (const w of ws) { try { w.postMessage({ type: "e11-newer", build: sb }); } catch (_) {} }
  } catch (_) {}
}


/* r322：页面主动问"有没有新版"（visibilitychange / 定时 update 都会问）。
   以前没这个监听，页面发 query-build 石沉大海，所以常驻页面永远发现不了新版。 */
self.addEventListener("message", (e) => {
  const d = (e && e.data) || {};
  /* r330：页面（旧壳里的更新逻辑）一直会发 e11-refresh-shell，但以前 SW 根本
     不认这个消息 —— 发了等于没发，所以"切到后台再回来"永远不生效。 */
  if (d.type === "e11-refresh-shell") {
    const job = (async () => {
      try {
        const c = await caches.open(E11_CACHE);
        await c.delete(E11_INDEX, { ignoreSearch: true });
        const r = await fetch(E11_INDEX + "?t=" + Date.now().toString(36), { cache: "no-store" });
        if (r && r.ok) { try { await c.put(E11_INDEX, r.clone()); } catch (_) {} }
      } catch (_) {}
      try {
        const ws = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        for (const w of ws) { try { w.postMessage({ type: "e11-shell-ready", build: shortBuild(E11_BUILD) }) } catch (_) {} }
      } catch (_) {}
    })();
    try { e.waitUntil(job); } catch (_) { job.catch(() => {}); }
    return;
  }
  if (d.type !== "query-build" && d.type !== "e11-check") return;
  const job = checkUpdate();
  try { e.waitUntil(job); } catch (_) { job.catch(() => {}); }
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== location.origin) return;

  if (req.mode === "navigate") {
    /* r426：有缓存就 0 等待直接开屏（真机"点开要愣几秒"的主因就是这里每次先等网络）。
       更新改为后台做：拿新 HTML 写缓存 + 通知页面（页面侧 autoupdate 比对构建号后自动硬跳），
       所以「打开是秒开」和「打开就是最新版」两者都保住。 */
    e.respondWith((async () => {
      const cache = await caches.open(E11_CACHE);
      const cached = await cache.match(E11_INDEX);
      const refresh = (async () => {
        try {
          const net = await fetch(req, { cache: "no-store" });
          if (net && net.ok) {
            try { await cache.put(E11_INDEX, net.clone()); } catch (_) {}
            try {
              const txt = await net.clone().text();
              const b = buildOf(txt);
              if (b && b !== E11_BUILD && numOf(b) > numOf(E11_BUILD)) notifyClients(b);
            } catch (_) {}
          }
        } catch (_) {}
        try { await checkUpdate(); } catch (_) {}
      })();
      try { e.waitUntil(refresh); } catch (_) { refresh.catch(() => {}); }
      if (cached) return cached;
      try {
        const net = await fetch(req, { cache: "no-store" });
        if (net && net.ok) { try { await cache.put(E11_INDEX, net.clone()); } catch (_) {} return net; }
      } catch (_) {}
      return offlineResponse();
    })());
    return;
  }

  /* version.json / sw.js 必须直连网络，否则"检查更新"永远读到旧版本号 */
  if (/\/(version\.json|sw\.js)$/i.test(url.pathname)) return;

  /* 同源静态资源：先给缓存（秒开），后台静默刷新，下次打开即最新
     r382：缓存键改成「完整 URL（含 ?v=构建号）」，不再 ignoreSearch。
     index.html 里所有 assets 引用都带 ?v=<build>，所以换版后新 HTML 引出的
     新 URL 一定缓存未命中 → 直接走网络拿新文件，不依赖 SW 自己先换版。 */
  if (/\.(js|css|png|jpg|jpeg|webp|svg|woff2?)$/i.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(E11_CACHE);
      const hit = await cache.match(req);
      const net = fetch(req).then((r) => {
        if (r && r.ok) { try { cache.put(req, r.clone()); } catch (_) {} }
        return r;
      }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      const r = await net;
      return r || Response.error();
    })());
    return;
  }
});

/* r310：点通知回到页面（之前没这个监听，点了只会清掉通知） */
self.addEventListener("notificationclick", (e) => {
  try { e.notification.close(); } catch (_) {}
  const data = (e.notification && e.notification.data) || {};
  e.waitUntil((async () => {
    try {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (let i = 0; i < all.length; i++) {
        const c = all[i];
        try {
          await c.focus();
          try { c.postMessage({ e11OpenNotice: 1, data: data }); } catch (_) {}
          return;
        } catch (_) {}
      }
      await self.clients.openWindow("./index.html");
    } catch (_) {}
  })());
});
