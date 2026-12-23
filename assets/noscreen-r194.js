
/* r194：移除屏幕共享入口与浮层 */
(function(){
  if(window.__ns194) return; window.__ns194=1;
  try{ window.__openScreenShare=function(){}; window.__closeScreenShare=function(){} }catch(e){}
  function kill(){
    var b=document.getElementById('plus-screen'); if(b&&b.parentNode) b.parentNode.removeChild(b);
    var c=document.getElementById('scr-card'); if(c&&c.parentNode) c.parentNode.removeChild(c);
    var t=document.getElementById('scr-tools'); if(t&&t.parentNode) t.parentNode.removeChild(t);
  }
  kill(); setTimeout(kill,600); setTimeout(kill,1800);
  try{ new MutationObserver(function(){ kill() }).observe(document.body,{childList:true,subtree:true}) }catch(e){}
})();
