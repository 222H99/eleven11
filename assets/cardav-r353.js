/* r353：今日字卡头像独立换图
   原因：字卡头像点下去走的是 __nativePick("file-me-av")，而 #file-me-av 是 display:none 的隐藏框，
   手机上点它多数时候没反应；就算有反应也常被别处同步覆盖。
   这里给字卡一个自己的选图通道：直接造一个 1px 透明 input 点开，
   选完压到 320px 再写 profile.cardMeAvatar，并且只动字卡，不影响桌面/聊天。 */
(function () {
  if (window.__r353card) return;
  window.__r353card = 1;

  function toastM(t) {
    try { if (typeof window.toast === "function") return window.toast(t) } catch (e) {}
    try {
      var d = document.createElement("div");
      d.textContent = t;
      d.style.cssText = "position:fixed;left:50%;bottom:16%;transform:translateX(-50%);background:rgba(0,0,0,.78);color:#fff;font-size:13px;padding:8px 14px;border-radius:12px;z-index:2147483000";
      document.body.appendChild(d);
      setTimeout(function () { d.remove() }, 1600);
    } catch (e) {}
  }

  function apply(url) {
    state.profile = state.profile || {};
    state.profile.cardMeAvatar = url;
    try { save() } catch (e) {}
    var el = document.getElementById("cal-diary-av");
    if (el) el.src = url;
    var lt = document.getElementById("lt-write-av");
    if (lt) lt.src = url;
    try { renderCalendarPage() } catch (e) {}
    try { window.__e11AvSyncRun && window.__e11AvSyncRun() } catch (e) {}
    toastM("今日字卡头像已更新");
  }

  function pickCard() {
    var inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "image/*";
    inp.style.cssText = "position:fixed;left:50%;top:50%;width:1px;height:1px;opacity:.01;border:0;padding:0;background:transparent;z-index:2147483000";
    document.body.appendChild(inp);
    window.__e11CardInput = inp;
    var done = false;
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      setTimeout(function () { try { inp.remove() } catch (e) {} }, 300);
      if (!f) return;
      done = true;
      var fr = new FileReader();
      fr.onload = function () {
        var raw = String(fr.result || "");
        if (!raw) { toastM("换图失败，再试一次"); return; }
        try {
          var im = new Image();
          im.onload = function () {
            try {
              var s = Math.min(1, 320 / Math.max(im.width || 1, im.height || 1));
              var c = document.createElement("canvas");
              c.width = Math.max(1, Math.round((im.width || 1) * s));
              c.height = Math.max(1, Math.round((im.height || 1) * s));
              var x = c.getContext("2d");
              x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
              x.drawImage(im, 0, 0, c.width, c.height);
              apply(c.toDataURL("image/jpeg", 0.84));
            } catch (e) { apply(raw) }
          };
          im.onerror = function () { apply(raw) };
          im.src = raw;
        } catch (e) { apply(raw) }
      };
      fr.onerror = function () { toastM("换图失败，再试一次") };
      fr.readAsDataURL(f);
    });
    try { inp.click() } catch (e) { toastM("设备不支持选图") }
    setTimeout(function () { if (!done) { try { inp.remove() } catch (e) {} } }, 120000);
  }

  function bind() {
    var el = document.getElementById("cal-diary-av");
    if (!el || el.__r353) return;
    el.__r353 = 1;
    el.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      pickCard();
    }, true);
  }

  bind();
  setTimeout(bind, 1500);
  setTimeout(bind, 5000);
  window.__e11PickCardAv = pickCard;
})();
