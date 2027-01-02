/* r417：完整备份 —— 把站点里所有数据都装进一个文件
   覆盖范围：
     1) localStorage 全部键（含 e11.* 各种标记、备份、设置；proxy 的内存镜像 + 原生两份取并集）
     2) sessionStorage 全部键
     3) 所有 IndexedDB 库的所有表：e11ls_v1 / privateChatDB_v1*（含别的账号库）/ e11preupd / e11-photo-vault …
        里面的 Blob（二进制大图）会转成 dataURL 内嵌，导入时再转回 Blob
     4) 当前 state 快照（顺手带上，兼容旧的导入逻辑）
   导入是「按键合并覆盖」：文件里有的覆盖本机，文件里没有的本机保留，不会把没备份到的部分删掉。 */
(function () {
  if (window.__e11FullBackup) return;
  window.__e11FullBackup = 1;

  var LS_MAX = 3.6e6;     /* 超过这个长度的值单独提示，避免把 5MB 的老存档硬塞进 JSON */

  function toastMsg(t) { try { typeof toast === "function" && toast(t) } catch (e) {} }
  function blobToDataURL(b) {
    return new Promise(function (res) {
      try {
        var r = new FileReader();
        r.onload = function () { res(String(r.result || "")) };
        r.onerror = function () { res(null) };
        r.readAsDataURL(b);
      } catch (e) { res(null) }
    });
  }
  function dataURLToBlob(u) {
    return new Promise(function (res) {
      try {
        var p = u.indexOf(","), head = u.slice(0, p), body = u.slice(p + 1);
        var mime = (/data:([^;]+)/.exec(head) || [])[1] || "application/octet-stream";
        var bin = atob(body), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        res(new Blob([arr], { type: mime }));
      } catch (e) { res(new Blob([])) }
    });
  }
  function openDb(name) {
    return new Promise(function (res) {
      try {
        var q = indexedDB.open(name);
        q.onupgradeneeded = function () {};
        q.onsuccess = function () { res(q.result) };
        q.onerror = function () { res(null) };
        q.onblocked = function () { res(null) };
        setTimeout(function () { if (!q.result) res(null) }, 4000);
      } catch (e) { res(null) }
    });
  }
  function listDbs() {
    return new Promise(function (res) {
      var known = [];
      try {
        var raw = (window.__E11LS && window.__E11LS.mem && window.__E11LS.mem["e11.knownDbNames.v1"]) || null;
        if (raw) {
          var o = JSON.parse(raw);
          if (Array.isArray(o)) o.forEach(function (n) { if (typeof n === "string") known.push(n) });
          else Object.keys(o || {}).forEach(function (k) { if (k && !/^\d+$/.test(k)) known.push(k) });
        }
      } catch (e) {}
      var fixed = ["e11ls_v1", "e11preupd", "e11-photo-vault", "privateChatDB_v1", "privateChatDB_v1_anon"];
      function merge(list) {
        var out = {};
        fixed.concat(known, list || []).forEach(function (n) { if (n && typeof n === "string" && !/^\d+$/.test(n)) out[n] = 1 });
        return Object.keys(out);
      }
      try {
        if (indexedDB.databases) {
          indexedDB.databases().then(function (list) {
            res(merge((list || []).map(function (d) { return d && d.name })));
          }).catch(function () { res(merge([])) });
          return;
        }
      } catch (e) {}
      res(merge([]));
    });
  }
  function dumpStore(db, name) {
    return new Promise(function (res) {
      var out = { rows: [], keyPath: null };
      try {
        var st = db.transaction(name, "readonly").objectStore(name);
        out.keyPath = st.keyPath == null ? null : st.keyPath;
        var q = st.openCursor();
        q.onsuccess = function () {
          var c = q.result;
          if (!c) return res(out);
          var v = c.value;
          if (v && typeof Blob !== "undefined" && v instanceof Blob) {
            blobToDataURL(v).then(function (u) {
              out.rows.push([c.primaryKey, { __blob: u }]);
              c.continue();
            });
          } else if (v instanceof ArrayBuffer) {
            out.rows.push([c.primaryKey, { __buf: true }]);
            c.continue();
          } else {
            out.rows.push([c.primaryKey, v]);
            c.continue();
          }
        };
        q.onerror = function () { res(out) };
      } catch (e) { res(out) }
    });
  }

  function exportAll() {
    toastMsg("正在打包全部数据…");
    var pack = {
      app: "privateChat", kind: "full", version: 5,
      exportedAt: new Date().toISOString(),
      ls: {}, ss: {}, idb: {}, state: null, skipped: []
    };
    try { pack.state = window.__e11StateGet ? window.__e11StateGet() : null } catch (e) {}
    var mem = (window.__E11LS && window.__E11LS.mem) || null;
    if (mem) {
      Object.keys(mem).forEach(function (k) {
        var v = mem[k];
        if (typeof v === "string" && v.length > LS_MAX) { pack.skipped.push(k); return }
        pack.ls[k] = v;
      });
    }
    try {
      var nat = (window.__E11LS && window.__E11LS.native) || null;
      if (nat) for (var i = 0; i < nat.length; i++) {
        var k = nat.key(i); if (!k || pack.ls[k] != null) continue;
        var v = nat.getItem(k);
        if (v != null && v.length <= LS_MAX) pack.ls[k] = v;
      }
    } catch (e) {}
    try {
      for (var j = 0; j < sessionStorage.length; j++) {
        var sk = sessionStorage.key(j); pack.ss[sk] = sessionStorage.getItem(sk);
      }
    } catch (e) {}

    return listDbs().then(function (names) {
      var chain = Promise.resolve();
      names.forEach(function (n) {
        chain = chain.then(function () {
          return openDb(n).then(function (db) {
            if (!db) return;
            var stores = [];
            try { for (var s = 0; s < db.objectStoreNames.length; s++) stores.push(db.objectStoreNames[s]) } catch (e) {}
            var seq = Promise.resolve();
            pack.idb[n] = { stores: {} };
            stores.forEach(function (sn) {
              seq = seq.then(function () {
                return dumpStore(db, sn).then(function (d) { pack.idb[n].stores[sn] = d });
              });
            });
            return seq.then(function () { try { db.close() } catch (e) {} });
          });
        });
      });
      return chain;
    }).then(function () {
      var text = JSON.stringify(pack);
      var blob = new Blob([text], { type: "application/json" });
      var d = new Date();
      var name = "e11_全部数据_" + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) +
        "_" + ("0" + d.getHours()).slice(-2) + ("0" + d.getMinutes()).slice(-2) + ".json";
      try {
        if (window.__e11DownloadBlob) { window.__e11DownloadBlob(blob, name); }
        else {
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob); a.download = name;
          document.body.appendChild(a); a.click(); a.remove();
        }
      } catch (e) {}
      var mb = (text.length / 1048576).toFixed(1);
      toastMsg("已导出全部数据 " + mb + "MB" + (pack.skipped.length ? "（" + pack.skipped.length + " 个大文本键未含）" : ""));
      window.__e11FullBackupInfo = {
        at: Date.now(), size: text.length,
        ls: Object.keys(pack.ls).length,
        dbs: Object.keys(pack.idb).length,
        rows: Object.keys(pack.idb).reduce(function (a, n) {
          var st = (pack.idb[n] || {}).stores || {};
          return a + Object.keys(st).reduce(function (b, s2) { return b + (st[s2].rows || []).length }, 0);
        }, 0)
      };
      return window.__e11FullBackupInfo;
    });
  }

  function writeStore(db, storeName, meta) {
    return new Promise(function (res) {
      try {
        var tx = db.transaction(storeName, "readwrite");
        var st = tx.objectStore(storeName);
        var inline = st.keyPath != null;
        var i = 0;
        function next() {
          if (i >= meta.rows.length) return;
          var row = meta.rows[i++];
          var key = row[0], val = row[1];
          var finish = function (v) {
            try { inline ? st.put(v) : st.put(v, key) } catch (e) {}
            next();
          };
          if (val && typeof val === "object" && val.__blob) dataURLToBlob(val.__blob).then(finish);
          else finish(val);
        }
        next();
        tx.oncomplete = function () { res(1) };
        tx.onerror = function () { res(0) };
        tx.onabort = function () { res(0) };
        setTimeout(function () { res(1) }, 15000);
      } catch (e) { res(0) }
    });
  }
  function importAll(pack) {
    if (!pack || pack.kind !== "full" || !pack.ls) return Promise.resolve(false);
    var lsKeys = Object.keys(pack.ls || {});
    lsKeys.forEach(function (k) { try { localStorage.setItem(k, pack.ls[k]) } catch (e) {} });
    try {
      Object.keys(pack.ss || {}).forEach(function (k) { sessionStorage.setItem(k, pack.ss[k]) });
    } catch (e) {}
    var chain = Promise.resolve();
    Object.keys(pack.idb || {}).forEach(function (name) {
      chain = chain.then(function () {
        var spec = pack.idb[name] || {};
        var stores = spec.stores || {};
        return openDb(name).then(function (db) {
          if (!db) return;
          var seq = Promise.resolve();
          Object.keys(stores).forEach(function (sn) {
            seq = seq.then(function () {
              try {
                if (!db.objectStoreNames.contains(sn)) return;
              } catch (e) { return }
              return writeStore(db, sn, stores[sn]);
            });
          });
          return seq.then(function () { try { db.close() } catch (e) {} });
        });
      });
    });
    return chain.then(function () { return true });
  }

  /* ---------- 按钮 ---------- */
  function bind() {
    var panel = document.querySelector(".data-panel");
    if (!panel || document.getElementById("btn-full-export")) return;
    var b1 = document.createElement("button");
    b1.type = "button"; b1.className = "data-sub-btn"; b1.id = "btn-full-export";
    b1.textContent = "导出全部数据（含图片、照片、所有库）";
    b1.style.fontWeight = "700";
    var b2 = document.createElement("button");
    b2.type = "button"; b2.className = "data-sub-btn"; b2.id = "btn-full-import";
    b2.textContent = "导入全部数据（从上面那个文件恢复）";
    var tip = document.createElement("div");
    tip.className = "set-sub";
    tip.style.cssText = "margin:-2px 0 0;line-height:1.5;";
    tip.textContent = "完整备份：聊天、照片、表情、字卡、信件、留言、日记、美化、音乐、设置、密码标记，以及所有本地数据库。照片与图片是原图，文件会偏大，存到微信收藏或网盘即可。";
    var input = document.createElement("input");
    input.type = "file"; input.accept = ".json,application/json"; input.style.display = "none";
    input.id = "full-import-file";
    panel.appendChild(b1); panel.appendChild(b2); panel.appendChild(tip); panel.appendChild(input);

    b1.addEventListener("click", function () {
      if (b1.disabled) return;
      b1.disabled = true; var old = b1.textContent;
      b1.textContent = "正在打包…";
      Promise.resolve(exportAll()).catch(function () { toastMsg("导出失败，请重试") }).then(function () {
        b1.disabled = false; b1.textContent = old;
      });
    });
    b2.addEventListener("click", function () { input.click() });
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var pack = null;
        try { pack = JSON.parse(String(r.result)) } catch (e) { toastMsg("文件读不出来，不是本站的完整备份") ; return }
        if (!pack || pack.kind !== "full") { toastMsg("这不是「全部数据」备份文件"); return }
        if (!confirm("将用这个文件覆盖本机同名数据（本机其它没在文件里的内容保留），继续？")) return;
        toastMsg("正在恢复…");
        importAll(pack).then(function (ok) {
          if (ok) { toastMsg("恢复完成，正在刷新…"); setTimeout(function () { location.reload() }, 900) }
          else toastMsg("恢复失败，请重试");
        });
      };
      r.readAsText(f);
      input.value = "";
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(bind, 1200) });
  else setTimeout(bind, 1200);
  setTimeout(bind, 4000);

  window.__e11FullExport = exportAll;
  window.__e11FullImport = importAll;
})();
