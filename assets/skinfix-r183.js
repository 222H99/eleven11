
/* r183：美化（导入文件）支持「全站 / 仅聊天窗口」两种作用范围；移除设置里的「美化串」 */
(function(){
  if(window.__sk183) return; window.__sk183=1;
  var KEY='e11.skin.v1', SK='e11.skin.scope.v1', LIMIT=400*1024;
  function fmt(n){n=Number(n)||0;return n<1024?n+'B':(n<1048576?(n/1024).toFixed(1)+'KB':(n/1048576).toFixed(1)+'MB')}
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
  function getScope(){try{return localStorage.getItem(SK)==='chat'?'chat':'all'}catch(e){return 'all'}}
  function isChat(){return getScope()==='chat'}
  function setScope(v){try{localStorage.setItem(SK,v==='chat'?'chat':'all')}catch(e){}}
  function note(t){
    var d=document.getElementById('lo-note');
    if(!d){d=document.createElement('div');d.id='lo-note';document.body.appendChild(d)}
    d.textContent=t; d.classList.add('on'); clearTimeout(d.__t); d.__t=setTimeout(function(){d.classList.remove('on')},2600);
  }
  function sizeOf(p){var n=0;try{n=JSON.stringify(p).length}catch(e){}return n}

  /* 把选择器收进 #view-chat，用于「仅聊天窗口」；已经带 #view-chat / :root / body 的保持原样 */
  function scopeCss(css){
    var s=String(css||'');
    if(!isChat()) return s;
    return s.replace(/(^|\})\s*([^{}@]+?)\s*\{/g,function(m,pre,sel){
      var parts=sel.split(',').map(function(x){
        var q=x.trim(); if(!q) return q;
        if(/^(:root|html|body|#view-chat|#ui-root|#msglist)/.test(q)||q.indexOf('#view-chat')>=0) return q;
        return '#view-chat '+q;
      }).filter(Boolean);
      if(!parts.length) return m;
      return pre+parts.join(',')+'{';
    });
  }

  function buildCss(p){
    var out=[], chat=isChat();
    if(p.vars&&typeof p.vars==='object'){
      var v=(chat?'#view-chat':':root')+'{';
      for(var k in p.vars){ if(!/^--[A-Za-z0-9_-]+$/.test(k)) continue; v+=k+':'+String(p.vars[k]).replace(/[;}{]/g,'')+';'; }
      v+='}'; if(v.length>=(chat?12:8)) out.push(v);
    }
    if(p.css) out.push(scopeCss(p.css));
    if(p.bg){
      if(chat){
        if(p.bg.color) out.push('#view-chat,#msglist{background:'+String(p.bg.color).replace(/[;}{]/g,'')+'!important}');
        if(p.bg.image) out.push('#view-chat::before{content:"";position:absolute;inset:0;pointer-events:none;background:url("'+String(p.bg.image)+'") center/cover no-repeat;opacity:'+(Number(p.bg.opacity)||0.35)+'}');
      }else{
        if(p.bg.image) out.push('html.e11-skin-on body::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;background:url("'+String(p.bg.image)+'") center/cover no-repeat;opacity:'+(Number(p.bg.opacity)||0.35)+'}');
      }
    }
    return out;
  }

  var watched=null, inlineTimer=null, applyingInline=0, guardOn=0;

  function keepLast(st){
    if(!st||watched===st) return; watched=st;
    try{
      new MutationObserver(function(){
        try{
          if(!document.body.contains(st)) return;
          if(st.parentNode!==document.body||st!==document.body.lastElementChild) document.body.appendChild(st);
        }catch(e){}
      }).observe(document.body,{childList:true,subtree:false});
    }catch(e){}
    try{ if(st.parentNode!==document.body) document.body.appendChild(st); }catch(e){}
  }

  function reapplyInline(){
    var p=read(); if(!p) return;
    try{
      if(!isChat()&&p.vars&&typeof p.vars==='object'){
        for(var kv in p.vars){ if(/^--[A-Za-z0-9_-]+$/.test(kv)) document.documentElement.style.setProperty(kv,String(p.vars[kv]).replace(/[;}{]/g,''),'important'); }
      }
      if(!isChat()&&p.bg&&p.bg.color&&document.body) document.body.style.setProperty('background-color',String(p.bg.color),'important');
    }catch(e){}
  }
  function reapplyGuarded(){
    if(applyingInline) return;
    applyingInline=1; try{ reapplyInline(); }catch(e){} applyingInline=0;
  }
  function startInlineGuard(){
    if(inlineTimer) return;
    inlineTimer=setInterval(function(){
      if(!read()){ clearInterval(inlineTimer); inlineTimer=null; return; }
      reapplyGuarded();
    },1800);
  }
  function ensureGuards(){
    startInlineGuard();
    if(guardOn) return; guardOn=1;
    try{ new MutationObserver(function(){ reapplyGuarded(); }).observe(document.body,{attributes:true,attributeFilter:['style']}); }catch(e){}
  }

  function resetInline(){
    var p=read();
    try{
      if(p&&p.vars&&typeof p.vars==='object'){ for(var k in p.vars){ if(/^--[A-Za-z0-9_-]+$/.test(k)) document.documentElement.style.removeProperty(k); } }
      if(document.body) document.body.style.removeProperty('background-color');
    }catch(e){}
  }

  function apply(p){
    var old=document.getElementById('e11-skin-custom'); if(old&&old.parentNode) old.parentNode.removeChild(old);
    var chat=isChat();
    try{
      if(!chat&&p.vars&&typeof p.vars==='object'){
        for(var kv in p.vars){ if(/^--[A-Za-z0-9_-]+$/.test(kv)) document.documentElement.style.setProperty(kv,String(p.vars[kv]).replace(/[;}{]/g,''),'important'); }
      }
      if(chat) resetInline();
      if(!chat&&p.bg&&p.bg.color&&document.body) document.body.style.setProperty('background-color',String(p.bg.color),'important');
    }catch(e){}
    var out=buildCss(p);
    if(!out.length&&!p.vars) return false;
    try{
      if(/[?&](noskin|safe)=1/.test(location.search)) return;
      if(localStorage.getItem('e11.noskin.v1')==='1') return;
    }catch(e){}
    var st=document.createElement('style'); st.id='e11-skin-custom'; st.textContent=out.join('\n');
    (document.body||document.head).appendChild(st);
    document.documentElement.classList.add('e11-skin-on');
    try{ keepLast(st) }catch(e){}
    try{ reapplyGuarded(); ensureGuards(); }catch(e){}
    return true;
  }

  function clear(){
    resetInline();
    try{localStorage.removeItem(KEY)}catch(e){}
    watched=null;
    var st=document.getElementById('e11-skin-custom'); if(st&&st.parentNode) st.parentNode.removeChild(st);
    document.documentElement.classList.remove('e11-skin-on');
  }

  function chip(btn,on){
    if(!btn) return;
    if(on) btn.classList.add('sk-on'); else btn.classList.remove('sk-on');
  }
  function injectChipCss(){
    if(document.getElementById('skin-chip-css')) return;
    var st=document.createElement('style'); st.id='skin-chip-css';
    st.textContent='#skin-bar .small-btn.ghost.sk-on{background:#1c1c1e!important;color:#fff!important;border-color:#1c1c1e!important;box-shadow:none!important}';
    (document.body||document.head).appendChild(st);
  }

  function paint(){
    var st=document.getElementById('skin-state'); if(!st) return;
    var p=read(), chat=isChat();
    var scope=(chat?'仅聊天窗口':'全站');
    if(p&&p.name) st.textContent='已套用：'+p.name+' · '+scope+' · '+fmt(sizeOf(p));
    else if(p) st.textContent='已套用自定义样式 · '+scope+' · '+fmt(sizeOf(p));
    else st.textContent='未导入 · 支持 .json / .css';
    var row=document.getElementById('skin-clear-row'); if(row) row.style.display=p?'':'none';
    var title=document.getElementById('skin-title');
    if(title) title.textContent='美化（导入文件）'+(p?' · 已启用':'');
    chip(document.getElementById('skin-scope-all'),!chat);
    chip(document.getElementById('skin-scope-chat'),chat);
    var sub=document.getElementById('skin-scope-sub');
    if(sub) sub.textContent=chat?'只改聊天页：气泡、顶栏底栏、输入框；其他页面不动':'全站：桌面、设置、聊天页一起换';
  }

  function build(){
    if(document.getElementById('skin-bar')) return;
    var pane=document.getElementById('ios-pane-beautify');
    if(!pane) return;
    var title=document.createElement('div');
    title.className='set-sec-title'; title.id='skin-title';
    title.textContent='美化（导入文件）';
    var box=document.createElement('div');
    box.className='set-group'; box.id='skin-bar';
    box.innerHTML=''
      +'<div class="set-row"><span class="set-label">作用范围<div class="set-sub" id="skin-scope-sub">全站：桌面、设置、聊天页一起换</div></span>'
      +'<span style="display:flex;gap:6px;"><button class="small-btn ghost" id="skin-scope-all" type="button" style="font-size:12px;padding:6px 12px;">全站</button>'
      +'<button class="small-btn ghost" id="skin-scope-chat" type="button" style="font-size:12px;padding:6px 12px;">仅聊天窗口</button></span></div>'
      +'<div class="set-row"><span class="set-label">当前美化<div class="set-sub sk-mono" id="skin-state">未导入 · 支持 .json / .css</div></span>'
      +'<button class="small-btn ghost" id="skin-import" type="button" style="font-size:12px;padding:6px 12px;">导入文件</button></div>'
      +'<div class="set-row" id="skin-clear-row" style="display:none"><span class="set-label">清除美化<div class="set-sub">删掉导入的样式，回到默认外观</div></span>'
      +'<button class="small-btn ghost" id="skin-clear" type="button" style="font-size:12px;padding:6px 12px;">清除</button></div>'
      +'<div class="set-row"><span class="set-sub" style="line-height:1.55">美化包写 .json（name / vars / css / bg{color,image,opacity}）或直接给 .css；选「仅聊天窗口」时样式只作用在聊天页。只存这台设备，上限 400KB。</span></div>'
      +'<input class="sk-file" type="file" id="skin-file" accept=".json,.css,application/json,text/css">';
    pane.appendChild(title);
    pane.appendChild(box);
    injectChipCss();
    paint();
    document.getElementById('skin-import').addEventListener('click',function(){document.getElementById('skin-file').click()});
    document.getElementById('skin-clear').addEventListener('click',function(){ clear(); paint(); note('已清除导入的美化'); });
    document.getElementById('skin-scope-all').addEventListener('click',function(){
      if(!isChat()) return; setScope('all'); var p=read(); if(p) apply(p); paint(); note('作用范围 · 全站');
    });
    document.getElementById('skin-scope-chat').addEventListener('click',function(){
      if(isChat()) return; setScope('chat'); var p=read(); if(p) apply(p); paint(); note('作用范围 · 仅聊天窗口');
    });
    document.getElementById('skin-file').addEventListener('change',function(e){
      var f=e.target.files&&e.target.files[0]; if(!f) return;
      if(f.size>LIMIT){ note('文件太大：上限 400KB'); e.target.value=''; return }
      var rd=new FileReader();
      rd.onload=function(){
        var txt=String(rd.result||''), pack=null;
        if(/\.css$/i.test(f.name)){ pack={name:f.name, css:txt}; }
        else{
          try{ pack=JSON.parse(txt) }catch(err){ note('.json 解析失败，检查一下格式'); return }
          if(typeof pack==='string') pack={name:f.name,css:pack};
          if(!pack||typeof pack!=='object'){ note('美化包格式不对'); return }
          if(!pack.name) pack.name=f.name;
          if(!pack.css&&!pack.vars&&!pack.bg){ note('里面没有 css / vars，没东西可套用'); return }
        }
        if(!apply(pack)){ note('没解析到可用样式'); return }
        try{ localStorage.setItem(KEY,JSON.stringify(pack)) }catch(err){ note('存不下：本机空间不够') }
        paint(); note('已套用美化 · '+String(pack.name||'').slice(0,20));
        e.target.value='';
      };
      rd.onerror=function(){ note('读取失败，换个文件试试') };
      rd.readAsText(f);
    });
  }

  /* 删掉设置里「美化串」整段（ios-subhead + 其后的按钮/输入框） */
  var dropping=0;
  function dropShare(){
    if(dropping) return;
    var pane=document.getElementById('ios-pane-beautify');
    if(!pane) return;
    var heads=Array.prototype.slice.call(pane.querySelectorAll('.ios-subhead,.set-sec-title,.set-label')).filter(function(t){
      return String(t.textContent||'').indexOf('美化串')>=0;
    });
    if(heads.length){
      dropping=1;
      try{
        heads.forEach(function(h){
          if(h.classList.contains('ios-subhead')){
            var del=[h], n=h.nextElementSibling;
            while(n && !n.classList.contains('ios-subhead')){ del.push(n); n=n.nextElementSibling; }
            del.forEach(function(x){ if(x.parentNode) x.parentNode.removeChild(x); });
          }else{
            var box=h.closest('.set-group')||h.closest('.set-row')||h;
            if(box.parentNode) box.parentNode.removeChild(box);
          }
        });
      }catch(e){}
      dropping=0;
    }
    ['btn-skin-export','btn-skin-import-clip','btn-skin-import-file','file-skin'].forEach(function(id){
      var n=document.getElementById(id); if(n) n.style.display='none';
    });
  }

  function credit(){
    try{
      var h2=Array.prototype.slice.call(document.querySelectorAll('#about-screen h2')).filter(function(t){return t.textContent.trim()==='借鉴说明'})[0];
      if(!h2) return;
      var ul=null,n=h2.nextElementSibling;
      for(var i=0;i<6&&n;i++){ if(n.tagName==='UL'){ul=n;break} n=n.nextElementSibling }
      if(!ul) return;
      var li=ul.querySelector('[data-sk-credit]');
      if(!li){ li=document.createElement('li'); li.setAttribute('data-sk-credit','1'); ul.appendChild(li); }
      li.innerHTML='<b>美化（导入文件套用站点样式）</b> —— 借鉴于「泡泡信号」，作者 @不要吃甲鱼 老师（ID：YuIlIp333）';
    }catch(e){}
  }

  function boot(){
    var st=document.getElementById('e11-skin-custom');
    if(st){ try{document.body.appendChild(st)}catch(e){} keepLast(st); }
    reapplyGuarded();
    if(read()) ensureGuards();
    build(); dropShare(); credit(); paint();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  setTimeout(function(){ boot(); dropShare(); },900);
  setTimeout(dropShare,2000);
  setInterval(function(){ if(document.getElementById('skin-bar')) dropShare(); },2500);
  window.__sk183Api={apply:apply,clear:clear,paint:paint,read:read,scope:getScope,setScope:setScope,dropShare:dropShare};
})();
