
(function(){
  function place(){
    var chat=document.getElementById('cp2-block-chat');
    var photo=document.getElementById('cp2-block-photo');
    if(!chat||!photo||!chat.classList.contains('page3-chat-card'))return;
    if(photo.offsetParent===null)return;
    var top=photo.offsetTop+photo.offsetHeight+12;
    chat.style.setProperty('top',top+'px','important');
    chat.style.setProperty('right','4px','important');
    chat.style.setProperty('left','auto','important');
  }
  function boot(){
    place();
    setTimeout(place,300); setTimeout(place,1200);
    window.addEventListener('resize',place);
    window.addEventListener('orientationchange',function(){setTimeout(place,140)});
    var photo=document.getElementById('cp2-block-photo');
    if(photo)try{new ResizeObserver(place).observe(photo)}catch(e){}
    var inner=document.getElementById('cp2-inner');
    if(inner)try{new MutationObserver(place).observe(inner,{attributes:true,subtree:false,attributeFilter:['style']})}catch(e){}
    var pager=document.getElementById('me-pager');
    if(pager)pager.addEventListener('scroll',function(){if(window.__mePage===2)setTimeout(place,80)},{passive:true});
    document.querySelectorAll('#me-dots span').forEach(function(s){s.addEventListener('click',function(){setTimeout(place,350)})});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
