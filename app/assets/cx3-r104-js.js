
(function(){
  var K_KAO='e11.ui.kaoFace.v1', K_KAOLIST='e11.kao.cards.v1';
  function get(k,d){try{var v=localStorage.getItem(k);return v===null?d:v==='1'}catch(e){return d}}
  function st(){try{return JSON.parse(localStorage.getItem('e11.core.v1')||'{}')||{}}catch(e){return {}}}
  function hash(str){var h=0;for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;return h}
  function dayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  function loadKao(){try{var a=JSON.parse(localStorage.getItem(K_KAOLIST)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
  function saveKao(a){try{localStorage.setItem(K_KAOLIST,JSON.stringify(a.slice(-80)))}catch(e){}}

  /* 1. 今日字卡：空态也显示 + 名字/账号统一 */
  function patchDaily(){ /* 已并入 renderDaily */ }

  /* 2. 颜文字手动添加 */
  function patchKaoAdd(){
    var hd=document.querySelector('#cx3-kao-wrap .cx3-kao-hd');
    if(!hd||hd.querySelector('.cx3-kao-add'))return;
    var b=document.createElement('button');
    b.className='cx3-kao-add'; b.type='button'; b.textContent='＋ 添加';
    b.onclick=function(e){
      e.stopPropagation();
      var v=prompt('输入颜文字，例如 ( ˘ ³˘)','( ˘ ³˘)');
      if(!v)return;
      v=String(v).trim().slice(0,40); if(!v)return;
      var list=loadKao();
      list.push({id:'k'+Date.now(),day:dayKey(),kao:v,av:'',by:'me',ts:Date.now()});
      saveKao(list);
      if(window.__cx3RenderKao)window.__cx3RenderKao();
    };
    hd.appendChild(b);
  }

  /* 3. 头顶液态玻璃气泡（带尾巴，头像隐藏时挂到消息头像） */
  function chatAvatarAnchor(){
    var a=document.getElementById('top-avatar-partner');
    if(a){var r=a.getBoundingClientRect();if(r.width>4&&r.height>4)return a}
    /* 其他主题顶栏头像被隐藏时，绝不再退到聊天记录的头像：在顶栏名字右侧放一个隐形锚点 */
    var pill=document.getElementById('top-name-btn');
    if(pill){
      var pr=pill.getBoundingClientRect();
      if(pr.width>4&&pr.height>4){
        var mk=document.getElementById('cx3-kmark');
        if(!mk){ mk=document.createElement('i'); mk.id='cx3-kmark'; document.body.appendChild(mk) }
        mk.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:'
          +Math.round(Math.min(pr.right+40,window.innerWidth-14))+'px;top:'+Math.round(pr.top+pr.height/2)+'px';
        return mk;
      }
    }
    var tc=document.querySelector('#view-chat .top-center');
    if(tc){var tr=tc.getBoundingClientRect();if(tr.width>4&&tr.height>4)return tc}
    return null;
  }
  function headBubble(){
    var old0=document.getElementById('cx3-head-bubble');
    if(!get(K_KAO,true)){if(old0)old0.remove();return}
    var vc=document.getElementById('view-chat');
    var inChat=!!(vc&&vc.classList.contains('open')&&vc.offsetParent!==null);
    if(!inChat){ if(old0)old0.classList.remove('on'); return }
    var av=chatAvatarAnchor();
    if(!av){ if(old0)old0.classList.remove('on'); return }
    var b=document.getElementById('cx3-head-bubble');
    if(!b){ b=document.createElement('div'); b.id='cx3-head-bubble'; document.body.appendChild(b); }
    var list=loadKao().filter(function(x){return x&&String(x.kao||'').trim()});
    if(!list.length){ b.classList.remove('on'); return }
    /* 按概率出现：每次“节拍”只有 42% 机会冒一条，冒出来停留 7~11 秒，之后安静 9~25 秒 */
    var now=Date.now();
    if(!window.__hb) window.__hb={hideAt:0,nextAt:0,text:''};
    var hb=window.__hb;
    if(hb.text && b.textContent!==hb.text) b.textContent=hb.text;
    var show = now < hb.hideAt;
    /* 随机出现：每 1~3 秒掷一次，九成四会冒；停留 7~12 秒，间隔 1.2~3.4 秒 */
    if(!show && now>=hb.nextAt){
      if(Math.random()<0.94){
        var last=hb.text||'';
        var pool=list.filter(function(x){return x.kao!==last});
        if(!pool.length)pool=list;
        var pk=pool[Math.floor(Math.random()*pool.length)].kao;
        hb.text=pk; b.textContent=pk;
        hb.hideAt=now+7000+Math.random()*5000;
        hb.nextAt=hb.hideAt+1200+Math.random()*2200;
        show=true;
      }else{
        hb.nextAt=now+700+Math.random()*1200;
      }
    }
    if(!show){ b.classList.remove('on'); return }
    var r=av.getBoundingClientRect();
    b.classList.add('on');
    var w=b.offsetWidth||90, h=b.offsetHeight||32;
    var isHead=av.id==='top-avatar-partner'||av.id==='cx3-kmark'||av.id==='top-name-btn';
    if(isHead){
      b.classList.remove('down');
      var left=Math.round(r.right+10), flip=false;
      var trEl=document.querySelector('#view-chat .top-right'), trR=trEl?trEl.getBoundingClientRect():null;
      var lim=(trR&&trR.width>4)?Math.min(window.innerWidth-8,trR.left-8):window.innerWidth-8;
      /* 只做右移收边，绝不翻到名字左侧压字 */
      if(left+w>lim) left=Math.max(6,Math.round(lim-w));
      if(left<6){ left=Math.round((window.innerWidth-w)/2); flip=false }
      b.classList.toggle('flip',flip);
      b.style.left=left+'px';
      b.style.top=Math.round(r.top+r.height/2-h/2)+'px';
    }else{
      /* 头像在消息行里：气泡浮在头像正上方，尾巴朝下 */
      b.classList.remove('flip'); b.classList.add('down');
      var l2=Math.round(Math.max(8,Math.min(r.left-4,window.innerWidth-w-8)));
      var t2=Math.round(r.top-h-9);
      if(t2<8)t2=Math.round(r.bottom+9);
      b.style.left=l2+'px';
      b.style.top=t2+'px';
    }
  }

  function loop(){
    try{patchDaily()}catch(e){}
    try{patchKaoAdd()}catch(e){}
    try{headBubble()}catch(e){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loop); else loop();
  setInterval(loop,1600);
})();
