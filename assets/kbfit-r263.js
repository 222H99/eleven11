/* Eleven×11 · r263 键盘遮挡修复
   问题：iOS / 安卓 PWA 里键盘弹起时，锁屏密码框、输名字等输入框会被键盘压住看不见。
   做法：用 visualViewport 算出键盘真实高度，把当前聚焦的输入区整体上移；
        再兜一层 scrollIntoView，保证输入框始终在可视区中间。 */
(function () {
  "use strict";
  var vv = window.visualViewport;
  var root = document.documentElement;
  var lastKb = -1;

  function kbHeight() {
    if (!vv) return 0;
    var h = (window.innerHeight || 0) - vv.height - (vv.offsetTop || 0);
    return h > 90 ? Math.round(h) : 0;
  }

  function apply() {
    var kb = kbHeight();
    if (kb === lastKb) return;
    lastKb = kb;
    root.style.setProperty("--e11-kb", kb + "px");
    if (kb > 0) document.body.classList.add("e11-kb");
    else document.body.classList.remove("e11-kb");

    /* 聚焦中的输入框：滚到可视区中间 */
    var el = document.activeElement;
    if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && kb > 0) {
      try {
        el.scrollIntoView({ block: "center", inline: "nearest" });
      } catch (_) {
        try { el.scrollIntoView(); } catch (__) {}
      }
    }
  }

  if (vv) {
    vv.addEventListener("resize", apply);
    vv.addEventListener("scroll", apply);
  }
  window.addEventListener("orientationchange", function () {
    setTimeout(apply, 260);
  });
  window.addEventListener("resize", function () {
    setTimeout(apply, 60);
  });

  /* 聚焦后稍等键盘动画结束再算一次 */
  document.addEventListener(
    "focusin",
    function (e) {
      var t = e.target;
      if (!t || !/^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
      setTimeout(apply, 120);
      setTimeout(apply, 380);
      setTimeout(function () {
        try { t.scrollIntoView({ block: "center", inline: "nearest" }); } catch (_) {}
      }, 420);
    },
    true
  );
  document.addEventListener(
    "focusout",
    function () {
      setTimeout(apply, 120);
    },
    true
  );

  apply();
})();
