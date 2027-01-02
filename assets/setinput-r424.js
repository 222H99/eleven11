/* r425：设置里的数字框「改了还是弹回去」
   两个原因：
   1) 站点只挂 change（失焦才保存），手机键盘输完直接返回 → 没保存；
   2) 站点有「最快 ≤ 最慢」这类联动修正：把「最快」改到比「最慢」大时，
      站点会把「最快」压回「最慢」（等于改不动）。
   做法：
   - 停止输入 600ms 主动派发 change，让站点照常保存；
   - 若发现值被压回（说明撞上了联动上限），把对侧的 max 同步抬高到你想设的值，
     再重新提交一次，并 toast 告诉你「已把最慢调到 X」；
   - 只要值被站点接受就静默，不打扰。 */
(function () {
  if (window.__e11SetInput2) return;
  window.__e11SetInput2 = 1;

  var timers = {};
  var want = {};

  function maxId(id) {
    if (/-min-min$/.test(id)) return id.replace(/-min-min$/, "-max-min");
    if (/-min-sec$/.test(id)) return id.replace(/-min-sec$/, "-max-sec");
    if (/-min$/.test(id)) return id.replace(/-min$/, "-max");
    return "";
  }
  function isMin(id) { return !!maxId(id); }

  function fire(el) {
    try { el.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {}
  }
  function num(el) { var v = Number(el && el.value); return isNaN(v) ? null : v; }

  /* 提交一次；若被压回，则抬高对侧 max 再提交 */
  function submit(el) {
    var id = el.id;
    var v = num(el);
    if (v === null) return;
    want[id] = v;
    fire(el);
    setTimeout(function () {
      if (num(el) === v) return;                   /* 站点接受了 */
      var mid = maxId(id);
      if (!mid) return;
      var m = document.getElementById(mid);
      if (!m) return;
      var mv = num(m);
      if (mv === null || mv >= v) return;          /* 不是被 max 压的 */
      m.value = String(v);                          /* 先把最慢抬到你的值 */
      fire(m);
      setTimeout(function () {
        el.value = String(v);
        fire(el);
        try { toast("已把「最慢」同步调到 " + v + "，这样才能把「最快」设成 " + v); } catch (e) {}
      }, 220);
    }, 260);
  }

  function hook(el) {
    if (!el || el.__e11Si2) return;
    el.__e11Si2 = 1;
    el.addEventListener("input", function () {
      var id = el.id || String(Math.random());
      clearTimeout(timers[id]);
      timers[id] = setTimeout(function () { submit(el); }, 600);
    });
    /* 站点自己的 change 也可能把值压回，这里补一刀 */
    el.addEventListener("change", function () {
      if (!isMin(el.id)) return;
      setTimeout(function () {
        var w = want[el.id];
        if (w === undefined) return;
        var cur = num(el);
        if (cur === null || cur >= w) return;
        var m = document.getElementById(maxId(el.id));
        if (!m) return;
        var mv = num(m);
        if (mv === null || mv >= w) return;
        m.value = String(w); fire(m);
        setTimeout(function () { el.value = String(w); fire(el); }, 200);
      }, 300);
    });
  }

  function scan() {
    var root = document.getElementById("view-settings");
    if (!root) return 0;
    var n = 0;
    root.querySelectorAll('input[id^="set-"][type="number"], input.set-input[type="number"]').forEach(function (el) { hook(el); n++; });
    return n;
  }

  function boot() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (scan() > 0 || tries > 30) clearInterval(t);
    }, 500);
    document.addEventListener("click", function (e) {
      var r = e.target && e.target.closest && e.target.closest("[data-ios-cat]");
      if (r) setTimeout(scan, 300);
    }, true);
    document.addEventListener("focusin", function (e) {
      if (e.target && e.target.tagName === "INPUT" && e.target.type === "number") hook(e.target);
    }, true);
  }

  window.__e11SetInputScan = scan;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
