
/* r180：内置云端删除，只保留「自己填地址 + Key 才连」；未配置时一切网络请求不出站 */
(function(){
  if(window.__lc180) return; window.__lc180=1;
  var CK='e11.cloudCfg.v1';
  function cfg(){try{var o=JSON.parse(localStorage.getItem(CK)||'null');return (o&&typeof o==='object')?o:null}catch(e){return null}}
  function hasCloud(){
    var c=cfg();
    return !!(c&&c.on&&String(c.url||'').trim()&&String(c.key||'').trim());
  }
  window.__e11HasCloud=hasCloud;
  var CLOUD_PATH=/\/(auth|rest|storage)\/v1\//;
  var noteEl=null;
  function note(t){
    if(!noteEl){noteEl=document.createElement('div');noteEl.id='lo-note';document.body.appendChild(noteEl);}
    noteEl.textContent=t;noteEl.classList.add('on');
    clearTimeout(noteEl.__t);noteEl.__t=setTimeout(function(){noteEl.classList.remove('on')},2600);
  }
  /* —— 网络闸门：没配云端时，云端相关请求一律就地挡掉 —— */
  try{
    var of=window.fetch;
    window.fetch=function(input,init){
      try{
        var url=typeof input==='string'?input:(input&&input.url||'');
        if(!hasCloud()&&CLOUD_PATH.test(url)){
          try{window.__loStat&&(window.__loStat.blocked=(window.__loStat.blocked||0)+1)}catch(e){}
          return Promise.resolve(new Response('{"ok":false,"reason":"no-cloud"}',{status:503,headers:{'Content-Type':'application/json'}}));
        }
      }catch(e){}
      return of.apply(this,arguments);
    };
  }catch(e){}
  try{
    var oxo=XMLHttpRequest.prototype.open,oxs=XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open=function(m,u){try{this.__loBlocked=!hasCloud()&&CLOUD_PATH.test(String(u||''))}catch(e){}return oxo.apply(this,arguments)};
    XMLHttpRequest.prototype.send=function(){
      if(this.__loBlocked){try{this.abort();this.dispatchEvent(new Event('error'));this.dispatchEvent(new Event('loadend'))}catch(e){}return;}
      return oxs.apply(this,arguments);
    };
  }catch(e){}

  function byId(id){return document.getElementById(id)}
  function rowOf(el){return el?el.closest('.set-row'):null}
  function setText(el,t){ if(!el) return; t=String(t==null?'':t); if(el.__lcT===t) return; el.__lcT=t; if(el.textContent!==t) el.textContent=t; }

  function paintSettings(){
    var on=hasCloud(), c=cfg()||{};
    var sub=byId('set-account-sub');
    if(sub) setText(sub, on ? ('自己配置 · '+(String(c.url||'').replace(/^https?:\/\//,'').split('/')[0]||'云端')+' · 登录后自动同步') : '本机模式 · 只存这台设备');
    var lbl=sub&&sub.parentNode&&sub.parentNode.querySelector('.set-label');
    if(lbl){
      var tn=lbl.childNodes[0];
      if(tn&&tn.nodeType===3) tn.nodeValue=on?'我的云端':'云端同步';
    }
    var btn=byId('btn-account-logout');
    if(btn){
      if(on){ if(btn.textContent==='连接云端') setText(btn,'退出登录'); }
      else { setText(btn,'去连接'); }
    }
    var reset=byId('btn-cloud-reset'), rr=rowOf(reset);
    if(rr) rr.classList.add('lo-cloud-hide');
    var pull=byId('btn-cloud-pull'), pr=rowOf(pull);
    if(pr) pr.classList.toggle('lo-cloud-hide',!on);
    var secTitle=Array.prototype.slice.call(document.querySelectorAll('.set-sec-title')).filter(function(t){return /自己的云端接口/.test(t.textContent)})[0];
    if(secTitle) setText(secTitle,'我的云端（自带后端）');
    var switchSub=byId('sw-cloud-custom')&&byId('sw-cloud-custom').closest('.set-row')&&byId('sw-cloud-custom').closest('.set-row').querySelector('.set-sub');
    if(switchSub) setText(switchSub,'内置云端已删除；只有填了自己的 Supabase 地址 + Key 并打开这里，才会同步');
    var box=byId('lo-cloud-state');
    if(!box){
      box=document.createElement('div'); box.id='lo-cloud-state';
      var host=switchSub&&switchSub.closest('.set-group');
      if(host) host.insertBefore(box,host.firstChild);
    }
    if(box){
      setText(box, on
        ? '云端口：\n'+String(c.url||'')+'\nKey：'+(String(c.key||'').slice(0,10)||'—')+'…\n存储桶：'+String(c.bucket||'vault')
        : '云端口：未配置\n聊天、照片、字卡、设置全在这台设备\n要同步：填下面三项 → 测试 → 开开关 → 保存');
    }
    var test=byId('cloud-test-sub');
    if(test&&!on&&/官方云端|自定义云端已启用/.test(test.textContent||'')) setText(test,'未配置');
  }

  /* 没配云端时不要卡在登录卡上 */
  function forceLocal(){
    if(hasCloud()) return;
    try{localStorage.setItem('e11.localOnly','1')}catch(e){}
    try{window.__e11LocalOnly=1}catch(e){}
    var g=byId('auth-gate'); if(g) g.classList.remove('show');
    try{document.body.classList.remove('auth-locked')}catch(e){}
    try{window.__veilDone&&window.__veilDone()}catch(e){}
    try{window.__bootDone&&!window.__bootDone.__lc&&(window.__bootDone.__lc=1)}catch(e){}
  }

  document.addEventListener('click',function(ev){
    var t=ev.target;
    if(!t||!t.closest) return;
    var acc=t.closest('#btn-account-logout');
    if(acc&&!hasCloud()){
      ev.preventDefault(); ev.stopPropagation();
      try{showView('view-settings')}catch(e){}
      var rows=Array.prototype.slice.call(document.querySelectorAll('.ios-row'));
      var gen=rows.filter(function(r){return /^通用/.test(r.textContent.trim())})[0];
      if(gen){ try{gen.click()}catch(e){} }
      setTimeout(function(){
        var u=byId('set-cloud-url'); if(!u) return;
        var sc=byId('ios-settings-detail')||u.closest('.ios-detail-body');
        if(sc){ try{ sc.scrollTop = sc.scrollTop + u.getBoundingClientRect().top - 180; }catch(e){} }
        setTimeout(function(){ try{u.focus()}catch(e){} },120);
      },420);
      note('内置云端已删除：填自己的地址和 Key 才能同步');
      return;
    }
    var rest=t.closest('#btn-cloud-reset');
    if(rest){ ev.preventDefault(); ev.stopPropagation(); note('内置云端已移除，没有「恢复官方」了'); }
  },true);

  function guardText(el, want){
    if(!el) return;
    try{
      new MutationObserver(function(){
        var w=want(); if(w==null) return;
        if(el.textContent!==w) el.textContent=w;
      }).observe(el,{childList:true,characterData:true,subtree:true});
    }catch(e){}
  }
  function boot(){
    forceLocal();
    paintSettings();
    guardText(byId('set-account-sub'),function(){ return hasCloud()?null:'本机模式 · 只存这台设备'; });
    guardText(byId('btn-account-logout'),function(){ return hasCloud()?null:'去连接'; });
    setTimeout(forceLocal,900);
    setTimeout(forceLocal,2600);
    setInterval(paintSettings,2500);
    /* 不用 MutationObserver：paintSettings 自身会写 DOM，容易自激 */
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  
  window.__lc180State=function(){return {hasCloud:hasCloud(),cfg:cfg()}};
})();
