/* r291：今日字卡「自动出现 + 每天自动刷新」
   1) 内容源：字卡原来只读老键 e11.core.v1（现在状态在 privateChat/IndexedDB 里），
      所以进站后永远显示"今天还没有字卡"，点进卡片页靠 DOM 兜底才有 —— 已在
      cx3-extras 里改成读真实状态。
   2) 定时自愈：情侣页刚渲染完那一刻宿主宽度可能是 0，字卡会被隐藏且不再重算；
      这里盯着，一旦宿主有宽度而字卡还没尺寸，就重排一次。
   3) 跨天：日期变了强制重算一次，保证每天自动换新三句。
*/
(function () {
  "use strict";
  if (window.__e11DailyCard291) return;
  window.__e11DailyCard291 = 1;

  function dayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  var lastDay = dayKey();

  var calm = 0, lastFix = 0;
  function beat() {
    try {
      var d = document.getElementById("cx3-daily");
      if (!d) return;
      /* r297：后台标签页整轮跳过，避免每秒读两次布局 */
      if (document.hidden) return;
      /* r297：不在字卡视图时只记跨天，不做补排（回到视图由 loop 重排） */
      var onView = window.__cx3ViewOn ? window.__cx3ViewOn() : true;
      if (!onView) { lastDay = dayKey(); return; }
      var host = document.getElementById("cp2-inner");
      var hw = host ? host.getBoundingClientRect().width : 0;
      /* 宿主有宽度、字卡却没尺寸或被藏起来 → 说明那次排布发生在渲染前，补一次 */
      if (hw > 300 && (d.getBoundingClientRect().width < 40 || d.style.visibility === 'hidden')) {
        /* r292：补排最多连试 6 次、间隔 ≥1.5s，避免每秒重排造成卡顿 */
        var now2 = Date.now();
        if (calm < 6 && now2 - lastFix > 1500) {
          calm++; lastFix = now2;
          if (window.__cx3Loop) window.__cx3Loop();
          else if (window.placeDaily) window.placeDaily();
        }
      } else { calm = 0; }
      var now = dayKey();
      if (now !== lastDay) {
        lastDay = now;
        if (window.__cx3Loop) window.__cx3Loop();
        try { window.toast && window.toast("今日字卡已更新"); } catch (e) {}
      }
    } catch (e) {}
  }

  setInterval(beat, 1000);
  setTimeout(beat, 600);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(beat, 120); });
})();
