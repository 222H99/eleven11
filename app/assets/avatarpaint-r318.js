/* r318p：换完头像当场就要显示。
   以前选完图只写 state，等 __avatarShrink() 压缩完的 then 里才刷新界面；
   压缩慢/失败时 then 不执行，用户看到的就是"提示更新了但头像没变"。 */
(function () {
  "use strict";
  function pick(who){ try{ return window.__avatarPick ? window.__avatarPick(who) : "" }catch(e){ return "" } }
  function setImg(id, src){
    try{
      var e=document.getElementById(id);
      if(e && e.tagName==="IMG" && src && e.getAttribute("src")!==src) e.src=src;
    }catch(e){}
  }
  window.__e11PaintAvatars=function(){
    var m=pick("me"), p=pick("partner");
    ["avatar-me","me-av","me-av-edit","ios-acc-av","top-avatar-me","gb-avatar","myh-avatar"].forEach(function(id){ setImg(id,m) });
    ["avatar-partner","top-avatar-partner","mp-avatar","rp-avatar"].forEach(function(id){ setImg(id,p) });
    try{ window.renderTopStatus&&window.renderTopStatus() }catch(e){}
    try{ window.bindSetting&&window.bindSetting() }catch(e){}
    try{ window.applyAvatarShape&&window.applyAvatarShape() }catch(e){}
  };
})();
