/* r419：从本机快照找回 —— 用户抱怨“更新后丢了一些数据、自动恢复也没恢复”，
   这里给一个能手点的入口：把本机 3 份文字快照里最全的一份，合并回当前存档。
   合并只补不删（按 id / 文本去重），所以不会把现在的数据盖掉。 */
(function () {
  if (window.__e11SnapRestore) return;
  window.__e11SnapRestore = 1;

  var KEYS = ["messages", "cards", "letters", "guestbook", "favorites", "groups", "redpackets", "moments", "diary"];

  function toastMsg(t) { try { typeof toast === "function" && toast(t) } catch (e) {} }
  function ls() { return (window.__E11LS && window.__E11LS.native) || null }

  function fmt(ts) {
    if (!ts) return "未知时间";
    try {
      var d = new Date(Number(ts));
      return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    } catch (e) { return "未知时间" }
  }

  function itemKey(x) {
    if (!x || typeof x !== "object") return "";
    if (x.id != null && x.id !== "") return "id:" + String(x.id);
    var t = String(x.text || x.title || x.content || x.body || "").trim();
    if (t) return "t:" + t.slice(0, 60);
    try { return "j:" + JSON.stringify(x).slice(0, 80) } catch (e) { return "" }
  }

  function mergeInto(cur, old) {
    var added = 0;
    KEYS.forEach(function (k) {
      var b = old && Array.isArray(old[k]) ? old[k] : [];
      if (!b.length) return;
      var a = Array.isArray(cur[k]) ? cur[k] : [];
      var seen = {};
      a.forEach(function (x) { var kk = itemKey(x); if (kk) seen[kk] = 1 });
      b.forEach(function (x) {
        var kk = itemKey(x);
        if (!kk || seen[kk]) return;
        a.push(x); seen[kk] = 1; added++;
      });
      cur[k] = a;
    });
    /* 回响字卡是个对象（places/doings/questions/gestures），按并集补 */
    try {
      if (old && old.tpCards && typeof old.tpCards === "object") {
        cur.tpCards = cur.tpCards && typeof cur.tpCards === "object" ? cur.tpCards : {};
        Object.keys(old.tpCards).forEach(function (g) {
          var b = Array.isArray(old.tpCards[g]) ? old.tpCards[g] : [];
          if (!b.length) return;
          var a = Array.isArray(cur.tpCards[g]) ? cur.tpCards[g] : [];
          var seen = {};
          a.forEach(function (s) { seen[String(s)] = 1 });
          b.forEach(function (s) { if (!seen[String(s)]) { a.push(s); seen[String(s)] = 1; added++ } });
          cur.tpCards[g] = a;
        });
      }
    } catch (e) {}
    return added;
  }

  function summary() {
    var mt = window.__e11SlotMeta ? window.__e11SlotMeta() : [];
    var lines = [], best = null;
    mt.forEach(function (m) {
      if (!m.exists || m.msgs < 0) return;
      lines.push("第" + (m.i + 1) + "份：" + fmt(m.at) + " · 聊天 " + m.msgs + " 条 · 字卡 " + (m.cards < 0 ? 0 : m.cards) + " 张 · 信件 " + (m.letters < 0 ? 0 : m.letters) + " 封");
      if (!best || m.msgs > best.msgs || (m.msgs === best.msgs && m.at > best.at)) best = m;
    });
    return { lines: lines, best: best };
  }

  function run() {
    var s = summary();
    if (!s.lines.length || !s.best) { toastMsg("本机还没有快照，暂时找不回"); return }
    var n = ls();
    var raw = null;
    try { raw = n.getItem("e11.bak.pc." + s.best.i) } catch (e) {}
    if (!raw) { toastMsg("快照读取失败，请重试"); return }
    var ok = false;
    try {
      ok = window.confirm("本机快照（按时间从旧到新）：\n\n" + s.lines.join("\n") +
        "\n\n将把最有内容的一份合并回现在的数据（只补不删，不会覆盖你现在的设置）。要继续吗？");
    } catch (e) { ok = true }
    if (!ok) return;

    var old = null;
    try { old = JSON.parse(String(raw).replace(/(:\\s*)undefined(?=[,}\\]])/g, "$1null").replace(/,undefined(?=[,}\\]])/g, "")) } catch (e) { toastMsg("这份快照读不出来，换一份试试"); return }
    var cur = null;
    try { cur = window.__e11StateGet ? window.__e11StateGet() : null } catch (e) {}
    if (!cur || typeof cur !== "object") {
      try { cur = JSON.parse(String(localStorage.getItem("privateChat") || "null").replace(/(:\\s*)undefined(?=[,}\\]])/g, "$1null").replace(/,undefined(?=[,}\\]])/g, "")) } catch (e) { cur = null }
    }
    if (!cur || typeof cur !== "object") cur = {};

    var added = mergeInto(cur, old);
    if (!added) { toastMsg("快照里没有现在缺的内容，已经是全的了"); return }

    try { localStorage.setItem("privateChat", JSON.stringify(cur)) } catch (e) {}
    try { window.__e11StateSet && window.__e11StateSet(cur) } catch (e) {}
    try { window.__e11RenderChat && window.__e11RenderChat(true) } catch (e) {}
    toastMsg("已从本机快照补回 " + added + " 条，正在刷新…");
    setTimeout(function () { try { location.reload() } catch (e) {} }, 1200);
  }

  function bind() {
    if (document.getElementById("btn-snap-restore")) return;
    var panel = document.querySelector(".data-panel");
    if (!panel) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "data-sub-btn"; b.id = "btn-snap-restore";
    b.textContent = "从本机快照找回（聊天 / 字卡 / 信件）";
    var tip = document.createElement("div");
    tip.className = "set-sub";
    tip.style.cssText = "margin:-2px 0 0;line-height:1.5;";
    tip.textContent = "更新后如果少了一些内容，点这里把本机自动留的最近几份快照合并回来；只补不删，不会动你现在的设置。";
    panel.appendChild(b); panel.appendChild(tip);
    b.addEventListener("click", run);
  }

  function tick() { try { bind() } catch (e) {} }
  var t = setInterval(tick, 1500);
  setTimeout(function () { clearInterval(t) }, 60000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick); else tick();

  window.__e11SnapRestoreRun = run;
  window.__e11SnapRestoreSummary = summary;
})();
