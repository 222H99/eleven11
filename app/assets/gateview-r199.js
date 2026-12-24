
/* r199：门禁未结束前拦截一切视图切换，避免闪聊天界面 */
(function(){
  if(window.__gv199) return; window.__gv199=1;
  function gate(){ try{ return document.documentElement.getAttribute('data-gate')||'home' }catch(e){ return 'home' } }
  function wrap(){
    if(!window.showView||window.showView.__gv) return false;
    var orig=window.showView;
    var f=function(v){
      if(gate()!=='home'){ window.__gvPending=v; return; }
      return orig.apply(this,arguments);
    };
    f.__gv=1;
    try{ window.showView=f }catch(e){ return false }
    return true;
  }
  if(!wrap()){ var n=0; var iv=setInterval(function(){ n++; if(wrap()||n>60) clearInterval(iv) },80); }
  // 进站后恢复应有的视图
  var iv2=setInterval(function(){
    if(gate()==='home'){
      clearInterval(iv2);
      try{
        var p=window.__gvPending;
        if(p&&p!=='view-chat'){ try{ window.showView(p) }catch(e){} }
        else { var h=document.getElementById('view-home'); if(h) window.showView('view-home'); }
      }catch(e){}
    }
  },300);
})();
