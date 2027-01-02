/* r392：密码只输一次 —— 同一台设备上第一次输入正确后就记住，之后打开直接进站
   规则：
     · 设备标记 e11.pwDeviceOk.v1 = 当前密码哈希 + 时间；密码一改，标记自动失效（要重新输一次）
     · 设置里的「重新锁定本机」清掉标记并强制一次密码，输完后又恢复免密
     · e11.forceLock.v1 仍然最高优先级（强制锁 / 重置后强制走开屏）
     · 不存明文，只存和站点同一套算法算出来的哈希 */
(function(){
  if(window.__pwReg392) return; window.__pwReg392=1;

  var K_DEV='e11.pwDeviceOk.v1', K_SES='e11.lockSession.v1', K_FORCE='e11.forceLock.v1';

  function cur(){
    try{ return typeof lockPwd==='function' ? String(lockPwd()) : ''; }catch(e){ return ''; }
  }
  function forced(){
    try{ return localStorage.getItem(K_FORCE)==='1'; }catch(e){ return false; }
  }
  function devMark(){
    try{ return String(localStorage.getItem(K_DEV)||''); }catch(e){ return ''; }
  }
  function markSession(){
    try{ sessionStorage.setItem(K_SES, JSON.stringify({hash:cur(), ts:Date.now()})); }catch(e){}
  }
  function setDev(){
    try{
      var h=cur();
      if(h) localStorage.setItem(K_DEV, h+'|'+Date.now());
      if(window.__E11LS && window.__E11LS.mem) window.__E11LS.mem[K_DEV]=h+'|'+Date.now();
    }catch(e){}
  }
  function clearDev(){
    try{ localStorage.removeItem(K_DEV); }catch(e){}
    try{ sessionStorage.removeItem(K_SES); }catch(e){}
    try{ if(window.__E11LS && window.__E11LS.mem) delete window.__E11LS.mem[K_DEV]; }catch(e){}
  }
  function clearForce(){
    try{ localStorage.removeItem(K_FORCE); }catch(e){}
    try{ var n=(window.__E11LS||{}).native; if(n && n.removeItem) n.removeItem(K_FORCE); }catch(e){}
    try{ if(window.__E11LS && window.__E11LS.mem) delete window.__E11LS.mem[K_FORCE]; }catch(e){}
    try{ if(window.__E11LS && typeof window.__E11LS.flush==='function') window.__E11LS.flush(); }catch(e){}
  }
  function lockVisible(){
    try{ var l=document.getElementById('lock-screen'); return !!l && l.classList.contains('show'); }catch(e){ return false; }
  }

  /* 1) 每次密码通过 → 记下这台设备 */
  var _alp = window.__afterLockPass;
  window.__afterLockPass = function(){
    try{ setDev(); markSession(); }catch(e){}
    /* 用户手动「重新锁定」后输了一次正确密码，把强制锁标记摘掉，回到免密 */
    try{ if(!window.__e11KeepForce && localStorage.getItem(K_FORCE)==='1') clearForce(); }catch(e){}
    return _alp && _alp.apply(this, arguments);
  };

  /* 2) 已有设备标记 → 跳过密码页
     两条路一起走：覆盖站点自己的判定函数（boot 阶段直接不显示密码页），
     加一个短周期的兜底纠正（防止 boot / gateswap 稍后又把密码页拉回来） */
  function deviceOk(){
    if(forced()) return false;
    var d=devMark(); if(!d) return false;
    var h=d.split('|')[0];
    return !!h && h===cur();
  }

  try{
    var _lsv = window.__lockSessionValid;
    window.__lockSessionValid = function(){
      try{ if(_lsv && _lsv.apply(this,arguments)) return true; }catch(e){}
      return deviceOk();
    };
  }catch(e){}

  try{
    window.__pwDevicePass = function(){ return deviceOk(); };
  }catch(e){}

  function busyOther(){
    try{
      if(sessionStorage.getItem('e11.afterReset.v1')==='1') return true;      /* 重置后：要走声明→开屏 */
      if(sessionStorage.getItem('e11.replayIntro.busy.v1')==='1') return true; /* 主动重看开屏 */
      if(/[?&]lock=1\b/.test(location.search) || /[#&]lock=1\b/.test(location.hash)) return true; /* ?lock=1 手动强制锁 */
    }catch(e){}
    return false;
  }
  function justUnlocked(){
    try{
      var t=Number(sessionStorage.getItem('e11.justUnlocked.v1')||0);
      return t>0 && Date.now()-t<15000;   /* 刚输完密码的 15 秒内，让声明页/开屏自己走 */
    }catch(e){ return false; }
  }
  function autoPass(){
    if(busyOther()) return;
    if(justUnlocked()) return;
    if(!deviceOk()) return;
    var g=document.documentElement.getAttribute('data-gate');
    markSession();
    if(g==='home'||g==='intro') return;
    /* 这台设备已经输过一次密码：补上「看过开屏」的标记，直接进主界面
       （不再看声明页/开屏，那两步只在真正的第一次出现） */
    try{
      if(!localStorage.getItem('e11.gate.once.v1')) localStorage.setItem('e11.gate.once.v1','1');
      if(!localStorage.getItem('e11.intro.done.v1')) localStorage.setItem('e11.intro.done.v1','1');
    }catch(e){}
    try{
      window.__lockPassed = 1;
      window.__aboutDone = 1;
      var l=document.getElementById('lock-screen'); if(l) l.classList.remove('show');
      var a=document.getElementById('about-screen'); if(a) a.classList.remove('show');
      document.documentElement.setAttribute('data-gate','home');
      try{ document.body.setAttribute('data-gate','home'); }catch(e){}
      if(typeof window.__afterLockPass==='function') window.__afterLockPass();
    }catch(e){}
    if(!window.__viewHomeNudged){
      window.__viewHomeNudged = 1;
      [200,700,1500].forEach(function(t){ setTimeout(function(){
        try{
          var g2=document.documentElement.getAttribute('data-gate');
          if(g2==='home'||g2==='intro') return;
          document.documentElement.setAttribute('data-gate','home');
          try{ document.body.setAttribute('data-gate','home'); }catch(e){}
          var l2=document.getElementById('lock-screen'); if(l2) l2.classList.remove('show');
          var a2=document.getElementById('about-screen'); if(a2) a2.classList.remove('show');
          if(typeof window.__afterLockPass==='function') window.__afterLockPass();
        }catch(e){}
      }, t); });
    }
  }

  (function loop(){
    var n=0;
    var iv=setInterval(function(){
      n++;
      try{ autoPass(); }catch(e){}
      if(n>=22) clearInterval(iv);
    }, 400);
    setTimeout(function(){ try{ autoPass(); }catch(e){} }, 30);
    try{ window.addEventListener('pageshow', function(){ setTimeout(function(){ try{ autoPass(); }catch(e){} }, 80); }); }catch(e){}
  })();

  /* 3) 重新锁定（设置里的按钮） */
  window.__e11Relock=function(){
    clearDev();
    try{ localStorage.setItem(K_FORCE,'1'); }catch(e){}
    try{ location.replace(location.pathname); }catch(e){ location.reload(); }
  };

  document.addEventListener('click', function(e){
    var b=e.target && e.target.closest ? e.target.closest('#btn-relock') : null;
    if(!b) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if(b.dataset.busy==='1') return;
    b.dataset.busy='1'; b.textContent='已锁定，正在重新加载…';
    setTimeout(function(){ window.__e11Relock(); }, 80);
  }, true);

  window.__e11PwRemember={state:function(){ return {mark:devMark(), forced:forced(), hash:cur()} }, relock:window.__e11Relock };
})();
