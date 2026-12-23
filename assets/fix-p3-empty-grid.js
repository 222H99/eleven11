
/* r64: 收掉第二页左列里多余的空网格，让「世界书/回响/收藏/搜索」四个小组件上移，与右侧照片卡底边对齐 */
(function(){
  function collapse(){
    var page=document.getElementById('me-page-3');
    if(!page) return;
    var gs=page.querySelectorAll('.p3-col > .p3-grid2');
    for(var i=0;i<gs.length;i++){
      var g=gs[i];
      if(g.querySelector('.me-app')){
        if(g.getAttribute('data-p3off')==='1'){ g.style.display=''; g.removeAttribute('data-p3off'); }
      }else if(g.style.display!=='none'){
        g.style.display='none';
        g.setAttribute('data-p3off','1');
      }
    }
  }
  window.__p3CollapseEmptyGrid=collapse;
  function boot(){
    collapse();
    try{
      var page=document.getElementById('me-page-3');
      if(page && !page.__p3Obs){
        page.__p3Obs=1;
        new MutationObserver(function(){ collapse(); }).observe(page,{childList:true,subtree:true});
      }
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  setTimeout(boot,260); setTimeout(boot,1100); setTimeout(boot,1900); setTimeout(boot,2800);
  window.addEventListener('resize',function(){ setTimeout(boot,140); });
})();
