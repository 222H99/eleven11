
(function(){
  if(window.__vs232) return; window.__vs232=1;
  function solid(){
    try{
      var v=document.getElementById('view-me'); if(!v) return;
      var c=getComputedStyle(v).backgroundColor||'';
      var m=c.match(/rgba?\(([^)]+)\)/);
      if(!m) return;
      var p=m[1].split(',');
      if(p.length>3 && parseFloat(p[3])<0.95){
        v.style.backgroundColor='rgb('+p[0].trim()+','+p[1].trim()+','+p[2].trim()+')';
      }
    }catch(e){}
  }
  function sync(){
    try{
      var cur=window.__curView||'';
      var op=document.querySelector('#ui-root .view.open');
      var id=(op&&op.id)||cur||'';
      var non=!!id && id!=='view-chat';
      document.body.classList.toggle('e11-nonchat',non);
      if(non) solid();
    }catch(e){}
  }
  window.__vs232Sync=sync;
  sync();
  document.addEventListener('DOMContentLoaded',sync);
  window.addEventListener('load',function(){sync();setTimeout(sync,300)});
  window.__e11Tick('viewstack',150,sync);
  // 门禁进入首页时，若聊天里一条消息都没有，就落到桌面，而不是空白聊天页
  (function(){
    var last=null;
    setInterval(function(){
      try{
        var g=document.documentElement.getAttribute('data-gate');
        if(g==='home'&&last&&last!=='home'){
          var rows=document.querySelectorAll('#msglist .msg-row').length;
          if(!rows && (window.__curView||'')==='view-chat'){
            setTimeout(function(){try{showView('view-me')}catch(e){};try{window.__vs232Sync&&window.__vs232Sync()}catch(e){}},260);
          }
        }
        last=g;
      }catch(e){}
    },300);
  })();

  var __r233Reset=false;try{__r233Reset=localStorage.getItem('e11.forceLock.v1')==='1'||location.href.indexOf('reset=')>=0}catch(e){}
  if(__r233Reset){
    var t=setInterval(function(){
      try{
        if(document.documentElement.getAttribute('data-gate')==='home'&&!document.getElementById('lock-screen').classList.contains('show')&&!document.getElementById('about-screen').classList.contains('show')){
          clearInterval(t);
          setTimeout(function(){try{(window.__curView||'')!=='view-me'&&window.showView&&showView('view-me')}catch(e){};sync()},600);
        }
      }catch(e){}
    },400);
    setTimeout(function(){clearInterval(t)},60000);
  }
})();
