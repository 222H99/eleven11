/* r358：今日字卡换图（第三版，改走页面自带的原生选图框）
   前两版试过自建 input，真机上仍有时点不开。这次直接用页面里已经存在的 #file-me-av
   （它本来就是字卡头像的选图框，change 里写的就是 cardMeAvatar），
   把它从 display:none 改成 1px 悬浮，保证 iOS/安卓都能弹相册。 */
(function () {
  if (window.__r358card) return;
  window.__r358card = 1;

  function toastM(t) {
    try { if (typeof window.toast === "function") return window.toast(t) } catch (e) {}
    try {
      var d = document.createElement("div");
      d.textContent = t;
      d.style.cssText = "position:fixed;left:50%;bottom:18%;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#fff;font-size:13px;padding:9px 15px;border-radius:12px;z-index:2147483000";
      document.body.appendChild(d);
      setTimeout(function () { d.remove() }, 1600);
    } catch (e) {}
  }

  function makeLive(inp) {
    if (!inp || inp.__r358live) return inp;
    inp.__r358live = 1;
    inp.style.setProperty("position", "fixed", "important");
    inp.style.setProperty("left", "50%", "important");
    inp.style.setProperty("top", "50%", "important");
    inp.style.setProperty("width", "2px", "important");
    inp.style.setProperty("height", "2px", "important");
    inp.style.setProperty("opacity", "0.012", "important");
    inp.style.setProperty("display", "block", "important");
    inp.style.setProperty("border", "0", "important");
    inp.style.setProperty("padding", "0", "important");
    inp.style.setProperty("z-index", "2147483000", "important");
    inp.style.setProperty("pointer-events", "auto", "important");
    return inp;
  }

  var lastPick = 0;

  function pick() {
    var inp = document.getElementById("file-me-av");
    if (!inp) { toastM("找不到选图框，刷新一下再试"); return }
    makeLive(inp);
    lastPick = Date.now();
    try { inp.value = "" } catch (e) {}
    try { inp.click() } catch (e) { toastM("这台设备不支持选图") }
  }

  function reloadFace() {
    /* 选完图后：core 的 change 已经把图写进 cardMeAvatar，这里只负责立刻重绘 */
    try { window.__e11AvSyncRun && window.__e11AvSyncRun() } catch (e) {}
    try { window.__e11AvatarMap358 && window.__e11AvatarMap358() } catch (e) {}
    try { typeof renderCalendarPage === "function" && renderCalendarPage() } catch (e) {}
    try { typeof renderAll === "function" && renderAll() } catch (e) {}
    var el = document.getElementById("cal-diary-av");
    var v = "";
    try { v = String((state.profile || {}).cardMeAvatar || "") } catch (e) {}
    if (el && v && el.getAttribute("src") !== v) el.src = v;
    toastM("今日字卡头像已更新");
  }

  function bindFile() {
    var inp = document.getElementById("file-me-av");
    if (!inp || inp.__r358chg) return;
    inp.__r358chg = 1;
    makeLive(inp);
    inp.addEventListener("change", function () {
      if (!inp.files || !inp.files[0]) return;
      setTimeout(reloadFace, 260);
      setTimeout(reloadFace, 1200);
    });
  }

  function bindCard() {
    var el = document.getElementById("cal-diary-av");
    if (!el || el.__r358) return;
    el.__r358 = 1;
    el.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      pick();
    }, true);
  }

  function boot() { bindFile(); bindCard() }
  boot();
  [800, 2000, 4000, 8000].forEach(function (t) { setTimeout(boot, t) });
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.id === "cal-diary-av") { e.preventDefault(); e.stopPropagation(); pick() }
  }, true);
  window.__e11PickCardAv = pick;
})();
