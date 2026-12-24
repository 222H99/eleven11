/* r343：头像同步补丁
   背景：头像有十几个节点（资料页右上角 #avatar-me、桌面 #me-av、情侣卡 #cp2-av-me /
        #cp2-av-partner、通话 #call-avatar …），换头像时只有部分节点会重绘，
        用户就看到"头像更新不显示"。
   做法：把 state 里的头像值同步到所有头像节点；只在值真的不同时才写，避免闪烁；
        视图切换 / 数据变化时才跑，不做定时轮询。 */
(function () {
  if (window.__e11AvSync) return;
  window.__e11AvSync = 1;

  var IMG_TARGETS = [
    ["#me-av", "me"],
    ["#avatar-me", "me"],
    ["#cp2-av-me", "me"],
    ["#cp2-chat-me-av", "me"],
    ["#cp2-block-av", "me"],
    ["#cal-diary-av", "me"],
    ["#call-avatar", "me"],
    ["#call-mini-avatar", "me"],
    ["#avatar-partner", "partner"],
    ["#top-avatar-partner", "partner"],
    ["#cp2-av-partner", "partner"],
    ["#cp2-chat-partner-av", "partner"]
  ];

  function val(who) {
    try {
      if (who === "me") return String((state.me && (state.me.avatar || state.me.av)) || "");
      return String((state.partner && (state.partner.avatar || state.partner.av)) || "");
    } catch (e) { return "" }
  }
  function isImg(v) { return /^data:image\//i.test(v) || /^blob:/i.test(v) || /^https?:\/\//i.test(v) }

  function apply(el, v) {
    if (!el || !v) return;
    try {
      if (el.tagName === "IMG") {
        if (el.getAttribute("src") !== v) el.setAttribute("src", v);
        if (el.style.backgroundImage) el.style.backgroundImage = "";
        return;
      }
      var inner = el.querySelector("img");
      if (inner) {
        if (inner.getAttribute("src") !== v) inner.setAttribute("src", v);
        return;
      }
      var cur = getComputedStyle(el).backgroundImage || "";
      if (cur.indexOf(v.slice(0, 40)) < 0) {
        el.style.backgroundImage = 'url("' + v + '")';
        el.style.backgroundSize = "cover";
        el.style.backgroundPosition = "center";
        el.style.backgroundRepeat = "no-repeat";
      }
    } catch (e) {}
  }

  function run() {
    for (var i = 0; i < IMG_TARGETS.length; i++) {
      var sel = IMG_TARGETS[i][0], v = val(IMG_TARGETS[i][1]);
      if (!isImg(v)) continue;
      var el = document.querySelector(sel);
      if (el) apply(el, v);
    }
  }
  window.__e11AvSyncRun = run;

  /* 视图切换、点击、数据保存后就同步一次（很轻，只比字符串） */
  ["click", "touchend", "visibilitychange"].forEach(function (t) {
    document.addEventListener(t, function () { setTimeout(run, 120) }, true);
  });
  if (window.MutationObserver) {
    try {
      new MutationObserver(function () {
        if (run.__q) return;
        run.__q = 1;
        setTimeout(function () { run.__q = 0; run() }, 200);
      }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    } catch (e) {}
  }
  document.addEventListener("DOMContentLoaded", function () { setTimeout(run, 400) });
  setTimeout(run, 1200);
  setTimeout(run, 3000);
})();
