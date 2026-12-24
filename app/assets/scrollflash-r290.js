/* r290：发消息「闪屏」修复
   病因：核心的滚动优化会在任何 scroll 事件里给 body 加 .e11-scrolling，
        160ms 后再摘掉；而样式表里是
            body.e11-scrolling * { backdrop-filter: none !important }
        于是「发消息 → 自动滚到底 → 加类 → 摘类」这一套会把整页
        * 选中器重算两遍样式（有毛玻璃的元素还会掉一次模糊再装回去），
        在 IG / 微信这些玻璃感主题上就是肉眼可见的一下白闪。
   做法：这个类只在「用户真的用手滚/滚轮滚」时才允许加上，
        程序滚动（发消息后跳到底部、开页定位）一律不碰它。
*/
(function () {
  "use strict";
  if (window.__e11ScrollFlashFix) return;
  window.__e11ScrollFlashFix = 1;

  var userScrollUntil = 0;
  function markUser() { userScrollUntil = Date.now() + 420; }
  ["touchmove", "touchstart", "wheel", "mousedown"].forEach(function (t) {
    document.addEventListener(t, markUser, { capture: true, passive: true });
  });

  /* 拦下对 body 的 .e11-scrolling 增删 */
  try {
    var proto = DOMTokenList.prototype;
    var add = proto.add, rem = proto.remove;
    if (add && !add.__e11Patched) {
      var add2 = function () {
        try {
          if (this === document.body.classList && arguments.length === 1 &&
              String(arguments[0]) === "e11-scrolling" && Date.now() > userScrollUntil) return;
        } catch (e) {}
        return add.apply(this, arguments);
      };
      add2.__e11Patched = 1;
      proto.add = add2;
    }
    if (rem && !rem.__e11Patched) {
      var rem2 = function () { return rem.apply(this, arguments); };
      rem2.__e11Patched = 1;
      proto.remove = rem2;
    }
  } catch (e) {}

  /* 万一已经被别处加上（比如进入页面时的那次滚动），直接摘掉 */
  function tidy() {
    try {
      if (Date.now() > userScrollUntil && document.body.classList.contains("e11-scrolling"))
        document.body.classList.remove("e11-scrolling");
    } catch (e) {}
  }
  window.__e11Tick && window.__e11Tick("scrollflash290", 500, tidy);
  setTimeout(tidy, 1200);
})();
