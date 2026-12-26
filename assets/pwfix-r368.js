/* r368：有些浏览器里「密码页认不出、输对也报密码错误」
   排查结论：密码哈希只存在 e11.lockPwd.v1 / e11.pwPass.v1 两处，而这两处都在 localStorage 里。
   iOS Safari、微信内置、部分国产浏览器会定期清掉本地存储（Safari 的 7 天不访问规则也会清），
   于是一部分浏览器上这两个键没了 → lockPwd() 回落到默认密码 → 你输自己的密码就变“密码错误”。
   这里做三件事：
   1) 把密码哈希额外留一份到 cookie 和 e11.lockPwd.bak.v2（能被清的机会小得多）；
   2) 提交密码前把全角数字、空格清掉，并用多源密码一起比对，任一命中就把主键补回去，让原流程正常通过；
   3) 如果一个源都读不到密码，明确告诉你“这台浏览器没存到密码”，别让你以为是输错。 */
(function () {
  var K1 = "e11.lockPwd.v1", K2 = "e11.pwPass.v1", KB = "e11.lockPwd.bak.v2";
  var CK = "e11pwbak2", DEF = "p1:1jdgfyk-1312ccg";

  // 必须与站点 __lockHash 完全一致（用的是浮点乘法再截 32 位，不是 imul）
  function H(t) {
    t = String(t || "");
    var e = 2166136261, n;
    for (n = 0; n < t.length; n++) e = 16777619 * (e ^= t.charCodeAt(n)) >>> 0;
    var a = 2654435769, r;
    for (r = t.length - 1; r >= 0; r--) a = 2654435761 * (a ^= t.charCodeAt(r)) >>> 0;
    return "p1:" + e.toString(36) + "-" + a.toString(36);
  }
  function norm(s) {
    return String(s || "")
      .replace(/[\uFF10-\uFF19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248) })
      .replace(/[\s\u3000]+/g, "");
  }
  function isP(v) { return typeof v === "string" && v.indexOf("p1:") === 0 }
  function push(out, v) { if (isP(v) && out.indexOf(v) < 0) out.push(v) }

  function cands() {
    var out = [];
    try { push(out, localStorage.getItem(K1)); push(out, localStorage.getItem(K2)); push(out, localStorage.getItem(KB)) } catch (e) {}
    try {
      var m = document.cookie.match(new RegExp("(?:^|; )" + CK + "=([^;]*)"));
      if (m) push(out, decodeURIComponent(m[1]));
    } catch (e) {}
    try {
      var M = window.__E11LS && window.__E11LS.mem;
      if (M) { push(out, M[K1]); push(out, M[K2]); push(out, M[KB]) }
    } catch (e) {}
    try { if (window.state && state.settings) push(out, String(state.settings.entryPwd || "")) } catch (e) {}
    return out.filter(function (v) { return v !== DEF });
  }

  function saveBak(hv) {
    if (!isP(hv) || hv === DEF) return;
    try { if (localStorage.getItem(KB) !== hv) localStorage.setItem(KB, hv) } catch (e) {}
    try { document.cookie = CK + "=" + encodeURIComponent(hv) + "; Max-Age=63072000; Path=/; SameSite=Lax" } catch (e) {}
  }

  function seed() {
    var c = cands();
    if (c.length) saveBak(c[0]);
  }

  function hint(txt) {
    try {
      var el = document.getElementById("__r368_h");
      if (!el) {
        el = document.createElement("div");
        el.id = "__r368_h";
        el.style.cssText = "position:fixed;left:0;right:0;bottom:96px;text-align:center;font:13px -apple-system,system-ui;color:#fff;z-index:99999;pointer-events:none";
        document.body.appendChild(el);
      }
      el.innerHTML = '<span style="display:inline-block;max-width:80%;padding:9px 14px;border-radius:14px;background:rgba(0,0,0,.72)">' + txt + "</span>";
      clearTimeout(el.__t);
      el.__t = setTimeout(function () { try { el.parentNode.removeChild(el) } catch (e) {} }, 3200);
    } catch (e) {}
  }

  function pre() {
    var inp = document.getElementById("lock-input");
    if (!inp) return;
    var raw = String(inp.value || "");
    var nv = norm(raw);
    if (nv !== raw) { try { inp.value = nv } catch (e) {} }
    if (!nv) return;
    var hv = H(nv);
    var c = cands();
    if (c.indexOf(hv) >= 0) {
      // 命中：把主键补齐，让站点自己的校验直接通过
      try { localStorage.setItem(K1, hv) } catch (e) {}
      try { localStorage.setItem(K2, hv) } catch (e) {}
      saveBak(hv);
      return;
    }
    if (!c.length) {
      hint("这台浏览器没存到你的密码（数据还在）。点「忘记密码」重置一个就行。");
    }
  }

  function hook() {
    var btn = document.getElementById("lock-btn");
    var inp = document.getElementById("lock-input");
    if (btn && !btn.__r368) {
      btn.__r368 = 1;
      btn.addEventListener("click", pre, true);
    }
    if (inp && !inp.__r368) {
      inp.__r368 = 1;
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.keyCode === 13) pre() }, true);
      inp.addEventListener("input", function () {
        var v = this.value;
        if (/[\uFF10-\uFF19\u3000\s]/.test(v)) {
          var n2 = norm(v);
          if (n2 !== v) this.value = n2;
        }
      }, true);
    }
  }

  function afterPass() {
    try {
      if (window.__lockPassed) {
        var v = localStorage.getItem(K1) || localStorage.getItem(K2);
        saveBak(v);
      }
    } catch (e) {}
  }

  seed(); setTimeout(seed, 1500); setTimeout(seed, 6000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { hook() });
  else hook();
  setInterval(function () { hook(); afterPass() }, 2500);
  document.addEventListener("click", function () { setTimeout(afterPass, 600) }, true);
})();
