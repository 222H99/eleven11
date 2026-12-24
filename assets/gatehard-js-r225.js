
(function(){
  if(window.__gh225) return; window.__gh225=1;
  function g(){ return document.documentElement.getAttribute('data-gate') }
  function hideAboutHard(){
    var a=document.getElementById('about-screen');
    if(!a) return;
    try{a.classList.remove('show')}catch(e){}
    a.style.setProperty('display','none','important');
    a.style.setProperty('visibility','hidden','important');
    a.style.setProperty('pointer-events','none','important');
  }
  /* 只要已经进站（home）或在开屏（intro），声明页绝不允许出现 */
  function guard(){
    var st=g();
    /* 开屏已经走完过：声明页不允许再被拉回来，直接判定进站 */
    if(st==='about'){
      var done=false;
      try{ done=localStorage.getItem('e11.intro.done.v1')==='1' }catch(e){}
      if(done){
        hideAboutHard();
        document.documentElement.setAttribute('data-gate','home');
        try{ window.__aboutDone=1 }catch(e){}
        return;
      }
    }
    if(st==='home'||st==='intro'){
      /* r344：用户主动点「作者声明」时放行，不再每 250ms 强关 */
      if(window.__e11AboutForce) return;
      var a=document.getElementById('about-screen');
      if(a&&(a.classList.contains('show')||getComputedStyle(a).display!=='none')) hideAboutHard();
    }
  }
  window.__e11Tick('gatehard',250,guard);
  window.addEventListener('pageshow',guard);

  /* 声明页“同意并进入”在已过门禁时也能点：窗口捕获阶段先处理，绕开站内脚本的 stopImmediatePropagation */
  window.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('#about-agree-btn'):null;
    if(!b) return;
    var st=g();
    if(st==='home'||st==='intro'){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      hideAboutHard();
      try{ sessionStorage.setItem('e11.aboutAck.v1','1') }catch(x){}
      try{ window.__aboutDone=1 }catch(x){}
    }
  },true);
})();
