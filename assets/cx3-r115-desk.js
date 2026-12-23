
(function(){
  function center(){
    try{
      var root=document.getElementById('ui-root'); if(!root)return;
      if(!window.__deskFixed)return;
      var w=window.innerWidth||document.documentElement.clientWidth;
      if(w<=900)return;
      var rw=parseFloat(root.style.width)||430;
      var left=Math.round((w-rw)/2);
      if(root.style.left!==left+'px')root.style.left=left+'px';
    }catch(e){}
  }
  setInterval(center,200);
  window.addEventListener('resize',center);
})();
