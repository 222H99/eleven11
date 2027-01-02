/* r411：横向翻页兜底 + iPhone 式惯性
   背景：r388 的兜底是「手指跟手改 scrollLeft，松手 scrollTo 吸到整页」——
        没有速度、抬手即停，所以手感发涩，用户反馈「一点都不顺滑」。
   现在：1:1 跟手、记速度、松手带惯性滑行、越界橡皮筋回弹、最后 ease-out 吸页。
        原生本来就正常的机型（iOS / 大部分 Chrome）依然完全不插手，
        只有检测到原生 scrollLeft 不动时才接管；接管期间关掉 scroll-snap，
        避免「原生吸附」和「惯性动画」互相打架。
        调试：?swipeforce=1 强制接管。 */
(function () {
  if (window.__e11SwipeFix) return;
  window.__e11SwipeFix = 1;

  var FORCE = /[?&]swipeforce=1/.test(location.search || "");
  var RAIL = 0.35;        /* 越界阻尼 */
  var FLING = 0.32;       /* px/ms，超过就算「轻扫」，必翻一页 */
  var DECAY = 0.90;       /* 惯性每帧衰减（越短滑行越「一页一页」） */

  var pager = null;
  function getPager() {
    if (pager && pager.isConnected) return pager;
    pager = document.getElementById("me-pager");
    return pager;
  }
  function pageW(p) { return p.clientWidth || window.innerWidth || 1 }
  function maxScroll(p) { return Math.max(0, p.scrollWidth - p.clientWidth) }

  var raf = 0;
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0 } }
  function noSnap(p) {
    try { p.style.scrollSnapType = "none"; p.style.webkitScrollSnapType = "none" } catch (e) {}
  }
  function reSnap(p) {
    try { p.style.scrollSnapType = ""; p.style.webkitScrollSnapType = "" } catch (e) {}
  }

  /* 松手后：先按速度自由滑行，速度衰减到快停时再用 ease-out 收到整页 */
  function settle(p, dest, w) {
    stop();
    var from = p.scrollLeft;
    if (Math.abs(dest - from) < 0.5) { p.scrollLeft = dest; return }
    var dur = Math.min(430, Math.max(190, Math.abs(dest - from) * 0.85));
    var t0 = performance.now();
    function step(now) {
      var t = (now - t0) / dur;
      if (t > 1) t = 1;
      var e = 1 - Math.pow(1 - t, 3);
      try { p.scrollLeft = from + (dest - from) * e } catch (e2) {}
      if (t < 1) raf = requestAnimationFrame(step);
      else { raf = 0; try { p.scrollLeft = dest } catch (e3) {}; reSnap(p) }
    }
    raf = requestAnimationFrame(step);
  }

  function flingTo(p, v, dest, w) {
    stop();
    var pos = p.scrollLeft, vel = v * 16.67, last = performance.now();
    var mx = maxScroll(p), guard = 0;
    /* 只允许在本页到目标页之间滑，最多出界 24px 做回弹，
       绝不借惯性冲进下一页再被拉回来（用户明确不要这种「跳过去又弹回来」） */
    var lo = Math.min(pos, dest) - 24, hi = Math.max(pos, dest) + 24;
    function step(now) {
      var dt = now - last;
      last = now;
      if (!(dt > 0)) dt = 16.67;
      if (dt > 50) dt = 50;
      var k = dt / 16.67;
      pos += vel * k;
      vel *= Math.pow(DECAY, k);
      if (pos < 0) { pos = pos * 0.5; vel = -vel * 0.35 }
      else if (pos > mx) { pos = mx + (pos - mx) * 0.5; vel = -vel * 0.35 }
      if (pos > hi) { pos = hi - (pos - hi) * 0.4; if (vel > 0) vel = 0 }
      else if (pos < lo) { pos = lo + (lo - pos) * 0.4; if (vel < 0) vel = 0 }
      try { p.scrollLeft = pos } catch (e) {}
      guard++;
      if (Math.abs(vel) > 0.9 && guard < 90) raf = requestAnimationFrame(step);
      else { raf = 0; settle(p, dest, w) }
    }
    raf = requestAnimationFrame(step);
  }

  var isAndroid = /Android/i.test(navigator.userAgent || "");
  var st = null, smp = [];
  function onStart(e) {
    var p = getPager();
    if (!p || !e.touches || e.touches.length !== 1) { st = null; return }
    stop();
    smp = [];
    st = { x: e.touches[0].clientX, y: e.touches[0].clientY, sl: p.scrollLeft, manual: false, judged: false, w: pageW(p) };
    smp.push({ t: performance.now(), x: e.touches[0].clientX });
  }
  function onMove(e) {
    if (!st || !e.touches) return;
    var p = getPager();
    if (!p) return;
    var cx = e.touches[0].clientX, cy = e.touches[0].clientY;
    var dx = st.x - cx, dy = st.y - cy;
    smp.push({ t: performance.now(), x: cx });
    if (smp.length > 6) smp.shift();
    if (Math.abs(dx) < 6 && !st.judged) return;
    if (Math.abs(dx) <= Math.abs(dy) && !st.manual) return;   /* 竖滑交给页面 */
    if (!st.judged) {
      st.judged = true;
      /* 安卓一律接管：原生 scroll-snap 在多数国产浏览器/WebView 上抬手就硬吸，
         手感发涩；由我们自己跟手 + 惯性 + 收尾，才谈得上「像 iPhone」 */
      st.manual = FORCE || isAndroid || Math.abs(p.scrollLeft - st.sl) <= 4;
      if (st.manual) noSnap(p);
    }
    if (!st.manual) return;
    var target = st.sl + dx;
    var mx = maxScroll(p);
    if (target < 0) target = target * RAIL;
    else if (target > mx) target = mx + (target - mx) * RAIL;
    try { p.scrollLeft = target } catch (e2) {}
    try { e.preventDefault() } catch (e3) {}
  }
  function velocity() {
    if (smp.length < 2) return 0;
    var last = smp[smp.length - 1], first = smp[0];
    for (var i = smp.length - 1; i >= 0; i--) {
      if (last.t - smp[i].t > 110) { first = smp[i]; break }
      first = smp[i];
    }
    var dt = last.t - first.t;
    if (dt < 8) return 0;
    return (first.x - last.x) / dt;   /* px/ms，正=向左滑=前进 */
  }
  function onEnd() {
    try { window.__e11Ends = (window.__e11Ends || 0) + 1; window.__e11EndSt = st ? 1 : 0 } catch (e0) {}
    if (!st) return;
    var p = getPager();
    var manual = st.manual, w = st.w || 1, sl0 = st.sl, v = velocity();
    st = null;
    if (!p || !manual) return;
    var cur = p.scrollLeft, mx = maxScroll(p), maxIdx = Math.round(mx / w);
    var baseIdx = Math.round(sl0 / w);
    var idx;
    /* 用「手指已经拖走的距离 + 速度展望」判页，单看当前 scrollLeft 会把快速轻扫判回原位 */
    var moved = (cur - sl0) + v * 110;
    if (Math.abs(v) > FLING) idx = baseIdx + (v > 0 ? 1 : -1);          /* 轻扫：必翻一页 */
    else if (moved > w * 0.15) idx = baseIdx + 1;
    else if (moved < -w * 0.15) idx = baseIdx - 1;
    else idx = baseIdx;
    window.__e11SwipeLog = { v: Math.round(v * 1000) / 1000, cur: Math.round(cur), sl0: Math.round(sl0), moved: Math.round(moved), idx: idx, w: Math.round(w) };
    if (idx < 0) idx = 0;
    if (idx > maxIdx) idx = maxIdx;
    var dest = idx * w;
    /* 目标就是当前位置（末页再往同方向扫、或小晃动回原页）：不再跑惯性，
       否则会在边界上反复回弹，抬手后拖着一秒多才停 */
    if (Math.abs(dest - cur) < 1) { try { p.scrollLeft = dest } catch (e) {}; reSnap(p); try { window.__mePage = idx } catch (e) {}; return }
    if (Math.abs(v) > 0.06) flingTo(p, v, dest, w);
    else settle(p, dest, w);
    if (!raf) reSnap(p);
    try { window.__mePage = idx } catch (e) {}
  }

  document.addEventListener("touchstart", onStart, { passive: true, capture: true });
  document.addEventListener("touchmove", onMove, { passive: false, capture: true });
  document.addEventListener("touchend", onEnd, { passive: true, capture: true });
  document.addEventListener("touchcancel", onEnd, { passive: true, capture: true });

  /* 键盘/程序翻页也保证整页对齐（个别机型 snap 不生效） */
  window.__e11SwipeGo = function (n) {
    var p = getPager(); if (!p) return;
    settle(p, n * pageW(p), pageW(p));
  };
})();
