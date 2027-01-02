/* r424：设置里的数字框「输入了但没生效」（尤其是「社交与动态」「信件」里的分钟数）
   原因：站点的保存逻辑全挂在 change 上（失焦/回车才触发）。手机数字键盘里输完数字
         直接返回、或者被其它面板重渲染，change 常常不触发，于是设置没写进 state，
         下次重渲染又从旧值读回来 —— 看起来就是「改不了」。
   做法：对设置页所有数字框额外监听 input，停止输入 600ms 后主动派发一次 change，
         让站点自己的处理（单位换算、上下限修正、save）照常执行。不重复实现任何业务逻辑。 */
(function () {
  if (window.__e11SetInput) return;
  window.__e11SetInput = 1;

  var timers = {};

  function fire(el) {
    try { el.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {}
    try { el.dispatchEvent(new Event("blur", { bubbles: true })); } catch (e) {}
  }

  function hook(el) {
    if (!el || el.__e11Si) return;
    el.__e11Si = 1;
    el.addEventListener("input", function () {
      var id = el.id || String(Math.random());
      clearTimeout(timers[id]);
      timers[id] = setTimeout(function () { fire(el); }, 600);
    });
    el.addEventListener("blur", function () {
      var id = el.id || "";
      if (timers[id]) { clearTimeout(timers[id]); delete timers[id]; }
    });
  }

  function scan() {
    var root = document.getElementById("view-settings");
    if (!root) return 0;
    var n = 0;
    root.querySelectorAll('input[id^="set-"][type="number"], input.set-input[type="number"]').forEach(function (el) {
      hook(el); n++;
    });
    return n;
  }

  function boot() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var n = scan();
      if (n > 0 || tries > 30) {
        if (n > 0) clearInterval(t);
        if (tries > 30) clearInterval(t);
      }
    }, 500);
    document.addEventListener("click", function (e) {
      var r = e.target && e.target.closest && e.target.closest("[data-ios-cat]");
      if (r) setTimeout(scan, 300);
    }, true);
    document.addEventListener("focusin", function (e) {
      var el = e.target;
      if (el && el.tagName === "INPUT" && el.type === "number") hook(el);
    }, true);
  }

  window.__e11SetInputScan = scan;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
