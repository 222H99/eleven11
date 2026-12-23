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
     结果永远没有离线缓存 → 打开慢、弱网白屏、PWA 更新检测失效。
     r319：即使在这一次清理里，也只注销「不是本项目 sw.js」的外来注册，
     并且已有 controller 就不再重复 register —— 之前新域名首次打开时，
     这里的 unregister/register 和 core 的注册并发，Chrome 直接报
     「Failed to update a ServiceWorker ... invalid state」，
     随后部分资源拿不到缓存/加载失败，表现就是整页按钮点不动。 */
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      var SWCLEAN = 'e11.swCleanup.v3', cleaned = false;
      try { cleaned = localStorage.getItem(SWCLEAN) === '1'; } catch (e) { }
      if (!cleaned) {
        navigator.serviceWorker.getRegistrations().then(function (list) {
          var ps = [];
          for (var i = 0; i < list.length; i++) {
            var u = '';
            try { u = String((list[i].active && list[i].active.scriptURL) || ''); } catch (e) { }
            /* 只清外来的 SW；本项目自己的 sw.js 留着，别把刚注册的干掉 */
            if (u && u.indexOf('sw.js') < 0) { try { ps.push(list[i].unregister()); } catch (e) { } }
          }
          return Promise.all(ps);
        }).then(function () {
          try { localStorage.setItem(SWCLEAN, '1'); } catch (e) { }
        }).catch(function () { });
      }
      /* r322：注册必须和上面的“清理只做一次”解耦。
         之前把 register 塞在 if(!cleaned) 里面，一旦清理标记写成 1，
         这台设备就再也不会注册 SW（core 里那处并发注册也已去掉），
         于是永远没有 active 的 SW → 通知栏拿不到 registration、离线缓存也没有。 */
      try {
        if (!navigator.serviceWorker.controller) {
          navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(function () { });
        }
      } catch (e) { }
    }
  } catch (e) { }

  /* r320：新 SW 接管后，如果用户还停在锁屏（还没进主界面），立刻切到新版本页面；
     已经进主界面就不打断。只做一次，避免循环。 */
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.addEventListener) {
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        try {
          if (sessionStorage.getItem('e11.ctrl.reload.r320') === '1') return;
          var ls = document.getElementById('lock-screen');
          var inLock = !!(ls && getComputedStyle(ls).display !== 'none');
          if (!inLock) return;
          sessionStorage.setItem('e11.ctrl.reload.r320', '1');
          location.reload();
        } catch (e) { }
      });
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
