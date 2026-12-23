
(function(){
  function $(id){return document.getElementById(id)}
  function toast2(m){try{if(typeof toast==='function')return toast(m)}catch(e){}}
  function saveAll(){try{if(typeof save==='function')save()}catch(e){}
    try{window.__e11CardsBakSave&&window.__e11CardsBakSave(typeof state!=='undefined'?state:null)}catch(e){}}
  function rerender(){try{window.__cardSig=''}catch(e){}try{if(typeof renderCards==='function')renderCards()}catch(e){}}
  function esc2(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  /* ============ 一、情侣空间终端风加载页 ============ */
  var HEART='<svg class="cxl-heart" viewBox="0 0 132 132" aria-hidden="true">'+
    '<defs><pattern id="cxl-hp" width="5.2" height="5.2" patternUnits="userSpaceOnUse"><circle cx="2.6" cy="2.6" r="1.2" fill="currentColor"/></pattern></defs>'+
    '<path d="M66 112C36 92 22 72 22 55c0-14 11-24 23-24 9 0 16 5 21 12 5-7 12-12 21-12 12 0 23 10 23 24 0 17-14 37-44 57z" fill="url(#cxl-hp)"/>'+
    '</svg>';
  var HEART='<svg class="cxl-heart" viewBox="0 0 132 132" aria-hidden="true">'+
    '<defs><pattern id="cxl-hp" width="5.2" height="5.2" patternUnits="userSpaceOnUse"><circle cx="2.6" cy="2.6" r="1.2" fill="currentColor"/></pattern></defs>'+
    '<path d="M66 112C36 92 22 72 22 55c0-14 11-24 23-24 9 0 16 5 21 12 5-7 12-12 21-12 12 0 23 10 23 24 0 17-14 37-44 57z" fill="url(#cxl-hp)"/>'+
    '</svg>';
  var LOGS=[
    {k:'$',v:'boot   couple.os'},
    {k:'>',v:'mount  ./我们'},
    {k:'>',v:'read   letters'},
    {k:'>',v:'ready'}
  ];
  function bootHTML(){
    var rows='';
    for(var i=0;i<LOGS.length;i++){
      var L=LOGS[i];
      rows+='<div class="cxl-line" data-i="'+i+'"><span class="k">'+L.k+'</span><span class="v">'+L.v+'</span>'+(i?'<span class="ok">ok</span>':'')+'</div>';
    }
    return '<div class="cxl-panel">'+
      '<div class="cxl-hd"><span>couple.os</span><span>boot</span></div>'+
      '<div class="cxl-body">'+rows+HEART+'</div>'+
      '<div class="cxl-foot"><span class="cxl-bars" id="cxl-bars"></span><span class="cxl-pct" id="cxl-pct">0%</span></div>'+
      '<div class="cxl-tip"><span>11×11</span><span>点击跳过</span></div>'+
      '</div>';
  }
  var bootEl=null;
  function ensureBoot(){
    var v=$('view-couple'); if(!v)return null;
    try{var old=document.getElementById('cx-term');if(old)old.remove()}catch(e){}
    if(bootEl&&document.body.contains(bootEl))return bootEl;
    bootEl=document.createElement('div');
    bootEl.id='cx-boot';
    bootEl.innerHTML=bootHTML();
    v.appendChild(bootEl);
    return bootEl;
  }
  function playBoot(){
    var el=ensureBoot(); if(!el)return;
    if(el.classList.contains('on'))return;
    var now=Date.now(); if(el.__last&&now-el.__last<1200)return;
    el.__last=now;
    el.style.display='flex'; el.classList.add('on'); el.classList.remove('out');
    var bars=el.querySelector('#cxl-bars'), pct=el.querySelector('#cxl-pct');
    var lines=el.querySelectorAll('.cxl-line');
    if(bars&&!bars.__built){for(var i=0;i<22;i++){bars.appendChild(document.createElement('i'))}bars.__built=1}
    Array.prototype.forEach.call(lines,function(l){l.classList.remove('on','done')});
    var T0=performance.now(), D=1000, marks=[60,300,560,820], raf=0, done=false;
    function paint(p){
      var v=Math.round(100*(1-Math.pow(1-p,2.1)));
      if(pct)pct.textContent=v+'%';
      if(bars){var n=Math.round(v/100*22);Array.prototype.forEach.call(bars.children,function(c,i){c.classList.toggle('on',i<n)})}
      var t=performance.now()-T0;
      for(var i=0;i<marks.length;i++){ if(t>=marks[i]){ var l=lines[i]; if(l&&!l.classList.contains('on')){ l.classList.add('on'); setTimeout(function(x){return function(){x.classList.add('done')}}(l),170); } } }
    }
    function hide(){
      if(done)return; done=true;
      raf&&cancelAnimationFrame(raf);
      el.classList.add('out');
      setTimeout(function(){el.classList.remove('on','out');el.style.display='none'},360);
    }
    function step(ts){
      var p=Math.min(1,(ts-T0)/D);
      paint(p);
      if(p<1)raf=requestAnimationFrame(step);else setTimeout(hide,170);
    }
    el.onclick=function(){try{paint(1);Array.prototype.forEach.call(lines,function(l){l.classList.add('on','done')});hide()}catch(e){}};
    raf=requestAnimationFrame(step);
  }
  function watchCouple(){
    var v=$('view-couple'); if(!v||v.__bootWatch)return;
    v.__bootWatch=1;
    try{
      var mo=new MutationObserver(function(){if(v.classList.contains('open'))playBoot()});
      mo.observe(v,{attributes:true,attributeFilter:['class']});
    }catch(e){}
    if(v.classList.contains('open'))playBoot();
  }
  window.__cx3Term=playBoot;


  /* ============ 二、长按消息 → 存为字卡 ============ */
  var scMask=null,scText='';
  function scClose(){if(scMask)scMask.classList.remove('show')}
  function groupsChat(){
    try{return (state.groups||[]).filter(function(g){return g&&String(g.kind||'chat')==='chat'})}catch(e){return[]}
  }
  function countIn(gid){try{return (state.cards||[]).filter(function(c){return String(c.groupId)===String(gid)}).length}catch(e){return 0}}
  function newGid(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
  function scSave(gid){
    try{
      var t=String(scText||'').trim(); if(!t)return;
      var g=(state.groups||[]).filter(function(x){return String(x.id)===String(gid)})[0];
      if(!g)return;
      var dup=(state.cards||[]).some(function(c){return String(c.groupId)===String(gid)&&String(c.text||'').trim()===t});
      if(dup){toast2('这句已经在「'+(g.name||'分组')+'」里了');scClose();return}
      state.cards=state.cards||[];
      state.cards.push({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),kind:'chat',groupId:gid,text:t,ts:Date.now()});
      saveAll();rerender();
      toast2('已存进「'+(g.name||'字卡')+'」');
    }catch(e){}
    scClose();
  }
  function scOpen(text){
    scText=String(text||'');
    if(!scMask){
      scMask=document.createElement('div');
      scMask.id='sc-mask';
      document.body.appendChild(scMask);
      scMask.addEventListener('click',function(e){if(e.target===scMask)scClose()});
    }
    var gs=groupsChat();
    var rows=gs.map(function(g){
      return '<div class="cx3-srow"><div class="cx3-smeta"><div class="cx3-stitle">'+esc2(g.name||'分组')+
        (g.disabled?' <span style="font-size:11px;color:#8E8E93">已屏蔽</span>':'')+'</div>'+
        '<div class="cx3-ssub">'+countIn(g.id)+' 张</div></div>'+
        '<button class="cx3-smini" data-sc="'+esc2(g.id)+'">存这里</button></div>';
    }).join('');
    scMask.innerHTML='<div class="cx3-sheet" style="max-width:460px;width:100%">'+
      '<div class="cx3-sh-hd"><span>存为字卡</span><button id="sc-x">完成</button></div>'+
      '<div class="cx3-sh-bd">'+
        '<div style="padding:0 8px 10px"><div class="cx3-ssub" style="margin:0 0 4px">这句话</div>'+
        '<div class="sc-quote">'+esc2(scText.slice(0,140))+(scText.length>140?'…':'')+'</div></div>'+
        (rows||'<div class="cx3-sempty">还没有聊天字卡分组，先建一个</div>')+
        '<div class="cx3-srow"><input id="sc-new" placeholder="新分组名" maxlength="12"><button class="cx3-smini" id="sc-new-go">新建并存</button></div>'+
      '</div>'+
      '<div class="cx3-sh-ft">存进去以后，聊天回复和回响抽句都可能抽到这句。</div>'+
    '</div>';
    scMask.classList.add('show');
    $('sc-x').addEventListener('click',scClose);
    scMask.querySelectorAll('[data-sc]').forEach(function(b){
      b.addEventListener('click',function(){scSave(b.getAttribute('data-sc'))});
    });
    $('sc-new-go').addEventListener('click',function(){
      var nm=String(($('sc-new')&&$('sc-new').value)||'').trim();
      if(!nm){toast2('先给分组起个名字');return}
      if(groupsChat().some(function(g){return String(g.name||'')===nm})){toast2('分组名已存在');return}
      var g={id:newGid(),kind:'chat',name:nm,disabled:false};
      try{state.groups=state.groups||[];state.groups.push(g);saveAll();rerender()}catch(e){}
      scSave(g.id);
    });
  }
  function hookActions(){
    if(!window.__scHooked&&typeof window.openActions==='function'){
      window.__scHooked=1;
      var orig=window.openActions;
      window.openActions=function(id,e){
        var r=orig.apply(this,arguments);
        try{
          var m=typeof msgById==='function'?msgById(id):null;
          var ok=!!(m&&String(m.text||'').trim()&&(m.type==='text'||!m.type));
          var btn=$('act-savecard');
          if(btn)btn.classList.toggle('hidden',!ok);
        }catch(err){}
        return r;
      };
    }
    var btn=$('act-savecard');
    if(btn&&!btn.__scb){
      btn.__scb=1;
      btn.addEventListener('click',function(ev){
        try{ev.preventDefault();ev.stopPropagation()}catch(e){}
        var id=window.__actMsgId;
        var m=typeof msgById==='function'?msgById(id):null;
        var t=m?String(m.text||'').trim():'';
        try{if(typeof closeActions==='function')closeActions()}catch(e){}
        if(!t)return;
        setTimeout(function(){scOpen(t)},140);
      },true);
    }
  }

  function boot(){
    watchCouple();hookActions();
    setTimeout(function(){watchCouple();hookActions()},700);
    setTimeout(function(){watchCouple();hookActions()},2000);
    setInterval(function(){watchCouple();hookActions()},3000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
