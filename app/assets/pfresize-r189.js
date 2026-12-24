
/* r189：桌面照片框/计数卡 长按进编辑，自带缩放（可放大到 360） */
(function(){
  if(window.__pf189) return; window.__pf189=1;
  var KEY='e11.pf.frame.v1', MIN=110, MAX=320;
  function $(i){return document.getElementById(i)}
  function p3(){return document.getElementById('me-page-3')}
  function editing(){var e=p3();return !!(e&&e.classList.contains('h3-editing'))}
  function store(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
  function save(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
  /* r321：组件所属的那一页（me-pager 横向分页，每页宽 = 视口宽）。
     以前用 window.innerWidth 当右界，第 2/3 页的元素天然在视口右边，
     于是"超出就往左推"会把它们整块推到上一页去（图标跑到第一页就是这么来的）。*/
  function pageBox(t){
    var p=null;
    try{ p=t.closest?t.closest('.me-page'):null }catch(e){}
    if(!p) p=t&&t.parentElement;
    var r=null;
    try{ r=p?p.getBoundingClientRect():null }catch(e){}
    if(!r||!r.width) return {left:0,right:window.innerWidth||393};
    return {left:r.left,right:r.right};
  }
  function outOfPage(t){
    try{
      var pb=pageBox(t), r=t.getBoundingClientRect();
      if(!r.width) return false;
      var cx=r.left+r.width/2;
      return cx<pb.left-4||cx>pb.right+4;
    }catch(e){return false}
  }
  function fit(t){
    if(!t) return;
    /* r263: 不再把 translate 清零再重算（那会让摆好位置的组件"跳回/跑下去"），
       只在真的超出本页右边界时，基于当前偏移往左推 */
    var lim=pageBox(t).right-10;
    var r=t.getBoundingClientRect();
    if(r.right>lim){
      var cur=t.style.translate||"", m=/^(-?[\d.]+)px\s+(-?[\d.]+)px$/.exec(cur);
      var dx=m?parseFloat(m[1]):0, dy=m?parseFloat(m[2]):0;
      try{ t.style.translate=(dx-Math.round(r.right-lim))+"px "+dy+"px" }catch(e){}
    }
  }
  function apply(t,w){
    if(!t) return;
    /* r321：如果它已经被推到别的页去了，先把偏移清掉，回到本页原位 */
    try{ if(outOfPage(t)) t.style.translate='' }catch(e){}
    w=Math.round(Math.max(MIN,Math.min(MAX,w||0)));
    t.classList.add('h3-widget','h3-sized','w-card');
    t.style.setProperty('--h3-w',w+'px');
    t.style.setProperty('--h3-h',w+'px');
    w=guardRows(t,w);
    fit(t);
    return w;
  }
  function rowsOf(t){
    var p=t&&t.parentNode; if(!p) return 1;
    var kids=[],i,cs=p.children;
    for(i=0;i<cs.length;i++){var c=cs[i]; if(c&&c.classList&&c.classList.contains('h3-widget')&&c.offsetParent)kids.push(c)}
    if(kids.length<2) return 1;
    var set={};
    kids.forEach(function(c){ var r=c.getBoundingClientRect(); set[Math.round(r.top/8)]=1 });
    return Object.keys(set).length;
  }
  /* 尺寸放大把组件挤到下一行时，自动缩回到原来那一行，避免"乱跑到下面" */
  function guardRows(t,w){
    if(!t) return w;
    var before=rowsOf(t), n=0;
    while(rowsOf(t)>before && w>MIN && n<40){
      w-=8;
      t.style.setProperty('--h3-w',w+'px');
      t.style.setProperty('--h3-h',w+'px');
      n++;
    }
    return w;
  }
  function restoreAll(){
    var st=store();
    Object.keys(st).forEach(function(id){ var t=$(id); if(t&&st[id]) apply(t,st[id]) });
  }
  function clearCp2(){
    try{[].slice.call(document.querySelectorAll('.cp-jiggle')).forEach(function(e){e.classList.remove('cp-jiggle')})}catch(e){}
    try{window.__cp2ExitEdit&&window.__cp2ExitEdit()}catch(e){}
  }
  function enterEdit(t){
    if(editing()) return;
    clearCp2();
    var e=p3(); if(e) e.classList.add('h3-editing');
    var bar=$('h3-editbar'); if(bar) bar.classList.add('h3-show');
    apply(t,t.offsetWidth||162);
    setTimeout(clearCp2,200); setTimeout(clearCp2,600);
  }
  /* 自己的缩放：手柄 24px，按住拖 */
  function bindResize(t){
    if(!t||t.__pfBound) return; t.__pfBound=1;
    var h=t.querySelector('.h3-resize');
    if(!h){ h=document.createElement('div'); h.className='h3-resize'; t.appendChild(h); }
    h.addEventListener('pointerdown',function(ev){
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      var sx=ev.clientX, sy=ev.clientY, w0=t.offsetWidth, moved=false;
      try{h.setPointerCapture(ev.pointerId)}catch(e){}
      function mv(e2){
        var d=Math.max(e2.clientX-sx,e2.clientY-sy);
        if(Math.abs(d)>2) moved=true;
        apply(t, w0+d);
      }
      function up(){
        window.removeEventListener('pointermove',mv,true);
        window.removeEventListener('pointerup',up,true);
        window.removeEventListener('pointercancel',up,true);
        if(moved){ var st=store(); st[t.id]=Math.round(t.offsetWidth); save(st); fit(t); }
      }
      window.addEventListener('pointermove',mv,true);
      window.addEventListener('pointerup',up,true);
      window.addEventListener('pointercancel',up,true);
    },true);
  }
  window.addEventListener('pointerdown',function(ev){
    if(!ev.target||!ev.target.closest) return;
    var t=null;
    ['cp2-record','cp2-count-card'].forEach(function(id){ var el=ev.target.closest('#'+id); if(el&&el.id===id) t=el });
    if(!t||editing()) return;
    if(ev.target.closest('.h3-resize')) return;
    var x=ev.clientX,y=ev.clientY,timer=0,dead=0;
    timer=setTimeout(function(){ if(!dead) enterEdit(t) },430);
    function mv(e){ if(Math.abs(e.clientX-x)>9||Math.abs(e.clientY-y)>9){dead=1;off()} }
    function off(){dead=1;clearTimeout(timer);window.removeEventListener('pointermove',mv,true);window.removeEventListener('pointerup',off,true);window.removeEventListener('pointercancel',off,true)}
    window.addEventListener('pointermove',mv,true);
    window.addEventListener('pointerup',off,true);
    window.addEventListener('pointercancel',off,true);
    setTimeout(off,2600);
  },true);
  function boot(){
    var st=store(); Object.keys(st).forEach(function(id){ var t=$(id); if(t){ apply(t,st[id]); bindResize(t) } });
    ['cp2-record','cp2-count-card'].forEach(function(id){ var t=$(id); if(t) bindResize(t) });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  setTimeout(boot,1200); setTimeout(boot,2600);

  /* r321：进站巡检，把"跑到别人页上"的组件放回本页 */
  function sweepPages(){
    try{
      ['me-page-1','me-page-3'].forEach(function(pid){
        var pg=document.getElementById(pid); if(!pg) return;
        var kids=pg.querySelectorAll('.h3-widget,#me-photos,.me-showcase,.me-widget');
        [].slice.call(kids).forEach(function(t){
          if(!t||!t.getBoundingClientRect().width) return;
          if(outOfPage(t)){ t.style.translate='' }
        });
      });
    }catch(e){}
  }
  window.__e11SweepPages=sweepPages;
  [900,2000,4200].forEach(function(d){ setTimeout(sweepPages,d) });
  window.addEventListener('resize',function(){ var st=store(); Object.keys(st).forEach(function(id){ var t=$(id); if(t) fit(t) }) });

  /* 点已有照片：全屏查看（可换图） */
  function photoSrc(){
    try{ if(window.state&&state.profile&&state.profile.cpRecord) return state.profile.cpRecord }catch(e){}
    try{
      var ph=document.getElementById('cp2-record-photo');
      if(ph){ var bg=getComputedStyle(ph).backgroundImage||''; var m=bg.match(/url\("?([^")]+)"?\)/); if(m&&m[1]&&m[1].indexOf('data:')===0) return m[1] }
    }catch(e){}
    return '';
  }
  function openViewer(src){
    var ov=document.createElement('div'); ov.id='e11-pf-view';
    ov.style.cssText='position:fixed;inset:0;z-index:2147482000;background:rgba(8,8,10,.94);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .22s ease;';
    var img=document.createElement('img');
    img.src=src; img.style.cssText='max-width:94vw;max-height:78vh;object-fit:contain;border-radius:10px;box-shadow:0 24px 60px rgba(0,0,0,.55);';
    var bar=document.createElement('div');
    bar.style.cssText='position:absolute;left:0;right:0;bottom:calc(22px + env(safe-area-inset-bottom));display:flex;gap:12px;justify-content:center;';
    function mk(txt,fn){var b=document.createElement('button');b.type='button';b.textContent=txt;
      b.style.cssText='background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);color:#f2f2f4;font:500 12px/1 -apple-system,sans-serif;letter-spacing:.04em;padding:12px 18px;border-radius:12px;backdrop-filter:blur(12px);';
      b.onclick=fn; return b}
    bar.appendChild(mk('换一张',function(){ close(); window.__pfSkip=1; try{document.getElementById('cp2-record').click()}catch(e){} setTimeout(function(){window.__pfSkip=0},600) }));
    bar.appendChild(mk('关闭',function(){ close() }));
    ov.appendChild(img); ov.appendChild(bar);
    function close(){ ov.style.opacity='0'; setTimeout(function(){ if(ov.parentNode) ov.parentNode.removeChild(ov) },240) }
    ov.addEventListener('click',function(e){ if(e.target===ov) close() });
    document.documentElement.appendChild(ov);
    requestAnimationFrame(function(){ ov.style.opacity='1' });
  }
  document.addEventListener('click',function(e){
    if(window.__pfSkip) return;
    var t=e.target&&e.target.closest?e.target.closest('#cp2-record'):null;
    if(!t||editing()) return;
    var src=photoSrc(); if(!src) return;
    e.preventDefault(); e.stopImmediatePropagation();
    openViewer(src);
  },true);

  window.__pfRestore=restoreAll;

  /* 主页照片墙 #me-photos：长按进编辑，拖右下角自定义尺寸 */
  (function(){
    var ID='me-photos', MIN=120, MAX=330;
    function el(){return document.getElementById(ID)}
    function cur(){try{return Number(state.me1PhotosSize)|| (el()?el().offsetWidth:160)}catch(e){return 160}}
    function apply(w){
      w=Math.round(Math.max(MIN,Math.min(MAX,w||0)));
      var t=el(); if(!t) return w;
      t.style.width=w+'px'; t.style.height=w+'px'; t.style.flexBasis=w+'px';
      try{ state.me1PhotosSize=w }catch(e){}
      return w;
    }
    var LS='e11.pf.mephotos.v1';
    function commit(){
      var w=apply(cur());
      try{ localStorage.setItem(LS,String(w)) }catch(e){}
      try{ state.me1PhotosSize=w }catch(e){}
      try{ save(); window.__flushSave&&window.__flushSave(!0) }catch(e){}
      [40,200,600].forEach(function(t){ setTimeout(function(){ try{ state.me1PhotosSize=w }catch(e){}; apply(w) },t) });
    }
    function handle(t){
      if(!t||t.__pfPh) return; t.__pfPh=1;
      var h=document.createElement('div');
      h.className='h3-resize'; h.style.zIndex='80';
      h.style.cssText='position:absolute;right:0;bottom:0;width:34px;height:34px;display:none;z-index:80;cursor:nwse-resize;';
      h.innerHTML='<span style="position:absolute;right:7px;bottom:7px;width:12px;height:12px;border-right:2px solid rgba(120,120,130,.75);border-bottom:2px solid rgba(120,120,130,.75);border-top-right-radius:3px"></span>';
      if(getComputedStyle(t).position==='static') t.style.position='relative';
      t.appendChild(h);
      h.addEventListener('pointerdown',function(ev){
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
        var sx=ev.clientX,sy=ev.clientY,w0=t.offsetWidth;
        function mv(e2){ var d=Math.max(e2.clientX-sx,e2.clientY-sy); apply(w0+d) }
        function up(){ window.removeEventListener('pointermove',mv,true); window.removeEventListener('pointerup',up,true); window.removeEventListener('pointercancel',up,true); commit() }
        window.addEventListener('pointermove',mv,true); window.addEventListener('pointerup',up,true); window.addEventListener('pointercancel',up,true);
      },true);
    }
    document.addEventListener('pointerdown',function(ev){
      var t=ev.target&&ev.target.closest?ev.target.closest('#'+ID):null;
      if(!t||ev.target.closest('.h3-resize')) return;
      var x=ev.clientX,y=ev.clientY,timer=0,dead=0;
      timer=setTimeout(function(){ if(dead) return; try{ document.body.classList.add('pf-ph-editing') }catch(e){}; handle(t); var hh=t.querySelector('.h3-resize'); if(hh) hh.style.display='block'; apply(t.offsetWidth); clearTimeout(window.__pfPhT); window.__pfPhT=setTimeout(function(){ if(hh) hh.style.display='none' },6000) },430);
      function mv(e){ if(Math.abs(e.clientX-x)>9||Math.abs(e.clientY-y)>9){dead=1;off()} }
      function off(){dead=1;clearTimeout(timer);window.removeEventListener('pointermove',mv,true);window.removeEventListener('pointerup',off,true);window.removeEventListener('pointercancel',off,true)}
      window.addEventListener('pointermove',mv,true); window.addEventListener('pointerup',off,true); window.addEventListener('pointercancel',off,true);
      setTimeout(off,2600);
    },true);
    function boot(){
      var t=el(); if(!t) return;
      var sv=0; try{ sv=Number(localStorage.getItem(LS))||0 }catch(e){}
      if(sv){ try{ state.me1PhotosSize=sv }catch(e){} }
      apply(sv||cur()); handle(t);
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
    setTimeout(boot,300); setTimeout(boot,1200); setTimeout(boot,2800);
    window.__pfPhResize=function(w){ commit(apply(w)) };
  })();

})();
