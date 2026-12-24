/* r273：默认主题顶底栏图标底板 = 半透明玻璃圆底；
   夜间模式同样接管（名字胶囊底层恢复为半透明白）。 */
(function () {
  if (window.__e11Bar273) return;
  window.__e11Bar273 = 1;

  var done = [];
  function mark(e, props) { done.push([e, props]); }

  function themeOff() {
    var c = document.body.classList;
    return c.contains('chat-theme-wechat') || c.contains('chat-theme-ig') ||
           c.contains('chat-theme-ios6c') || c.contains('chat-theme-qq') ||
           c.contains('e11-chat-black') || c.contains('e11-custom-topbar') ||
           c.contains('e11-custom-bottombar');
  }
  function isDark() {
    var b = document.body, h = document.documentElement;
    return b.classList.contains('ui-dark') || h.classList.contains('ui-dark') ||
           h.getAttribute('data-theme') === 'dark' || b.getAttribute('data-theme') === 'dark';
  }

  function clearAll() {
    done.forEach(function (p) {
      try { p[1].forEach(function (k) { p[0].style.removeProperty(k); }); } catch (x) {}
    });
    done = [];
  }

  function set(e, map) {
    if (!e) return;
    var keys = [];
    try {
      Object.keys(map).forEach(function (k) {
        e.style.setProperty(k, map[k], 'important'); keys.push(k);
      });
      mark(e, keys);
    } catch (x) {}
  }

  function apply() {
    if (themeOff()) { clearAll(); return; }
    var v = document.getElementById('view-chat'); if (!v) return;
    var dark = isDark();
    var plate = dark
      ? { 'background': 'rgba(255,255,255,.10)', 'box-shadow': 'none',
          'border': '0', 'backdrop-filter': 'blur(10px) saturate(140%)',
          '-webkit-backdrop-filter': 'blur(10px) saturate(140%)' }
      : { 'background': 'rgba(255,255,255,.62)', 'box-shadow': '0 1px 2px rgba(0,0,0,.05)',
          'border': '.5px solid rgba(0,0,0,.06)', 'backdrop-filter': 'blur(10px) saturate(160%)',
          '-webkit-backdrop-filter': 'blur(10px) saturate(160%)' };
    var pillSkin = dark
      ? { 'background': 'rgba(255,255,255,.12)', 'box-shadow': 'none', 'border': '0' }
      : { 'background': 'rgba(255,255,255,.72)', 'box-shadow': '0 1px 2px rgba(0,0,0,.05)',
          'border': '.5px solid rgba(0,0,0,.06)' };
    /* r274：图标描边跟随主题强调色；r285：强调色还是默认蓝时，白天用近黑、夜间用白 —— 顶底栏所有图标统一一色 */
    var accentNow = '';
    try { accentNow = String(getComputedStyle(document.documentElement).getPropertyValue('--accent') || '').trim().toLowerCase().replace(/\s+/g, ''); } catch (e) {}
    var accentDefault = !accentNow || accentNow === '#3478f6' || accentNow === 'rgb(52,120,246)' || accentNow === '#3478f6ff';
    var inkColor = accentDefault ? (dark ? '#F2F2F7' : '#0B0B0D') : 'var(--accent, #3478F6)';
    var nameColor = dark ? '#F2F2F7' : '#0B0B0D';

    var top = v.querySelector('.topbar'), bot = v.querySelector('.bottombar');
    if (top) {
      var tb = top.querySelectorAll('button');
      for (var i = 0; i < tb.length; i++) {
        if (tb[i].id === 'top-name-btn') set(tb[i], pillSkin); else set(tb[i], plate);
      }
      var pl = top.querySelector('#top-name-btn'); if (pl) set(pl, pillSkin);
      var ic = top.querySelectorAll('.icon');
      for (var a = 0; a < ic.length; a++) set(ic[a], { 'stroke': inkColor, 'color': inkColor });
      var nm = top.querySelectorAll('.top-name, .top-sub, .top-caret');
      for (var b = 0; b < nm.length; b++) set(nm[b], { 'color': nameColor });
      var dots = top.querySelectorAll('.top-dots i');
      for (var d = 0; d < dots.length; d++) set(dots[d], { 'background': inkColor });
      var cam = top.querySelectorAll('.top-cam svg');
      for (var c2 = 0; c2 < cam.length; c2++) set(cam[c2], { 'stroke': inkColor, 'fill': 'none' });
    }
    if (bot) {
      var bb = bot.querySelectorAll('.bb-btn');
      for (var k = 0; k < bb.length; k++) set(bb[k], plate);
      var bi = bot.querySelectorAll('.bb-btn .icon');
      for (var m = 0; m < bi.length; m++) set(bi[m], { 'stroke': inkColor, 'color': inkColor });
    }
  }

  var raf = 0;
  function schedule() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; try { apply(); } catch (e) {} }); }
  try { new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  try { var v0 = document.getElementById('view-chat'); if (v0) new MutationObserver(schedule).observe(v0, { attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) {}
  document.addEventListener('DOMContentLoaded', schedule);
  window.addEventListener('load', schedule);
  setInterval(schedule, 900);
  schedule();
})();
