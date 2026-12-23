
(function(){
  if(window.__pl235) return; window.__pl235=1;
  var touched=0;
  function mark(){ touched=Date.now(); }
  document.addEventListener('pointerdown',function(e){
    try{ if(e.target&&e.target.closest&&e.target.closest('#me-photos')) mark(); }catch(_){}
  },true);
  document.addEventListener('touchstart',function(e){
    try{ if(e.target&&e.target.closest&&e.target.closest('#me-photos')) mark(); }catch(_){}
  },true);
  function want(){
    try{
      var n=Number((window.state&&state.me1PhotosSize)||0);
      if(!n){
        var e=JSON.parse(localStorage.getItem('me1Sizes')||'null');
        if(e&&e.w) n=Number(e.w)||0;
      }
      if(n<80) return 0;
      return Math.max(80,Math.min(Math.round(n),340));
    }catch(e){ return 0 }
  }
  function apply(){
    try{
      if(Date.now()-touched<900) return;
      if(document.body&&document.body.querySelector('.cp-jiggle')) return;
      var ph=document.getElementById('me-photos'); if(!ph) return;
      var w=want(); if(!w) return;
      var cur=Math.round(ph.getBoundingClientRect().width)||0;
      if(Math.abs(cur-w)<=1 && ph.style.width) return;
      ph.style.width=w+'px'; ph.style.height=w+'px'; ph.style.flexBasis=w+'px';
    }catch(e){}
  }
  function burst(){ [0,300,700,1200,2000,3200,5000].forEach(function(d){ setTimeout(apply,d) }) }
  burst();
  window.addEventListener('load',function(){ burst() });
  window.addEventListener('resize',function(){ setTimeout(apply,120) });
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) setTimeout(apply,150) });
  window.__e11Tick('photolock',1200,apply);
  window.__pl235Apply=apply;
})();
