/* r292：字卡「从分组跑回默认分组 / 未分组」修复
   原因：字卡和分组是两条数据，卡片存的是 groupId。只要有一条路径写卡时没带
   groupId（或带的是分组名、数字 id、带空格），renderGroups 里 isOrphanCard()
   就判定它"没有归属"，于是这张卡就掉进「未分组 / 默认分组」。
   这里做三件事：
   1) 保存前（和启动时）扫一遍：groupId 能对上分组 id 的就统一成字符串；
      对不上但等于分组名的，改写成该分组的真实 id；
   2) 完全没有 groupId 的新卡，落到该类当前选中的分组（没有就落到唯一分组）；
   3) 有改动时把 state 落盘并刷新卡片页 / 今日字卡。
*/
(function () {
  "use strict";
  if (window.__e11CardsRepair292) return;
  window.__e11CardsRepair292 = 1;

  function S() {
    try { if (window.state && typeof window.state === "object") return window.state; } catch (e) {}
    try { return state; } catch (e) {}
    return null;
  }
  function kindOf(c) {
    var k = String((c && c.kind) || "chat");
    return k || "chat";
  }
  /* r309：按「内容指纹」记住每张字卡上次在哪个分组。
     只要有一次写卡没带 groupId，旧逻辑只能把它扔进第一个分组（用户看到的就是
     “从分组跑回默认分组”）。现在优先用指纹把它放回原来的组。 */
  var MEM_KEY = "e11.cardGroup.v1";
  function fp(c) {
    return kindOf(c) + "|" + String(c.text || "").replace(/\s+/g, " ").trim().slice(0, 80);
  }
  function loadMem() {
    try { var o = JSON.parse(localStorage.getItem(MEM_KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function saveMem(m) {
    try { localStorage.setItem(MEM_KEY, JSON.stringify(m)); } catch (e) {}
  }

  function fix() {
    var s = S();
    if (!s || !Array.isArray(s.cards) || !s.cards.length) return false;
    var groups = Array.isArray(s.groups) ? s.groups : [];
    var byId = {}, byName = {}, perKind = {};
    groups.forEach(function (g) {
      if (!g || !g.id) return;
      byId[String(g.id).trim()] = String(g.id);
      var nm = String(g.name || "").trim();
      if (nm) byName[nm] = String(g.id);
      var k = kindOf(g);
      (perKind[k] = perKind[k] || []).push(String(g.id));
    });
    var active = {};
    try {
      var a = (s.settings && s.settings.cardActiveGid) || {};
      Object.keys(a).forEach(function (k) { if (a[k]) active[k] = String(a[k]); });
    } catch (e) {}

    var changed = false;
    var mem = loadMem(), memDirty = false;
    s.cards.forEach(function (c) {
      if (!c) return;
      if (c.groupId && byId[String(c.groupId).trim()]) {
        var key0 = fp(c);
        if (mem[key0] !== String(c.groupId).trim()) { mem[key0] = String(c.groupId).trim(); memDirty = true; }
      }
    });
    s.cards.forEach(function (c) {
      if (!c) return;
      var k = kindOf(c);
      var raw = c.groupId === undefined || c.groupId === null ? "" : String(c.groupId).trim();
      if (raw && byId[raw]) {
        if (c.groupId !== byId[raw]) { c.groupId = byId[raw]; changed = true; }
        return;
      }
      if (raw && byName[raw]) { c.groupId = byName[raw]; changed = true; return; }
      if (raw) return; /* 真的是别的引用，不动，交给「未分组」 */
      /* 先按指纹回到原分组 */
      var mk = fp(c);
      if (mem[mk] && byId[mem[mk]]) { c.groupId = mem[mk]; changed = true; return; }
      /* r318m：以前这里兜底到 perKind[k][0]，也就是「第一个分组」——
         用户看到的就是「字卡自己跑回默认分组」。现在只回填到当前选中的分组，
         否则宁可留空（显示未分组，用户可自己拖回去），绝不擅自塞进默认组。 */
      var target = active[k] && byId[active[k]] ? byId[active[k]] : "";
      if (target) { c.groupId = target; changed = true; }
    });
    if (memDirty) saveMem(mem);
    if (!changed) return false;
    try { window.save && window.save(); } catch (e) {}
    try { window.saveAll && window.saveAll(); } catch (e) {}
    try { window.renderCards && window.renderCards(); } catch (e) {}
    try { window.__e11CardsBridge && window.__e11CardsBridge.refresh(); } catch (e) {}
    try { window.__cx3Loop && window.__cx3Loop(); } catch (e) {}
    return true;
  }
  window.__e11CardsRepair292Fix = fix;

  /* 保存前先修：覆盖任何"写卡时忘了带 groupId"的路径 */
  ["save", "saveAll", "__flushSave"].forEach(function (name) {
    var orig = window[name];
    if (typeof orig !== "function" || orig.__r292) return;
    var wrapped = function () {
      try { fix(); } catch (e) {}
      return orig.apply(this, arguments);
    };
    wrapped.__r292 = 1;
    try { window[name] = wrapped; } catch (e) {}
  });

  setTimeout(fix, 900);
  setTimeout(fix, 3000);
  setTimeout(fix, 8000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(fix, 300); });
})();
