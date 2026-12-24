/* r318o：一次性清理「聊天里堆起来的社交提示」。
   rebuild 每次都补写，历史上已经落盘的重复行不会被自动删掉，
   这里按文本只保留最新一条，其余删除。 */
(function(){
  "use strict";
  var RX=[/对方给你写了(?:一)?封信|对方给你回信了/,
          /对方给你留了\s*\d*\s*条?留言|对方给你留言了/,
          /对方发了\s*\d*\s*条?新动态|对方发了一条新动态/,
          /对方评论了你的动态/,
          /对方回复了你的评论/];
  function clean(){
    try{
      var s=null;
      try{ if(typeof state!=="undefined"&&state&&typeof state==="object") s=state; }catch(e){}
      if(!s){ try{ if(window.state&&typeof window.state==="object") s=window.state }catch(e){} }
      if(!s||!Array.isArray(s.messages)) return 0;
      var seen={},removed=0;
      for(var i=s.messages.length-1;i>=0;i--){
        var m=s.messages[i];
        if(!m||m.type!=="sys") continue;
        var txt=String(m.text||""),hit=-1;
        for(var j=0;j<RX.length;j++){ if(RX[j].test(txt)){ hit=j; break } }
        if(hit<0) continue;
        if(seen[hit]){ s.messages.splice(i,1); removed++; } else { seen[hit]=1; }
      }
      if(removed){
        try{ s.__savedAt=Date.now() }catch(e){}
        try{ window.save&&window.save() }catch(e){}
        try{ window.__flushSave&&window.__flushSave(1) }catch(e){}
        try{ window.renderChat&&window.renderChat() }catch(e){}
        try{ window.__e11TrimChat&&window.__e11TrimChat(1) }catch(e){}
      }
      return removed;
    }catch(e){ return 0 }
  }
  window.__e11NoticeClean=clean;
  setTimeout(clean,3000);
  setTimeout(clean,9000);
  document.addEventListener("visibilitychange",function(){ if(!document.hidden) setTimeout(clean,400) });
})();
