
/* r136 · 打开来源面板时按当前设置回显选中态（聊天/混用/回响） */
(function(){
  function hook(){
    var ov=document.querySelector('.src-overlay');
    if(!ov){setTimeout(hook,500);return}
    if(ov.__hooked)return; ov.__hooked=1;
    new MutationObserver(function(){
      if(ov.classList.contains('show')&&typeof window.__tpRenderSrc==='function'){
        try{window.__tpRenderSrc()}catch(e){}
      }
    }).observe(ov,{attributes:true,attributeFilter:['class']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
})();
