
(function(){
  document.addEventListener('pointerdown',function(e){
    var t=e.target; if(!t||!t.closest)return;
    var blk=t.closest('#me-page-2 [data-cp2]'); if(!blk)return;
    if(t.closest('button,input,textarea,a,select,.cx3d-cover,.cx3d-swap'))return;
    try{e.stopPropagation()}catch(_){}
  },true);
  setInterval(function(){
    var j=document.querySelectorAll('#me-page-2 .cp-jiggle');
    for(var i=0;i<j.length;i++)j[i].classList.remove('cp-jiggle');
  },800);
})();
