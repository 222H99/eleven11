/* r387：拍一拍库自愈
   症状：拍一拍文案库会“莫名其妙变回默认一条”。
   原因：pokeLib 只挂在主状态里，主状态一旦被更旧的副本整体覆盖（DB 合并、旧快照回灌、
         导入备份），这个字段整块替换，自定义条目就没了。
   做法：单独存一份只读备份（e11.pokeLib.bak.v1，走 localStorage 代理→IndexedDB，不占原生 5MB），
         进站与每 20 秒对一次账：按“并集 + 去重”补回缺失条目，永远不删用户已有条目。
         备份里有、当前没有 → 补回；当前有、备份没有 → 写进备份。 */
(function () {
  if (window.__e11PokeSafe) return;
  window.__e11PokeSafe = 1;
  try { console.log("[e11] poke-safe loaded") } catch (e) {}

  var KEY = "e11.pokeLib.bak.v1";
  var last = "";

  function st() {
    try { return window.__e11StateGet ? window.__e11StateGet() : null } catch (e) { return null }
  }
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
  function readBak() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return { mine: [], partner: [] };
      var o = JSON.parse(raw);
      return { mine: norm(o && o.mine), partner: norm(o && o.partner) };
    } catch (e) { return { mine: [], partner: [] } }
  }
  function writeBak(lib) {
    try { localStorage.setItem(KEY, JSON.stringify({ mine: norm(lib.mine), partner: norm(lib.partner), at: Date.now() })) } catch (e) {}
  }

  function sync() {
    var s = st(); if (!s) return 0;
    if (!s.pokeLib || typeof s.pokeLib !== "object") s.pokeLib = { mine: [], partner: [] };
    var lib = s.pokeLib;
    var bak = readBak();
    var added = 0;

    ["mine", "partner"].forEach(function (k) {
      var cur = norm(lib[k]);
      var seen = {};
      cur.forEach(function (t) { seen[t] = 1 });
      bak[k].forEach(function (t) {
        if (seen[t]) return;
        seen[t] = 1; cur.push(t); added++;
      });
      if (cur.length !== (Array.isArray(lib[k]) ? lib[k].length : 0)) {
        lib[k] = cur;
      } else {
        lib[k] = cur;
      }
    });

    var sig = JSON.stringify({ m: norm(lib.mine), p: norm(lib.partner) });
    writeBak(lib);
    if (added) {
      try { window.__e11SetState && window.__e11SetState(s) } catch (e) {}
      try { save() } catch (e) {}
      try { console.log("[e11] 拍一拍库补回 " + added + " 条") } catch (e) {}
    }
    last = sig;
    return added;
  }

  function ready() {
    var s = st();
    if (!s) return false;
    if (!s.pokeLib) return true;
    var n = (norm(s.pokeLib.mine).length + norm(s.pokeLib.partner).length);
    return n >= 0;
  }

  function boot() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (ready() || tries > 20) {
        clearInterval(t);
        try { sync() } catch (e) {}
        try { setInterval(sync, 20000) } catch (e) {}
      }
    }, 500);
    /* 立即也试一次，早进站也算一份 */
    setTimeout(function () { try { sync() } catch (e) {} }, 2600);
  }

  window.__e11PokeSync = sync;
  window.__e11PokeBak = readBak;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 1500);
})();
