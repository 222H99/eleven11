/* r359：对方头像“换了不生效 / 会丢”
   排查：对方头像有三个副本 —— partnerAvatar（桌面）、cardPartnerAvatar（字卡）、cpPartnerAvatar（情侣），
   另外还有主字段 state.partner.avatar。不同入口只写其中一个，别处读另一个，所以看着“换了没反应”；
   再加上大图直接塞 localStorage 会写失败（超配额），刷新就退回旧图，表现为“会丢”。
   做法：任意一个对方头像字段一变 → 压到 320px → 四个字段全写同一张 → 立刻 save + 全量重绘。 */
(function () {
  if (window.__r359pt) return;
  window.__r359pt = 1;

  var KEYS = ["partnerAvatar", "cardPartnerAvatar", "cpPartnerAvatar"];
  var last = {};
  var busy = false;
  var MAX = 320, LIMIT = 120000;

  function prof() { try { state.profile = state.profile || {}; return state.profile } catch (e) { return null } }

  function shrink(url) {
    return new Promise(function (res) {
      if (String(url).length < LIMIT) return res(url);
      var im = new Image();
      var done = false;
      function fin(v) { if (!done) { done = 1; res(v) } }
      im.onload = function () {
        try {
          var s = Math.min(1, MAX / Math.max(im.width || 1, im.height || 1));
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round((im.width || 1) * s));
          c.height = Math.max(1, Math.round((im.height || 1) * s));
          var x = c.getContext("2d");
          x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
          x.drawImage(im, 0, 0, c.width, c.height);
          fin(c.toDataURL("image/jpeg", 0.84));
        } catch (e) { fin(url) }
      };
      im.onerror = function () { fin(url) };
      im.src = url;
      setTimeout(function () { fin(url) }, 4000);
    });
  }

  function repo() {
    if (busy) return;
    var p = prof();
    if (!p) return;
    var pick = "", key = "";
    KEYS.forEach(function (k) {
      var v = String(p[k] || "");
      if (v && v !== last[k]) { pick = v; key = k }
      last[k] = v;
    });
    if (!pick) return;
    busy = true;

    shrink(pick).then(function (url) {
      var pp = prof() || {};
      KEYS.forEach(function (k) { pp[k] = url; last[k] = url });
      try {
        state.partner = state.partner || {};
        state.partner.avatar = url;
      } catch (e) {}
      try { save() } catch (e) {}
      try { window.__e11AvSyncRun && window.__e11AvSyncRun() } catch (e) {}
      try { window.__e11AvatarMap358 && window.__e11AvatarMap358() } catch (e) {}
      try { typeof renderAll === "function" && renderAll() } catch (e) {}
      try { typeof renderChat === "function" && renderChat() } catch (e) {}
      try { typeof renderCouple === "function" && renderCouple() } catch (e) {}
      setTimeout(function () { try { save() } catch (e) {} busy = false }, 600);
    });
  }

  function prime() {
    var p = prof();
    if (!p) return;
    KEYS.forEach(function (k) { last[k] = String(p[k] || "") });
  }

  setTimeout(prime, 2600);
  setInterval(repo, 1100);
  window.__e11FixPartnerAvatar = repo;
})();
