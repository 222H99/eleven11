/* r421：安全模式 / 自检条
   打开 ?safe=1 时：
     - 本次不套美化（皮肤的脚本自己会跳过）
     - 顶部显示一条诊断条：版本号、聊天条数、本机快照条数、美化状态
     - 给三个按钮：关闭美化并重开 / 从快照找回 / 强制更新
   平时不显示任何东西，不打扰。 */
(function () {
  if (window.__e11Safe421) return;
  window.__e11Safe421 = 1;

  var SAFE = /[?&](safe|noskin)=1/.test(location.search);

  function toastMsg(t) { try { typeof toast === "function" && toast(t) } catch (e) {} }
  function hardFresh() { if (window.__e11HardFresh) window.__e11HardFresh(); else location.reload() }

  function info() {
    var build = "?";
    try { var m = document.querySelector('meta[name=app-build]'); if (m) build = m.content } catch (e) {}
    var msgs = -1, cards = -1, name = "";
    try {
      var s = window.__e11StateGet ? window.__e11StateGet() : null;
      if (s) {
        msgs = Array.isArray(s.messages) ? s.messages.length : 0;
        cards = Array.isArray(s.cards) ? s.cards.length : 0;
        name = String((s.me && s.me.name) || "");
      }
    } catch (e) {}
    var slots = 0;
    try {
      var mt = window.__e11SlotMeta ? window.__e11SlotMeta() : [];
      (mt || []).forEach(function (x) { if (x && x.exists && x.msgs > slots) slots = x.msgs });
    } catch (e) {}
    var skin = "无";
    try {
      if (localStorage.getItem("e11.noskin.v1") === "1") skin = "已关闭";
      else {
        var raw = localStorage.getItem("e11.skin.v1");
        skin = raw ? "已装载 " + Math.round(raw.length / 1024) + "KB" : "无";
      }
    } catch (e) {}
    var idb = "未知";
    try { idb = (window.__E11LS && window.__E11LS.isIdb) ? "正常" : "不可用（降级）" } catch (e) {}
    return { build: build, msgs: msgs, cards: cards, name: name, slots: slots, skin: skin, idb: idb };
  }

  function btn(text, bg, fg, fn) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = text;
    b.style.cssText = "flex:1;border:0;border-radius:10px;padding:9px 8px;font:700 12px/1.3 inherit;background:" + bg + ";color:" + fg + ";";
    b.addEventListener("click", fn);
    return b;
  }

  function build() {
    if (document.getElementById("e11-safe-bar")) return;
    var i = info();
    var bar = document.createElement("div");
    bar.id = "e11-safe-bar";
    bar.style.cssText = "position:fixed;left:6px;right:6px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:2147483001;" +
      "background:rgba(255,255,255,.97);border:1px solid #E3E3EA;border-radius:14px;padding:10px 12px;" +
      "box-shadow:0 8px 24px rgba(0,0,0,.14);font:500 12px/1.5 -apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;color:#333;";
    var t = document.createElement("div");
    t.innerHTML = "<b style='font-size:13px'>安全模式</b>（本次未套美化）<br>" +
      "版本 " + i.build + " · 美化 " + i.skin + "<br>" +
      "聊天 " + (i.msgs < 0 ? "读不到" : i.msgs + " 条") + " · 字卡 " + (i.cards < 0 ? "?" : i.cards + " 张") + " · 名字 " + (i.name || "空") + "<br>" +
      "本机快照 " + (i.slots || 0) + " 条 · 数据库 " + i.idb;
    t.style.cssText = "margin-bottom:9px;";
    bar.appendChild(t);
    var r1 = document.createElement("div");
    r1.style.cssText = "display:flex;gap:6px;margin-bottom:6px;";
    r1.appendChild(btn("关闭美化并重开", "#E8452C", "#fff", function () {
      try { localStorage.setItem("e11.noskin.v1", "1") } catch (e) {}
      toastMsg("已关闭美化，正在重开…");
      setTimeout(hardFresh, 500);
    }));
    r1.appendChild(btn("从快照找回", "#1B6EF3", "#fff", function () {
      if (window.__e11SnapRestoreRun) window.__e11SnapRestoreRun();
      else toastMsg("没有可用的快照");
    }));
    var r2 = document.createElement("div");
    r2.style.cssText = "display:flex;gap:6px;";
    r2.appendChild(btn("强制更新（清缓存）", "#F2F2F6", "#333", hardFresh));
    r2.appendChild(btn("恢复正常模式", "#F2F2F6", "#333", function () {
      try { localStorage.removeItem("e11.noskin.v1") } catch (e) {}
      try { location.replace(location.origin + location.pathname + "?v=" + Date.now()) } catch (e) { location.reload() }
    }));
    bar.appendChild(r1); bar.appendChild(r2);
    var x = document.createElement("button");
    x.type = "button"; x.textContent = "×";
    x.style.cssText = "position:absolute;right:4px;top:0;border:0;background:transparent;font:400 18px/1 inherit;color:#999;padding:4px 8px;";
    x.addEventListener("click", function () { bar.remove() });
    bar.appendChild(x);
    document.body.appendChild(bar);
  }

  if (!SAFE) {
    /* 非安全模式：如果用户之前点过「关闭美化」，给一个小提示，能一键恢复 */
    try {
      if (localStorage.getItem("e11.noskin.v1") === "1") {
        var t = setInterval(function () {
          if (!document.body) return;
          clearInterval(t);
          var n = document.createElement("div");
          n.textContent = "美化已关闭 · 点这里恢复";
          n.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 74px);z-index:99999;" +
            "background:#222;color:#fff;font:600 12px/1 inherit;padding:9px 12px;border-radius:999px;opacity:.9;";
          n.addEventListener("click", function () {
            try { localStorage.removeItem("e11.noskin.v1") } catch (e) {}
            try { location.reload() } catch (e) {}
          });
          document.body.appendChild(n);
          setTimeout(function () { try { n.remove() } catch (e) {} }, 9000);
        }, 900);
      }
    } catch (e) {}
    return;
  }

  function tick() { try { if (document.body) build() } catch (e) {} }
  setTimeout(tick, 1500);
  setTimeout(tick, 3500);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick);
  else tick();
  window.__e11SafeInfo = info;
})();
