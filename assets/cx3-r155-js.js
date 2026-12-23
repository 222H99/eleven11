
(function(){
  var on=false,big=false,paused=false,lowQ=false,cycleN=0,t0=0,clock=null,timers=[],lastSig='',lastSide='';
  var CARD=null,POOL=[];
  function $(id){return document.getElementById(id)}
  function later(fn,ms){var id=setTimeout(function(){if(!on)return;fn()},ms);timers.push(id);return id}
  function clearT(){for(var i=0;i<timers.length;i++)clearTimeout(timers[i]);timers=[]}
  function cap(t){var c=$('scr-cap');if(c&&t)c.textContent=t}
  function glow(){var c=$('scr-card');if(!c)return;c.classList.add('glow');setTimeout(function(){c.classList.remove('glow')},420)}
  function cardTexts(){
    var out=[];
    try{var core=JSON.parse(localStorage.getItem('e11.core.v1')||'{}')||{};
      ((core.cards||[]).concat((core.state&&core.state.cards)||[])).forEach(function(c){if(c&&!c.disabled&&c.text)out.push(String(c.text).trim())});
    }catch(e){}
    try{var kk=JSON.parse(localStorage.getItem('e11.kao.cards.v1')||'[]');if(Array.isArray(kk))kk.forEach(function(x){if(x&&x.kao)out.push(String(x.kao).trim())})}catch(e){}
    out=out.filter(function(t,i){return t&&out.indexOf(t)===i});
    return out;
  }
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function body(){return $('scr-body')}
  function bubble(cls,txt){
    var b=body();if(!b)return null;
    var d=document.createElement('div');d.className='scr-b '+cls;d.textContent=txt;
    b.appendChild(d);b.scrollTop=b.scrollHeight;return d;
  }
  function mirror(){
    if(!on)return;
    var rows=[].slice.call(document.querySelectorAll('#msglist .msg-row')).filter(function(r){return !r.classList.contains('msg-sys')});
    var tail=rows.slice(-10),sig=tail.map(function(r){return r.getAttribute('data-id')||''}).join(',');
    if(sig===lastSig)return;lastSig=sig;
    var b=body();if(!b)return;b.innerHTML='';
    var side='';
    tail.forEach(function(r){
      var mine=r.classList.contains('me');
      var bub=r.querySelector('.bubble,.msg-bubble');
      var txt=(bub?bub.innerText:r.innerText)||'';
      txt=txt.replace(/\s*\n\s*/g,' ').replace(/已送达|已读不回|未读|已读/g,'').trim().slice(0,60)||'…';
      bubble(mine?'l':'r',txt);side=mine?'l':'r';
    });
    if(side==='l'&&lastSide!=='l'){cap('TA 那边收到你的消息了');glow()}
    lastSide=side;
  }
  function setTyping(txt){
    var el=$('scr-inp');if(!el)return;
    el.className='scr-inp'+(txt?'':' empty');
    el.innerHTML='';
    el.appendChild(document.createTextNode(txt||'TA 的输入框'));
    if(txt){var c=document.createElement('span');c.className='scr-caret';el.appendChild(c)}
  }
  function typeText(txt,done){
    if(!on)return;var i=0;
    var iv=setInterval(function(){
      if(!on||paused){return}
      i++;setTyping(txt.slice(0,i));
      if(i>=txt.length){clearInterval(iv);if(done)later(done,260)}
    },lowQ?120:78);
    timers.push(iv);
  }
  function flyDot(){
    try{
      var card=$('scr-card'),snd=$('scr-snd');
      if(!card||!snd)return;
      var r=snd.getBoundingClientRect();
      var d=document.createElement('div');d.className='scr-dot';
      d.style.left=(r.left+r.width/2-3)+'px';d.style.top=(r.top+r.height/2-3)+'px';
      document.body.appendChild(d);
      requestAnimationFrame(function(){
        d.style.transform='translate('+(40+Math.random()*20)+'px,'+(-60-Math.random()*30)+'px) scale(.6)';
        d.style.opacity='0';
      });
      setTimeout(function(){d.remove()},560);
    }catch(e){}
  }
  function flashSend(){var s=$('scr-snd');if(!s)return;s.classList.add('flash');setTimeout(function(){s.classList.remove('flash')},380)}
  function runCycle(){
    if(!on)return;
    cycleN++;
    var lib=cardTexts();shuffle(lib);
    var pick=lib.slice(0,4);
    while(pick.length<4)pick.push('今天也想你了');
    var deck=$('scr-deck');deck.innerHTML='';
    cap('TA 收到你发的字卡');
    later(function(){
      bubble('s','你 发来一张字卡');
      later(function(){
        bubble('l','收到一张字卡');
        later(function(){
          pick.forEach(function(t){var k=document.createElement('div');k.className='scr-k';k.textContent=t;k.innerHTML+='<span class="rip"></span>';deck.appendChild(k)});
          var ks=deck.querySelectorAll('.scr-k');
          var i=0;
          function focusNext(){
            if(!on)return;
            for(var j=0;j<ks.length;j++)ks[j].classList.remove('focus');
            if(i<ks.length){
              ks[i].classList.add('focus');
              var rip=ks[i].querySelector('.rip');if(rip){rip.classList.remove('go');void rip.offsetWidth;rip.classList.add('go')}
              cap('TA 翻到第 '+(i+1)+' 张');
              i++;later(focusNext,lowQ?620:480);
            }else{
              var ch=Math.floor(Math.random()*ks.length);
              for(var j2=0;j2<ks.length;j2++)ks[j2].classList.remove('focus');
              ks[ch].classList.add('pick');
              cap('TA 选中了这张');
              glow();
              var txt=pick[ch];
              later(function(){
                cap('TA 正在打字…');
                typeText(txt,function(){
                  flashSend();flyDot();
                  bubble('r',txt);
                  cap('已发出 · '+(lowQ?'省流模式':'高清 720p'));
                  later(runCycle,1900);
                });
              },520);
            }
          }
          later(focusNext,360);
        },520);
      },420);
    },300);
  }
  function place(){
    var c=$('scr-card');if(!c)return;
    var pos=null;try{pos=JSON.parse(localStorage.getItem('e11.scr.pos')||'null')}catch(e){}
    var w=c.offsetWidth||206,h=c.offsetHeight||400;
    var maxX=Math.max(6,window.innerWidth-w-8),maxY=Math.max(8,window.innerHeight-h-10);
    var x,y;
    if(pos&&isFinite(pos.x)&&isFinite(pos.y)){x=Math.min(Math.max(2,pos.x),maxX);y=Math.min(Math.max(2,pos.y),maxY)}
    else{x=window.innerWidth-w-10;y=Math.max(60,window.innerHeight-h-96)}
    c.style.left=x+'px';c.style.top=y+'px';
    syncTools();
  }
  function syncTools(){
    var c=$('scr-card'),t=$('scr-tools');if(!c||!t)return;
    var r=c.getBoundingClientRect();
    t.style.left=Math.max(4,Math.min(r.left,window.innerWidth-150))+'px';
    t.style.top=Math.min(r.bottom+6,window.innerHeight-30)+'px';
  }
  function syncHead(){
    try{
      var av=document.getElementById('top-avatar-partner');
      var src=av?(av.tagName==='IMG'?av.src:(av.querySelector('img')||{}).src||''):'';
      var nm=(document.getElementById('top-name')||{}).textContent||'TA';
      var im=$('scr-av');if(im){im.style.display=src?'':'none';if(src)im.src=src}
      var n=$('scr-nm');if(n)n.textContent=(nm.trim()||'TA');
    }catch(e){}
  }
  function tick(){
    if(!on)return;
    var s=Math.floor((Date.now()-t0)/1000),m=Math.floor(s/60),r=s%60;
    var el=$('scr-livetxt');if(el)el.textContent='LIVE '+(m<10?'0':'')+m+':'+(r<10?'0':'')+r;
    var ck=$('scr-clock');if(ck){var d=new Date();ck.textContent=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
    syncTools();
    var blocked=false;
    try{blocked=!!(document.querySelector('#plus-overlay.show')||document.querySelector('.overlay.show')||document.querySelector('#emoji-panel.open')||document.querySelector('#view-tongpin.open'))}catch(e){}
    var c=$('scr-card'),t=$('scr-tools');
    if(c)c.style.visibility=blocked?'hidden':'';
    if(t)t.style.visibility=blocked?'hidden':'';
  }
  function bindDrag(){
    var c=$('scr-card');if(!c||c.__d)return;c.__d=1;
    var sx=0,sy=0,ox=0,oy=0,down=false,moved=false;
    c.addEventListener('pointerdown',function(e){
      if(big||e.target.closest('#scr-x,button'))return;
      down=true;moved=false;sx=e.clientX;sy=e.clientY;ox=parseFloat(c.style.left||'0');oy=parseFloat(c.style.top||'0');
    });
    c.addEventListener('pointermove',function(e){
      if(!down)return;
      var dx=e.clientX-sx,dy=e.clientY-sy;
      if(!moved&&Math.abs(dx)+Math.abs(dy)<6)return;
      if(!moved){moved=true;c.classList.add('drag')}
      var w=c.offsetWidth,h=c.offsetHeight;
      c.style.left=Math.min(Math.max(2,ox+dx),window.innerWidth-w-4)+'px';
      c.style.top=Math.min(Math.max(2,oy+dy),window.innerHeight-h-4)+'px';
      syncTools();
    });
    function up(){
      if(!down)return;down=false;
      if(moved){
        c.classList.remove('drag');
        try{localStorage.setItem('e11.scr.pos',JSON.stringify({x:parseFloat(c.style.left||'0'),y:parseFloat(c.style.top||'0')}))}catch(e){}
      }else if(!big){toggleBig(true)}
      moved=false;
    }
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  }
  function toggleBig(v){
    var c=$('scr-card'),t=$('scr-tools');if(!c)return;
    big=(v===undefined)?!big:!!v;
    c.classList.toggle('big',big);
    if(!big){place()}
    setTimeout(syncTools,360);
  }
  function openShare(){
    var c=$('scr-card'),t=$('scr-tools');if(!c)return;
    on=true;paused=false;big=false;c.classList.add('on');c.setAttribute('aria-hidden','false');
    t.classList.add('on');
    syncHead();place();bindDrag();
    var b=body();if(b)b.innerHTML='';
    $('scr-deck').innerHTML='';setTyping('');
    cap('正在连接 TA 的屏幕…');
    t0=Date.now();if(clock)clearInterval(clock);clock=setInterval(tick,900);
    lastSig='';lastSide='';
    mirror();
    later(runCycle,700);
    setInterval(function(){if(on)mirror()},900);
  }
  function closeShare(){
    on=false;clearT();
    if(clock){clearInterval(clock);clock=null}
    var c=$('scr-card'),t=$('scr-tools');
    if(c){c.classList.remove('on','big');c.setAttribute('aria-hidden','true')}
    if(t)t.classList.remove('on');
    try{if(typeof toast==='function')toast('屏幕共享已结束')}catch(e){}
    try{if(typeof pushMsg==='function'&&typeof __appendChatMsg==='function'){__appendChatMsg(pushMsg('sys','sys','屏幕共享已结束'))}}catch(e){}
  }
  window.__openScreenShare=openShare;window.__closeScreenShare=closeShare;
  function bind(){
    var grid=document.querySelector('#plus-sheet .plus-grid');
    if(grid&&!document.getElementById('plus-screen')){
      var b=document.createElement('button');b.className='plus-item';b.id='plus-screen';
      b.innerHTML='<span class="pi-ic"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="2.2"/><path d="M8.5 21h7M12 17v4"/><path d="M9.6 10.6 12 8.2l2.4 2.4M12 8.2v5"/></svg></span><span class="pi-lab">屏幕共享</span>';
      var anchor=document.getElementById('plus-settings')||grid.lastElementChild;
      if(anchor)grid.insertBefore(b,anchor);else grid.appendChild(b);
      b.addEventListener('click',function(){
        try{if(typeof closePlus==='function')closePlus()}catch(e){}
        try{var o=document.getElementById('plus-overlay');if(o)o.classList.remove('show')}catch(e){}
        setTimeout(openShare,180);
      });
    }
    var x=$('scr-x'),p=$('scr-pause'),q=$('scr-q');
    if(x&&!x.__b){x.__b=1;x.addEventListener('click',function(e){e.stopPropagation();closeShare()})}
    if(p&&!p.__b){p.__b=1;p.addEventListener('click',function(e){e.stopPropagation();paused=!paused;p.classList.toggle('on2',paused);p.textContent=paused?'继续':'暂停';cap(paused?'画面已暂停（TA 那边还在动）':'继续共享中')})}
    if(q&&!q.__b){q.__b=1;q.addEventListener('click',function(e){e.stopPropagation();lowQ=!lowQ;q.classList.toggle('on2',lowQ);q.textContent=lowQ?'省流':'720p';$('scr-screen').classList.toggle('low',lowQ);cap(lowQ?'已切到省流画质':'已切回高清 720p')})}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){bind();setTimeout(bind,900)});
  else{bind();setTimeout(bind,900)}
  document.addEventListener('keydown',function(e){if(on&&e.key==='Escape')closeShare()});
})();
