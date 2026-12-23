
(function(){
  var K_MOOD='e11.ui.moodTag.v1', K_KAO='e11.ui.kaoFace.v1', K_KAOCARD='e11.ui.kaoCard.v1', K_KAOLIST='e11.kao.cards.v1', IKEY='e11.dailyimg.v1';
  function get(k,d){try{var v=localStorage.getItem(k);return v===null?d:v==='1'}catch(e){return d}}
  function setv(k,v){try{localStorage.setItem(k,v?'1':'0')}catch(e){}}
  function hash(str){var h=0;for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;return h}
  function dayIndex(){var d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
  function dayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  function stateObj(){
    /* r291：状态已经搬到 privateChat / IndexedDB，e11.core.v1 是老键（现在常是空的），
       以前只读老键 → 今日字卡永远"今天还没有字卡"，点进卡片页才靠 DOM 兜回来 */
    try{ if(window.__e11StateGet){var v=window.__e11StateGet(); if(v&&typeof v==='object'&&(v.cards||v.groups||v.messages))return v} }catch(e){}
    try{var p=JSON.parse(localStorage.getItem('privateChat')||'null');if(p&&p.state&&typeof p.state==='object')return p.state}catch(e){}
    try{return JSON.parse(localStorage.getItem('e11.core.v1')||'{}')||{}}catch(e){return {}}}
  function stGet(){
    try{ if(window.__e11StateGet){var v=window.__e11StateGet(); if(v&&typeof v==='object')return v} }catch(e){}
    return stateObj();
  }

  /* ===== 今日字卡 ===== */
  function chatCards(){
    var out=[],sn=stGet();
    (sn.cards||[]).forEach(function(c){
      if(!c||c.disabled)return; if((c.kind||'chat')!=='chat')return;
      var t=String(c.text||'').trim(); if(t)out.push(t);
    });
    if(out.length)return out;
    try{var a=window.__allCardsNow&&window.__allCardsNow();
      if(a&&a.length)a.forEach(function(c){var t=String((c&&c.text)||'').trim();if(t)out.push(t)});}catch(e){}
    if(out.length)return out;
    try{var nodes=document.querySelectorAll('#view-cards .ck-list .ck-card, #view-cards .ck-list [data-cid]');
      for(var i=0;i<nodes.length;i++){var tx=(nodes[i].textContent||'').trim();if(tx)out.push(tx)}}catch(e){}
    return out;
  }
  function pick(){
    /* r263: 今日字卡＝先按天随机挑一个分组，再在这个分组里随机抽 3 句 */
    var sn=stGet();
    var cards=(sn.cards||[]).filter(function(c){
      return c && !c.disabled && (c.kind||'chat')==='chat' && String(c.text||'').trim();
    });
    var groups=(sn.groups||[]).filter(function(g){
      return g && g.id && !g.disabled && (g.kind||'chat')==='chat';
    });
    var seed=dayIndex();
    var poolCards=cards;
    if(groups.length&&cards.length){
      var usable=groups.filter(function(g){
        return cards.some(function(c){return String(c.groupId)===String(g.id)});
      });
      if(usable.length){
        var gi=((seed%usable.length)+usable.length)%usable.length;
        var gid=String(usable[gi].id);
        var inG=cards.filter(function(c){return String(c.groupId)===gid});
        if(inG.length) poolCards=inG;
      }
    }
    var pool=poolCards.map(function(c){return String(c.text).trim()});
    if(!pool.length) pool=chatCards();
    if(!pool.length) return [];
    var n=pool.length,res=[],used={};
    for(var i=0;i<3&&i<n;i++){
      var idx=((seed*13+i*7+i*i)%n+n)%n,guard=0;
      while(used[idx]&&guard<n){idx=(idx+1)%n;guard++}
      if(used[idx])break; used[idx]=1; res.push(pool[idx]);
    }
    return res;
  }
  function partnerName(){
    var e=document.getElementById('top-name-partner'),t=e?e.textContent.trim():'';
    if(!t){var c=document.getElementById('cp2-name-pn');t=c?c.textContent.trim():''}
    return t||'对方';
  }
  function partnerAv(){
    var s=stGet();
    if(s.profile){var pf=s.profile;if(pf.cpPartnerAvatar)return pf.cpPartnerAvatar;if(pf.partnerAvatar)return pf.partnerAvatar}
    if(s.partner&&s.partner.avatar)return s.partner.avatar;
    var img=document.getElementById('cp2-chat-partner-av');
    if(img&&img.getAttribute('src'))return img.getAttribute('src');
    var a=document.getElementById('top-avatar-partner');
    if(a){var bg=getComputedStyle(a).backgroundImage;if(bg&&bg!=='none'){var m=bg.match(/url\("?(.*?)"?\)/);if(m)return m[1]}}
    return '';
  }
  var __dSig='';
  function renderDaily(){
    var box=document.getElementById('cx3-daily'); if(!box)return;
    var items=pick();
    /* r292：以前 1.6s 一次无条件重写 innerHTML + 图片，节点反复重建会卡顿。
       内容没变就直接跳过（换天/换图/换名字时签名会变）。*/
    var _src0=''; try{_src0=localStorage.getItem(IKEY)||''}catch(e){}
    var _sig=items.join('\u0001')+'|'+_src0.length+'|'+(box.getAttribute('data-boot')||'');
    if(_sig===__dSig && document.getElementById('cx3d-q') && document.getElementById('cx3d-q').textContent) return;
    __dSig=_sig;
    box.style.display='';
    var q=document.getElementById('cx3d-q'), list=document.getElementById('cx3d-list');
    if(q){q.textContent=items.length?('\u201c'+items[0]+'\u201d'):'今天还没有字卡';
      q.style.opacity=items.length?'':'0.42'; q.style.fontWeight=items.length?'':'500'}
    if(list){
      var html='';
      for(var i=1;i<items.length;i++)html+='<span class="cx3d-li">'+items[i].replace(/[<>&]/g,function(m){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[m]})+'</span>';
      list.innerHTML=html;
      list.style.display=html?'':'none';
    }
    var nm=document.getElementById('cx3d-nm'),uid=document.getElementById('cx3d-uid');
    var snn=stGet(), pf=snn.profile||{};
    var n=pf.partnerMpName||(snn.partner&&snn.partner.name)||partnerName();
    var hd=pf.partnerHandle||'';
    if(nm&&nm.textContent!==n)nm.textContent=n;
    if(uid){var tx=hd?('@'+String(hd).replace(/^@/,'')):'';if(uid.textContent!==tx)uid.textContent=tx}
    __dSig=_sig+'|'+n+'|'+hd+'|'+(localStorage.getItem(IKEY)||'').length;
    var img=document.getElementById('cx3d-img');
    var src=''; try{src=localStorage.getItem(IKEY)||''}catch(e){}
    if(!src)src=partnerAv();
    if(img){ if(src){img.src=src;img.style.display=''} else img.style.display='none' }
  }
  var __dailyTop=null, __dailyBest=9999, __dailyT0=0;
  function dailyCand(host){
    var base=0;
    ['cp2-block-chat','cp2-block-couple','cp2-block-stats'].forEach(function(id){
      var el=document.getElementById(id);
      if(!el||getComputedStyle(el).display==='none'||!el.offsetHeight)return;
      var bt=el.offsetTop+el.offsetHeight;
      if(bt>base)base=bt;
    });
    return Math.round(base+14)||0;
  }
  function placeDaily(){
    var d=document.getElementById('cx3-daily'), f=document.getElementById('cx3d-file');
    var host=document.getElementById('cp2-inner');
    if(!d||!host)return;
    if(!host.contains(d)){ host.appendChild(d); if(f)host.appendChild(f); }
    if(!d.classList.contains('cx3d-inpage'))d.classList.add('cx3d-inpage');
    if(d.style.display==='none')d.style.display='';
    if(host.getBoundingClientRect().width<340){ d.style.visibility=''; return; }
    var cand=dailyCand(host);
    /* r311：以前拿不到候选位置就 visibility:hidden，表现就是“今日字卡退出就没了，
       要点一下才冒出来”。现在宁可放在一个保底位置，也不再藏起来。 */
    if(!cand){
      d.style.visibility='';
      if(!d.style.top||d.style.top==='')d.style.top='300px';
      return;
    }
    d.style.visibility='';
    if(d.style.top!==cand+'px')d.style.top=cand+'px';
    try{
      var pm=document.getElementById('cp2-block-photo')||document.getElementById('cp2-photo-main');
      if(pm){
        var hr=host.getBoundingClientRect(), mr=pm.getBoundingClientRect();
        var right=mr.right;
        var w=Math.round(right-mr.left), l=Math.round(mr.left-hr.left);
        if(w>80){
          d.style.maxWidth='none'; d.style.right='auto';
          if(d.style.left!==l+'px')d.style.left=l+'px';
          if(d.style.width!==w+'px')d.style.width=w+'px';
        }
      }
    }catch(e){}
    var need=cand+(d.offsetHeight||114)+28;
    if(host.offsetHeight<need)host.style.minHeight=need+'px';
  }
  setInterval(function(){
    try{
      var d=document.getElementById('cx3-daily');
      var m=document.getElementById('view-me'), c=document.getElementById('view-couple');
      var open=(m&&m.classList.contains('open'))||(c&&c.classList.contains('open'));
      /* r297：被 visibility:hidden 藏起来的元素仍有宽度，只看 offsetWidth 永远不重排，
         所以“退出再进字卡就没了，点一下才回来”。这里把隐藏态也算成需要重排。 */
      var hidden=(d&&(d.offsetWidth===0||d.style.visibility==='hidden'));
      if(open||hidden)placeDaily();
    }catch(e){}
  }, 700);
  /* 切到情侣页的那一下立刻摆一次，不用等定时器 */
  try{
    var _sv=window.showView;
    if(typeof _sv==='function'&&!_sv.__dc291){
      var _sv2=function(v){var r=_sv.apply(this,arguments); if(v==='view-couple'){setTimeout(placeDaily,30);setTimeout(placeDaily,220);setTimeout(function(){try{renderDaily()}catch(e){}},260)} return r};
      _sv2.__dc291=1; window.showView=_sv2;
    }
  }catch(e){}
  /* 让隐藏的 file input 正好盖住照片，点击即原生选择图片（iOS/安卓都稳） */
  function syncDailyInput(){
    try{
      var f=document.getElementById('cx3d-file'), c=document.getElementById('cx3d-cover');
      var d=document.getElementById('cx3-daily');
      if(!f||!c||!d||!d.isConnected){ if(f)f.style.display='none'; return }
      if(f.parentNode!==document.body){ try{document.body.appendChild(f)}catch(e){} }
      var vm=document.getElementById('view-me');
      var open=!!(vm&&vm.classList.contains('open'));
      var r=c.getBoundingClientRect();
      var visible=open&&r.width>8&&r.height>8&&r.bottom>0&&r.top<window.innerHeight&&r.right>0&&r.left<window.innerWidth;
      if(!visible){ f.style.display='none'; return }
      f.style.display='block';
      f.style.left=Math.round(r.left)+'px';
      f.style.top=Math.round(r.top)+'px';
      f.style.width=Math.round(r.width)+'px';
      f.style.height=Math.round(r.height)+'px';
    }catch(e){}
  }
  setInterval(syncDailyInput,500);
  window.addEventListener('scroll',function(){try{syncDailyInput()}catch(e){}},{passive:true});

  function bindDaily(){
    var box=document.getElementById('cx3-daily'); if(!box||box.__b)return; box.__b=1;
    var __lastPick=0;
    function pickDailyFile(){
      var now=Date.now(); if(now-__lastPick<600)return; __lastPick=now;
      var f=document.getElementById('cx3d-file'); if(f)f.click();
    }
    var cov=document.getElementById('cx3d-cover');
    if(cov&&!cov.__b){ cov.__b=1;
      cov.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); pickDailyFile(); });
    }
    box.addEventListener('click',function(e){
      if(e.target.closest('#cx3d-cover')){ e.preventDefault(); e.stopPropagation();
        pickDailyFile(); return; }
      try{ if(window.showView) window.showView('view-cards'); }catch(err){}
    });
    var f=document.getElementById('cx3d-file');
    if(f)f.addEventListener('change',function(){
      var file=f.files&&f.files[0]; if(!file)return;
      var rd=new FileReader();
      rd.onload=function(){
        var data=String(rd.result||'');
        var done=function(u){try{localStorage.setItem(IKEY,u)}catch(e){} renderDaily();};
        if(window.__e11CompressDataURL){try{window.__e11CompressDataURL(data).then(done).catch(function(){done(data)});return}catch(e){}}
        done(data);
      };
      rd.readAsDataURL(file); f.value='';
    });
  }

  /* ===== 心情标签 ===== */
  var MOODS=['平静','走神','发呆','在忙','在听','在等','刚醒','困了','有点累','没睡好',
    '安静','还好','有点闷','有点烦','心软了','嘴硬','服软','心虚','犹豫','在想',
    '嗯','好','行','随便','想说话','不想说','有点酸','放松','清醒','满意','认真'];
  function moodHash(str){var h=2166136261>>>0;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
  function moodOf(text,id,prev){
    var t=String(text||'');
    var R=[
      [/晚安|睡吧|睡了|早点睡|熬夜|困/, '困了'],
      [/小心|注意安全|照顾好|别累着|多穿|吃点|喝点/, '心软了'],
      [/忙|开会|加班|在弄|赶|晚点回/, '在忙'],
      [/到家|路上|等你|等我|马上到/, '在等'],
      [/想你|想我|惦记|念你/, '在想'],
      [/哈哈|笑死|😂|🤣|好笑/, '放松'],
      [/对不起|抱歉|不好意思|我错/, '心虚'],
      [/算了|随便|不用|不必|没事/, '嘴硬'],
      [/累|困死|撑不住|没力气/, '有点累'],
      [/烦|郁闷|难受|不爽|憋/, '有点烦'],
      [/发呆|愣|走神|放空/, '走神'],
      [/在听|听着|你说|讲吧/, '在听'],
      [/嗯|哦|噢|好吧/, '嗯'],
      [/好的|行|可以|没问题|收到/, '好'],
      [/吗|呢|？|\?/, '认真']
    ];
    for(var i=0;i<R.length;i++){ if(R[i][0].test(t)) return R[i][1]; }
    var n=moodHash(String(id||t))%MOODS.length, m=MOODS[n];
    if(m===prev)m=MOODS[(n+1)%MOODS.length];
    return m;
  }
  function paintMood(){
    try{
      var old=document.querySelectorAll('#msglist .msg-mood');
      for(var k=0;k<old.length;k++){old[k].parentNode&&old[k].parentNode.removeChild(old[k])}
    }catch(e){}
  }

  /* ===== 对方消息的已读/未读（与「已读回执」同一开关） ===== */
  var READ_SEEN_AT = {};
  function paintReadPartner(){
    try{
      var st = (typeof state!=='undefined'&&state)?state:null;
      var on = !!(st&&st.settings&&st.settings.readReceipt);
      var rows = document.querySelectorAll('#msglist .msg-row.partner');
      var now = Date.now();
      for(var i=0;i<rows.length;i++){
        var row=rows[i], id=row.getAttribute('data-id'); if(!id) continue;
        var tEl=row.querySelector('.msg-time'); if(!tEl) continue;
        var sp=tEl.querySelector('.msg-read-p');
        var m=null; try{ m=msgById(id) }catch(e){}
        var want='';
        if(on&&m&&m.from==='partner'){
          if(m.seen){
            if(!READ_SEEN_AT[id]) READ_SEEN_AT[id]=now;
            /* 刚变成已读的消息留 1.1 秒「已送达」再翻，能看见状态变化 */
            want = (now - READ_SEEN_AT[id] > 1100) ? '已读' : '已送达';
          }else{
            want='已送达';
          }
        }
        if(!want){ if(sp&&sp.parentNode) sp.parentNode.removeChild(sp); continue; }
        if(!sp){
          sp=document.createElement('span');
          sp.className='msg-read-p';
          sp.style.cssText='font-size:10px;opacity:.9;white-space:nowrap;';
          tEl.insertBefore(sp,tEl.firstChild);
        }
        if(sp.textContent!==want) sp.textContent=want;
        sp.style.opacity = (want==='已读') ? '.85' : '.45';
      }
    }catch(e){}
  }
  setInterval(paintReadPartner, 600);
  try{ document.addEventListener('DOMContentLoaded', function(){ setTimeout(paintReadPartner,1200) }); }catch(e){}

  /* ===== 设置面板 ===== */
  function injectSettings(){
    if(document.getElementById('cx3-set-group'))return;
    var pages=document.querySelectorAll('#set-pages .set-page');
    var host=pages&&pages[1]; if(!host)return;
    var wrap=document.createElement('div');
    wrap.id='cx3-set-group';
    wrap.innerHTML=
      '<div class="set-sec-title">小细节</div>'+
      '<div class="set-group">'+
        '<div class="set-row"><span class="set-label">头像颜文字<div class="set-sub">对方有 5% 的几率发一张头像颜文字字卡</div></span>'+
          '<button class="switch" type="button" id="cx3-sw-kao"></button></div>'+
        '<div class="set-row"><span class="set-label">头像颜文字分类<div class="set-sub">字卡板块里显示「头像颜文字」这一栏</div></span>'+
          '<button class="switch" type="button" id="cx3-sw-kaocard"></button></div>'+
      '</div>';
    host.appendChild(wrap);
    function bindSw(id,key,after){
      var b=document.getElementById(id); if(!b)return;
      function paint(){ b.classList.toggle('on',!!get(key,true)); }
      paint();
      b.addEventListener('click',function(e){
        e.preventDefault(); e.stopPropagation();
        var nv=!get(key,true); setv(key,nv); paint();
        try{ after&&after(nv) }catch(err){}
      });
    }
    bindSw('cx3-sw-mood',K_MOOD,function(v){
      if(!v)document.querySelectorAll('#msglist .msg-mood').forEach(function(n){n.remove()});
    });
    bindSw('cx3-sw-kao',K_KAO,null);
    bindSw('cx3-sw-kaocard',K_KAOCARD,function(){ try{syncKao()}catch(e){} });
  }
  /* ===== 头像颜文字字卡 ===== */
  var KAOS=['( ˘ ³˘)','(๑•́ ₃ •̀๑)','( • ̀ω•́ )','(๑>؂<๑)','( ˘ω˘ )','( ´ ▽ ` )','(つ≧▽≦)つ','(๑˃̵ᴗ˂̵)','( ˶‾᷄ ⁻̫ ‾᷅˵ )','(๑´ㅂ`๑)','( ・∇・)','( ˃̶᷄︿˂̶᷅ )','(๑•̀ㅂ•́)و✧','( ˘ ³˘)♥','(ღ˘⌣˘ღ)','( ˃̶͈ ˂̶͈ )','(๑ơ ₃ ơ)♥','( ˶ᵔ ᵕ ᵔ˶ )','( ˘ ³˘)～☆','(๑˘︶˘๑)','( ˙꒳˙ )','( ˶ˆ ᗜ ˆ˵ )','( •́ㅂ•̀ )','(๑>ᴗ<๑)','( ˘ ³˘)づ♡','( ˶ᵔ ᵕ ᵔ˶ )','(｡•́︿•̀｡)','( ˃ ᵕ ˂ )','(๑ᵔ⤙ᵔ๑)','( ˶>⤙<˶ )','( • ̀ω•́ )✧','( ˘ ³˘)♡','(๑˃̵ᴗ˂̵)و','( ˶ᵔᵕᵔ˶ )♡','(つ´ω`)つ','( ˘ω˘ )zzZ','(๑´ω`๑)','( ˃̶᷄ 〰 ˂̶᷅ )','( ˶ᵔ ᵕ ᵔ˶ )♡','(๑•̀ㅁ•́๑)✧'];
  function kaoHit(){ if(!get(K_KAO,true))return false; return (hash(dayKey()+'|kao')%100)<5 }
  function loadKao(){try{var a=JSON.parse(localStorage.getItem(K_KAOLIST)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
  function saveKao(a){try{localStorage.setItem(K_KAOLIST,JSON.stringify(a.slice(-60)))}catch(e){}}
  
  function renderKao(){
    var box=document.getElementById('cx3-kao-box'); if(!box)return;
    var list=loadKao().slice().reverse(),av=partnerAv(),html='';
    if(!list.length)html='<div class="cx3-kao-empty">对方还没发过颜文字字卡</div>';
    list.forEach(function(x){
      html+='<div class="cx3-kao-item"><img class="cx3-kao-av" src="'+((x.av||av||'').replace(/"/g,'&quot;'))+'" alt="">'+
        '<div><div class="cx3-kao-tx">'+(x.kao||'')+'</div><div class="cx3-kao-meta">'+String(x.day||'').replace(/-/g,'.')+'</div></div></div>';
    });
    box.innerHTML=html;
  }
  window.__cx3RenderKao=renderKao;
  /* ===== 头像颜文字：字卡板块里的一个分类页 ===== */
  function esc(t){return String(t||'').replace(/[<>&"]/g,function(m){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[m]})}
  function kaoRow(){
    if(!get(K_KAOCARD,true)){var r0=document.getElementById('ch-row-kao');if(r0)r0.remove();return}
    var grid=document.querySelector('#view-cards .ch-grid'); if(!grid)return;
    var row=document.getElementById('ch-row-kao');
    if(!row){
      row=document.createElement('button');
      row.className='ch-row'; row.type='button'; row.id='ch-row-kao';
      row.innerHTML='<span class="ch-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.4 14.4c1 1.2 2.2 1.9 3.6 1.9s2.6-.7 3.6-1.9"/></svg></span>'+
        '<span class="ch-tx"><b>头像颜文字</b><em>对方用表情替你说一句</em></span>'+
        '<span class="ch-meta"><b data-kc>0</b><em>张</em></span>'+
        '<span class="ch-arr">›</span>';
      row.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openKao()});
      grid.appendChild(row);
    }
    var n=loadKao().length, c=row.querySelector('[data-kc]');
    if(c&&c.textContent!==(n+' 条'))c.textContent=n+' 条';
  }
  function buildKaoPage(){
    if(document.getElementById('kao-page'))return document.getElementById('kao-page');
    var pg=document.createElement('div'); pg.id='kao-page';
    pg.innerHTML=''+
      '<div class="kp-head"><button class="back-btn" type="button" id="kp-back"><svg class="icon"><use xlink:href="#i-back"/></svg></button>'+
      '<div class="kp-title">头像颜文字</div><span class="kp-count" id="kp-count"></span></div>'+
      '<div class="kp-body">'+
        '<div class="kp-add"><input class="text-input" id="kp-input" placeholder="输入颜文字" maxlength="40">'+
        '<button class="small-btn ghost" type="button" id="kp-preset">预设</button>'+
        '<button class="small-btn ghost" type="button" id="kp-batch">批量</button>'+
        '<button class="small-btn" type="button" id="kp-add-btn">添加</button></div>'+
      '<div class="kp-batch" id="kp-batch-box" style="display:none">'+
        '<textarea id="kp-batch-input" placeholder="一行一条，粘贴进来就能批量加&#10;( ˘ ³˘)&#10;( • ̀ω•́ )"></textarea>'+
        '<div class="kp-batch-foot"><button class="small-btn ghost" type="button" id="kp-batch-cancel">取消</button>'+
        '<button class="small-btn" type="button" id="kp-batch-ok">导入</button></div>'+
      '</div>'+
        '<div class="kp-tip">加进去会出现在聊天顶部的液态玻璃气泡里，对方也有几率每天自动抽一条</div>'+
        '<div class="kp-list" id="kp-list"></div>'+
      '</div>';
    document.body.appendChild(pg);
    pg.querySelector('#kp-back').addEventListener('click',function(){pg.classList.remove('on')});
    var inp=pg.querySelector('#kp-input');
    function addKao(){
      var v=String(inp.value||'').trim(); if(!v)return;
      var list=loadKao();
      list.push({id:'k'+Date.now(),day:dayKey(),kao:v.slice(0,40),av:partnerAv(),by:'me',ts:Date.now()});
      saveKao(list); inp.value=''; paintKaoPage(); kaoRow();
      try{window.__cx3RenderKao&&window.__cx3RenderKao()}catch(e){}
    }
    pg.querySelector('#kp-add-btn').addEventListener('click',addKao);
    var bx=pg.querySelector('#kp-batch-box'), bi=pg.querySelector('#kp-batch-input');
    pg.querySelector('#kp-preset').addEventListener('click',function(){
      var list=loadKao(), has={}; list.forEach(function(x){has[String(x.kao||'').trim()]=1});
      var add=0; KAOS.forEach(function(v){ if(has[v])return; has[v]=1; add++; list.push({id:'p'+Date.now()+add,day:dayKey(),kao:v,av:partnerAv(),by:'partner',ts:Date.now()+add}); });
      if(!add)return; saveKao(list); paintKaoPage(); kaoRow();
    });
    pg.querySelector('#kp-batch').addEventListener('click',function(){ bx.style.display=bx.style.display==='none'?'block':'none'; if(bx.style.display==='block')setTimeout(function(){try{bi.focus()}catch(e){}},60) });
    pg.querySelector('#kp-batch-cancel').addEventListener('click',function(){ bx.style.display='none'; });
    pg.querySelector('#kp-batch-ok').addEventListener('click',function(){
      var lines=String(bi.value||'').split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean);
      if(!lines.length)return;
      var list=loadKao();
      lines.slice(0,80).forEach(function(v,i){
        list.push({id:'k'+(Date.now()+i),day:dayKey(),kao:v.slice(0,40),av:partnerAv(),by:'me',ts:Date.now()+i});
      });
      saveKao(list); bi.value=''; bx.style.display='none'; paintKaoPage(); kaoRow();
    });
    inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();addKao()}});
    return pg;
  }
  function paintKaoPage(){
    var box=document.getElementById('kp-list'); if(!box)return;
    var list=loadKao().slice().reverse(), av=partnerAv(), html='';
    var cnt=document.getElementById('kp-count');
    if(cnt)cnt.textContent=list.length?list.length+' 张':'';
    if(!list.length)html='<div class="kp-empty">还没有颜文字<br><span>上面输入一句，回车就加进来</span></div>';
    list.forEach(function(x){
      html+='<div class="kp-item" data-kid="'+esc(x.id||'')+'">'+
        '<img class="kp-av" src="'+esc(x.av||av||'')+'" alt="">'+
        '<div class="kp-tx"><b>'+esc(x.kao||'')+'</b><em>'+esc(String(x.day||'').replace(/-/g,'.'))+'</em></div>'+
        '<button class="kp-del" type="button" data-del="'+esc(x.id||'')+'">×</button></div>';
    });
    box.innerHTML=html;
    box.querySelectorAll('[data-del]').forEach(function(b){
      b.addEventListener('click',function(e){
        e.stopPropagation();
        var id=b.getAttribute('data-del');
        saveKao(loadKao().filter(function(x){return String(x.id)!==id}));
        paintKaoPage(); kaoRow();
      });
    });
  }
  function openKao(){
    var pg=buildKaoPage(); paintKaoPage(); pg.classList.add('on');
    setTimeout(function(){var i=document.getElementById('kp-input'); if(i&&window.innerWidth>480)i.focus()},260);
  }
  function syncKao(){
    try{kaoRow()}catch(e){}
    var pg=document.getElementById('kao-page');
    if(pg&&pg.classList.contains('on'))try{paintKaoPage()}catch(e){}
  }

  function cx3ViewOn(){
    try{
      if(document.hidden) return false;
      var vc=document.getElementById('view-couple'), vm=document.getElementById('view-me'),
          cs=document.getElementById('cx3-cards')||document.getElementById('cp2-inner');
      if(vc&&vc.classList.contains('open')) return true;
      if(vm&&vm.classList.contains('open')) return true;
      if(cs&&cs.offsetParent!==null) return true;
    }catch(e){}
    return false;
  }
  window.__cx3ViewOn=cx3ViewOn;
  function loop(){
    /* r297：字卡相关视图不可见时整轮跳过，避免后台 1.6s 空转造成卡顿 */
    if(!cx3ViewOn()) return;
    try{placeDaily()}catch(e){}
    try{renderDaily()}catch(e){}
    try{paintMood()}catch(e){}
    try{injectSettings()}catch(e){}
    try{syncKao()}catch(e){}
  }
  function boot(){ placeDaily(); bindDaily(); loop();
    var n=0,t=setInterval(function(){ placeDaily(); if(++n>12)clearInterval(t); },300); setInterval(loop,1600); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot); else boot();
  window.__cx3Loop=loop;
})();
