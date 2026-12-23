
(function(){
  if(window.__kt242) return; window.__kt242=1;
  function rect(el){ try{ return el?el.getBoundingClientRect():null }catch(e){ return null } }
  function fix(){
    var b=document.getElementById('cx3-head-bubble');
    if(!b||!b.classList.contains('on')) return;
    var vc=document.getElementById('view-chat');
    if(!vc||!vc.classList.contains('open')) return;
    var tb=rect(document.querySelector('#view-chat .topbar'))||rect(document.querySelector('#view-chat .v-head'));
    if(!tb||tb.height<8) return;
    var br=rect(b); if(!br) return;
    var off=(br.top>tb.bottom+1)||b.classList.contains('down');
    if(!off) return;
    var pill=document.getElementById('top-name-btn');
    var pr=rect(pill);
    var w=b.offsetWidth||90, h=b.offsetHeight||30;
    var trEl=document.querySelector('#view-chat .top-right');
    var trR=rect(trEl);
    var lim=(trR&&trR.width>4)?Math.min(window.innerWidth-8,trR.left-8):window.innerWidth-8;
    var left=Math.round(((pr&&pr.width>4)?pr.right:tb.left+tb.width/2)+10);
    if(left+w>lim) left=Math.max(6,Math.round(lim-w));
    if(left<6) left=Math.round((window.innerWidth-w)/2);
    b.classList.remove('down','flip');
    b.style.left=left+'px';
    b.style.top=Math.round(tb.top+tb.height/2-h/2)+'px';
  }
  window.__e11Tick('kaotop',220,fix);
  document.addEventListener('click',function(){ setTimeout(fix,80) },true);
})();
