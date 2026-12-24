/* r350：头像「各存各的」但都要能显示
   r343 曾把所有头像节点强制写成 state.me.avatar，导致「字卡头像换不了」——
   换完写进 profile.cardMeAvatar，转头又被 me.avatar 顶回去。
   现在按各节点自己的来源取值：桌面→meAvatar，字卡→cardMeAvatar，情侣→cpMeAvatar，
   聊天/通话→state.avatar；对应字段为空时回退到 state.avatar（新用户不空）。 */
(function () {
  if (window.__e11AvSync) return;
  window.__e11AvSync = 1;

  function P(k) { try { return String((state.profile || {})[k] || "") } catch (e) { return "" } }
  function S(who) { try { return String((state[who] && state[who].avatar) || "") } catch (e) { return "" } }

  var T = [
    ["#me-av", function () { return P("meAvatar") || S("me") }],
    ["#avatar-me", function () { return S("me") }],
    ["#cp2-av-me", function () { return P("cpMeAvatar") || S("me") }],
    ["#cp2-chat-me-av", function () { return P("cpMeAvatar") || S("me") }],
    ["#cp2-block-av", function () { return P("cpMeAvatar") || S("me") }],
    ["#cal-diary-av", function () { return P("cardMeAvatar") || S("me") }],
    ["#call-avatar", function () { return S("me") }],
    ["#call-mini-avatar", function () { return S("me") }],
    ["#avatar-partner", function () { return S("partner") }],
    ["#top-avatar-partner", function () { return P("partnerAvatar") || S("partner") }],
    ["#cp2-av-partner", function () { return P("cpPartnerAvatar") || S("partner") }],
    ["#cp2-chat-partner-av", function () { return P("cpPartnerAvatar") || S("partner") }]
  ];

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
    for (var i = 0; i < T.length; i++) {
      var el = document.querySelector(T[i][0]);
      var v = T[i][1]();
      if (el && isImg(v)) apply(el, v);
    }
  }
  window.__e11AvSyncRun = run;

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.closest && (t.closest("#file-me-av") || t.closest("#cal-diary-av") || t.closest("#me-av") || t.closest("#cp2-av"))) {
      setTimeout(run, 400); setTimeout(run, 1200);
    }
  }, true);
  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "file-me-av") { setTimeout(run, 350); setTimeout(run, 1200); }
  }, true);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(run, 500) });
  try {
    var mo = new MutationObserver(function () { run() });
    setTimeout(function () {
      var desk = document.getElementById("me-page-1") || document.body;
      try { mo.observe(desk, { childList: true, subtree: true }) } catch (e) {}
    }, 3000);
  } catch (e) {}
  setTimeout(run, 1500);
  setInterval(run, 4000);
})();
