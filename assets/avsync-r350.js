/* r350：头像各管各的（用户明确要「不共用」）
   原来 r343 把所有节点头像都写成 state.me.avatar，结果：
   - 点字卡头像换图（写的是 profile.cardMeAvatar）→ 立刻被覆盖回聊天头像 → 看着就是「换不了」
   - 桌面/聊天/字卡/情侣想各用不同头像 → 做不到
   现在每个节点读它自己那一套字段；只有该位置「从没单独设过」时才回退到主头像，避免空白。 */
(function () {
  if (window.__e11AvSync2) return;
  window.__e11AvSync2 = 1;

  function pick(o, k) { try { return String((o && o[k]) || "") } catch (e) { return "" } }
  function mainMe() { try { return pick(state.me, "avatar") || pick(state.me, "av") } catch (e) { return "" } }
  function mainPt() { try { return pick(state.partner, "avatar") || pick(state.partner, "av") } catch (e) { return "" } }
  function prof() { try { return state.profile || {} } catch (e) { return {} } }

  /* [选择器, 取图函数] —— 各位置独立字段 */
  var TARGETS = [
    ["#me-av", function () { return pick(prof(), "meAvatar") || mainMe() }],            /* 桌面 */
    ["#me-av-edit", function () { return pick(prof(), "meAvatar") || mainMe() }],
    ["#cal-diary-av", function () { return pick(prof(), "cardMeAvatar") || mainMe() }], /* 今日字卡 */
    ["#avatar-me", function () { return mainMe() }],                                    /* 资料页 */
    ["#cp2-av-me", function () { return pick(prof(), "cpMeAvatar") || mainMe() }],      /* 情侣空间 */
    ["#cp2-chat-me-av", function () { return pick(prof(), "cpMeAvatar") || mainMe() }],
    ["#cp2-block-av", function () { return pick(prof(), "cpMeAvatar") || mainMe() }],
    ["#call-avatar", function () { return mainMe() }],                                  /* 通话 */
    ["#call-mini-avatar", function () { return mainMe() }],

    ["#avatar-partner", function () { return mainPt() }],
    ["#top-avatar-partner", function () { return mainPt() }],
    ["#cp2-av-partner", function () { return pick(prof(), "cpPartnerAvatar") || mainPt() }],
    ["#cp2-chat-partner-av", function () { return pick(prof(), "cpPartnerAvatar") || mainPt() }]
  ];

  function isImg(v) { return /^data:image\//i.test(v) || /^blob:/i.test(v) || /^https?:\/\//i.test(v) || v.slice(0, 8) === "\0bigref:" }

  function apply(el, v) {
    if (!el || !isImg(v)) return;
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
    for (var i = 0; i < TARGETS.length; i++) {
      var el = document.querySelector(TARGETS[i][0]);
      if (!el) continue;
      apply(el, TARGETS[i][1]());
    }
  }
  window.__e11AvSyncRun = run;
  window.__e11AvSync = 1;

  document.addEventListener("click", function () { setTimeout(run, 60) }, true);
  document.addEventListener("change", function () { setTimeout(run, 120); setTimeout(run, 500) }, true);
  setInterval(run, 2500);
  setTimeout(run, 600);
})();
