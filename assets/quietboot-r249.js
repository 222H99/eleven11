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

  /* r275：旧 SW 清理改为「每台设备只做一次」。
     原来每次启动都注销所有 SW，会把 core 刚注册的新 SW 立刻干掉，
     结果永远没有离线缓存 → 打开慢、弱网白屏、PWA 更新检测失效。 */
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      var SWCLEAN = 'e11.swCleanup.v2', cleaned = false;
      try { cleaned = localStorage.getItem(SWCLEAN) === '1'; } catch (e) { }
      if (!cleaned) {
        navigator.serviceWorker.getRegistrations().then(function (list) {
          var ps = [];
          for (var i = 0; i < list.length; i++) { try { ps.push(list[i].unregister()); } catch (e) { } }
          return Promise.all(ps);
        }).then(function () {
          try { localStorage.setItem(SWCLEAN, '1'); } catch (e) { }
          try { navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }); } catch (e) { }
        }).catch(function () { });
      }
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
