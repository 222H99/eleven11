
(function(){
  function once(){
    try{
    }catch(e){}
  }
  function kill(){
    var bar=document.getElementById('cp2-editbar');
    if(bar){
      var vis=getComputedStyle(bar).display!=='none';
      if(vis){ try{window.__cp2ExitEdit&&window.__cp2ExitEdit()}catch(e){} }
      if(bar.style.display!=='none')bar.style.display='none';
    }
    var dels=document.querySelectorAll('#me-page-2 .cp2-del,#me-page-2 .cp2-resize');
    for(var i=0;i<dels.length;i++)dels[i].remove();
    var jig=document.querySelectorAll('#me-page-2 .cp-jiggle');
    for(var j=0;j<jig.length;j++)jig[j].classList.remove('cp-jiggle');
    var blocks=document.querySelectorAll('#me-page-2 [data-cp2]');
    for(var k=0;k<blocks.length;k++){
      if(blocks[k].style.zIndex)blocks[k].style.zIndex='';
      if(blocks[k].style.touchAction!=='manipulation')blocks[k].style.touchAction='manipulation';
      blocks[k].style.transition='none';
    }
  }
  once();
  setInterval(kill,350);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kill);else kill();
})();
