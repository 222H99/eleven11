/* r372：密码统一为 102611
   以前的「多源密码记忆」逻辑全部作废：不管这台浏览器之前存过什么密码，
   一律按 102611 处理——启动时把存储里的密码哈希改回默认值，
   输入 102611（含全角）也直接放行，不等站点自己的校验。 */
(function () {
  var DEF = "p1:1jdgfyk-1312ccg";     // 102611 对应的哈希
  var K1 = "e11.lockPwd.v1", K2 = "e11.pwPass.v1", KB = "e11.lockPwd.bak.v2", CK = "e11pwbak2";
  var PASS = "102611";

  function norm(s) {
    return String(s || "")
      .replace(/[\uFF10-\uFF19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248) })
      .replace(/[\s\u3000]+/g, "");
  }

  // 把所有密码痕迹统一成默认密码
  function reset() {
    try { if (localStorage.getItem(K1) !== DEF) localStorage.setItem(K1, DEF) } catch (e) {}
    try { if (localStorage.getItem(K2) !== DEF) localStorage.setItem(K2, DEF) } catch (e) {}
    try { if (localStorage.getItem(KB) !== DEF) localStorage.setItem(KB, DEF) } catch (e) {}
    try { document.cookie = CK + "=" + encodeURIComponent(DEF) + "; Max-Age=63072000; Path=/; SameSite=Lax" } catch (e) {}
    try { if (window.state && state.settings && state.settings.entryPwd !== DEF) state.settings.entryPwd = DEF } catch (e) {}
    try { var M = window.__E11LS && window.__E11LS.mem; if (M) { M[K1] = DEF; M[K2] = DEF; M[KB] = DEF } } catch (e) {}
  }

  // 放行：走站点自己的解锁成功后流程
  function pass() {
    try { state.settings.unlocked = true } catch (e) {}
    try { window.__lockPassed = 1 } catch (e) {}
    try { document.body.classList.remove("auth-locked", "e11-locked") } catch (e) {}
    try { var v = document.getElementById("lock-screen"); v && v.classList.remove("show") } catch (e) {}
    try { sessionStorage.setItem("e11.lockSession.v1", "1") } catch (e) {}
    try { typeof __afterLockPass === "function" && __afterLockPass() } catch (e) {}
  }

  function tryPass() {
    var inp = document.getElementById("lock-input");
    if (!inp) return false;
    var nv = norm(inp.value);
    if (nv !== inp.value) { try { inp.value = nv } catch (e) {} }
    if (nv === PASS) { reset(); pass(); return true }
    return false;
  }

  function hook() {
    var btn = document.getElementById("lock-btn");
    var inp = document.getElementById("lock-input");
    if (btn && !btn.__r372) {
      btn.__r372 = 1;
      btn.addEventListener("click", function (e) {
        if (tryPass()) { e.preventDefault(); e.stopImmediatePropagation() }
      }, true);
    }
    if (inp && !inp.__r372) {
      inp.__r372 = 1;
      inp.addEventListener("keydown", function (e) {
        if ((e.key === "Enter" || e.keyCode === 13) && tryPass()) { e.preventDefault(); e.stopImmediatePropagation() }
      }, true);
      inp.addEventListener("input", function () {
        var v = this.value, n = norm(v);
        if (n !== v) this.value = n;
      }, true);
    }
  }

  reset();
  setTimeout(reset, 400); setTimeout(reset, 1500); setTimeout(reset, 5000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook);
  else hook();
  setInterval(function () { hook(); reset() }, 2500);
  document.addEventListener("click", function () { setTimeout(reset, 300) }, true);
})();
