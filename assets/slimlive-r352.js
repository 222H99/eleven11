/* r352：文字存储实时压
   原来 slim 只在进站空闲跑一次，之后每换一次头像/背景就会把原图塞回 localStorage，
   直到下次进站才压 —— 用户看到的就是“文字存储涨得很快”。
   现在低频盯着总字符量，明显增长就后台跑一次 slim（slim 本身幂等，已压过的不动）。 */
(function () {
  if (window.__r352) return;
  window.__r352 = 1;

  function total() {
    var n = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        n += String(localStorage.getItem(k) || "").length;
      }
    } catch (e) {}
    return n;
  }

  var last = total(), busy = false, lastRun = 0;

  function tick() {
    if (busy) return;
    if (typeof window.__e11StoreSlimRun !== "function") return;
    var now = total();
    var grew = now - last;
    last = now;
    if (grew > 120000 && Date.now() - lastRun > 20000 && now > 700000) {
      busy = true; lastRun = Date.now();
      try {
        var r = window.__e11StoreSlimRun();
        if (r && r.then) r.then(function () { busy = false }, function () { busy = false });
        else setTimeout(function () { busy = false }, 8000);
      } catch (e) { busy = false }
    }
  }
  setTimeout(tick, 12000);
  setInterval(tick, 10000);
})();
