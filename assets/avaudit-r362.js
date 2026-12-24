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
    try { fixCall() } catch (e) {}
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

  /* 情侣空间那几张头像由内部渲染函数用 blob 缓存反复写回旧图，
     这里盯住 src 属性，一旦被改回旧值就纠正（防抖，绝不死循环）。 */
  var GUARD = ["cp2-av-me", "cp2-chat-me-av", "cp2-av-partner", "cp2-chat-partner-av", "call-avatar", "call-mini-avatar"];
  var timers = {};
  function guardOne(id, isMe) {
    var el = document.getElementById(id);
    if (!el || el.__r362g) return;
    el.__r362g = 1;
    try {
      new MutationObserver(function () {
        clearTimeout(timers[id]);
        timers[id] = setTimeout(function () {
          var f = prof();
          var want = isMe ? first([p(f, "meAvatar"), p(f, "cardMeAvatar"), p(f, "cpMeAvatar"), mainMe()])
                          : first([p(f, "partnerAvatar"), p(f, "cardPartnerAvatar"), p(f, "cpPartnerAvatar"), mainPt()]);
          if (!want) return;
          var cur = String(el.getAttribute("src") || "");
          if (cur && cur.indexOf("blob:") !== 0 && cur === want) return;
          if (cur.indexOf(want.slice(0, 32)) >= 0) return;
          el.setAttribute("src", want);
        }, 120);
      }).observe(el, { attributes: true, attributeFilter: ["src"] });
    } catch (e) {}
  }
  function guardAll() {
    guardOne("cp2-av-me", 1); guardOne("cp2-chat-me-av", 1);
    guardOne("cp2-av-partner", 0); guardOne("cp2-chat-partner-av", 0);
    guardOne("call-avatar", 0); guardOne("call-mini-avatar", 0);
  }
  guardAll(); setTimeout(guardAll, 2500); setTimeout(guardAll, 6000);

  /* 通话两个头像由内部在通话渲染时反复写回“我”，用 document 级观察兜住 */
  try {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (!t || t.tagName !== "IMG") continue;
        if (t.id !== "call-avatar" && t.id !== "call-mini-avatar") continue;
        var pt = ptImg();
        if (pt && t.getAttribute("src") !== pt) t.setAttribute("src", pt);
      }
    }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["src"] });
  } catch (e) {}


  /* 通话头像：core 里 setCallAvatar/renderAll 每次都会重新写成“我”的脸，
     这里在它们执行完之后立刻改回“对方”，并给通话层点击后补几次。 */
  function fixCall() {
    var pt = ptImg();
    if (!pt) return;
    ["call-avatar", "call-mini-avatar"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (el.tagName === "IMG") {
        if (el.getAttribute("src") !== pt) el.setAttribute("src", pt);
      }
    });
  }
  ["setCallAvatar", "renderAll", "renderChat", "renderCouple", "openCall", "startCall"].forEach(function (fn) {
    var o = window[fn];
    if (typeof o !== "function" || o.__r362w) return;
    var w = function () {
      var r = o.apply(this, arguments);
      /* 在内部渲染完成之后，用同一份字段把全部头像再刷一遍，保证最后一手是我们 */
      try { run() } catch (e) {}
      try { fixCall() } catch (e) {}
      setTimeout(function () { try { run() } catch (e) {} }, 120);
      setTimeout(function () { try { run() } catch (e) {} }, 600);
      return r;
    };
    w.__r362w = 1;
    try { window[fn] = w } catch (e) {}
  });
  document.addEventListener("click", function (e) {
    var t = e.target;
    while (t && t !== document.body) {
      if (t.id === "top-call" || t.id === "chat-more-call" || t.id === "call-avatar" || t.id === "call-mini-avatar") {
        [120, 400, 1000, 2000].forEach(function (d) { setTimeout(fixCall, d) });
        break;
      }
      t = t.parentNode;
    }
  }, true);

  setTimeout(run, 1200);
  setTimeout(run, 3200);
  setInterval(run, 2000);
  window.__e11AvatarAudit = run;
  window.__e11AvatarMap358 = run;
})();
