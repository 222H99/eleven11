
/* r180：内置云端端点已移除。清掉历史遗留的官方地址/Key，避免回落到内置项目 */
(function(){
  /* 内置云端已从代码里删除：任何没被用户显式打开的云端配置都视为遗留，清掉 */
  var on=false,c=null;
  try{
    c=JSON.parse(localStorage.getItem('e11.cloudCfg.v1')||'null');
    on=!!(c&&typeof c==='object'&&c.on&&String(c.url||'').trim()&&String(c.key||'').trim());
  }catch(e){}
  if(!on){
    try{localStorage.removeItem('e11.cloudCfg.v1')}catch(e){}
    try{localStorage.removeItem('e11.auth.v1')}catch(e){}
    try{localStorage.removeItem('e11.localOwner.v1')}catch(e){}
    try{
      var cfg=JSON.parse(localStorage.getItem('e11.cfg.v1')||'null');
      if(cfg&&typeof cfg==='object'&&(cfg.url||cfg.key)){
        try{delete cfg.url}catch(e){cfg.url=''}
        try{delete cfg.key}catch(e){cfg.key=''}
        localStorage.setItem('e11.cfg.v1',JSON.stringify(cfg));
      }
    }catch(e){}
  }
})();
