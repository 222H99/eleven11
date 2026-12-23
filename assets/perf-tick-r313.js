/* r313：定时器治理（性能）
   实测：启动后常驻 setInterval 63 个，其中 <500ms 的 8 个、>=10s 的 17 个。
   问题一：大量低频定时器在启动同一瞬间集体首跳，形成卡顿尖峰。
   问题二：任何一个 tick 抛错都会打断该定时器后续逻辑，并刷屏。
   做法：拦一层 setInterval ——
     1) ms >= 800 的低频定时器，首次触发延后 400~1200ms 随机，错开启动高峰；
     2) 每次 tick 包 try/catch，错误计数不再向外抛；
     3) 负数 id 是「延后首跳」的虚拟句柄，clearInterval 照样能清干净。
   高频（<800ms）定时器保持原样，避免影响动画/输入的实时性。
   关掉这一层：window.__e11TickGateOff = 1（在加载本脚本前设置）。 */
(function () {
  "use strict";
  if (window.__e11TickGate || window.__e11TickGateOff) return;
  window.__e11TickGate = 1;

  var rawSet = window.setInterval;
  var rawClear = window.clearInterval;
  var fakeId = -1;
  var pending = {};

  window.__e11TickErr = 0;
  window.__e11TickJittered = 0;

  function guard(fn) {
    return function () {
      try { return fn.apply(this, arguments); }
      catch (e) {
        window.__e11TickErr++;
        if (window.__e11TickErr <= 8) {
          try { console.warn("[tick]", (e && e.message) || e); } catch (_) {}
        }
      }
    };
  }

  window.setInterval = function (fn, ms) {
    if (typeof fn !== "function") return rawSet.call(window, fn, ms);
    var m = Number(ms) || 0;
    var w = guard(fn);

    if (m >= 800) {
      var fid = fakeId--;
      var delay = 400 + Math.floor(Math.random() * 800);
      var slot = { to: 0, real: 0 };
      slot.to = setTimeout(function () {
        slot.to = 0;
        if (!pending[fid]) return;
        w();
        slot.real = rawSet.call(window, w, m);
      }, delay);
      pending[fid] = slot;
      window.__e11TickJittered++;
      return fid;
    }
    return rawSet.call(window, w, m);
  };

  window.clearInterval = function (id) {
    if (id < 0 && pending[id]) {
      var s = pending[id];
      delete pending[id];
      if (s.to) { try { clearTimeout(s.to); } catch (_) {} }
      if (s.real) { try { rawClear.call(window, s.real); } catch (_) {} }
      return;
    }
    return rawClear.call(window, id);
  };

  /* ---- 低端设备降级：关掉毛玻璃 ---- */
  try {
    var lite = window.__e11LiteForce;
    if (lite === undefined) {
      var cores = navigator.hardwareConcurrency || 8;
      var mem = navigator.deviceMemory || navigator.deviceMemory === 0 ? navigator.deviceMemory : 8;
      /* 只在极低端才降级：<=2 核 或 <=2G 内存。4 核机器不动，避免误伤中端机视觉 */
      lite = (cores <= 2) || (mem && mem <= 2);
    }
    if (lite) {
      document.documentElement.classList.add("e11-lite");
      window.__e11Lite = 1;
    }
  } catch (e) {}

  /* ---- 后台暂停动画，回前台恢复 ---- */
  try {
    document.addEventListener("visibilitychange", function () {
      try {
        document.documentElement.classList.toggle("e11-bg", !!document.hidden);
      } catch (e) {}
    }, { passive: true });
  } catch (e) {}
})();
