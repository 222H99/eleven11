/* r358：通话/来电弹窗头像用“对方”的；桌面卡片头像补齐兜底
   1) 通话大头像和通话浮窗原来取的是“我”的头像（mainMe），所以弹出来是我的脸 —— 应该是 TA 的。
   2) 桌面卡片头像只认 profile.meAvatar，一旦这个字段空着就退回系统默认图（那只狗头）；
      现在按 meAvatar → cardMeAvatar → 主头像 依次兜底，任何一处换过都能显示出来。 */
(function () {
  if (window.__r358) return;
  window.__r358 = 1;

  function p(o, k) { try { return String((o && o[k]) || "") } catch (e) { return "" } }
  function isImg(v) { return /^data:image\//i.test(v) || /^blob:/i.test(v) || /^https?:\/\//i.test(v) || String(v).slice(0, 8) === "\0bigref:" }
  function prof() { try { return state.profile || {} } catch (e) { return {} } }
  function meMain() { try { return p(state.me, "avatar") || p(state.me, "av") } catch (e) { return "" } }
  function ptMain() { try { return p(state.partner, "avatar") || p(state.partner, "av") } catch (e) { return "" } }

  /* 对方：情侣 > 桌面 > 字卡 > 主头像 */
  function partnerImg() {
    var f = prof();
    var c = [p(f, "cpPartnerAvatar"), p(f, "partnerAvatar"), p(f, "cardPartnerAvatar"), ptMain()];
    for (var i = 0; i < c.length; i++) if (isImg(c[i])) return c[i];
    return "";
  }
  /* 我：桌面 > 字卡 > 情侣 > 主头像 */
  function meImg() {
    var f = prof();
    var c = [p(f, "meAvatar"), p(f, "cardMeAvatar"), p(f, "cpMeAvatar"), meMain()];
    for (var i = 0; i < c.length; i++) if (isImg(c[i])) return c[i];
    return "";
  }

  var PARTNER_SEL = ["#call-avatar", "#call-mini-avatar", "#top-avatar-partner", "#avatar-partner"];
  var ME_SEL = ["#me-av", "#me-av-edit"];

  function apply(sel, url) {
    if (!url) return;
    document.querySelectorAll(sel).forEach(function (el) {
      if (!el) return;
      try {
        if (el.tagName === "IMG") {
          if (el.getAttribute("src") !== url) el.setAttribute("src", url);
          return;
        }
        var im = el.querySelector("img");
        if (im) { if (im.getAttribute("src") !== url) im.setAttribute("src", url); return }
        el.style.backgroundImage = 'url("' + url + '")';
        el.style.backgroundSize = "cover";
        el.style.backgroundPosition = "center";
      } catch (e) {}
    });
  }

  var _c = { pt: "", me: "" };
  function run() {
    var pt = partnerImg(), me = meImg();
    if (pt === _c.pt && me === _c.me) return;
    _c.pt = pt; _c.me = me;
    PARTNER_SEL.forEach(function (s) { apply(s, pt) });
    ME_SEL.forEach(function (s) { apply(s, me) });
  }

  run();
  setTimeout(run, 800);
  setTimeout(run, 2500);
  setInterval(run, 4000);
  window.__e11AvatarMap358 = run;
})();
