
(function(){
  // 保留：统计页入口修正（点「统计」直接进数据页）
  document.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    if(t.closest('#me-nav-stats')){e.preventDefault();e.stopPropagation();
      var b=document.getElementById('plus-stats');
      if(b){b.click();}else{try{window.showView&&window.showView('view-stats');window.__statsRender&&window.__statsRender()}catch(_){}}}
  },true);
})();
