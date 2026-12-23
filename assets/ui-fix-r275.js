/* r275 修复
   1) 回信/留言时间「最小 > 最大」倒挂：写入时自动夹紧，加载时纠正已存的坏值。
   2) 锁屏密码框点不动：整屏任意位置点击都把焦点交给 #lock-input。 */
(function () {
  if (window.__e11Fix275) return;
  window.__e11Fix275 = 1;

  var PAIRS = [
    ['set-replyc-min-min', 'set-replyc-max-min'],
    ['set-replyc-card-min', 'set-replyc-card-max'],
    ['set-replyc-n-min', 'set-replyc-n-max'],
    ['set-reply-note-card-min', 'set-reply-note-card-max'],
    ['set-reply-note-n-min', 'set-reply-note-n-max'],
    ['set-reply-letter-min-sec', 'set-reply-letter-max-sec']
  ];

  function num(e) { var v = parseFloat(e && e.value); return isFinite(v) ? v : null; }
  function fire(e) { try { e.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {} }

  function clampPair(minEl, maxEl, edited) {
    if (!minEl || !maxEl) return;
    var a = num(minEl), b = num(maxEl);
    if (a === null || b === null) return;
    if (a <= b) return;
    if (edited === maxEl) { minEl.value = String(b); fire(minEl); }
    else { maxEl.value = String(a); fire(maxEl); }
  }

  function bindPairs() {
    PAIRS.forEach(function (p) {
      var a = document.getElementById(p[0]), b = document.getElementById(p[1]);
      if (!a || !b || a.__fx275) return;
      a.__fx275 = 1; b.__fx275 = 1;
      a.addEventListener('change', function () { setTimeout(function () { clampPair(a, b, a); }, 0); });
      b.addEventListener('change', function () { setTimeout(function () { clampPair(a, b, b); }, 0); });
      clampPair(a, b, a);
    });
  }

  /* 锁屏：整屏可点即聚焦 */
  function bindLock() {
    var sc = document.getElementById('lock-screen'), ip = document.getElementById('lock-input');
    if (!sc || !ip || sc.__lk275) return;
    sc.__lk275 = 1;
    sc.addEventListener('pointerdown', function (ev) {
      var t = ev.target;
      if (!t) return;
      if (t.closest && t.closest('button, a, #lock-forgot, #lock-skip')) return;
      try { ip.focus(); ip.setSelectionRange(ip.value.length, ip.value.length); } catch (e) { try { ip.focus(); } catch (e2) {} }
    }, true);
    sc.addEventListener('touchend', function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest('button, a')) return;
      try { if (document.activeElement !== ip) ip.focus(); } catch (e) {}
    }, { passive: true });
  }

  var raf = 0;
  function run() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; try { bindPairs(); bindLock(); } catch (e) {} });
  }
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  try { new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  setInterval(run, 1500);
  run();
})();

/* r284：取消"长按桌面图标进入编辑 / 换图标"这套手势 —— 长按不再弹「恢复图片·恢复大小·恢复图标」那条编辑栏，
   换图标统一去 设置 → 外观与美化 → 桌面美化 → 自定义图标。单击图标照旧打开应用。 */
(function () {
  if (window.__e11NoAppLongPress) return;
  window.__e11NoAppLongPress = 1;
  function disarm(e) {
    var t = e.target;
    var app = t && t.closest ? t.closest(".me-app") : null;
    if (!app) return;
    if (app.closest("#me-dock-wrap") || app.closest("#me-page-3")) return;
    /* core 在 pointerdown 里挂 560ms 定时器进编辑态，这里在它触发前把定时器清掉 */
    setTimeout(function () {
      try { window.__me1CancelPress && window.__me1CancelPress(); } catch (err) {}
      try {
        var bar = document.getElementById("me1-bar");
        if (bar && bar.style.display !== "none" && !window.__me1KeepEdit) {
          var d = document.getElementById("me1-done");
          if (d) d.click(); else bar.style.display = "none";
        }
      } catch (err) {}
    }, 170);
  }
  document.addEventListener("pointerdown", disarm, true);
  document.addEventListener("touchstart", disarm, { capture: true, passive: true });
})();
