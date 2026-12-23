
(function(){
  if(window.__pk175)return; window.__pk175=1;
  function st(){try{return window.__e11StateGet?window.__e11StateGet():null}catch(e){return null}}
  function lib(){
    var s=st(); if(!s)return {mine:[],partner:[]};
    if(!s.pokeLib||typeof s.pokeLib!=='object')s.pokeLib={mine:[],partner:[]};
    if(!Array.isArray(s.pokeLib.mine))s.pokeLib.mine=[];
    if(!Array.isArray(s.pokeLib.partner))s.pokeLib.partner=[];
    return s.pokeLib;
  }
  function ky(){return side==='me'?'mine':'partner'}
  function txt(x){return typeof x==='string'?x:String((x&&(x.text||x.t||x.content))||'')}
  var side='partner',selMode=false,sel={},built=false;
  function $(id){return document.getElementById(id)}
  function esc2(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function build(){
    if(built)return; built=true;
    var app=$('app')||document.body;
    var v=document.createElement('div');
    v.className='view'; v.id='view-poke';
    v.innerHTML='<div class="v-head"><button class="back-btn" id="cpk-back"><svg class="icon"><use xlink:href="#i-back"/></svg></button><div class="v-title">拍一拍库</div><button class="small-btn ghost" id="cpk-multi" style="padding:6px 12px;font-size:13px;border-radius:14px;">多选</button></div>'
      +'<div class="pk-tabs" id="cpk-tabs"><button class="pk-tab on" data-side="partner">他的</button><button class="pk-tab" data-side="me">我的</button></div>'
      +'<div id="cpk-tools"><button id="cpk-batchbtn">批量添加</button></div>'
      +'<div id="cpk-batch"><div class="cpk-bh">每行一条 · 一次最多 50 条</div><textarea id="cpk-ta" placeholder="拍了拍你的头&#10;戳了戳你的后背"></textarea><div class="cpk-bf"><button id="cpk-bcancel">取消</button><button class="ok" id="cpk-bok">导入</button></div></div>'
      +'<div id="cpk-body"></div>'

      +'<div id="cpk-selbar"><span class="sk-n" id="cpk-seln">已选 0</span><button id="cpk-selall">全选</button><button id="cpk-seldel">删除</button></div>'
      +'<div id="cpk-add"><input id="cpk-input" placeholder="写一句拍一拍…" maxlength="60"><button id="cpk-do">添加</button></div>';
    app.appendChild(v);
    $('cpk-back').addEventListener('click',function(){close()});
    $('cpk-tabs').addEventListener('click',function(e){
      var b=e.target.closest('.pk-tab'); if(!b)return;
      side=b.getAttribute('data-side'); selMode=false; sel={};
      [].forEach.call($('cpk-tabs').children,function(x){x.classList.toggle('on',x===b)});
      render();
    });
    $('cpk-multi').addEventListener('click',function(){
      selMode=!selMode; sel={}; render();
    });
    $('cpk-batchbtn').addEventListener('click',function(){
      var b=$('cpk-batch'); var on=b.classList.toggle('on');
      this.textContent=on?'收起批量':'批量添加';
      if(on){setTimeout(function(){try{$('cpk-ta').focus()}catch(e){}},60)}
    });
    $('cpk-bcancel').addEventListener('click',function(){
      $('cpk-ta').value=''; $('cpk-batch').classList.remove('on'); $('cpk-batchbtn').textContent='批量添加';
    });
    $('cpk-bok').addEventListener('click',function(){
      var raw=($('cpk-ta').value||'').split(/\r?\n/);
      var L=lib(),arr=L[ky()],seen={};
      arr.forEach(function(x){seen[txt(x).trim()]=1});
      var add=0;
      raw.forEach(function(line){
        var t=String(line||'').trim(); if(!t)return; if(seen[t])return;
        if(add>=50)return; seen[t]=1; arr.push(t); add++;
      });
      if(!add){toast('没有新的一句');return;}
      try{save()}catch(e){}
      $('cpk-ta').value=''; $('cpk-batch').classList.remove('on'); $('cpk-batchbtn').textContent='批量添加';
      render(); toast('导入了 '+add+' 条');
    });
    $('cpk-do').addEventListener('click',function(){
      var i=$('cpk-input'),t=(i.value||'').trim(); if(!t){toast('先写一句');return;}
      var L=lib(); L[ky()].push(t); i.value='';
      try{save()}catch(e){} render(); toast(side==='me'?'已加到我的拍一拍':'已加到 TA 的拍一拍');
    });
    $('cpk-selall').addEventListener('click',function(){
      var L=lib()[ky()];
      if(Object.keys(sel).length>=L.length){sel={}}else{sel={};L.forEach(function(_,k){sel[k]=1})}
      render();
    });
    $('cpk-seldel').addEventListener('click',function(){
      var n=Object.keys(sel).length; if(!n){toast('还没选');return;}
      var L=lib(); var next=L[ky()].filter(function(_,k){return !sel[k]});
      L[ky()]=next; sel={}; selMode=false;
      try{save()}catch(e){} render(); toast('已删除 '+n+' 条');
    });
    $('cpk-body').addEventListener('click',function(e){
      var del=e.target.closest('.pk-del');
      if(del){
        var k=+del.getAttribute('data-k'); var L2=lib();
        L2[ky()].splice(k,1); try{save()}catch(er){} render(); toast('已删除'); return;
      }
      var row=e.target.closest('.pk-row'); if(!row)return;
      var k2=+row.getAttribute('data-k');
      if(selMode){ sel[k2]?delete sel[k2]:sel[k2]=1; render(); return; }
      if(row.__lp){row.__lp=0;return;}
      var t=txt(lib()[ky()][k2]); if(!t)return;
      try{
        var from=(side==='me')?'me':'partner';
        var m=pushMsg(from,'poke',t);
        if(m){try{__appendChatMsg(m)}catch(e3){}}
        try{toast(from==='me'?'已拍 TA：'+t:'TA 拍了拍你：'+t)}catch(e4){}
      }catch(err){ try{toast('发送失败')}catch(e2){} }
    });
    // 长按多选
    var lp=null;
    $('cpk-body').addEventListener('pointerdown',function(e){
      var row=e.target.closest('.pk-row'); if(!row||selMode)return;
      var k=+row.getAttribute('data-k');
      lp=setTimeout(function(){ row.__lp=1; row.classList.add('sel'); selMode=true; sel={}; sel[k]=1; render(); },450);
    });
    ['pointerup','pointercancel','pointermove','scroll'].forEach(function(ev){
      document.addEventListener(ev,function(){ if(lp){clearTimeout(lp);lp=null} },{passive:true,capture:true});
    });
  }
  function render(){
    if(!built)build();
    var L=lib(),arr=L[ky()];
    if(!selMode){sel={}}
    var h='<div class="pk-sec"><span>'+(side==='me'?'MINE':'TA')+' · '+(side==='me'?'我的拍一拍':'TA 的拍一拍')+'</span><i></i><span>'+arr.length+'</span></div>';
    if(!arr.length){
      h+='<div class="pk-empty">还没有。<br>在下面写一句，点条目就能当场拍一次。</div>';
    }else{
      arr.forEach(function(x,k){
        h+='<div class="pk-row'+(sel[k]?' sel':'')+'" data-k="'+k+'"><span class="pk-chk">✓</span><span class="pk-tx">'+esc2(txt(x))+'</span>'+(selMode?'':'<button class="pk-del" data-k="'+k+'">×</button>')+'</div>';
      });
      h+='<div id="cpk-hint">'+(side==='me'?'我拍 TA 的时候，从这里抽一句':'TA 拍我的时候，从这里抽一句')+'</div>';
    }
    $('cpk-body').innerHTML=h;
    $('cpk-multi').textContent=selMode?'完成':'多选';
    $('cpk-multi').classList.toggle('on',selMode);
    var sb=$('cpk-selbar'); sb.classList.toggle('on',selMode);
    if(selMode){$('cpk-seln').textContent='已选 '+Object.keys(sel).length}
    $('cpk-add').style.display=selMode?'none':'flex';
    $('cpk-body').style.paddingBottom=selMode?'84px':'128px';
  }
  function open(){
    build();
    document.querySelectorAll('.view.open').forEach(function(v){if(v.id!=='view-poke')v.classList.remove('open')});
    $('view-poke').classList.add('open');
    try{showView('view-poke')}catch(e){}
    selMode=false; sel={}; render();
  }
  function close(){
    $('view-poke').classList.remove('open');
    try{showView('view-cards')}catch(e){}
  }
  window.__ckpOpen=open;
  // hub 卡片
  function tile(){
    var hub=$('card-hub'); if(!hub)return;
    var grid=hub.querySelector('.ch-grid'); if(!grid)return;
    var row=grid.querySelector('[data-poke]');
    var n=lib().partner.length+lib().mine.length;
    if(!row){
      row=document.createElement('button');
      row.className='ch-row'; row.setAttribute('data-poke','1');
      row.style.background='linear-gradient(145deg,#f4f4f5,#eaeaec)';
      row.innerHTML='<span class="ch-ic"><svg viewBox="0 0 24 24"><path d="M9 11.2V5.6a1.4 1.4 0 0 1 2.8 0v5.2m0-.6a1.4 1.4 0 0 1 2.8 0v1.2m0-.4a1.4 1.4 0 0 1 2.8 0v4a4.9 4.9 0 0 1-4.9 4.9h-1.5a4.9 4.9 0 0 1-3.8-1.8l-2.4-3a1.5 1.5 0 0 1 2.3-1.9L9 15.3"/></svg></span><span class="ch-tx"><b>拍一拍库</b><em>他拍我、我拍他，各存一句</em></span><span class="ch-meta"><b data-pkn>'+n+' 条</b></span><span class="ch-arr">›</span>';
      row.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();open()},true);
      grid.appendChild(row);
    }else{
      var c=row.querySelector('[data-pkn]');
      if(c&&c.textContent!==(n+' 条'))c.textContent=n+' 条';
    }
    var gbtn=document.getElementById('cx3-t-grp');
    if(gbtn&&gbtn.parentNode)gbtn.parentNode.removeChild(gbtn);
    var total=hub.querySelector('.ch-total');
    if(total){
      var kinds=grid.querySelectorAll('.ch-row[data-kind]').length;
      var want=(kinds+ (grid.querySelector('[data-poke]')?1:0))+' 类';
      if(total.textContent.indexOf(want)<0)total.textContent=total.textContent.replace(/\d+\s*类/,want);
    }
  }
  // 表情单张删除
  var __epLast=0;
  function del(btn){
    var now=Date.now(); if(now-__epLast<420)return; __epLast=now;
    var cell=btn.parentNode; var id=cell&&cell.getAttribute('data-id'); if(!id)return;
    try{ if(typeof markEmojiDeletedIds==='function')markEmojiDeletedIds([id]); }catch(e){}
    try{ setCurEmojis(curEmojis().filter(function(x){return String(x.id)!==String(id)})); }catch(e){}
    try{save()}catch(e){}
    try{renderEmojis()}catch(e){}
    try{toast('已删除')}catch(e){}
  }
  function emojiDel(){
    var grid=$('emoji-grid'); if(!grid)return;
    var cells=grid.querySelectorAll('.emoji-cell');
    for(var i=0;i<cells.length;i++){
      var c=cells[i];
      if(c.querySelector('.ep-del'))continue;
      var b=document.createElement('button');
      b.className='ep-del'; b.type='button'; b.textContent='×';
      b.setAttribute('data-epdel','1');
      b.addEventListener('pointerdown',function(ev){ev.stopPropagation();ev.preventDefault();del(this)},true);
      b.addEventListener('click',function(ev){ev.stopPropagation();ev.preventDefault();del(this)},true);
      c.appendChild(b);
    }
  }
  var t1=setInterval(function(){try{tile()}catch(e){}},900);
  var t2=setInterval(function(){try{ if($('emoji-panel')&&$('emoji-panel').classList.contains('open'))emojiDel() }catch(e){}},350);
  setTimeout(function(){try{tile()}catch(e){}},1200);

})();
