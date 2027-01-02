/* r390：随时重看开屏 —— 不改任何数据，只是把「声明 → 开屏」再走一次
   原理：复用 reset-r378 已验证的入口（sessionStorage 标记 e11.afterReset.v1 → reload → 声明 → 开屏 → 进站）
   入口：① 地址带 ?intro=1 / #intro=1  ② 设置→数据与备份→「重看开屏」按钮 */
(function(){
  if(window.__replayIntro390) return; window.__replayIntro390=1;

  var K_AFTER='e11.afterReset.v1', K_DONE='e11.intro.done.v1', K_ONCE='e11.gate.once.v1', K_FORCE='e11.forceLock.v1';
  var K_BUSY='e11.replayIntro.busy.v1';

  function delLS(k){
    try{ localStorage.removeItem(k); }catch(e){}
    try{ if(window.__E11LS && window.__E11LS.mem) delete window.__E11LS.mem[k]; }catch(e){}
    try{ if(window.__E11LS && typeof window.__E11LS.setItem==='function' && window.__E11LS.mem && k in window.__E11LS.mem) window.__E11LS.setItem(k,''); }catch(e){}
  }
  function cleanUrl(){
    try{
      var u=new URL(location.href);
      if(u.searchParams.has('intro')){ u.searchParams.delete('intro'); history.replaceState(null,'',u.pathname+(u.search?u.search:'')+u.hash); }
      else if(/#.*intro=1/.test(location.hash)){ history.replaceState(null,'',u.pathname+u.search); }
    }catch(e){}
  }

  function replay(reason){
    try{
      if(sessionStorage.getItem(K_BUSY)==='1'){ cleanUrl(); return; }
      sessionStorage.setItem(K_BUSY,'1');
    }catch(e){}
    delLS(K_DONE); delLS(K_ONCE); delLS(K_FORCE);
    try{ sessionStorage.removeItem('e11.aboutAck.v1'); }catch(e){}
    try{ sessionStorage.setItem(K_AFTER,'1'); }catch(e){}
    cleanUrl();
    try{ location.reload(); }catch(e){ location.href=location.pathname; }
  }

  /* ① URL 入口 */
  try{
    var q=/[?&]intro=1\b/.test(location.search) || /[#&]intro=1\b/.test(location.hash);
    if(q) replay('url');
  }catch(e){}

  /* ② 设置页按钮 */
  document.addEventListener('click', function(e){
    var b=e.target&&e.target.closest?e.target.closest('#btn-replay-intro'):null;
    if(!b) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if(b.dataset.busy==='1') return;
    b.dataset.busy='1';
    var old=b.textContent;
    b.textContent='正在回到开屏…';
    setTimeout(function(){
      replay('button');
      setTimeout(function(){ b.dataset.busy='0'; b.textContent=old; },3000);
    },60);
  }, true);

  /* 进站后清掉忙碌标记，避免下次点不动 */
  try{
    if(document.readyState!=='loading'){
      setTimeout(function(){ try{ sessionStorage.removeItem(K_BUSY); }catch(e){} },1200);
    }else{
      document.addEventListener('DOMContentLoaded', function(){ setTimeout(function(){ try{ sessionStorage.removeItem(K_BUSY); }catch(e){} },1200); });
    }
  }catch(e){}

  window.__e11ReplayIntro=replay;
})();
