
/* Eleven×11 · 番茄钟（专注 / 番茄钟）+ 宠物屋
   入口：桌面三 →「番茄钟」「宠物屋」应用；设置 →「番茄钟 · 专注」
   字卡：字卡库 →「番茄钟字卡」(kind = pomo)，专注时从里面抽语录
   状态：localStorage e11.focus.v1（会话）/ e11.focus.log.v1（记录）
   设置：state.settings.focus（跟着存档一起走） */
(function () {
  "use strict";
  if (window.__e11Focus) return;
  window.__e11Focus = 1;

  /* ---------- 常量 ---------- */
  var K_SESS = "e11.focus.v1";
  var K_LOG = "e11.focus.log.v1";
  var K_POS = "e11.focus.pos.v1";
  var CATS = [
    { k: "study", n: "学习", e: "📚" },
    { k: "work", n: "工作", e: "💻" },
    { k: "read", n: "阅读", e: "📖" },
    { k: "sport", n: "运动", e: "🏃" },
    { k: "mind", n: "冥想", e: "🧘" },
    { k: "custom", n: "自定义", e: "✏️" }
  ];
  var CAT_SVG = {
    study: '<path d="M12 6.6C10.6 5.3 8.7 4.7 6.1 4.7H4.2v12.8h1.9c2.6 0 4.5.6 5.9 1.8 1.4-1.2 3.3-1.8 5.9-1.8h1.9V4.7h-1.9c-2.6 0-4.5.6-5.9 1.9z"/><path d="M12 6.6v12.7"/>',
    work: '<rect x="4.2" y="5" width="15.6" height="9.8" rx="1.6"/><path d="M2.6 18.2h18.8l-1.5-3.4H4.1z"/>',
    read: '<path d="M5.2 4.3h9.1a3.1 3.1 0 0 1 3.1 3.1v12.3H8.3a3.1 3.1 0 0 1-3.1-3.1z"/><path d="M9 8.3h5.2M9 12.1h4"/>',
    sport: '<circle cx="14.6" cy="5.2" r="1.7"/><path d="M8.6 20.2l2.6-5.1-2-2 1.5-3.7 3 1.3 2 2.4 2.8.5"/><path d="M7 12.4l1.9-3 2.8.3"/>',
    mind: '<path d="M12 19.4c-4.1 0-7.1-2.5-7.1-5.1 2.6 0 4.6 1 5.6 2.5.1-2.9.6-5.4 1.5-7.9 1 2.5 1.5 5 1.5 7.9 1-1.5 3-2.5 5.6-2.5 0 2.6-3 5.1-7.1 5.1z"/><path d="M12 8.9c-1.5-1.9-1.5-3.9 0-5.9 1.5 2 1.5 4 0 5.9z"/>',
    custom: '<path d="M4.2 19.8l4.1-1 9.9-9.9-3.1-3.1-9.9 9.9z"/><path d="M13.2 6.1l3.1 3.1"/>'
  };
  function catSvg(k) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (CAT_SVG[k] || CAT_SVG.custom) + "</svg>";
  }
  var DURS = [15, 25, 45, 60];
  var DEF_SET = { voice: true, gap: 5, showCat: true, toChat: true, cat: "study", dur: 25, quotes: "", catName: "" };
  var DEF_QUOTES = [
    "我在你旁边，安静地陪着。",
    "这一小段时间，只属于你。",
    "先做手上的这一件，剩下的等会儿说。",
    "别急，慢慢来，我一直都在。",
    "专注的时候，我替你看着时间。",
    "累就抬头看看我，然后继续。",
    "你今天已经很努力了。",
    "把手机放远一点，我陪你一起。"
  ];

  /* ---------- 小工具 ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function jGet(k, d) { try { var o = JSON.parse(lsGet(k, "")); return o && typeof o === "object" ? o : d; } catch (e) { return d; } }
  function jSet(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { } }
  function saveNow() { try { if (typeof save === "function") save(); } catch (e) { } }
  function toastMsg(t) { try { if (typeof toast === "function") toast(t); } catch (e) { } }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function store() { try { return state && state.settings ? state.settings : null; } catch (e) { return null; } }
  function getSet() {
    var s = store(), o = Object.assign({}, DEF_SET);
    if (s && s.focus && typeof s.focus === "object") Object.assign(o, s.focus);
    if (!isFinite(Number(o.gap)) || Number(o.gap) <= 0) o.gap = DEF_SET.gap;
    o.gap = Math.max(0.2, Math.min(180, Number(o.gap)));
    if (!o.cat || !catOf(o.cat)) o.cat = DEF_SET.cat;
    if (!isFinite(Number(o.dur)) || Number(o.dur) <= 0) o.dur = DEF_SET.dur;
    o.catName = String(o.catName || "").slice(0, 12);
    return o;
  }
  function setSet(patch) {
    var cur = getSet(), next = Object.assign({}, cur, patch || {});
    var s = store();
    if (s) { s.focus = next; saveNow(); }
    else lsSet("e11.focus.set.v1", JSON.stringify(next));
    try { window.dispatchEvent(new Event("e11-focus-set")); } catch (e) { }
    return next;
  }

  /* ---------- 对方信息 ---------- */
  function pName() {
    var n = "", p = {};
    try { n = String((state.partner && state.partner.name) || ""); } catch (e) { }
    try { p = (state.profile || {}); } catch (e) { }
    if (!n || n === "对方" || n === "他" || n === "TA") {
      n = p.partnerDisplayName || p.partnerChatName || p.cpPartnerName || p.partnerMpName || n || "对方";
    }
    return n;
  }
  function avatarOf(who) {
    var src = "";
    try {
      if (who === "me") src = (state.me && state.me.avatar) || (state.profile || {}).meAvatar || "";
      else {
        var p = state.profile || {};
        src = (state.partner && state.partner.avatar) || p.partnerAvatar || p.cpPartnerAvatar || p.cardPartnerAvatar || "";
      }
    } catch (e) { }
    if (!src) {
      var img = document.querySelector(who === "me" ? "#avatar-me" : "#avatar-partner");
      if (img && img.src) src = img.src;
    }
    return src || "";
  }
  function catOf(k) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].k === k) return CATS[i];
    return CATS[0];
  }
  function catInfo(k, name) {
    var c = catOf(k);
    if (c.k === "custom") {
      var n = String(name || getSet().catName || "").trim();
      return { k: "custom", n: n || "自定义", e: "✏️" };
    }
    return c;
  }

  /* ---------- 番茄钟字卡 ---------- */
  function pomoGroups() {
    try {
      return (state.groups || []).filter(function (g) { return g && (g.kind || "chat") === "pomo"; });
    } catch (e) { return []; }
  }
  function pomoCards() {
    var out = [], gid = "";
    try {
      gid = (state.settings && state.settings.cardActiveGid && state.settings.cardActiveGid.pomo) || "";
    } catch (e) { }
    var groups = pomoGroups(), disabled = {};
    groups.forEach(function (g) { if (g.disabled) disabled[String(g.id)] = 1; });
    try {
      (state.cards || []).forEach(function (c) {
        if (!c || c.disabled) return;
        if ((c.kind || "chat") !== "pomo") return;
        var t = String(c.text || "").trim();
        if (!t) return;
        if (disabled[String(c.groupId)] && String(c.groupId) !== String(gid)) return;
        if (gid && String(c.groupId) !== String(gid)) return;
        out.push({ t: t, id: c.id });
      });
    } catch (e) { }
    return out;
  }
  function pomoAllCount() {
    try {
      return (state.cards || []).filter(function (c) { return c && !c.disabled && (c.kind || "chat") === "pomo" && String(c.text || "").trim(); }).length;
    } catch (e) { return 0; }
  }

  /* ---------- 语录池 ---------- */
  function pool() {
    var out = [], s = getSet();
    String(s.quotes || "").split(/\r?\n/).forEach(function (t) {
      t = String(t || "").trim();
      if (t) out.push({ t: t, id: "" });
    });
    pomoCards().forEach(function (c) { if (c.t.length <= 90) out.push(c); });
    return out;
  }
  var lastQuote = "";
  function pickQuote() {
    var p = pool();
    if (!p.length) return { t: DEF_QUOTES[0], id: "" };
    var q = p[Math.floor(Math.random() * p.length)];
    for (var i = 0; i < 6 && p.length > 1 && q.t === lastQuote; i++) q = p[Math.floor(Math.random() * p.length)];
    lastQuote = q.t;
    return q;
  }

  /* ---------- 语音 ---------- */
  var audioEl = null;
  function voiceReady() {
    try {
      var c = JSON.parse(localStorage.getItem("e11.apiCfg") || "{}") || {};
      if (c.ttsOn === false) return false;
      return !!(String(c.mmKey || "").trim() || String(c.key || "").trim() || String(c.ttsBase || "").trim());
    } catch (e) { return false; }
  }
  function primeAudio() {
    try {
      if (!audioEl) audioEl = new Audio();
      audioEl.muted = true;
      audioEl.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=";
      var p = audioEl.play();
      if (p && p.catch) p.catch(function () { });
    } catch (e) { }
  }
  function speak(text) {
    if (!getSet().voice || !voiceReady() || typeof window.__e11TtsFetch !== "function") return;
    try {
      window.__e11TtsFetch(text).then(function (src) {
        if (!src) return;
        if (!audioEl) audioEl = new Audio();
        audioEl.muted = false;
        audioEl.src = src;
        var p = audioEl.play();
        if (p && p.catch) p.catch(function () { });
      }).catch(function () { });
    } catch (e) { }
  }

  /* ---------- 会话 ---------- */
  var session = null;
  var tickTimer = null;
  var wakeLock = null;
  function wakeOn() {
    try {
      if (!navigator.wakeLock || !navigator.wakeLock.request) return;
      navigator.wakeLock.request("screen").then(function (l) {
        wakeLock = l;
        try { l.addEventListener("release", function () { wakeLock = null; }); } catch (e) { }
      }).catch(function () { });
    } catch (e) { }
  }
  function wakeOff() {
    try { if (wakeLock && wakeLock.release) wakeLock.release(); } catch (e) { }
    wakeLock = null;
  }

  function loadSession() {
    var s = jGet(K_SESS, null);
    if (!s || !s.active) return null;
    var now = Date.now();
    if (!s.paused && now >= Number(s.end || 0)) { s.done = 1; }
    return s;
  }
  function saveSession() { jSet(K_SESS, session || {}); }
  function clearSession() { session = null; try { localStorage.removeItem(K_SESS); } catch (e) { } }

  function remainMs() {
    if (!session) return 0;
    if (session.paused) return Math.max(0, Number(session.remain || 0));
    return Math.max(0, Number(session.end || 0) - Date.now());
  }
  function fmt(ms) {
    var t = Math.max(0, Math.ceil(ms / 1000));
    var h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    if (h > 0) return h + ":" + pad(m) + ":" + pad(s);
    return pad(m) + ":" + pad(s);
  }
  function elapsedMs() {
    if (!session) return 0;
    return Math.max(0, Number(session.minutes || 0) * 60000 - remainMs());
  }
  

  function start(minutes, catKey) {
    var s = getSet();
    var cni = $("fx-cat-name");
    if (cni && (catKey || s.cat) === "custom") {
      s.catName = String(cni.value || "").slice(0, 12);
      setSet({ catName: s.catName });
    }
    var min = Math.max(1, Math.min(180, Number(minutes) || s.dur || 25));
    var ci = catInfo(catKey || s.cat, s.catName);
    if (ci.k === "custom" && !String(s.catName || "").trim()) {
      var inp = $("fx-cat-name");
      if (inp) { inp.focus(); }
      toastMsg("先给这件自定义事件起个名字");
      return;
    }
    var q = pickQuote();
    session = {
      active: 1, start: Date.now(), end: Date.now() + min * 60000,
      minutes: min, cat: ci.k, catName: ci.k === "custom" ? ci.n : "",
      quote: q.t, cardId: q.id, paused: 0, remain: min * 60000,
      lastQuote: Date.now(), spoken: 0
    };
    saveSession();
    history_push({ at: session.start, min: min, cat: ci.k, catName: session.catName, done: 0 });
    renderRun();
    showFocusView("run");
    emitQuote(true);
    startTick();
    wakeOn();
    setSet({ cat: ci.k, dur: min });
  }

  function pause(on) {
    if (!session) return;
    if (on && !session.paused) {
      session.remain = remainMs();
      session.paused = 1;
    } else if (!on && session.paused) {
      session.end = Date.now() + Number(session.remain || 0);
      session.paused = 0;
    }
    saveSession();
    renderRun();
    renderMini();
    startTick();
  }

  function stop(silent) {
    if (!session) return;
    var spent = Math.round(elapsedMs() / 60000);
    markLogDone(spent, false);
    clearSession();
    stopTick();
    wakeOff();
    hideMini();
    renderSetup();
    if (window.__curView === "view-focus") showFocusView("setup");
    if (!silent) toastMsg("已结束这次专注");
  }

  function finish() {
    if (!session) return;
    var ci = catInfo(session.cat, session.catName);
    markLogDone(session.minutes, true);
    var line = ci.e + " " + ci.n + " " + session.minutes + " 分钟，完成啦";
    pushToChat(line);
    try {
      if (typeof pushMsg === "function") pushMsg("partner", "text", "我陪你走完这 " + session.minutes + " 分钟了，休息一下。", { kind: "focus", quiet: true });
      saveNow();
      if (window.__curView === "view-chat") renderChat();
    } catch (e) { }
    clearSession();
    stopTick();
    wakeOff();
    hideMini();
    renderSetup();
    if (window.__curView === "view-focus") showFocusView("setup");
    try { toast("番茄完成，休息一下吧"); } catch (e) { }
  }

  /* ---------- 记录 ---------- */
  function logList() { var a = jGet(K_LOG, []); return Array.isArray(a) ? a : []; }
  function history_push(item) {
    var a = logList();
    a.push(item);
    if (a.length > 200) a = a.slice(-200);
    jSet(K_LOG, a);
  }
  function markLogDone(spent, full) {
    var a = logList();
    for (var i = a.length - 1; i >= 0; i--) {
      if (!a[i].done && a[i].live !== 0) { a[i].spent = Math.max(0, Math.round(spent)); a[i].done = full ? 1 : 2; break; }
    }
    jSet(K_LOG, a);
  }
  function todayMinutes() {
    var d0 = new Date(); d0.setHours(0, 0, 0, 0);
    var sum = 0;
    logList().forEach(function (x) { if (Number(x.at) >= d0.getTime()) sum += Number(x.spent != null ? x.spent : (x.done === 1 ? x.min : 0)) || 0; });
    return sum;
  }

  /* ---------- 聊天 ---------- */
  function pushToChat(text) {
    if (!getSet().toChat) return;
    try {
      if (typeof pushMsg !== "function") return;
      pushMsg("partner", "text", String(text || ""), { kind: "focus", quiet: true });
      saveNow();
      if (window.__curView === "view-chat") { try { renderChat(); } catch (e) { } }
    } catch (e) { }
  }

  /* ---------- 语录浮现 ---------- */
  function emitQuote(force) {
    if (!session) return;
    var q = force && session.quote ? { t: session.quote, id: session.cardId } : pickQuote();
    session.quote = q.t;
    session.cardId = q.id || "";
    session.lastQuote = Date.now();
    saveSession();
    var ci = catInfo(session.cat, session.catName);
    var bub = $("fx-mbub"), mini = $("fx-mini");
    if (bub && mini && mini.classList.contains("show")) {
      bub.textContent = miniQuoteText(q.t);
      bub.classList.add("on");
      updateBubbleSide();
      clearTimeout(bub._t);
      bub._t = setTimeout(function () { bub.classList.remove("on"); }, 10000);
    }
    var rq = $("fx-run-quote");
    if (rq) {
      rq.textContent = q.t;
      rq.classList.remove("on");
      void rq.offsetWidth;
      rq.classList.add("on");
    }
    if (getSet().voice) speak(q.t);
    pushToChat(q.t);
  }

  /* ---------- 计时 ---------- */
  function startTick() {
    stopTick();
    tickTimer = setInterval(tick, 1000);
    tick();
  }
  function stopTick() { if (tickTimer) { clearInterval(tickTimer); tickTimer = null; } }
  function tick() {
    if (!session) { stopTick(); return; }
    var ms = remainMs();
    var t1 = $("fx-run-time"), t2 = $("fx-mini-time");
    if (t1) t1.textContent = fmt(ms);
    if (t2) t2.textContent = fmt(ms);
    var ring = $("fx-ring-fg");
    if (ring) {
      var total = Number(session.minutes) * 60000;
      var pct = total ? Math.max(0, Math.min(1, 1 - ms / total)) : 0;
      ring.setAttribute("stroke-dasharray", (pct * 289).toFixed(1) + " 289");
    }
    syncMiniClock();
    if (session.paused) return;
    var gapMs = getSet().gap * 60000;
    if (Date.now() - Number(session.lastQuote || 0) >= gapMs) emitQuote(false);
    if (ms <= 0) { finish(); return; }
  }

  /* ---------- 视图 ---------- */
  function ensureView() {
    if ($("view-focus")) return;
    var anchor = $("view-cards") || $("view-me");
    var host = anchor ? anchor.parentElement : (document.getElementById("app") || document.body);
    var v = el("div", "view");
    v.id = "view-focus";
    v.innerHTML = [
      '<div class="v-head fx-head">',
      '  <button class="back-btn" id="fx-back" type="button"><svg class="icon"><use xlink:href="#i-back"/></svg></button>',
      '  <div class="v-title">番茄钟</div>',
      '  <div class="fx-head-right"><button id="fx-gear" type="button" aria-label="番茄钟设置"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20"/><circle cx="15" cy="7" r="2.1"/><circle cx="9" cy="17" r="2.1"/></svg></div>',
      "</div>",
      '<div class="fx-body">',
      '  <div class="fx-setup" id="fx-setup">',
      '    <div class="fx-hero">',
      '      <div class="fx-hero-avwrap"><img class="fx-hero-av" id="fx-hero-av" alt=""></div>',
      '      <div class="fx-hero-name" id="fx-hero-name"></div>',
      '      <div class="fx-hero-sub" id="fx-hero-sub">今天想一起做点什么？</div>',
      '    </div>',
      '    <div class="fx-sec">做什么（事件）</div>',
      '    <div class="fx-chips" id="fx-cats"></div>',
      '    <div class="fx-catcustom" id="fx-catcustomwrap"><input id="fx-cat-name" type="text" maxlength="12" placeholder="给这件事起个名字，如：练琴 / 写方案" autocomplete="off"><span>自定义事件</span></div>',
      '    <div class="fx-sec">多久</div>',
      '    <div class="fx-chips" id="fx-durs"></div>',
      '    <div class="fx-custom" id="fx-customwrap"><input id="fx-custom-min" type="number" min="1" max="180" inputmode="numeric" placeholder="自定义分钟"><span>分钟</span></div>',
      '    <button class="fx-start" id="fx-start" type="button">开始专注</button>',
      '    <div class="fx-src"><span id="fx-src-txt"></span><button id="fx-src-go" type="button">去添加</button></div>',
      '    <div class="fx-stats" id="fx-stats"></div>',
      '    <div class="fx-logwrap"><div class="fx-sec">最近的番茄</div><div id="fx-log"></div></div>',
      "  </div>",
      '  <div class="fx-run" id="fx-run">',
      '    <div class="fx-run-quote" id="fx-run-quote"></div>',
      '    <div class="fx-ring">',
      '      <svg viewBox="0 0 100 100" class="fx-ring-svg"><circle cx="50" cy="50" r="46" class="fx-ring-bg"/><circle cx="50" cy="50" r="46" class="fx-ring-fg" id="fx-ring-fg"/></svg>',
      '      <img class="fx-run-av" id="fx-run-av" alt="">',
      "    </div>",
      '    <div class="fx-run-name" id="fx-run-name"></div>',
      '    <div class="fx-run-time" id="fx-run-time">25:00</div>',
      '    <div class="fx-run-cat" id="fx-run-cat"></div>',
      '    <div class="fx-run-btns"><button type="button" id="fx-pause">暂停</button><button type="button" id="fx-stop" class="ghost">结束</button></div>',
      "  </div>",
      "</div>"
    ].join("");
    host.appendChild(v);

    $("fx-back").addEventListener("click", function () {
      var back = window.__fxFrom || "view-me";
      if (session) { showMini(); }
      try { showView(back); } catch (e) { v.classList.remove("open"); }
    });
    $("fx-gear").addEventListener("click", openSettings);

    $("fx-cats").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b) return;
      var k = b.dataset.cat;
      setSet({ cat: k });
      syncSetupUI();
      if (k === "custom") {
        var inp = $("fx-cat-name");
        if (inp) { setTimeout(function () { try { inp.focus(); } catch (er) { } }, 60); }
      }
    });
    var cni = $("fx-cat-name");
    if (cni) {
      cni.addEventListener("input", function () {
        setSet({ catName: String(cni.value || "").slice(0, 12) });
        syncCustomChip();
      });
      cni.addEventListener("change", function () {
        setSet({ catName: String(cni.value || "").slice(0, 12) });
        syncSetupUI();
      });
      cni.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); cni.blur(); } });
    }

    $("fx-durs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-dur]"); if (!b) return;
      var d = b.dataset.dur;
      if (d === "custom") {
        var ci = $("fx-custom-min");
        if (ci && !Number(ci.value)) ci.value = String(getSet().dur || 25);
        $("fx-customwrap").classList.add("on");
        syncDurSel(-1);
        if (ci) setTimeout(function () { try { ci.focus(); ci.select(); } catch (er) { } }, 60);
        return;
      }
      setSet({ dur: Number(d) });
      syncSetupUI();
    });
    var cmi = $("fx-custom-min");
    if (cmi) {
      cmi.addEventListener("change", function () {
        var v = Number(cmi.value);
        if (v > 0) { setSet({ dur: Math.max(1, Math.min(180, v)) }); syncSetupUI(); }
      });
    }

    $("fx-start").addEventListener("click", function () {
      var s = getSet();
      var m = s.dur;
      if ($("fx-customwrap").classList.contains("on")) {
        var v = Number($("fx-custom-min").value);
        if (v > 0) m = Math.max(1, Math.min(180, v));
      }
      primeAudio();
      start(m, s.cat);
    });
    $("fx-src-go").addEventListener("click", goPomoCards);
    $("fx-pause").addEventListener("click", function () {
      if (!session) return;
      pause(!session.paused);
    });
    $("fx-stop").addEventListener("click", function () {
      if (!session) return;
      if (confirm("结束这次专注？")) stop(false);
    });
  }

  function goPomoCards() {
    try { showView("view-cards"); } catch (e) { }
    setTimeout(function () {
      try {
        var tab = document.querySelector('#card-kind-tabs .ckt[data-ck="pomo"]');
        if (tab) tab.click();
      } catch (e) { }
    }, 320);
  }

  function showFocusView(panel) {
    var v = $("view-focus");
    if (!v) return;
    setFocusPanel(panel === "run" && !!session ? "run" : "setup");
    hideMini();
    try { showView("view-focus"); } catch (e) { v.classList.add("open"); }
  }
  function setFocusPanel(panel) {
    var setup = $("fx-setup"), run = $("fx-run");
    var isRun = panel === "run" && !!session;
    if (setup) setup.style.display = isRun ? "none" : "";
    if (run) run.style.display = isRun ? "flex" : "none";
    if (isRun) renderRun(); else renderSetup();
  }
  function syncFocusPanels() {
    if ($("view-focus")) setFocusPanel(session ? "run" : "setup");
  }

  function catChipHtml(c, s) {
    var label = c.k === "custom" ? (String(s.catName || "").trim() || "自定义") : c.n;
    return '<button type="button" class="fx-chip' + (c.k === s.cat ? " on" : "") + '" data-cat="' + c.k + '"><i>' + catSvg(c.k) + "</i>" + esc(label) + "</button>";
  }
  function renderCatChips() {
    var s = getSet(), cats = $("fx-cats");
    if (!cats) return;
    cats.innerHTML = CATS.map(function (c) { return catChipHtml(c, s); }).join("");
  }
  function renderDurChips() {
    var durs = $("fx-durs");
    if (!durs) return;
    var html = DURS.map(function (d) {
      return '<button type="button" class="fx-chip" data-dur="' + d + '">' + d + " 分钟</button>";
    }).join("");
    html += '<button type="button" class="fx-chip" data-dur="custom">自定义</button>';
    durs.innerHTML = html;
  }
  function syncCustomChip() {
    var s = getSet();
    var cc = document.querySelector('#fx-cats [data-cat="custom"]');
    if (cc) cc.innerHTML = "<i>" + catSvg("custom") + "</i>" + esc(String(s.catName || "").trim() || "自定义");
  }
  function syncDurSel(force) {
    var s = getSet();
    var preset = DURS.indexOf(Number(s.dur)) >= 0;
    document.querySelectorAll("#fx-durs .fx-chip").forEach(function (b) {
      var on = b.dataset.dur === "custom" ? !preset : Number(b.dataset.dur) === Number(s.dur);
      if (force === -1 && b.dataset.dur === "custom") on = true;
      b.classList.toggle("on", on);
    });
  }
  function syncSetupUI() {
    var s = getSet();
    document.querySelectorAll("#fx-cats .fx-chip").forEach(function (b) {
      b.classList.toggle("on", b.dataset.cat === s.cat);
    });
    syncCustomChip();
    syncDurSel(0);

    var preset = DURS.indexOf(Number(s.dur)) >= 0;
    var cw = $("fx-catcustomwrap");
    if (cw) cw.classList.toggle("on", s.cat === "custom");
    var cni = $("fx-cat-name");
    if (cni && document.activeElement !== cni) cni.value = String(s.catName || "");

    var wrap = $("fx-customwrap"), ci = $("fx-custom-min");
    if (wrap) wrap.classList.toggle("on", !preset);
    if (ci && document.activeElement !== ci) ci.value = preset ? "" : String(s.dur);

    var src = $("fx-src-txt");
    if (src) {
      var n = pomoCards().length;
      src.textContent = n ? "语录来自番茄钟字卡 · 共 " + n + " 句" : "还没有番茄钟字卡，先加几句对方会说的话";
    }
    var sb = $("fx-src-go");
    if (sb) sb.textContent = pomoCards().length ? "管理字卡" : "去添加";
  }

  function paintSetup() {
    ensureView();
    renderCatChips();
    renderDurChips();
    syncSetupUI();
    var av = $("fx-hero-av"); if (av) av.src = avatarOf("partner");
    var nm = $("fx-hero-name"); if (nm) nm.textContent = pName();
    var sub = $("fx-hero-sub");
    if (sub) sub.textContent = "今天想一起做点什么？";
  }

  function renderSetup() {
    ensureView();
    paintSetup();
    var st = $("fx-stats");
    if (st) {
      var a = logList(), done = a.filter(function (x) { return x.done === 1; }).length;
      st.innerHTML = '<div><b>' + todayMinutes() + "</b><span>分钟 · 今天</span></div><div><b>" + done + "</b><span>次 · 已完成</span></div>";
    }
    var lg = $("fx-log");
    if (lg) {
      var items = logList().filter(function (x) { return x.done; }).slice(-5).reverse();
      if (!items.length) lg.innerHTML = '<div class="fx-empty">还没有记录，开始第一个番茄吧</div>';
      else lg.innerHTML = items.map(function (x) {
        var c = catInfo(x.cat, x.catName), d = new Date(Number(x.at) || Date.now());
        var mm = (d.getMonth() + 1) + "/" + d.getDate() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
        return '<div class="fx-logrow"><i>' + c.e + '</i><span>' + esc(c.n) + "</span><b>" + (Number(x.spent != null ? x.spent : x.min) || 0) + " 分钟</b><em>" + (x.done === 1 ? "完成" : "中断") + "</em><small>" + mm + "</small></div>";
      }).join("");
    }
  }

  function renderRun() {
    if (!session) return;
    var ci = catInfo(session.cat, session.catName);
    var av = $("fx-run-av"); if (av) av.src = avatarOf("partner");
    var nm = $("fx-run-name"); if (nm) nm.textContent = pName();
    var ct = $("fx-run-cat"); if (ct) ct.textContent = ci.e + " " + ci.n + " · 共 " + session.minutes + " 分钟";
    var rq = $("fx-run-quote");
    if (rq) {
      rq.textContent = session.quote || "";
      if (session.quote) rq.classList.add("on");
    }
    var pb = $("fx-pause"); if (pb) pb.textContent = session.paused ? "继续" : "暂停";
    var t1 = $("fx-run-time"); if (t1) t1.textContent = fmt(remainMs());
  }

  function miniQuoteText(t) { t = String(t || ""); return t.length > 24 ? t.slice(0, 24) + "…" : t; }

  /* ---------- 小弹窗 ---------- */
  function ensureMini() {
    if ($("fx-mini")) return;
    var m = el("div");
    m.id = "fx-mini";
    m.innerHTML = [
      '<div class="fx-mbub" id="fx-mbub"></div>',
      '<div class="fx-mini-card" id="fx-mini-card">',
      '  <div class="fx-mini-top">',
      '    <span class="fx-mini-avwrap"><img class="fx-mini-av" id="fx-mini-av" alt=""></span>',
      '    <div class="fx-mini-id">',
      '      <span class="fx-mini-name" id="fx-mini-name"></span>',
      '      <span class="fx-mini-cat" id="fx-mini-cat"></span>',
      '    </div>',
      '  </div>',
      '  <div class="fx-mini-mid"><span class="fx-mini-kicker" id="fx-mini-kicker">剩余</span><span class="fx-mini-time" id="fx-mini-time">25:00</span></div>',
      '  <div class="fx-mini-bar"><i id="fx-mini-bar"></i></div>',
      '  <div class="fx-mini-sub"><span id="fx-mini-clock">--:-- 开始</span><i>·</i><span id="fx-mini-elapsed">已专注 0:00</span></div>',
      "</div>"
    ].join("");
    document.body.appendChild(m);
    bindDrag(m, $("fx-mini-card"));
    $("fx-mini-card").addEventListener("click", function () {
      if (m._moved) { m._moved = 0; return; }
      showFocusView("run");
    });
    $("fx-mini-card").addEventListener("contextmenu", function (e) {
      e.preventDefault();
      if (session && confirm("结束这次专注？")) stop(false);
    });
  }

  function syncMiniClock() {
    if (!session) return;
    var sd = new Date(Number(session.start) || (Date.now() - elapsedMs()));
    var c = $("fx-mini-clock"); if (c) c.textContent = pad(sd.getHours()) + ":" + pad(sd.getMinutes()) + " 开始";
    var e = $("fx-mini-elapsed"); if (e) e.textContent = "已专注 " + fmt(elapsedMs());
    syncMiniProgress();
  }
  function syncMiniProgress() {
    if (!session) return;
    var total = Number(session.minutes || 0) * 60000;
    var pct = total ? Math.max(0, Math.min(1, 1 - remainMs() / total)) : 0;
    var bar = $("fx-mini-bar");
    if (bar) bar.style.width = (pct * 100).toFixed(1) + "%";
  }

  function syncMiniState() {
    if (!session) return;
    var ci = catInfo(session.cat, session.catName);
    var av = $("fx-mini-av"); if (av) av.src = avatarOf("partner");
    var nm = $("fx-mini-name"); if (nm) nm.textContent = pName();
    var ct = $("fx-mini-cat");
    if (ct) {
      ct.textContent = getSet().showCat ? ci.e + " " + ci.n : "专注";
    }
    var t = $("fx-mini-time"); if (t) t.textContent = fmt(remainMs());
    var kick = $("fx-mini-kicker"); if (kick) kick.textContent = session.paused ? "已暂停" : "剩余";
    syncMiniClock();
    var m = $("fx-mini");
    if (m) m.classList.toggle("paused", !!session.paused);
  }

  function updateBubbleSide() {
    var m = $("fx-mini");
    if (!m) return;
    var r = m.getBoundingClientRect();
    m.classList.toggle("bub-below", r.top < 118);
    var bub = $("fx-mbub"), card = $("fx-mini-card");
    if (bub && card && bub.classList.contains("on")) {
      var br = card.getBoundingClientRect();
      var bw = bub.offsetWidth || 0;
      var center = br.left + br.width / 2;
      var min = 8 + bw / 2, max = window.innerWidth - 8 - bw / 2;
      var shift = Math.max(min, Math.min(max, center)) - center;
      bub.style.marginLeft = shift ? shift + "px" : "";
    } else if (bub) {
      bub.style.marginLeft = "";
    }
  }

  function showMini() {
    if (!session) return;
    ensureMini();
    syncMiniState();
    var m = $("fx-mini");
    if (m) m.classList.add("show");
    var bub = $("fx-mbub");
    if (bub) {
      if (session.quote) {
        bub.textContent = miniQuoteText(session.quote);
        bub.classList.add("on");
        clearTimeout(bub._t);
        bub._t = setTimeout(function () { bub.classList.remove("on"); }, 10000);
      } else {
        bub.classList.remove("on");
      }
    }
    updateBubbleSide();
    placeMini();
    startTick();
  }
  function hideMini() {
    var m = $("fx-mini");
    if (m) m.classList.remove("show");
  }
  function renderMini() { if ($("fx-mini") && $("fx-mini").classList.contains("show")) syncMiniState(); }

  function placeMini() {
    var m = $("fx-mini");
    if (!m) return;
    var pos = jGet(K_POS, null);
    var w = m.offsetWidth || 136, h = m.offsetHeight || 136;
    var x = pos && isFinite(pos.x) ? Number(pos.x) : (window.innerWidth - w - 14);
    var y = pos && isFinite(pos.y) ? Number(pos.y) : Math.round(window.innerHeight * 0.58);
    setMiniPos(x, y);
  }
  function setMiniPos(x, y) {
    var m = $("fx-mini");
    if (!m) return;
    var w = m.offsetWidth || 136, h = m.offsetHeight || 136;
    var maxX = Math.max(8, window.innerWidth - w - 8);
    var maxY = Math.max(8, window.innerHeight - h - 8);
    x = Math.min(maxX, Math.max(8, x));
    y = Math.min(maxY, Math.max(8, y));
    m.style.left = x + "px";
    m.style.top = y + "px";
    m.style.right = "auto";
    m.style.bottom = "auto";
    jSet(K_POS, { x: x, y: y });
    updateBubbleSide();
  }

  function bindDrag(root, handle) {
    var sx = 0, sy = 0, ox = 0, oy = 0, dragging = false, moved = false, pid = null;

    function onDown(e) {
      if (e.button && e.button !== 0) return;
      dragging = true; moved = false; pid = e.pointerId;
      var r = root.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      root.classList.add("drag");
      e.preventDefault();
    }
    function onMove(e) {
      if (!dragging || (pid !== null && e.pointerId !== pid)) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      if (!moved) return;
      setMiniPos(ox + dx, oy + dy);
      e.preventDefault();
    }
    function onUp() {
      if (!dragging) return;
      dragging = false; pid = null;
      root.classList.remove("drag");
      if (moved) { root._moved = 1; setTimeout(function () { root._moved = 0; }, 400); }
    }
    handle.addEventListener("pointerdown", onDown, { passive: false });
    document.addEventListener("pointermove", onMove, { passive: false });
    document.addEventListener("pointerup", onUp, true);
    document.addEventListener("pointercancel", onUp, true);
  }

  /* ---------- 入口：桌面三应用 ---------- */
  function openFocus() {
    window.__fxFrom = (window.__curView && window.__curView !== "view-focus") ? window.__curView : (window.__fxFrom || "view-me");
    showFocusView(session ? "run" : "setup");
  }
  function bindApps() {
    var f = $("me-nav-focus");
    if (f && !f.__fxb) {
      f.__fxb = 1;
      f.addEventListener("click", function (e) { e.preventDefault(); openFocus(); });
    }
    var p = $("me-nav-pet");
    if (p && !p.__fxb) {
      p.__fxb = 1;
      p.addEventListener("click", function (e) { e.preventDefault(); openPet(); });
    }
  }

  /* ---------- 字卡库里的番茄钟字卡 ---------- */
  function bindPomoCardUI() {
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("#pomo-go-app") : null;
      if (b) { e.preventDefault(); openFocus(); return; }
      var tab = e.target && e.target.closest ? e.target.closest('#card-kind-tabs .ckt[data-ck="pomo"]') : null;
      if (tab) setTimeout(function () {
        try {
          var box = tab.parentElement;
          if (box && box.scrollWidth > box.clientWidth + 2) tab.scrollIntoView({ block: "nearest", inline: "center" });
        } catch (er) { }
      }, 40);
    }, true);
  }
  function paintPomoHint() {
    var h = $("pomo-count-hint");
    if (!h) return;
    var n = pomoAllCount();
    h.textContent = n ? "已收录 " + n + " 句" : "还没有，先在下面加一句";
  }

  /* ---------- 入口：设置 ---------- */
  function injectSettingsRow() {
    var old = $("ios-focus-group");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var row = $("ios-focus-row");
    if (row && row.parentNode) row.parentNode.removeChild(row);
  }
  function paintSettingsRow() {
    var v = $("ios-focus-val");
    if (!v) return;
    var s = getSet();
    v.textContent = (s.voice ? "语音开" : "语音关") + " · " + s.gap + " 分钟一条";
  }

  function openSettings() {
    var old = $("fx-sheet"); if (old) old.remove();
    var s = getSet();
    var sh = el("div", "fx-sheet");
    sh.id = "fx-sheet";
    sh.innerHTML = [
      '<div class="fx-sheet-card">',
      '  <div class="fx-sheet-title">番茄钟设置</div>',
      '  <div class="fx-setrow"><span>专注时语音播报<div class="fx-setsub">配好语音配置后，语录会念出来</div></span><button class="fx-sw' + (s.voice ? " on" : "") + '" data-k="voice" type="button"><i></i></button></div>',
      '  <div class="fx-setrow"><span>语录间隔（分钟）<div class="fx-setsub">专注中每隔多久冒一条对方语录</div></span><input class="fx-num" id="fx-gap" type="number" min="1" max="180" value="' + s.gap + '"></div>',
      '  <div class="fx-setrow"><span>气泡下显示专注<div class="fx-setsub">语录气泡里带上「学习 / 运动」这类分类</div></span><button class="fx-sw' + (s.showCat ? " on" : "") + '" data-k="showCat" type="button"><i></i></button></div>',
      '  <div class="fx-setrow"><span>语录同时写进聊天<div class="fx-setsub">对方会把这些语录当消息发给你</div></span><button class="fx-sw' + (s.toChat ? " on" : "") + '" data-k="toChat" type="button"><i></i></button></div>',
      '  <div class="fx-setlabel">额外语录（每行一条；番茄钟字卡会一起抽）</div>',
      '  <textarea class="fx-ta" id="fx-quotes" placeholder="例如：\n我在这儿，慢慢来\n这一小时只做一件事">' + esc(s.quotes || "") + "</textarea>",
      '  <button class="fx-ok" id="fx-sheet-ok" type="button">完成</button>',
      "</div>"
    ].join("");
    document.body.appendChild(sh);
    requestAnimationFrame(function () { sh.classList.add("show"); });
    sh.addEventListener("click", function (e) {
      var sw = e.target.closest(".fx-sw");
      if (sw) {
        var k = sw.dataset.k, cur = getSet()[k];
        var patch = {}; patch[k] = !cur;
        setSet(patch);
        sw.classList.toggle("on", !cur);
        paintSettingsRow();
        renderSetupSoft();
        return;
      }
      if (e.target === sh || e.target.closest("#fx-sheet-ok")) {
        var g = Number($("fx-gap").value);
        if (g > 0) setSet({ gap: Math.max(1, Math.min(180, g)) });
        setSet({ quotes: $("fx-quotes").value || "" });
        paintSettingsRow();
        sh.classList.remove("show");
        setTimeout(function () { sh.remove(); }, 220);
      }
    });
  }
  function renderSetupSoft() { if (window.__curView === "view-focus" && $("fx-setup") && $("fx-setup").style.display !== "none") renderSetup(); }

  /* ---------- 宠物屋 ---------- */
  function ensurePetView() {
    if ($("view-pet")) return;
    var anchor = $("view-cards") || $("view-me");
    var host = anchor ? anchor.parentElement : (document.getElementById("app") || document.body);
    var v = el("div", "view");
    v.id = "view-pet";
    v.innerHTML = [
      '<div class="v-head pet-head">',
      '  <button class="back-btn" id="pet-back" type="button"><svg class="icon"><use xlink:href="#i-back"/></svg></button>',
      '  <div class="v-title">宠物屋</div>',
      "</div>",
      '<div class="v-body pet-body" id="pet-house-app">',
      '  <div class="pet-empty" id="pet-empty">',
      '    <div class="pet-empty-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="9" r="1.7"/><circle cx="12" cy="7.2" r="1.7"/><circle cx="17" cy="9" r="1.7"/><path d="M12 12.1c-2.8 0-4.9 2.1-4.9 4.2 0 1.6 1.3 2.7 2.9 2.7.9 0 1.4-.4 2-.4s1.1.4 2 .4c1.6 0 2.9-1.1 2.9-2.7 0-2.1-2.1-4.2-4.9-4.2z"/></svg></div>',
      '    <div class="pet-empty-t">屋子里还空着</div>',
      '    <div class="pet-empty-s">等小家伙搬进来，这里就热闹了。<br>先留一盏灯。</div>',
      "  </div>",
      "</div>"
    ].join("");
    host.appendChild(v);
    $("pet-back").addEventListener("click", function () {
      try { showView(window.__fxFromPet || "view-me"); } catch (e) { }
    });
  }
  function openPet() {
    ensurePetView();
    window.__fxFromPet = (window.__curView && window.__curView !== "view-pet") ? window.__curView : (window.__fxFromPet || "view-me");
    try { showView("view-pet"); } catch (e) { }
    setTimeout(tryAutoPetFile, 80);
  }
  function petHost() { return $("pet-house-app"); }
  function clearPetHost() {
    var h = petHost();
    if (!h) return;
    var keep = $("pet-empty");
    h.innerHTML = "";
    if (keep) h.appendChild(keep);
    else {
      h.innerHTML = '<div class="pet-empty"><div class="pet-empty-t">屋子里还空着</div><div class="pet-empty-s">等小家伙搬进来，这里就热闹了。<br>先留一盏灯。</div></div>';
    }
  }
  window.__e11PetHouseMount = function (html) {
    ensurePetView();
    var h = petHost();
    if (!h) return false;
    if (!html) { clearPetHost(); return true; }
    h.innerHTML = String(html);
    return true;
  };
  window.__e11PetHouseFile = function (url) {
    ensurePetView();
    var h = petHost();
    if (!h || !url) return false;
    h.innerHTML = "";
    var f = document.createElement("iframe");
    f.className = "pet-frame";
    f.setAttribute("title", "宠物屋");
    f.src = String(url);
    h.appendChild(f);
    return true;
  };
  function tryAutoPetFile() {
    if (window.__petFileTried || window.__petFileLocked) return;
    window.__petFileTried = 1;
    try {
      fetch("pet-house.html", { cache: "no-store" }).then(function (r) {
        if (!r.ok) return;
        return r.text().then(function (t) {
          if (!t || !/pet-house|pet_house|宠物屋/i.test(t)) return;
          if ($("pet-house-app") && !$("pet-house-app").querySelector("iframe")) window.__e11PetHouseFile("pet-house.html");
        });
      }).catch(function () { });
    } catch (e) { }
  }

  /* ---------- 启动时恢复 ---------- */
  

  /* ---------- 离开/回到专注视图 ---------- */
  function watchView() {
    var last = "";
    setInterval(function () {
      var cur = window.__curView || "";
      if (cur !== last) {
        last = cur;
        if (cur === "view-focus") { hideMini(); syncFocusPanels(); }
        else if (session) showMini();
      }
      if (cur === "view-cards") paintPomoHint();
    }, 600);
  }

  /* ---------- 听歌邀请：头像靠拢 ---------- */
  

  /* ---------- 样式 ---------- */
  function injectCss() {
    if ($("fx-style")) return;
    var st = document.createElement("style");
    st.id = "fx-style";
    st.textContent = [
      "#view-focus,#view-pet{background:var(--bg,#fff);z-index:33}",
      ".fx-head .fx-head-right{margin-left:auto;display:flex;align-items:center;gap:8px}",
      "#fx-gear{border:0;background:transparent;line-height:1;color:var(--tmute,#8E8E93);padding:6px 8px;cursor:pointer;display:flex;align-items:center}",
      "#fx-gear svg{width:20px;height:20px}",
      "#view-focus .v-head,#view-pet .v-head{background:transparent!important;border-bottom-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
      "#me-nav-focus .me-app-ic,#me-nav-pet .me-app-ic,#me-nav-survey .me-app-ic{color:var(--accent,#3478F6)!important}",
      "#me-nav-focus .me-app-img,#me-nav-pet .me-app-img,#me-nav-survey .me-app-img{stroke:currentColor!important;fill:none!important}",
      ".fx-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 18px 30px}",
      ".fx-setup{padding-top:6px}",
      ".fx-hero{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:18px 16px 20px;margin-top:4px;border-radius:24px;background:linear-gradient(160deg,var(--panel,#F2F2F7),var(--bg,#fff) 62%);border:1px solid var(--line,#E5E5EA);box-shadow:0 8px 24px rgba(60,70,90,.06),inset 0 1px 0 rgba(255,255,255,.7);overflow:hidden}",
      ".fx-hero-avwrap{width:78px;height:78px;border-radius:50%;overflow:hidden;background:#eef1f5;box-shadow:0 8px 22px rgba(0,0,0,.12),0 0 0 3px rgba(255,255,255,.8)}",
      ".fx-hero-av{width:100%;height:100%;object-fit:cover;display:block}",
      ".fx-hero-name{font-size:18px;font-weight:700;color:var(--ttext,#111);letter-spacing:.01em}",
      ".fx-hero-sub{font-size:12px;color:var(--tmut2,#9a9aa2)}",
      ".fx-sec{font-size:12px;color:var(--tmut2,#9a9aa2);margin:18px 2px 9px;letter-spacing:.02em}",
      ".fx-chips{display:flex;flex-wrap:wrap;gap:8px}",
      ".fx-chip{border:1px solid rgba(0,0,0,.07);background:rgba(120,110,130,.06);color:var(--ttext,#1c1c1e);font-size:13px;padding:9px 14px;border-radius:14px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:transform .12s ease,background .16s ease}",
      ".fx-chip i{font-style:normal;width:15px;height:15px;display:flex;align-items:center;justify-content:center;color:currentColor;opacity:.75}",
      ".fx-chip.on{background:rgba(52,120,246,.12);border-color:rgba(52,120,246,.34);color:var(--accent,#3478F6);font-weight:600}",
      ".fx-chip i svg{width:15px;height:15px}",
      ".fx-chip:active{transform:scale(.96)}",
      ".fx-custom,.fx-catcustom{display:none;align-items:center;gap:8px;margin-top:10px}",
      ".fx-custom.on,.fx-catcustom.on{display:flex}",
      ".fx-catcustom input{flex:1;min-width:0;border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:11px 12px;font-size:14px;background:rgba(255,255,255,.65);color:var(--ttext,#111);box-sizing:border-box}",
      ".fx-catcustom span{font-size:11px;color:var(--tmut2,#8E8E93);background:rgba(120,120,128,.12);padding:5px 8px;border-radius:9px;flex:0 0 auto}",
      ".fx-custom input{width:112px;border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:10px 12px;font-size:15px;background:transparent;color:var(--ttext,#111)}",
      ".fx-custom span{font-size:13px;color:var(--tmut2,#9a9aa2)}",
      ".fx-start{margin-top:20px;width:100%;border:0;border-radius:17px;padding:15px;font-size:16px;font-weight:700;color:#fff;background:var(--accent,#3478F6);box-shadow:0 8px 18px rgba(25,30,38,.14);cursor:pointer}",
      ".fx-start:active{transform:scale(.985)}",
      ".fx-src{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:11px;color:#9a9aa2;line-height:1.4}",
      ".fx-src span{flex:1;min-width:0}",
      ".fx-src button{flex:0 0 auto;border:0;background:rgba(52,120,246,.10);color:var(--accent,#3478F6);font-size:11px;padding:6px 10px;border-radius:10px;cursor:pointer}",
      ".fx-stats{display:flex;gap:10px;margin-top:16px}",
      ".fx-stats>div{flex:1;background:rgba(120,110,130,.06);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}",
      ".fx-stats b{font-size:20px;color:var(--ttext,#111)}",
      ".fx-stats span{font-size:11px;color:var(--tmut2,#9a9aa2)}",
      ".fx-logwrap{margin-top:6px}",
      ".fx-logrow{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.05);font-size:13px;color:var(--ttext,#1c1c1e)}",
      ".fx-logrow i{font-style:normal}",
      ".fx-logrow b{margin-left:auto;font-weight:600}",
      ".fx-logrow em{font-style:normal;font-size:11px;color:#8E8E93}",
      ".fx-logrow small{font-size:10px;color:#b6b6bd}",
      ".fx-empty{font-size:13px;color:#a9a9b0;padding:12px 0}",
      ".fx-run{display:none;flex-direction:column;align-items:center;justify-content:center;min-height:76vh;position:relative;padding-bottom:30px}",
      ".fx-run-quote{max-width:280px;text-align:center;font-size:15px;line-height:1.6;color:var(--ttext,#2b2b30);opacity:0;transform:translateY(8px);transition:opacity .5s ease,transform .5s ease;min-height:48px}",
      ".fx-run-quote.on{opacity:1;transform:translateY(0)}",
      ".fx-ring{position:relative;width:206px;height:206px;margin:14px 0 6px;display:flex;align-items:center;justify-content:center}",
      ".fx-ring-svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}",
      ".fx-ring-bg{fill:none;stroke:rgba(120,110,130,.13);stroke-width:3}",
      ".fx-ring-fg{fill:none;stroke:var(--accent,#3478F6);stroke-width:3;stroke-linecap:round;stroke-dasharray:0 289;transition:stroke-dasharray .6s linear}",
      ".fx-run-av{width:156px;height:156px;border-radius:50%;object-fit:cover;background:#eef1f5;box-shadow:0 12px 34px rgba(0,0,0,.13)}",
      ".fx-run-name{font-size:17px;font-weight:600;color:var(--ttext,#111);margin-top:10px}",
      ".fx-run-time{font-size:38px;font-weight:300;letter-spacing:.02em;color:var(--ttext,#111);font-variant-numeric:tabular-nums;margin-top:2px}",
      ".fx-run-cat{font-size:12px;color:var(--tmut2,#9a9aa2);margin-top:2px}",
      ".fx-run-btns{display:flex;gap:12px;margin-top:26px;width:100%;max-width:280px}",
      ".fx-run-btns button{flex:1;border:0;border-radius:14px;padding:13px;font-size:15px;font-weight:600;color:#fff;background:var(--accent,#3478F6);cursor:pointer}",
      ".fx-run-btns button.ghost{background:rgba(120,110,130,.1);color:var(--ttext,#1c1c1e)}",
      /* 小弹窗：方形 · 上面头像 / 名字 / 事件，下面时间 */
      "#fx-mini{position:fixed;z-index:900;display:none;width:136px;touch-action:none;user-select:none;-webkit-user-select:none}",
      "#fx-mini.show{display:block}",
      "#fx-mini-card{width:136px;height:136px;box-sizing:border-box;padding:10px 11px 10px;border-radius:20px;background:linear-gradient(165deg,#fff 0%,#f8f9fa 100%);border:1px solid rgba(40,46,54,.10);box-shadow:0 14px 32px rgba(25,30,38,.15),0 1px 0 rgba(255,255,255,.95) inset;display:flex;flex-direction:column;align-items:stretch;overflow:hidden;position:relative;cursor:grab}",
      "#fx-mini.drag #fx-mini-card{cursor:grabbing;box-shadow:0 20px 40px rgba(25,30,38,.22)}",
      "#fx-mini.paused #fx-mini-card{opacity:1}",
      ".fx-mini-top{display:flex;align-items:center;gap:8px;min-width:0}",
      ".fx-mini-avwrap{position:relative;width:34px;height:34px;flex:0 0 34px}",
      ".fx-mini-av{width:34px;height:34px;border-radius:11px;object-fit:cover;background:#eef1f5;box-shadow:0 0 0 1px rgba(40,46,54,.10),0 3px 8px rgba(25,30,38,.10)}",
      ".fx-mini-id{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}",
      ".fx-mini-name{font-size:11.5px;font-weight:650;color:#20242b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2}",
      ".fx-mini-cat{font-size:9px;color:#8a8f98;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2}",
      ".fx-mini-mid{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;margin:2px 0 0;flex:1;min-width:0}",
      ".fx-mini-kicker{font-size:8.5px;font-weight:600;color:#9a9aa2;letter-spacing:.12em;line-height:1}",
      ".fx-mini-bar{height:3px;border-radius:99px;background:rgba(120,120,128,.16);overflow:hidden;flex:0 0 auto;margin:4px 0 5px}",
      ".fx-mini-bar i{display:block;height:100%;width:0;background:var(--accent,#3478F6);transition:width .5s linear}",
      "#fx-mini.paused .fx-mini-bar i{background:#b8b8be}",
      ".fx-mini-time{font-size:26px;font-weight:650;color:#1c1c1e;font-variant-numeric:tabular-nums;letter-spacing:-.045em;line-height:1.05}",
      "#fx-mini.paused .fx-mini-time{color:#8e8e93}",
      /* 头顶小气泡 */
      ".fx-mbub{position:absolute;left:50%;bottom:calc(100% + 8px);width:max-content;min-width:104px;max-width:170px;box-sizing:border-box;padding:8px 10px;border-radius:13px;background:#fff;color:#2b2f36;font-size:10px;line-height:1.5;text-align:left;border:1px solid rgba(40,46,54,.08);z-index:2;box-shadow:0 9px 22px rgba(25,30,38,.13);opacity:0;pointer-events:none;transform:translateX(-50%) translateY(5px);transform-origin:30px bottom;transition:opacity .22s ease,transform .22s ease;white-space:normal;word-break:break-word}",
      ".fx-mbub.on{opacity:1;transform:translateX(-50%) translateY(0)}",
      "#fx-mini.bub-below .fx-mbub{bottom:auto;top:calc(100% + 8px);transform:translateX(-50%) translateY(-5px);transform-origin:30px top}",
      "#fx-mini.bub-below .fx-mbub.on{transform:translateX(-50%) translateY(0)}",
      ".fx-mini-sub{display:flex;align-items:center;gap:4px;font-size:8.5px;color:#9a9aa2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}",
      ".fx-mini-sub i{font-style:normal;opacity:.6}",
      "body.ui-dark .fx-mini-kicker{color:#8e8e93}",
      "body.ui-dark .fx-mini-bar{background:rgba(255,255,255,.13)}",
      "body.ui-dark #fx-mini-card{background:linear-gradient(165deg,#252528 0%,#1c1c1e 100%);border-color:rgba(255,255,255,.10);box-shadow:0 14px 32px rgba(0,0,0,.45),0 1px 0 rgba(255,255,255,.06) inset}",

      "body.ui-dark .fx-mini-name{color:#f2f2f7}",
      "body.ui-dark .fx-mini-cat{color:#9a9aa2}",
      "body.ui-dark .fx-mini-time{color:#fff}",
      "body.ui-dark .fx-mbub{background:rgba(44,44,46,.97);color:#f2f2f7}",
      "body.ui-dark .fx-mini-av{box-shadow:0 0 0 1px rgba(255,255,255,.16),0 3px 9px rgba(0,0,0,.4)}",
      /* 设置面板 */
      ".fx-sheet{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.32);display:flex;align-items:flex-end;opacity:0;transition:opacity .2s ease}",
      ".fx-sheet.show{opacity:1}",
      ".fx-sheet-card{width:100%;background:var(--bg,#fff);border-radius:20px 20px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));max-height:82vh;overflow-y:auto;transform:translateY(14px);transition:transform .24s ease}",
      ".fx-sheet.show .fx-sheet-card{transform:translateY(0)}",
      ".fx-sheet-title{font-size:17px;font-weight:600;text-align:center;margin-bottom:14px;color:var(--ttext,#111)}",
      ".fx-setrow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid rgba(0,0,0,.05);font-size:14px;color:var(--ttext,#1c1c1e)}",
      ".fx-setsub{font-size:11px;color:#9a9aa2;margin-top:3px;line-height:1.4;max-width:220px}",
      ".fx-sw{width:48px;height:28px;border-radius:16px;border:0;background:rgba(120,120,128,.22);position:relative;flex:0 0 auto;cursor:pointer;transition:background .2s ease}",
      ".fx-sw i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:left .18s ease}",
      ".fx-sw.on{background:#34c759}",
      ".fx-sw.on i{left:23px}",
      ".fx-num{width:74px;border:1px solid rgba(0,0,0,.1);border-radius:10px;padding:7px 10px;font-size:15px;text-align:center;background:transparent;color:var(--ttext,#111)}",
      ".fx-setlabel{font-size:12px;color:#9a9aa2;margin:14px 0 6px}",
      ".fx-ta{width:100%;min-height:86px;border:1px solid rgba(0,0,0,.08);border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.6;resize:vertical;background:rgba(120,110,130,.04);color:var(--ttext,#111);box-sizing:border-box}",
      ".fx-ok{margin-top:14px;width:100%;border:0;border-radius:14px;padding:14px;font-size:15px;font-weight:600;color:#fff;background:var(--accent,#3478F6);cursor:pointer}",
      /* 字卡页签：五个也能滑到 */
      "#card-kind-tabs{overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}",
      "#card-kind-tabs::-webkit-scrollbar{display:none}",
      "#card-kind-tabs .ckt{flex:0 0 auto}",
      /* 宠物屋 */
      ".pet-body{padding:0 14px calc(24px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;flex:1;min-height:0}",
      ".pet-empty{flex:1;min-height:52vh;max-height:calc(100vh - 190px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:24px;border-radius:24px;background:linear-gradient(160deg,rgba(210,235,255,.42),rgba(240,246,255,.65));border:1px dashed rgba(120,150,190,.35);color:#7b8798}",
      ".pet-empty-ic{width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.75);display:flex;align-items:center;justify-content:center;color:#8fa0b4;box-shadow:0 8px 20px rgba(120,150,190,.14)}",
      ".pet-empty-ic svg{width:34px;height:34px}",
      ".pet-empty-t{font-size:16px;font-weight:700;color:#5c6a7d}",
      ".pet-empty-s{font-size:12px;line-height:1.6;max-width:240px;opacity:.85}",
      ".pet-frame{width:100%;flex:1;min-height:70vh;border:0;border-radius:20px;background:transparent}",
      /* 听歌邀请：头像靠拢 */
      "#music-invite.fx-merge .mv-av1{animation:fxMergeA .52s cubic-bezier(.22,.9,.24,1) both}",
      "#music-invite.fx-merge .mv-av2{animation:fxMergeB .52s cubic-bezier(.22,.9,.24,1) both}",
      "#music-invite.fx-merge .mv-ic{animation:fxMergeIc .52s ease both}",
      "@keyframes fxMergeA{0%{transform:translateX(0) scale(1)}55%{transform:translateX(17px) scale(.94)}100%{transform:translateX(15px) scale(.96)}}",
      "@keyframes fxMergeB{0%{transform:translateX(0) scale(1)}55%{transform:translateX(-17px) scale(.94)}100%{transform:translateX(-15px) scale(.96)}}",
      "@keyframes fxMergeIc{0%{transform:scale(1);opacity:1}55%{transform:scale(.55);opacity:.35}100%{transform:scale(.5);opacity:.3}}",
      /* 深色适配 */
      "body.ui-dark .fx-mini-sub{color:#8e8e93}",
      "body.ui-dark .fx-sheet-card{background:#1c1c1e}",
      "body.ui-dark .fx-chip{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.08);color:#f2f2f7}",
      "body.ui-dark .fx-chip.on{background:rgba(52,120,246,.24);border-color:rgba(52,120,246,.46)}",
      "body.ui-dark .fx-stats>div{background:rgba(255,255,255,.06)}",
      "body.ui-dark .fx-custom input,body.ui-dark .fx-num{color:#f2f2f7;border-color:rgba(255,255,255,.14)}",
      "body.ui-dark .fx-catcustom input{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12);color:#f2f2f7}",
      "body.ui-dark .fx-ta{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);color:#f2f2f7}",
      "body.ui-dark .fx-hero{background:linear-gradient(160deg,#242426,#1c1c1e);border-color:rgba(255,255,255,.08);box-shadow:0 8px 24px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.04)}",
      "body.ui-dark .pet-empty{background:linear-gradient(160deg,rgba(60,80,110,.35),rgba(40,44,52,.5));border-color:rgba(255,255,255,.12);color:#9aa7b8}",
      "body.ui-dark .pet-empty-ic{background:rgba(255,255,255,.08);color:#9fb0c4}",
      "body.ui-dark .pet-empty-t{color:#c9d3df}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- 初始化 ---------- */
  function init() {
    injectCss();
    ensureView();
    ensurePetView();
    injectSettingsRow();
    bindApps();
    bindPomoCardUI();
    renderSetup();
    paintPomoHint();
    session = loadSession();
    if (session && session.done) { finish(); session = null; }
    if (session) {
      ensureMini();
      startTick();
      if (window.__curView === "view-focus") syncFocusPanels();
      else showMini();
    } else if (window.__curView === "view-focus") {
      syncFocusPanels();
    }
    var host = $("ios-settings-home");
    if (host) {
      try {
        new MutationObserver(function () { injectSettingsRow(); paintSettingsRow(); }).observe(host, { childList: true, subtree: false });
      } catch (e) { }
    }
    var orig = window.__e11StorePaint;
    if (typeof orig === "function" && !orig._fx) {
      var wrapped = function () {
        var r = orig.apply(this, arguments);
        setTimeout(function () { injectSettingsRow(); paintSettingsRow(); }, 30);
        return r;
      };
      wrapped._fx = 1;
      window.__e11StorePaint = wrapped;
    }
    watchView();
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && session) { if (window.__curView !== "view-focus") showMini(); }
    });
    window.addEventListener("resize", function () {
      if (!session) return;
      var m = $("fx-mini");
      if (!m) return;
      setMiniPos(parseFloat(m.style.left) || 0, parseFloat(m.style.top) || 0);
    });
  }

  window.__e11FocusOpen = function () { openFocus(); };
  window.__e11FocusState = function () { return session ? Object.assign({}, session) : null; };
  window.__e11FocusQuote = function () { emitQuote(true); };
  window.__e11FocusSkip = function () { if (session) { session.end = Date.now() - 1; session.paused = 0; } };
  window.__e11PetOpen = function () { openPet(); };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  setTimeout(function () { try { bindApps(); bindPomoCardUI(); injectSettingsRow(); paintPomoHint(); } catch (e) { } }, 1200);
  setTimeout(function () { try { bindApps(); injectSettingsRow(); } catch (e) { } }, 3000);
})();

