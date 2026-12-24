
/* r181：导入式全局美化，开机前套用（只存在本机） */
(function(){
  try{
    var raw=localStorage.getItem('e11.skin.v1');
    if(!raw) return;
    var p=JSON.parse(raw); if(!p) return;
    if(p.vars&&typeof p.vars==='object'){
      for(var k in p.vars){ if(/^--[A-Za-z0-9_-]+$/.test(k)){ try{document.documentElement.style.setProperty(k,String(p.vars[k]).replace(/[;}{]/g,''),'important')}catch(e){} } }
    }
    var out=[];
    if(p.vars&&typeof p.vars==='object'){
      var v=':root{';
      for(var k2 in p.vars){ if(!/^--[A-Za-z0-9_-]+$/.test(k2)) continue; v+=k2+':'+String(p.vars[k2]).replace(/[;}{]/g,'')+';'; }
      v+='}'; if(v.length>8) out.push(v);
    }
    if(p.css) out.push(String(p.css));
    if(p.bg&&p.bg.image) out.push('html.e11-skin-on body::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;background:url("'+String(p.bg.image)+'") center/cover no-repeat;opacity:'+(Number(p.bg.opacity)||0.35)+'}');
    if(!out.length) return;
    var st=document.createElement('style'); st.id='e11-skin-custom'; st.textContent=out.join('\n');
    (document.head||document.documentElement).appendChild(st);
    document.documentElement.classList.add('e11-skin-on');
  }catch(e){}
})();
