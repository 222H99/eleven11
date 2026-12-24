
(function(){
  /* 删除聊天打字机：消息整条出现 */
  function killTw(){
    try{ window.__e11TypeMyBubble=function(){}; }catch(e){}
    try{ window.__e11TypePartnerBubble=function(){}; }catch(e){}
    try{
      var sw=document.getElementById('sw-typewriter');
      if(sw&&sw.closest){ var r=sw.closest('.set-row'); if(r)r.style.display='none'; }
    }catch(e){}
  }
  killTw();
  setInterval(killTw,1200);
})();
