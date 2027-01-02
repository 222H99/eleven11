/* r374：密码固定 102611（其余内容完全保持 v384r369）
   1) 每次加载把主键 e11.lockPwd.v1 写回默认哈希，删掉一切改密备份/多源记忆；
   2) 输入 102611（含全角、带空格）直接放行，不依赖原流程判断；
   3) 输入别的密码拦下并提示，避免"输对也报错"的困惑；
   4) 设置页「修改密码」入口改成提示，不再允许改成别的密码。 */
(function () {
  if (window.__pw102611) return;
  window.__pw102611 = 1;

  var DEF = "p1:1jdgfyk-1312ccg", PLAIN = "102611";
  var K1 = "e11.lockPwd.v1", K2 = "e11.pwPass.v1";
  var DEAD = ["e11.lockPwd.bak.v2", "__pwForce", "__pwFixed", "e11.devicePass.v1", "e11.pwPass.v1.bak", "e11.pwdPending"];

  function H(t) {
    t = String(t || "");
    var e = 2166136261, n;
    for (n = 0; n < t.length; n++) e = 16777619 * (e ^= t.charCodeAt(n)) >>> 0;
    var a = 2654435769, r;
    for (r = t.length - 1; r >= 0; r--) a = 2654435761 * (a ^= t.charCodeAt(r)) >>> 0;
    return "p1:" + e.toString(36) + "-" + a.toString(36);
  }
  function norm(v) {
    return String(v || "")
      .replace(/[\uff10-\uff19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248) })
      .replace(/[\s\u3000]/g, "");
  }
  function isRight(v) { var s = norm(v); return s === PLAIN || H(s) === DEF }

  function scrub() {
    try { if (localStorage.getItem(K1) !== DEF) localStorage.setItem(K1, DEF) } catch (e) {}
    DEAD.forEach(function (k) { try { localStorage.removeItem(k) } catch (e) {} });
    try { document.cookie = "e11pwbak2=; Max-Age=0; Path=/" } catch (e) {}
    try { document.cookie = "e11pw=; Max-Age=0; Path=/; SameSite=Lax" } catch (e) {}
    try { if (window.state && state.settings && state.settings.entryPwd && state.settings.entryPwd !== DEF) state.settings.entryPwd = DEF } catch (e) {}
  }

  function toast(msg) {
    try { if (typeof window.toast === "function") return window.toast(msg) } catch (e) {}
    try {
      var d = document.createElement("div");
      d.textContent = msg;
      d.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.82);color:#fff;" +
        "font:14px/1.5 -apple-system,sans-serif;padding:10px 16px;border-radius:12px;z-index:2147483647;pointer-events:none";
      document.body.appendChild(d);
      setTimeout(function () { try { d.remove() } catch (e) {} }, 1800);
    } catch (e) {}
  }

  function unlock() {
    scrub();
    try { sessionStorage.setItem("e11.justUnlocked.v1", String(Date.now())); } catch (e) {}
    try { if (window.state && state.settings) { state.settings.unlocked = true; state.settings.entryPwd = DEF } } catch (e) {}
    try { window.__lockPassed = 1 } catch (e) {}
    /* r393：原来这里先把 data-gate 设成 home，导致后面 __afterLockPass 里
       gateswap 的「lock → 声明 → 开屏」分支永远进不去 —— 第一次打开就少了声明页和开屏。
       现在只把密码页收起来，gate 交回 gateswap 按流程走。 */
    try {
      var l = document.getElementById("lock-screen");
      if (l) { l.classList.remove("show"); l.style.setProperty("display", "none", "important") }
    } catch (e) {}
    try { var i = document.getElementById("lock-input"); if (i) { i.value = ""; i.blur() } } catch (e) {}
    try { if (typeof window.__afterLockPass === "function") window.__afterLockPass() } catch (e) {}
    /* 兜底：400ms 后如果还卡在 lock（声明页没起来），再直接进站 */
    setTimeout(function () {
      try {
        if (document.documentElement.getAttribute("data-gate") === "lock") {
          document.documentElement.setAttribute("data-gate", "home");
          try { document.body.setAttribute("data-gate", "home") } catch (e) {}
        }
      } catch (e) {}
    }, 400);
    try { if (typeof window.save === "function") window.save() } catch (e) {}
    try { window.__e11PersistNow && window.__e11PersistNow() } catch (e) {}
  }

  function handle(ev) {
    var inp = document.getElementById("lock-input");
    if (!inp || !norm(inp.value)) return false;
    if (isRight(inp.value)) { ev.preventDefault(); ev.stopImmediatePropagation(); unlock(); return true }
    ev.preventDefault(); ev.stopImmediatePropagation();
    inp.value = "";
    try { inp.focus({ preventScroll: true }) } catch (e) {}
    toast("密码是 102611");
    return true;
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    var btn = t && t.closest ? t.closest("#lock-btn") : null;
    if (btn) handle(ev);
  }, true);

  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter" && ev.keyCode !== 13) return;
    if (!ev.target || ev.target.id !== "lock-input") return;
    handle(ev);
  }, true);

  try { window.__e11OpenLockSetup = function () { toast("密码固定为 102611，不需要设置") } } catch (e) {}

  scrub();
  [60, 400, 1500, 4000].forEach(function (t) { setTimeout(scrub, t) });
  setInterval(scrub, 4000);
  try {
    document.addEventListener("visibilitychange", function () { if (!document.hidden) scrub() }, { passive: true });
    window.addEventListener("pageshow", scrub, { passive: true });
    window.addEventListener("storage", function (e) { if (!e || e.key === K1 || e.key === "e11.lockPwd.bak.v2") scrub() });
  } catch (e) {}
})();
