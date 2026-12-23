/* r255 · 首屏骨架不抢跑：留到真有界面（锁屏/声明页/主界面）再淡出，期间显示进度 */
(function () {
  if (window.__e11SplashHold) return;
  window.__e11SplashHold = function (sp) {
    try {
      var sub = document.getElementById('e11-static-splash-sub');
      var t0 = Date.now(), done = false;
      function ready() {
        try {
          if (window.__stateReady) return true;
          if (document.querySelector('.view.open')) return true;
          var ids = ['lock-screen', 'about-screen', 'auth-gate'];
          for (var i = 0; i < ids.length; i++) {
            var e = document.getElementById(ids[i]);
            if (e && e.classList.contains('show')) return true;
          }
        } catch (_) {}
        return false;
      }
      function fade() {
        if (done) return;
        done = true;
        try {
          sp.style.transition = 'opacity .18s ease';
          sp.style.opacity = '0';
          setTimeout(function () { try { sp.remove(); } catch (_) {} }, 200);
        } catch (_) {}
      }
      var timer = setInterval(function () {
        if (done) return;
        var el = (Date.now() - t0) / 1000;
        if (ready()) { clearInterval(timer); fade(); return; }
        if (sub) sub.textContent = el < 3 ? '正在打开…' : '正在打开… ' + Math.round(el) + 's';
      }, 150);
      setTimeout(function () { if (!done) { clearInterval(timer); fade(); } }, 25000);
    } catch (_) {
      try { sp.remove(); } catch (_) {}
    }
  };
})();
