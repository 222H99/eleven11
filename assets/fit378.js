/* r378：窄屏 / 字体放大兜底 —— 防止桌面第三页小组件溢出、挤出列、互相堆叠
   只在「真的溢出」时才收紧，宽屏用户的自由尺寸一点也不动 */
(function(){
  if(window.__fit378) return; window.__fit378=1;

  var CSS = [
    /* 1) 禁掉系统/浏览器自动放大文字，vivo、小米这类机型默认会放大，一放大卡片就被撑破 */
    'html{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}',
    /* 2) 任何情况下都不许横向溢出（横向箭头一样滑出去的那种） */
    'html,body{overflow-x:hidden}',
    /* r383：千万不能动 #me-pager —— 它是横向 scroll-snap 分页容器，
       给它 overflow-x:clip/hidden 会让手指横滑失效，表现就是"只剩第一页"。
       只把外层滚动容器的横向溢出拦住即可。 */
    '.me-scroll{overflow-x:hidden}',
    /* 3) 首页卡片基础抗挤：允许收缩，别撑出父容器 */
    '.me-widget,.me-showcase,.me-side,.me-photos{min-width:0;box-sizing:border-box;max-width:100%}',
    /* 4) 溢出兜底：只在 html.e11-narrow 时生效 */
    'html.e11-narrow #me-page-3 .p3-layout{gap:clamp(8px,3vw,14px)!important;flex-wrap:nowrap!important}',
    'html.e11-narrow #me-page-3 .p3-col{flex:1 1 0!important;min-width:0!important;max-width:none!important}',
    'html.e11-narrow #me-page-3 .p3-grid2{gap:clamp(6px,2.4vw,12px) clamp(4px,1.8vw,10px)!important}',
    /* 用户拖过的小组件存的是固定像素宽高，换到窄屏一定装不下 —— 这里按列宽等比压回去 */
    'html.e11-narrow #me-page-3 .p3-col .w-card,' +
    'html.e11-narrow #me-page-3 .p3-col .h3-sized.w-card{' +
      'width:min(var(--h3-w,9999px),100%)!important;' +
      'max-width:100%!important;' +
      'height:auto!important;' +
      'aspect-ratio:1/1!important;' +
      'min-height:0!important;' +
      'align-self:stretch!important;' +
    '}',
    'html.e11-narrow #me-page-3 .h3-appic .me-app-ic{' +
      'width:min(var(--h3-w,9999px),100%)!important;' +
      'height:auto!important;' +
      'aspect-ratio:1/1!important;' +
      'max-width:100%!important;' +
      'max-height:none!important;' +
    '}',
    /* 字卡/照片这类按列宽自适应，避免固定宽把两列顶成一个 */
    'html.e11-narrow #me-page-3 .cal-card,html.e11-narrow #me-page-3 .me-photos{max-width:100%!important}',
    /* 用户自己挪过的组件存的是固定像素偏移，换到窄屏全部挤在一起 —— 兜底时一律回到原位 */
    'html.e11-narrow #me-page-3 [style*="translate"],' +
    'html.e11-narrow #me-page-3 [data-h3],' +
    'html.e11-narrow #me-page-3 .w-card,' +
    'html.e11-narrow #me-page-3 .h3-widget,' +
    'html.e11-narrow #me-page-3 .me-app,' +
    'html.e11-narrow #me-page-3 .cal-card,' +
    'html.e11-narrow #me-page-3 #cp2-block-chat,' +
    'html.e11-narrow #me-page-3 #cp2-count-card,' +
    'html.e11-narrow #me-page-3 #cp2-record{translate:none!important}'    ,
    /* 这些卡本来是「绝对定位 + 固定左侧像素」的自由摆放，换窄屏必乱；
       兜底时改回正常排布，保证不叠、不出屏 */
    'html.e11-narrow #me-page-3 #cp2-block-chat,' +
    'html.e11-narrow #me-page-3 #cp2-block-photo,' +
    'html.e11-narrow #me-page-3 #cp2-count-card,' +
    'html.e11-narrow #me-page-3 #cp2-record{' +
      'position:static!important;left:auto!important;top:auto!important;' +
      'width:100%!important;max-width:100%!important;height:auto!important;' +
      'translate:none!important;margin:0 0 10px!important;align-self:stretch!important' +
    '}',
    'html.e11-narrow #me-page-3 #cp2-block-couple,' +
    'html.e11-narrow #me-page-3 #cp2-block-stats{' +
      'position:relative!important;left:auto!important;top:auto!important;' +
      'width:76px!important;height:84px!important;translate:none!important;margin:0!important' +
    '}'    ,
    /* 第二页的几块卡（聊天预览/照片/我们/统计/每日字卡）都是绝对定位 + 固定 top，
       窄屏装不下就会互相压住 —— 兜底时改成正常纵排 */
    'html.e11-narrow #cp2-inner{' +
      'display:flex!important;flex-wrap:wrap!important;align-items:flex-start!important;' +
      'column-gap:8px!important;row-gap:10px!important' +
    '}',
    'html.e11-narrow #me-page-2 #cp2-block-photo{' +
      'position:static!important;left:auto!important;right:auto!important;top:auto!important;' +
      'order:1!important;flex:0 0 100%!important;width:100%!important;max-width:100%!important;' +
      'height:auto!important;margin:0!important;translate:none!important' +
    '}',
    /* 我们 / 统计两个方块：保持正方形小块，靠左 */
    'html.e11-narrow #me-page-2 #cp2-block-couple,' +
    'html.e11-narrow #me-page-2 #cp2-block-stats{' +
      'position:static!important;left:auto!important;top:auto!important;' +
      'flex:0 0 76px!important;width:76px!important;max-width:76px!important;height:84px!important;' +
      'margin:0!important;translate:none!important;align-self:flex-start!important' +
    '}',
    'html.e11-narrow #me-page-2 #cp2-block-couple{order:2!important}',
    'html.e11-narrow #me-page-2 #cp2-block-stats{order:3!important}',
    /* 聊天预览卡：锁正方形，与我们/统计同排、贴在他们右边 */
    'html.e11-narrow #me-page-2 #cp2-block-chat{' +
      'position:static!important;left:auto!important;right:auto!important;top:auto!important;' +
      'order:4!important;flex:1 1 0!important;min-width:0!important;width:auto!important;' +
      'max-width:none!important;aspect-ratio:1/1!important;height:auto!important;' +
      'margin:0!important;translate:none!important;overflow:hidden!important' +
    '}',
    'html.e11-narrow #me-page-2 #cx3-daily{' +
      'position:static!important;left:auto!important;right:auto!important;top:auto!important;' +
      'order:5!important;flex:0 0 100%!important;width:100%!important;max-width:100%!important;' +
      'height:auto!important;margin:0!important;translate:none!important' +
    '}',
    /* 正方形变窄后，卡里的两条预览文字要靠 tameChat() 收住，避免顶出卡外被切 */
    'html.e11-narrow #me-page-2 #cp2-block-chat{' +
      'display:flex!important;flex-direction:column!important;' +
      'justify-content:center!important;gap:6px!important' +
    '}',
    'html.e11-narrow #me-page-2 #cp2-block-chat > div{min-width:0!important;max-width:100%!important}'
  ].join('\n');

  function inject(){
    if(document.getElementById('e11-fit378-css')) return;
    try{
      var st=document.createElement('style');
      st.id='e11-fit378-css';
      st.textContent=CSS;
      (document.head||document.documentElement).appendChild(st);
    }catch(e){}
  }
  inject();
  if(document.head){
    try{ document.head.appendChild(document.getElementById('e11-fit378-css')); }catch(e){}
  }

  /* ---- 溢出检测：只判断「装不下」，不判断「看起来小」 ---- */
  function overflow(){
    var page=document.getElementById('me-page-3');
    if(!page) return false;
    var vw=document.documentElement.clientWidth||window.innerWidth||360;
    if(page.scrollWidth > vw+2) return true;
    var cols=[].slice.call(page.querySelectorAll('.p3-col'));
    for(var i=0;i<cols.length;i++){
      var cw=cols[i].getBoundingClientRect().width;
      if(!cw) continue;
      var kids=[].slice.call(cols[i].querySelectorAll('.w-card,.h3-sized,.me-app,.cal-card,.me-app-ic'));
      for(var j=0;j<kids.length;j++){
        var b=kids[j].getBoundingClientRect();
        if(b.width > cw+1.5) return true;
        if(kids[j].scrollWidth > kids[j].clientWidth+2 && kids[j].clientWidth>0) return true;
      }
    }
    var lay=page.querySelector('.p3-layout');
    if(lay && lay.scrollWidth > vw+2) return true;
    return false;
  }

  /* ---- 位移异常检测：组件被挪出屏外、或两块叠在一起 ---- */
  var CARD_IDS=['cp2-block-chat','cp2-block-photo','cp2-block-couple','cp2-block-stats','cp2-count-card','cp2-record','cx3-daily','cx3-cards','cp2-block-mood'];

  function anyOverlap(page){
    var boxes=[];
    for(var i=0;i<CARD_IDS.length;i++){
      var el=document.getElementById(CARD_IDS[i]);
      if(!el) continue;
      if(!page.contains(el)) continue;
      var b=null; try{ b=el.getBoundingClientRect(); }catch(e){ continue; }
      if(!b || !b.width || !b.height) continue;
      boxes.push({el:el,b:b});
    }
    for(var m=0;m<boxes.length;m++){
      for(var n=m+1;n<boxes.length;n++){
        var A=boxes[m], B=boxes[n];
        if(A.el.contains(B.el) || B.el.contains(A.el)) continue;
        var ox=Math.min(A.b.right,B.b.right)-Math.max(A.b.left,B.b.left);
        var oy=Math.min(A.b.bottom,B.b.bottom)-Math.max(A.b.top,B.b.top);
        if(ox>8 && oy>8) return true;
      }
    }
    return false;
  }

  function driftBad(){
    var pages=[].slice.call(document.querySelectorAll('.me-page'));
    if(!pages.length) return false;
    for(var pi=0;pi<pages.length;pi++){
      if(anyOverlap(pages[pi])) return true;
    }
    var page=document.getElementById('me-page-3');
    if(!page) return false;
    var vw=document.documentElement.clientWidth||360;
    /* 只看「被用户挪过位置」的元素（inline translate），以及会撑出列的卡片 */
    var els=[], all=[].slice.call(page.querySelectorAll('[data-h3],.w-card,.h3-widget,.me-app,.cal-card,#cp2-count-card,#cp2-record,#cp2-block-chat,#cp2-block-photo'));
    for(var k=0;k<all.length;k++){
      var e0=all[k], t0='';
      try{ t0=(e0.style&&e0.style.translate)||''; }catch(e){}
      if(t0 && !/^0px\s+0px$/.test(t0)) els.push(e0);
    }
    /* 再加一层：任何 style 里带 translate 的第三页元素都算 */
    var any=[].slice.call(page.querySelectorAll('[style*="translate"]'));
    for(var q=0;q<any.length;q++){ if(els.indexOf(any[q])<0) els.push(any[q]); }

    var boxes=[];
    for(var i=0;i<els.length;i++){
      var el=els[i], b=null;
      try{ b=el.getBoundingClientRect(); }catch(e){ continue; }
      if(!b || !b.width || !b.height) continue;
      /* 挪出可视范围（左右跑出屏幕）＝已经乱了 */
      if(b.right>vw+2 || b.left<-2) return true;
      boxes.push({el:el,b:b});
    }
    for(var m=0;m<boxes.length;m++){
      for(var n=m+1;n<boxes.length;n++){
        var A=boxes[m], B=boxes[n];
        if(A.el.contains(B.el) || B.el.contains(A.el)) continue;
        var ox=Math.min(A.b.right,B.b.right)-Math.max(A.b.left,B.b.left);
        var oy=Math.min(A.b.bottom,B.b.bottom)-Math.max(A.b.top,B.b.top);
        if(ox>8 && oy>8) return true;
      }
    }
    /* 挪过的元素压在别的卡片上（对方没挪也算） */
    for(var p=0;p<boxes.length;p++){
      var P=boxes[p];
      var others=[].slice.call(page.querySelectorAll('.me-app,.w-card,.cal-card,.me-photos,#cp2-count-card,#cp2-record,#cp2-block-chat,#cp2-block-photo'));
      for(var r=0;r<others.length;r++){
        var o=others[r];
        if(o===P.el || o.contains(P.el) || P.el.contains(o)) continue;
        var ob=null; try{ ob=o.getBoundingClientRect(); }catch(e){ continue; }
        if(!ob || !ob.width || !ob.height) continue;
        var ox2=Math.min(P.b.right,ob.right)-Math.max(P.b.left,ob.left);
        var oy2=Math.min(P.b.bottom,ob.bottom)-Math.max(P.b.top,ob.top);
        if(ox2>8 && oy2>8) return true;
      }
    }
    return false;
  }

  var LOCK='e11.fit.dedrift.v1', LOCKW='e11.fit.dedrift.w.v1';
  function lockOn(){ try{ return localStorage.getItem(LOCK)==='1'; }catch(e){ return false; } }
  function lockW(){ try{ return Number(localStorage.getItem(LOCKW)||0)||0; }catch(e){ return 0; } }
  function setLock(v){ try{ localStorage.setItem(LOCK, v?'1':'0'); }catch(e){} }

  /* 第二页聊天预览卡锁正方形后，卡里那两条预览气泡用内联 important 收到两行，
     避免站点自己的 !important 字号/行高规则把文字顶出卡外 */
  function tameChat(){
    if(!document.documentElement.classList.contains('e11-narrow')) return;
    var card=document.getElementById('cp2-block-chat');
    if(!card) return;
    var ds=[].slice.call(card.querySelectorAll('div'));
    for(var i=0;i<ds.length;i++){
      var d=ds[i];
      if(d.id==='cp2-block-chat') continue;
      if(d.children.length) continue;
      var txt=(d.textContent||'').trim();
      if(!txt) continue;
      /* 时间戳之类的纯文字行不是气泡，别收它 */
      if(/^[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?$/.test(txt)) continue;
      var bg='';
      try{ bg=getComputedStyle(d).backgroundColor||''; }catch(e){}
      if(!bg || bg==='transparent' || /rgba\(0, 0, 0, 0\)/.test(bg)) continue;
      try{
        d.style.setProperty('display','-webkit-box','important');
        d.style.setProperty('-webkit-box-orient','vertical','important');
        d.style.setProperty('webkit-box-orient','vertical','important');
        d.style.setProperty('-webkit-line-clamp','2','important');
        d.style.setProperty('webkit-line-clamp','2','important');
        d.style.setProperty('max-height','3.4em','important');
        d.style.setProperty('overflow','hidden','important');
        d.style.setProperty('font-size','10.5px','important');
        d.style.setProperty('line-height','1.6','important');
        d.style.setProperty('padding','4px 6px','important');
        d.style.setProperty('word-break','break-word','important');
      }catch(e){}
    }
  }

  function sync(){
    try{
      var vw=document.documentElement.clientWidth||360;
      /* 宽度变化超过 24px（横竖屏、换设备、字体缩放）→ 重新评估一次 */
      if(lockOn() && lockW() && Math.abs(vw-lockW())>24) setLock(false);
      var drift = driftBad();
      if(drift){ setLock(true); try{ localStorage.setItem(LOCKW,String(vw)); }catch(e){} }
      var on = overflow() || drift || lockOn();
      document.documentElement.classList.toggle('e11-narrow', on);
      tameChat();
    }catch(e){}
  }

  var t1=null;
  function syncSoon(){
    if(t1) return;
    t1=setTimeout(function(){ t1=null; sync(); },60);
  }

  sync();
  [60,180,400,800,1500,2500].forEach(function(ms){ setTimeout(sync,ms); });

  window.addEventListener('resize', syncSoon, {passive:true});
  window.addEventListener('orientationchange', function(){ setTimeout(sync,120); setTimeout(sync,600); }, {passive:true});
  if(window.visualViewport){
    try{ window.visualViewport.addEventListener('resize', syncSoon, {passive:true}); }catch(e){}
  }
  document.addEventListener('DOMContentLoaded', function(){ sync(); setTimeout(sync,300); }, {once:true});
  try{
    if(document.fonts && document.fonts.ready){ document.fonts.ready.then(function(){ setTimeout(sync,80); }).catch(function(){}); }
  }catch(e){}
  /* 第三页被脚本重排后（r23/日记卡）再量一次 */
  setTimeout(sync,3200);
  setTimeout(sync,5000);

  /* 站点会周期性重画聊天预览卡 —— 窄屏下顺手把它的气泡再收一次 */
  setInterval(function(){
    try{ if(document.documentElement.classList.contains('e11-narrow')) tameChat(); }catch(e){}
  },1500);

  window.__e11Fit378={sync:sync,overflow:overflow,driftBad:driftBad,tameChat:tameChat};
})();
