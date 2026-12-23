
(function(){
  if(window.__ig238) return; window.__ig238=1;
  function tmap(){
    var m={};
    try{ (state.messages||[]).forEach(function(x){ if(x&&x.id) m['m:'+x.id]=Number(x.time)||0 }) }catch(e){}
    try{ (state.redpackets||[]).forEach(function(x){ if(x&&x.id) m['r:'+x.id]=Number(x.time)||0 }) }catch(e){}
    return m;
  }
  function keyOf(el){
    if(!el||!el.getAttribute) return '';
    var id=el.getAttribute('data-id'); if(id) return 'm:'+id;
    var rp=el.getAttribute('data-rp'); if(rp) return 'r:'+rp;
    return '';
  }
  function decorate(){
    var list=document.getElementById('msglist'); if(!list) return;
    var rows=Array.prototype.slice.call(list.querySelectorAll('.msg-row'));
    if(!rows.length) return;
    var isIG=false;
    try{ isIG=document.body.classList.contains('chat-theme-ig') }catch(e){}
    Array.prototype.forEach.call(list.querySelectorAll('.msg-day, .msg-row'),function(el){ el.classList.remove('grp','grp-lead','grp-mid') });
    /* r297：清掉头像上的内联隐藏，确保连发每条都有头像（样式层不再隐藏） */
    Array.prototype.forEach.call(list.querySelectorAll('.msg-avatar'),function(av){
      try{
        if(!av.style) return;
        if(av.style.display==='none') av.style.display='';
        if(av.style.visibility==='hidden') av.style.visibility='';
        if(av.style.opacity==='0') av.style.opacity='';
      }catch(e){}
    });
    if(!isIG) return;
    var map=tmap(), prev={side:'',t:0}, cur=[];
    rows.forEach(function(el){
      var side=el.classList.contains('me')?'me':(el.classList.contains('partner')?'partner':'');
      var t=map[keyOf(el)]||0;
      var cont=!!(prev.side && side===prev.side && prev.t && t && (t-prev.t)<=180000);
      cur.push({el:el,side:side,t:t,cont:cont});
      prev={side:side,t:t||prev.t};
    });
    for(var i=0;i<cur.length;i++){
      var c=cur[i], n=cur[i+1];
      var nextCont=!!(n && n.side===c.side && n.t && c.t && (n.t-c.t)<=180000);
      if(c.cont) c.el.classList.add('grp');
      if(nextCont) c.el.classList.add('grp-lead');
    }
  }
  window.__ig238Decorate=decorate;
  function hook(){
    var list=document.getElementById('msglist');
    if(!list||list.__igObs) return false;
    list.__igObs=new MutationObserver(function(recs){
      /* r298：同步装饰（微任务里执行，浏览器还没绘制），
         这样新消息插入的那一刻就已经带 grp 类，头像不会先亮一下再隐藏 */
      for(var i=0;i<recs.length;i++){ if(recs[i].addedNodes&&recs[i].addedNodes.length){ decorate(); return } }
    });
    list.__igObs.observe(list,{childList:true});
    decorate();
    return true;
  }
  var n=0, iv=setInterval(function(){ if(hook()||++n>80) clearInterval(iv) },200);
  document.addEventListener('DOMContentLoaded',function(){ hook(); setTimeout(decorate,250) });
  window.addEventListener('load',function(){ hook(); setTimeout(decorate,350) });
  new MutationObserver(function(){ setTimeout(decorate,60) }).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
