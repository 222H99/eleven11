/* r378：一键重置彻底清空全部数据 + 重置后重新走开屏（免密码，直接声明→开屏→进站） */
(function(){
  if(window.__reset378) return; window.__reset378=1;

  var K_AFTER = 'e11.afterReset.v1';
  var K_DONE  = 'e11.intro.done.v1';
  var K_ONCE  = 'e11.gate.once.v1';
  var K_FORCE = 'e11.forceLock.v1';

  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function lsDel(k){ try{ localStorage.removeItem(k); }catch(e){} }
  function gate(){ return document.documentElement.getAttribute('data-gate')||''; }
  function toastSafe(t){ try{ (window.toast||function(){}) (t); }catch(e){} }
  function confirmA(text,okText){
    return new Promise(function(res){
      try{
        if(typeof window.__iosConfirm==='function'){
          Promise.resolve(window.__iosConfirm(text,{okText:okText})).then(function(r){ res(!!r); },function(){ res(false); });
        }else{ res(window.confirm(text)); }
      }catch(e){ res(false); }
    });
  }

  /* ========== 一、重置后的启动：免密码，直接到作者声明 → 开屏 ========== */
  var after = null;
  try{ after = sessionStorage.getItem(K_AFTER); }catch(e){}
  if(after!=='1' && lsGet(K_AFTER)==='1') after='1';
  if(after==='1'){
    try{ sessionStorage.removeItem(K_AFTER); }catch(e){}
    lsDel(K_AFTER);
    lsDel(K_DONE);
    lsDel(K_ONCE);
    lsDel(K_FORCE);
    try{ sessionStorage.setItem('e11.lockSession.v1','1'); }catch(e){}
    window.__lockPassed = 1;
    window.__e11PostReset = 1;

    var jump = function(){
      try{
        if(window.__gsShowAbout) window.__gsShowAbout();
        document.documentElement.setAttribute('data-gate','about');
        try{ document.body.setAttribute('data-gate','about'); }catch(e){}
      }catch(e){}
    };
    /* 站点 boot 会把 gate 设成 lock（要密码），这里持续纠偏 8 秒，把它按回「作者声明」 */
    var t0 = Date.now();
    var iv = setInterval(function(){
      if(Date.now()-t0 > 8000){ clearInterval(iv); return; }
      if(gate()==='home' || gate()==='intro'){ clearInterval(iv); return; }
      if(gate()!=='about') jump();
    }, 60);
  }

  /* ========== 二、一键重置：真的清干净（本机 + 云端尽力 + 缓存） ========== */
  function collectDbNames(){
    var map = {};
    try{
      var arr = JSON.parse(lsGet('e11.knownDbNames.v1')||'[]');
      (Array.isArray(arr)?arr:[]).forEach(function(n){ if(n) map[String(n)] = 1; });
    }catch(e){}
    try{ if(typeof DB_NAME!=='undefined' && DB_NAME) map[DB_NAME] = 1; }catch(e){}
    try{
      map['privateChatDB_v1'] = 1;
      map['privateChatDB_v1_'+(window.__e11DbScope||'anon')] = 1;
    }catch(e){}
    try{ if(window.db && window.db.name) map[window.db.name] = 1; }catch(e){}
    map['e11ls_v1'] = 1;
    map['e11preupd'] = 1;
    map['e11-photo-vault'] = 1;
    return Object.keys(map);
  }

  function wipeDb(name){
    return new Promise(function(res){
      var done = false;
      function fin(){ if(!done){ done = true; res(); } }
      try{
        var rq = indexedDB.open(name);
        rq.onupgradeneeded = function(){ try{ rq.transaction.abort(); }catch(e){} };
        rq.onerror = rq.onblocked = function(){ fin(); };
        rq.onsuccess = function(){
          var d = rq.result;
          try{
            var names = [], i;
            for(i=0;i<d.objectStoreNames.length;i++) names.push(d.objectStoreNames[i]);
            if(!names.length){
              try{ d.close(); }catch(e){}
              try{ indexedDB.deleteDatabase(name); }catch(e){}
              return fin();
            }
            var tx = d.transaction(names,'readwrite');
            names.forEach(function(n){ try{ tx.objectStore(n).clear(); }catch(e){} });
            tx.oncomplete = function(){
              try{ d.close(); }catch(e){}
              try{ indexedDB.deleteDatabase(name); }catch(e){}
              fin();
            };
            tx.onerror = tx.onabort = function(){ try{ d.close(); }catch(e){} fin(); };
          }catch(e){ try{ d.close(); }catch(e2){} fin(); }
        };
      }catch(e){ fin(); }
      setTimeout(fin, 2000);
    });
  }

  function timeout(ms, v){ return new Promise(function(r){ setTimeout(function(){ r(v); }, ms); }); }

  /* r391：重置过程中把存储彻底冻住 —— 否则删库之后站点每秒的自动保存
     会把内存里的 state 又写回 IDB/原生，看起来就是「点了重置但数据还在」 */
  function freezeStore(){
    try{
      var L = window.__E11LS;
      if(L){
        try{ L.mem = {}; }catch(e){}
        try{ L.flush = function(){}; }catch(e){}
        /* 掐断 idbboot 的 IndexedDB 连接：不关掉它，deleteDatabase 会被 block，
           库根本删不掉，下次启动又把老数据读回来 */
        try{ var d = L.db && L.db(); if(d && d.close) d.close(); }catch(e){}
      }
    }catch(e){}
    try{
      var P = window.localStorage;
      if(P){
        try{ P.setItem = function(){}; }catch(e){}
        try{ P.removeItem = function(){}; }catch(e){}
        try{ P.clear = function(){}; }catch(e){}
      }
    }catch(e){}
    try{ if(window.__flushSave) window.__flushSave = function(){}; }catch(e){}
  }

  async function hardReset(){
    window.__e11UserCleared = 1;
    setTimeout(function(){ window.__e11UserCleared = 0; }, 600000);
    try{ window.__restoring = 1; window.__e11CloudPause = 1; window.__e11CloudHold = 1; }catch(e){}
    freezeStore();

    toastSafe('正在清空…');

    var dbNames = collectDbNames();
    /* r391：把浏览器里真实存在的库全部列进来（clear 对活着的连接也有效，
       所以哪怕 deleteDatabase 被 block，表里的行也会被清掉） */
    try{
      if(indexedDB.databases){
        var allDbs = await Promise.race([ indexedDB.databases(), timeout(1200, []) ]);
        (allDbs||[]).forEach(function(d){ var n=d&&d.name; if(n && dbNames.indexOf(n)<0) dbNames.push(n); });
      }
    }catch(e){}

    /* 1) 云端：尽力清，失败也继续清本机（旧版在这里直接停住，导致「点了没反应」） */
    try{
      if(window.__E11Cloud && typeof window.__E11Cloud.resetCloud === 'function'){
        await Promise.race([ Promise.resolve(window.__E11Cloud.resetCloud()).catch(function(){}), timeout(5000) ]);
      }
    }catch(e){}

    /* 2) 先关掉正在用的库，并掐断内存镜像的回写，避免删库后又被写回 */
    try{ if(window.db && window.db.close) window.db.close(); }catch(e){}
    try{
      if(window.__E11LS){
        window.__E11LS.mem = {};
        window.__E11LS.flush = function(){};
      }
    }catch(e){}

    /* 3) 本机存储：localStorage 全清（含密码/账号/配置/美化，像新装一样）
       localStorage 是站点自己的内存替身，真正的原生存储要单独清 */
    try{ localStorage.clear(); }catch(e){}
    try{ window.__E11LS && window.__E11LS.mem && (window.__E11LS.mem = {}); }catch(e){}
    try{ var nat = (window.__E11LS && window.__E11LS.native) || null; if(nat && nat.clear) nat.clear(); }catch(e){}
    try{ sessionStorage.clear(); }catch(e){}
    try{
      document.cookie = 'e11pw=; Max-Age=0; Path=/; SameSite=Lax';
      document.cookie = 'e11pw=; Max-Age=0; Path=/';
    }catch(e){}

    /* 4) IndexedDB 全部库 */
    await Promise.race([ Promise.all(dbNames.map(wipeDb)), timeout(6000) ]);
    try{
      if(indexedDB.databases){
        var list = await Promise.race([ indexedDB.databases(), timeout(1500, []) ]);
        var extra = (list||[]).map(function(d){ return d && d.name; }).filter(function(n){ return n && dbNames.indexOf(n)<0; });
        if(extra.length) await Promise.race([ Promise.all(extra.map(wipeDb)), timeout(4000) ]);
      }
    }catch(e){}

    /* r391：删完再核查一遍 —— 连接被占住时 deleteDatabase 会静默失败，
       表现就是「重置完数据还在」，所以这里数一遍行数，>0 就再删一次 */
    function rowsOf(name){
      return new Promise(function(res){
        var fin=false; function r(v){ if(!fin){fin=true;res(v)} }
        try{
          var rq=indexedDB.open(name);
          rq.onupgradeneeded=function(){ try{ rq.transaction.abort(); }catch(e){} r(-1); };
          rq.onerror=rq.onblocked=function(){ r(-2); };
          rq.onsuccess=function(){
            var d=rq.result, names=[], i;
            try{ for(i=0;i<d.objectStoreNames.length;i++) names.push(d.objectStoreNames[i]); }catch(e){}
            if(!names.length){ try{d.close()}catch(e){} return r(0); }
            var total=0, left=names.length, done=function(){ try{d.close()}catch(e){} r(total) };
            try{
              var tx=d.transaction(names,'readonly');
              names.forEach(function(n){
                var q=tx.objectStore(n).count();
                q.onsuccess=function(){ total+=q.result; if(--left<=0) done(); };
                q.onerror=function(){ if(--left<=0) done(); };
              });
            }catch(e){ try{d.close()}catch(e2){} r(-3); }
          };
        }catch(e){ r(-4); }
        setTimeout(function(){ r(-5); }, 3000);
      });
    }
    await Promise.race([(async function(){
      var left=[];
      for(var i=0;i<dbNames.length;i++){
        var nm=dbNames[i];
        try{
          var c=await rowsOf(nm);
          if(c>0){
            await wipeDb(nm);
            var c2=await rowsOf(nm);
            if(c2>0) left.push(nm+':'+c2);
          }
        }catch(e){}
      }
      try{ window.__e11ResetLeft = left; }catch(e){}
    })(), timeout(5000)]);

    /* 5) 缓存（离线包），让下次进来重新拉最新的 */
    try{
      if(window.caches && caches.keys){
        var ks = await Promise.race([ caches.keys(), timeout(1500, []) ]);
        await Promise.race([ Promise.all((ks||[]).map(function(k){ return caches.delete(k); })), timeout(3000) ]);
      }
    }catch(e){}

    /* 6) 落一个标记：重载后免密码，直接走 声明 → 开屏 */
    try{ sessionStorage.setItem(K_AFTER,'1'); }catch(e){}
    try{ window.__reset378Log && window.__reset378Log.push('marker-set'); }catch(e){}

    toastSafe('已清空，正在回到开屏…');
    /* r391：用 replace 而不是 reload，避免个别浏览器从内存缓存恢复旧页面再把数据写回 */
    setTimeout(function(){ try{ location.replace(location.pathname); }catch(e){ location.href = location.pathname; } }, 500);
  }

  /* 接管「一键重置」按钮（捕获阶段抢在站点原有处理器之前） */
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('#btn-reset-all-cloud') : null;
    if(!b) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if(window.__reset378Busy) return;
    (async function(){
      var ok1 = await confirmA('一键重置会清空这台设备上的全部数据：聊天、日记、留言、信件、动态、字卡、表情、图片、美化设置和本机备份，同时尽力清掉云端存档。清完会重新走一次开屏，像第一次打开一样。继续？','全部清空');
      if(!ok1) return;
      var ok2 = await confirmA('最后确认：清空后无法恢复，云端与自动备份也一起清。确定吗？','确定清除');
      if(!ok2) return;
      window.__reset378Busy = 1;
      try{ await hardReset(); }catch(err){ window.__reset378Busy = 0; toastSafe('清空出错：'+((err&&err.message)||err)); }
    })();
  }, true);

  window.__e11HardReset378 = hardReset;
})();
