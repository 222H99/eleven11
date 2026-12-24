
(function(){
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('#cp2-block-stats'):null;
    if(!t)return;
    e.preventDefault();e.stopPropagation();
    try{showView('view-stats')}catch(err){}
  },true);
  setInterval(function(){
    var a=document.getElementById('cp2-block-couple'),b=document.getElementById('cp2-block-stats');
    if(a&&b&&a.style.top&&b.style.top!==a.style.top)b.style.top=a.style.top;
  },400);
})();
