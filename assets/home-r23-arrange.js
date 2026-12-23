
/* r60: 回响与字卡库换位：字卡库进固定栏，回响回到桌面网格 */
(function(){
  function arrange(){
    var page=document.getElementById('me-page-3');
    if(!page || page.getAttribute('data-r23')==='1') return;
    var layout=page.querySelector('.p3-layout');
    if(!layout) return;
    var cols=layout.querySelectorAll('.p3-col');
    if(cols.length<2) return;
    var left=cols[0], right=cols[1], dock=document.getElementById('me-dock-bar');
    if(dock){
      ['me-nav-diary','me-nav-cards'].forEach(function(id){
        var b=document.getElementById(id); if(!b) return;
        var w=document.createElement('div'); w.className='me-dock-slot'; w.appendChild(b); dock.appendChild(w);
      });
    }
    var stats=document.getElementById('me-nav-stats');
    if(stats){ var sw=stats.closest('.p3-grid2'); stats.remove(); if(sw && !sw.querySelector('.me-app')) sw.remove(); }
    Array.prototype.slice.call(page.querySelectorAll('.p3-grid2')).forEach(function(g){ if(!g.querySelector('.me-app')) g.remove(); });
    var lg=document.createElement('div'); lg.className='p3-grid2';
    ['me-nav-world','me-nav-tongpin','me-nav-fav','me-nav-search'].forEach(function(id){
      var b=document.getElementById(id); if(b) lg.appendChild(b);
    });
    if(lg.querySelector('.me-app')) left.appendChild(lg);
    page.setAttribute('data-r23','1');
    try{ if(typeof applyLook==='function') applyLook(); }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){setTimeout(arrange,220);setTimeout(arrange,1000)});
  else { setTimeout(arrange,220); setTimeout(arrange,1000); }
  setTimeout(function(){try{if(typeof applyLook==='function')applyLook()}catch(e){}},1400);
})();
