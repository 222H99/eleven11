/* r249 · 最小侵入启动清理（不重载、不动样式、不阻塞解析）
   1. 注销遗留 Service Worker（旧版不更新的真凶）
   2. 上次停在聊天页 → 改写为桌面，进站不再自动弹进聊天
   3. 包一层 __e11StableView，聊天视图一律不自动恢复
   全程 try/catch，任何一步失败都不影响页面渲染 */
(function () {
  try {
    var raw = localStorage.getItem('e11.lastView.v2');
    if (raw) {
      var o = JSON.parse(raw);
      if (o && String(o.id) === 'view-chat') { o.id = 'view-me'; localStorage.setItem('e11.lastView.v2', JSON.stringify(o)); }
    }
  } catch (e) { }

  /* r318b：原来「每次启动注销全部 SW，然后在 .then 里再注册」会造成
     ① 把 core 刚注册的新 SW 立刻干掉；② 与 core 的 register 并发 →
     "Failed to update a ServiceWorker ... invalid state" → 按钮偶发点不动。
     现在：只注销 scriptURL 不含 sw.js 的外来注册；注册与清理彻底解耦、无条件执行。 */
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      var SWCLEAN = 'e11.swCleanup.v3', cleaned = false;
      try { cleaned = localStorage.getItem(SWCLEAN) === '1'; } catch (e) { }
      if (!cleaned) {
        navigator.serviceWorker.getRegistrations().then(function (list) {
          var ps = [];
          for (var i = 0; i < list.length; i++) {
            try {
              var u = (list[i].active || list[i].waiting || list[i].installing || {}).scriptURL || '';
              if (u.indexOf('sw.js') === -1) ps.push(list[i].unregister());
            } catch (e) { }
          }
          return Promise.all(ps);
        }).then(function () {
          try { localStorage.setItem(SWCLEAN, '1'); } catch (e) { }
        }).catch(function () { });
      }
      /* 注册：只在还没有 controller 时做一次，失败不抛 */
      try {
        if (!navigator.serviceWorker.controller) {
          navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(function () { });
        }
      } catch (e) { }
    }
  } catch (e) { }

  try {
    var orig = window.__e11StableView;
    window.__e11StableView = function () {
      var v = '';
      try { v = orig ? orig.apply(this, arguments) : ''; } catch (e) { v = ''; }
      return String(v) === 'view-chat' ? '' : v;
    };
  } catch (e) { }
})();
