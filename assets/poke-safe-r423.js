/* r423：拍一拍库 —— 修「内置删了又冒出来」+「新加的更新后丢」
   老版本（r387）的同步是纯并集：备份里有、当前没有就补回。
   于是用户主动删掉的条目，20 秒后又被自己补回来，永远删不掉。

   现在的规则：
     1) 记「上次同步快照」。某条在快照里有、现在没有 → 判定为用户删除 →
        从备份里摘掉，并记进墓碑（tomb），以后永不补回。
     2) 只有「备份有 / 当前没有 / 不在墓碑」才补回（这才是真丢失）。
     3) 新加条目：1.5 秒内就写进备份，不等 20 秒窗口；补回后同步刷新界面。 */
(function () {
  if (window.__e11PokeSafe2) return;
  window.__e11PokeSafe2 = 1;
  if (window.__e11PokeSafe) return;   /* 老版本已加载就让它先跑，避免双写打架 */

  var BAK = "e11.pokeLib.bak.v1";
  var SNAP = "e11.pokeLib.snap.v1";
  var TOMB = "e11.pokeLib.tomb.v1";

  function st() { try { return window.__e11StateGet ? window.__e11StateGet() : null } catch (e) { return null } }
  function norm(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (x) {
      var t = typeof x === "string" ? x : String((x && (x.text || x.t || x.content)) || "");
      t = String(t || "").trim();
      if (!t || seen[t]) return;
      seen[t] = 1; out.push(t);
    });
    return out;
  }
  function read(key, def) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return def;
      var o = JSON.parse(raw);
      return o && typeof o === "object" ? o : def;
    } catch (e) { return def }
  }
  function write(key, obj) { try { localStorage.setItem(key, JSON.stringify(obj)) } catch (e) {} }

  function render() {
    try { if (typeof renderPokeLib === "function") renderPokeLib() } catch (e) {}
  }

  var lastSig = "";
  function sync() {
    var s = st();
    if (!s || typeof s !== "object") return 0;
    if (!s.pokeLib || typeof s.pokeLib !== "object") s.pokeLib = { mine: [], partner: [] };

    var bak = read(BAK, { mine: [], partner: [] });
    var tomb = read(TOMB, { mine: [], partner: [] });
    var snap = read(SNAP, null);
    var lib = s.pokeLib, added = 0, removedCount = 0;

    ["mine", "partner"].forEach(function (k) {
      var cur = norm(lib[k]);
      var bk = norm(bak[k]);
      var tb = norm(tomb[k]);
      var sn = snap ? norm(snap[k]) : null;

      /* 1) 用户删掉的：快照里有、当前没有 */
      if (sn) {
        sn.forEach(function (t) {
          if (cur.indexOf(t) >= 0) return;
          if (tb.indexOf(t) < 0) { tb.push(t); removedCount++ }
          var bIndex = bk.indexOf(t);
          if (bIndex >= 0) bk.splice(bIndex, 1);
        });
      }
      /* 2) 真丢失才补回（备份有 / 当前没有 / 不在墓碑） */
      bk.forEach(function (t) {
        if (cur.indexOf(t) >= 0 || tb.indexOf(t) >= 0) return;
        cur.push(t); added++;
      });

      lib[k] = cur;
      bak[k] = cur.filter(function (t) { return tb.indexOf(t) < 0 });
      tomb[k] = tb;
    });

    write(BAK, { mine: bak.mine, partner: bak.partner, at: Date.now() });
    write(TOMB, tomb);
    write(SNAP, { mine: norm(lib.mine), partner: norm(lib.partner), at: Date.now() });

    var sig = JSON.stringify({ m: norm(lib.mine), p: norm(lib.partner) });
    if (added) {
      try { if (window.__e11StateSet) window.__e11StateSet(s) } catch (e) {}
      try { if (typeof save === "function") save() } catch (e) {}
      render();
      try { if (typeof toast === "function") toast("拍一拍库补回 " + added + " 条") } catch (e) {}
    }
    lastSig = sig;
    return added;
  }

  /* 新加/删除立刻进备份：1.5 秒一次比对，比 20 秒窗口快得多 */
  function quick() {
    var s = st();
    if (!s || !s.pokeLib) return;
    var sig = "";
    try { sig = JSON.stringify({ m: norm(s.pokeLib.mine), p: norm(s.pokeLib.partner) }) } catch (e) { return }
    if (sig === lastSig) return;
    sync();
  }

  function boot() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (st() || tries > 40) {
        clearInterval(t);
        try { sync() } catch (e) {}
        try { setInterval(quick, 1500) } catch (e) {}
      }
    }, 400);
    setTimeout(function () { try { sync() } catch (e) {} }, 2600);
    setTimeout(function () { try { sync() } catch (e) {} }, 7000);
  }

  window.__e11PokeSync2 = sync;
  window.__e11PokeTomb = function () { return read(TOMB, { mine: [], partner: [] }) };
  window.__e11PokeClearTomb = function () { write(TOMB, { mine: [], partner: [] }); write(SNAP, null); return 1 };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 1200);
})();
