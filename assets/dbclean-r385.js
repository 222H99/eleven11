/* r385：清理无主空库
   历史版本留下过 privateChatDB_v1 这种"建了库但一个表都没有"的空壳，
   每次扫备份/迁移都会碰到它。这里只删「名字是 privateChatDB_v1* 且库里一张表都没有」
   的库 —— 有表的（当前账号库、别的账号库）一律不碰，备份库/e11ls_v1/照片仓也不碰。 */
(function () {
  if (window.__e11DbClean) return;
  window.__e11DbClean = 1;

  var KEEP = { "e11ls_v1": 1, "e11preupd": 1, "e11-photo-vault": 1 };

  function purge(name) {
    return new Promise(function (res) {
      var q;
      try { q = indexedDB.open(name); } catch (e) { return res(0) }
      q.onupgradeneeded = function () { /* 空库被打开会触发升级；不建表，保持空 */ };
      q.onsuccess = function () {
        var db = q.result, empty = false;
        try { empty = db.objectStoreNames.length === 0 } catch (e) {}
        try { db.close() } catch (e) {}
        if (!empty) return res(0);
        var d;
        try { d = indexedDB.deleteDatabase(name) } catch (e) { return res(0) }
        d.onsuccess = function () { res(1) };
        d.onerror = function () { res(0) };
        d.onblocked = function () { res(0) };
      };
      q.onerror = function () { res(0) };
    });
  }

  function run() {
    var p;
    try { p = indexedDB.databases ? indexedDB.databases() : null } catch (e) { p = null }
    if (!p) return;
    p.then(function (list) {
      var jobs = [];
      (list || []).forEach(function (d) {
        var name = d && d.name;
        if (!name || KEEP[name]) return;
        if (name.indexOf("privateChatDB_v1") !== 0) return;
        jobs.push(purge(name));
      });
      if (!jobs.length) return;
      Promise.all(jobs).then(function (rs) {
        var n = rs.reduce(function (a, b) { return a + (b ? 1 : 0) }, 0);
        if (n) { try { window.__e11DbCleaned = n } catch (e) {} }
      }).catch(function () {});
    }).catch(function () {});
  }

  /* 进站稳定后再清，别和主流程抢数据库连接 */
  setTimeout(run, 9000);
  setTimeout(run, 20000);
})();
