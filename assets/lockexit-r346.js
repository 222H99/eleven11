/* r346：①设置页加「锁定应用」回密码页（原先进去一次就再也不问密码，没有出口）
        ②设置页里的改动补一次 save() 兜底（数字/开关类设置有时不落盘） */
(function () {
  if (window.__r346) return;
  window.__r346 = 1;

  function hasPwd() {
    try {
      var v = localStorage.getItem("e11.lockPwd.v1");
      return !!(v && v.length > 4);
    } catch (e) { return false }
  }

  function inject() {
    var v = document.getElementById("view-settings");
    if (!v || document.getElementById("e11-lock-now") || !hasPwd()) return;
    var box = document.createElement("div");
    box.className = "set-group";
    box.style.cssText = "margin:10px 12px 0";
    box.innerHTML = '<div class="set-row" id="e11-lock-now" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between">' +
      '<span class="set-label">锁定应用<div class="set-sub">回到密码页，需要重新输入密码</div></span>' +
      '<span style="color:#9aa0a8;font-size:18px;line-height:1">›</span></div>';
    var anchor = v.querySelector(".set-group") || v.querySelector(".set-sec-title");
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor);
    else v.insertBefore(box, v.firstChild);
    var row = box.querySelector("#e11-lock-now");
    row && row.addEventListener("click", function () {
      try {
        window.__lockPassed = 0;
        window.__aboutDone = 1;
        document.documentElement.setAttribute("data-gate", "lock");
        var l = document.getElementById("lock-screen");
        if (l) l.classList.add("show");
        try { var g = document.getElementById("auth-gate"); if (g) { g.classList.remove("show"); document.body.classList.remove("auth-locked") } } catch (e) {}
        try { if (window.toast) toast("已锁定") } catch (e) {}
      } catch (e) {}
    });
  }

  function saveNow() { try { if (typeof save === "function") save() } catch (e) {} }

  document.addEventListener("change", function (e) {
    if (!e.target || !e.target.closest) return;
    if (e.target.closest("#view-settings, #view-tongpin, #view-beautify, #view-me")) saveNow();
  }, true);
  document.addEventListener("input", function (e) {
    if (!e.target || !e.target.closest) return;
    var t = e.target;
    if (t.tagName === "INPUT" || t.tagName === "TEXTAREA") {
      if (t.closest("#view-settings, #view-tongpin")) saveNow();
    }
  }, true);

  setTimeout(inject, 1200);
  setInterval(inject, 1500);
})();
