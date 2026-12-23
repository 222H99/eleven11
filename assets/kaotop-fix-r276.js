/* r280：顶部小气泡（#cx3-head-bubble）定位
   · 默认主题：贴着顶栏那颗大头像，整块留在顶栏带子里
   · 其他主题（微信 / IG / 古早 / QQ）：顶栏会跟着消息滚走，所以气泡改为
     贴到「对方消息头像」右侧 —— 不再管顶栏，也不许压在头像上面 */
(function () {
  if (window.__kt280) return;
  window.__kt280 = 1;

  var THEMES = ['chat-theme-wechat', 'chat-theme-ig', 'chat-theme-ios6c', 'chat-theme-ios6', 'chat-theme-qq'];

  function R(e) { try { return e ? e.getBoundingClientRect() : null; } catch (x) { return null; } }
  function isThemed() {
    var c = document.body.classList;
    for (var i = 0; i < THEMES.length; i++) if (c.contains(THEMES[i])) return true;
    return false;
  }
  function hide(b) { b.style.setProperty('display', 'none', 'important'); }
  function show(b) { b.style.removeProperty('display'); b.style.setProperty('display', 'block', 'important'); }
  function put(b, left, top) {
    b.style.setProperty('position', 'fixed', 'important');
    b.style.setProperty('left', Math.round(left) + 'px', 'important');
    b.style.setProperty('top', Math.round(top) + 'px', 'important');
    b.style.setProperty('right', 'auto', 'important');
    b.style.setProperty('bottom', 'auto', 'important');
    b.style.setProperty('transform', 'none', 'important');
    b.style.setProperty('z-index', '45', 'important');
  }

  function isDarkBody() {
    var b = document.body, h = document.documentElement;
    return b.classList.contains('ui-dark') || h.classList.contains('ui-dark') ||
           b.getAttribute('data-theme') === 'dark' || h.getAttribute('data-theme') === 'dark';
  }
  /* r287：气泡固定「白天纯白 + 黑字 / 夜间深灰 + 白字」，跟随系统，不再被强调色染色。
     走 --cx3-bg / --cx3-fg / --cx3-ln 三个变量，气泡本体和它的小尾巴会一起变。 */
  function paintInk(b) {
    try {
      var dark = isDarkBody();
      b.style.setProperty('--cx3-bg', dark ? '#1C1C1E' : '#FFFFFF', 'important');
      b.style.setProperty('--cx3-fg', dark ? '#F2F2F7' : '#0B0B0D', 'important');
      b.style.setProperty('--cx3-ln', dark ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.06)', 'important');
      b.classList.remove('kt-glass');
    } catch (e) {}
  }

  function fix() {
    var b = document.getElementById('cx3-head-bubble');
    if (!b || !b.classList.contains('on')) return;
    var vc = document.getElementById('view-chat');
    if (!vc || !vc.classList.contains('open')) return;

    var w = b.offsetWidth || 96, h = b.offsetHeight || 34;
    var vh = window.innerHeight, vw = window.innerWidth;
    var tbEl = vc.querySelector('.topbar'), tb = R(tbEl);
    var tbBottom = tb ? Math.max(0, tb.bottom) : 0;

    if (isThemed()) {
      /* 贴对方消息头像 */
      var avs = vc.querySelectorAll('.msg-row.partner .msg-avatar'), target = null;
      for (var i = 0; i < avs.length; i++) {
        var a = R(avs[i]);
        if (!a || a.width < 8 || a.height < 8) continue;
        if (a.bottom < tbBottom + 4) continue;      /* 被顶栏挡住的不算 */
        if (a.top > vh - 90) break;                  /* 已经在屏幕外 */
        target = a; break;
      }
      if (!target) { hide(b); return; }
      /* r281：像番茄钟的语录气泡那样，浮在头像上（水平居中，压住头像上沿一点点） */
      var left = Math.round(target.left - 2);
      if (left < 4) left = 4;
      if (left + w > vw - 6) left = vw - 6 - w;
      var top = Math.round(target.top - h - 4);   /* r283：整个浮在头像上方，头像完整露出 */
      if (top < tbBottom + 2) top = Math.round(tbBottom + 2);
      if (top + h > vh - 70) top = vh - 70 - h;
      show(b); put(b, left, top); paintInk(b);
      try { b.classList.add('kt-over-av', 'down'); b.classList.remove('flip'); } catch (e) {}
      return;
    }

    /* 默认主题：贴顶栏头像 */
    if (!tb || tb.height < 12 || tb.bottom <= 4) { hide(b); return; }
    var leftBtn = R(vc.querySelector('.top-left') || document.getElementById('top-back'));
    var rightBtn = R(vc.querySelector('.top-right') || document.getElementById('top-call'));
    var av = R(document.getElementById('top-avatar-partner'));
    var nm = R(document.getElementById('top-name-btn') || vc.querySelector('.top-name'));
    var minL = (leftBtn ? leftBtn.right : 0) + 8, maxR = (rightBtn ? rightBtn.left : vw) - 8;
    var l;
    if (av && av.width > 6) l = av.right + 6;
    else if (nm && nm.width > 6) l = nm.right + 8;
    else l = Math.round((vw - w) / 2);
    if (l + w > maxR) l = maxR - w;
    if (l < minL) l = minL;
    var t = Math.round(tb.top + (tb.height - h) / 2);
    if (t < tb.top + 1) t = tb.top + 1;
    if (t + h > tb.bottom - 1) t = Math.max(tb.top + 1, tb.bottom - 1 - h);

    /* 顶栏被滚走时，命中测试会露出发消息列表 → 收起，绝不压消息头像 */
    try {
      show(b); b.style.setProperty('pointer-events', 'none', 'important');
      var hit = document.elementFromPoint(Math.round(l + Math.min(10, w / 2)), Math.round(t + h / 2));
      b.style.removeProperty('pointer-events');
      if (hit && !hit.closest('#cx3-head-bubble')) {
        var inBar = !!(tbEl && (hit === tbEl || tbEl.contains(hit)));
        var inMsg = !!(hit.closest && hit.closest('#msglist'));
        if (!inBar && inMsg) { hide(b); return; }
      }
    } catch (e) {}

    show(b); put(b, l, t); paintInk(b);
  }

  var raf = 0;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; try { fix(); } catch (e) {} });
  }
  window.__kt280fix = fix;

  /* 别的模块（老的 kaotop-r242）会继续往气泡上写 left/top，
     这里盯住 style 属性的任何改动，立刻按新规则改写回来。 */
  (function watch() {
    var b = document.getElementById('cx3-head-bubble');
    if (!b) { setTimeout(watch, 600); return; }
    if (b.__kt280obs) return;
    b.__kt280obs = 1;
    try { new MutationObserver(schedule).observe(b, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {}
  })();

  window.__e11Tick('kaotopfix280', 160, fix);
  try {
    var ml = document.getElementById('msglist');
    if (ml) ml.addEventListener('scroll', function () { try { fix(); } catch (e) {} }, { passive: true });
  } catch (e) {}
  document.addEventListener('click', function () { setTimeout(fix, 90); }, true);
  window.addEventListener('resize', function () { setTimeout(fix, 120); });
})();
