/* r361：换头像“提示已换却没换” —— 全节点统一渲染
   之前 avmap 加了一个整体值缓存：第一次没应用到（节点还没建/被别的层复写）时值已被记住，
   后面就永远跳过 → 表现为“提示已换、画面没变”。这里去掉整体缓存，逐节点比对，只有真的不同才写。
   同时把站内所有头像位置都纳进来，避免有的位置读的是另一个字段。 */
(function () {
  if (window.__r361) return;
  window.__r361 = 1;

  function p(o, k) { try { return String((o && o[k]) || "") } catch (e) { return "" } }
  function isImg(v) {
    v = String(v || "");
    return /^data:image\//i.test(v) || /^blob:/i.test(v) || /^https?:\/\//i.test(v) || v.slice(0, 8) === "\0bigref:";
  }
  function prof() { try { return state.profile || {} } catch (e) { return {} } }
  function mainMe() { try { return p(state.me, "avatar") || p(state.me, "av") } catch (e) { return "" } }
  function mainPt() { try { return p(state.partner, "avatar") || p(state.partner, "av") } catch (e) { return "" } }
  function first(a) { for (var i = 0; i < a.length; i++) if (isImg(a[i])) return a[i]; return "" }

  function meImg() { var f = prof(); return first([p(f, "meAvatar"), p(f, "cardMeAvatar"), p(f, "cpMeAvatar"), mainMe()]) }
  function ptImg() { var f = prof(); return first([p(f, "partnerAvatar"), p(f, "cardPartnerAvatar"), p(f, "cpPartnerAvatar"), mainPt()]) }

  var ME_SEL = ["#me-av", "#me-av-edit", "#avatar-me", "#cp2-av-me", "#cp2-chat-me-av", "#cp-av-me", "#csp-av-m", "#cp2-block-av"];
  var PT_SEL = ["#top-avatar-partner", "#avatar-partner", "#call-avatar", "#call-mini-avatar", "#cp2-av-partner", "#cp2-chat-partner-av", "#cp-av-partner", "#csp-av-p"];

  function apply(sel, url) {
    if (!url) return 0;
    var n = 0, list = document.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      try {
        if (el.tagName === "IMG") {
          if (el.getAttribute("src") !== url) { el.setAttribute("src", url); n++ }
          continue;
        }
        var im = el.querySelector("img");
        if (im) {
          if (im.getAttribute("src") !== url) { im.setAttribute("src", url); n++ }
          continue;
        }
        var cur = getComputedStyle(el).backgroundImage || "";
        if (!url || cur.indexOf(url.slice(0, 32)) < 0) {
          el.style.backgroundImage = 'url("' + url + '")';
          el.style.backgroundSize = "cover";
          el.style.backgroundPosition = "center";
          n++;
        }
      } catch (e) {}
    }
    return n;
  }

  function run() {
    var f = prof();
    var me = meImg(), pt = ptImg();
    var card = first([p(f, "cardMeAvatar"), me]);
    var cpm = first([p(f, "cpMeAvatar"), me]);
    var cpp = first([p(f, "cpPartnerAvatar"), pt]);

    var n = 0;
    n += apply(ME_SEL.join(","), me);
    n += apply(PT_SEL.join(","), pt);
    n += apply("#cal-diary-av", card);
    n += apply("#lt-write-av", card);
    n += apply("#cp2-block-av", cpm);
    if (n) {
      try { window.dispatchEvent(new CustomEvent("e11-avatar-painted", { detail: { n: n } })) } catch (e) {}
    }
    return n;
  }

  /* 换图后马上刷，且在 300ms / 1.2s / 2.6s 再补几次（有的位置重建得晚） */
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || t.tagName !== "INPUT" || t.type !== "file") return;
    [60, 300, 1200, 2600].forEach(function (d) { setTimeout(run, d) });
  }, true);
  document.addEventListener("click", function () {
    setTimeout(run, 800);
  }, true);

  setTimeout(run, 1200);
  setTimeout(run, 3200);
  setInterval(run, 2000);
  window.__e11AvatarAudit = run;
  window.__e11AvatarMap358 = run;
})();
