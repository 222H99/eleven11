/* r422：设置项「改完又变回去」的修复
   站点从云端/本机备份合并存档时，规则是「谁的 settings.__ts 更新就用谁」。
   但本地改设置时从来不写 __ts，于是云端那份旧设置一直判定更新，
   每次启动/合并就把你刚改的回复时长、概率这些顶回旧值 —— 看起来就是「改不了」。
   这里做两件事：
     1) 本地 settings 一有变化就补上 __ts = Date.now()，让本地算最新；
     2) 顺便立刻保存一次，避免改动只停在内存里。 */
(function () {
  if (window.__e11SetFix422) return;
  window.__e11SetFix422 = 1;

  var lastStr = null, armed = false;

  function nowState() {
    try { return window.__e11StateGet ? window.__e11StateGet() : null } catch (e) { return null }
  }

  function persist() {
    try { if (window.__e11PersistNow) { window.__e11PersistNow(); return } } catch (e) {}
    try { if (window.__flushSave) { window.__flushSave(true); return } } catch (e) {}
    try { var s = nowState(); if (s) localStorage.setItem("privateChat", JSON.stringify(s)) } catch (e) {}
  }

  function stamp(force) {
    var s = nowState();
    if (!s || !s.settings || typeof s.settings !== "object") return;
    var cur = null;
    try {
      /* 比较时排除 __ts 本身，否则「补时间戳」这个动作又会触发下一次比较，自己激自己 */
      var o = {};
      for (var k in s.settings) { if (k !== "__ts") o[k] = s.settings[k] }
      cur = JSON.stringify(o);
    } catch (e) { return }
    if (lastStr === null) { lastStr = cur; return }
    if (cur === lastStr && !force) return;
    lastStr = cur;
    s.settings.__ts = Date.now();
    if (window.__e11StateSet) { try { window.__e11StateSet(s) } catch (e) {} }
    persist();
    try { window.__e11SetFixAt = s.settings.__ts } catch (e) {}
  }

  /* 设置页任何输入都算一次修改（气泡内的 input/change 都是冒泡的） */
  function isSetInput(t) {
    if (!t || !t.classList) return false;
    return t.classList.contains("set-input") || t.closest && !!t.closest(".ios-pane, .set-group, #view-settings");
  }
  document.addEventListener("input", function (e) { if (isSetInput(e.target)) setTimeout(function () { stamp() }, 120) }, true);
  document.addEventListener("change", function (e) { if (isSetInput(e.target)) setTimeout(function () { stamp() }, 60) }, true);
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.closest && (t.closest(".num-step-btn") || t.closest(".set-switch") || t.closest(".ios-switch"))) setTimeout(function () { stamp() }, 200);
  }, true);

  /* 兜底轮询：每 1.2 秒比对一次，任何地方改了设置都能补上 __ts */
  setInterval(function () {
    if (!armed) { stamp(); armed = true; return }
    stamp();
  }, 1200);

  window.__e11SetFixStamp = stamp;
})();
