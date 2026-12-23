
(function(){
  function $(id){return document.getElementById(id)}
  function toast2(m){try{if(typeof toast==='function')return toast(m);}catch(e){}}
  function saveAll(){try{if(typeof save==='function')save()}catch(e){}}
  function rerender(){try{if(typeof renderCards==='function')renderCards()}catch(e){}}
  var K_SNAP='e11.cardsSnap.v1';
  function groupsOf(kind){
    try{return (state.groups||[]).filter(function(g){return g&&String(g.kind||'chat')===String(kind)})}catch(e){return []}
  }
  /* ---------- 按权重抽卡 ---------- */
  function weightOf(c){
    try{var g=(state.groups||[]).filter(function(x){return x&&String(x.id)===String(c.groupId)})[0];
      var w=g?Number(g.w):1;return (isFinite(w)&&w>0)?w:1;
    }catch(e){return 1}
  }
  window.__cx3WeightPick=function(list){
    if(!list||!list.length)return null;
    var total=0,i;
    for(i=0;i<list.length;i++)total+=weightOf(list[i]);
    if(!(total>0))return list[Math.floor(Math.random()*list.length)];
    var r=Math.random()*total,acc=0;
    for(i=0;i<list.length;i++){acc+=weightOf(list[i]);if(r<=acc)return list[i]}
    return list[list.length-1];
  };
  window.__cx3WeightPickN=function(list,n){
    var pool=list.slice(),out=[],pick;
    while(out.length<n&&pool.length){
      pick=window.__cx3WeightPick(pool);if(!pick)break;
      out.push(pick.text);pool.splice(pool.indexOf(pick),1);
    }
    return out;
  };

  /* ---------- 分组管理 ---------- */
  function ensureMask(){
    var m=$('cx3-sheet-mask');
    if(m)return m;
    m=document.createElement('div');m.id='cx3-sheet-mask';
    m.innerHTML='<div class="cx3-sheet" id="cx3-sheet-card"></div>';
    m.addEventListener('click',function(e){if(e.target===m)closeSheet()});
    document.body.appendChild(m);return m;
  }
  function openSheet(html){var m=ensureMask();$('cx3-sheet-card').innerHTML=html;m.classList.add('show')}
  function closeSheet(){var m=$('cx3-sheet-mask');if(m)m.classList.remove('show')}
  function renderGroupSheet(){
    var kind='chat';try{var vc=$('view-cards');var ck=vc&&vc.getAttribute('data-ck');if(ck)kind=ck;else if(typeof cardKindView!=='undefined'&&cardKindView)kind=cardKindView}catch(e){}
    var gs=groupsOf(kind);
    var rows=gs.map(function(g,i){
      var w=Number(g.w);if(!isFinite(w)||w<=0)w=1;
      return '<div class="cx3-grow" data-gid="'+g.id+'">'+
        '<div class="cx3-gname" data-grn="'+g.id+'">'+(g.name||'分组')+'<i>'+(g.disabled?'已屏蔽':'')+'</i></div>'+
        '<div class="cx3-gw"><button data-gw-="'+g.id+'">−</button><span data-gwv="'+g.id+'">'+w.toFixed(1)+'</span><button data-gw+="'+g.id+'">+</button></div>'+
        '<button class="cx3-gbtn" data-gup="'+g.id+'" '+(i===0?'disabled':'')+'>↑</button>'+
        '<button class="cx3-gbtn" data-gdn="'+g.id+'" '+(i===gs.length-1?'disabled':'')+'>↓</button>'+
      '</div>';
    }).join('')||'<div class="cx3-sempty">这个分类还没有分组</div>';
    openSheet('<div class="cx3-sh-hd"><span>分组管理</span><button id="cx3-gm-done">完成</button></div>'+
      '<div class="cx3-sh-bd">'+rows+'</div>'+
      '<div class="cx3-sh-ft">权重决定抽卡概率：1 为正常，2 就是出现频率翻倍；改名点分组名即可。</div>');
    $('cx3-gm-done').addEventListener('click',closeSheet);
    var body=document.querySelector('#cx3-sheet-card .cx3-sh-bd');
    body.addEventListener('click',function(e){
      var t=e.target.closest('[data-grn],[data-gw-],[data-gw+],[data-gup],[data-gdn]');
      if(!t)return;
      var gid=t.getAttribute('data-grn')||t.getAttribute('data-gw-')||t.getAttribute('data-gw+')||t.getAttribute('data-gup')||t.getAttribute('data-gdn');
      var g=(state.groups||[]).filter(function(x){return String(x.id)===String(gid)})[0];
      if(!g)return;
      if(t.hasAttribute('data-grn')){
        try{
          if(typeof miniInput==='function')miniInput('分组改名','输入新的分组名称',g.name||'',function(v){
            v=(v||'').trim();if(!v)return false;
            g.name=v;saveAll();renderGroupSheet();rerender();return true;
          });
        }catch(err){}
        return;
      }
      if(t.hasAttribute('data-gw-')||t.hasAttribute('data-gw+')){
        var w=Number(g.w);if(!isFinite(w)||w<=0)w=1;
        w=t.hasAttribute('data-gw+')?w+0.5:w-0.5;
        w=Math.min(5,Math.max(0.5,Math.round(w*10)/10));
        g.w=w;saveAll();
        var span=document.querySelector('[data-gwv="'+gid+'"]');if(span)span.textContent=w.toFixed(1);
        return;
      }
      var gs2=groupsOf(g.kind||kind);
      var idx=gs2.indexOf(g);
      var swap=t.hasAttribute('data-gup')?idx-1:idx+1;
      if(swap<0||swap>=gs2.length)return;
      var arr=state.groups, a=arr.indexOf(g), b=arr.indexOf(gs2[swap]);
      if(a<0||b<0)return;
      arr[a]=gs2[swap];arr[b]=g;
      saveAll();renderGroupSheet();rerender();
    });
  }

  /* ---------- 快照 ---------- */
  function slim(){
    var cards=(state.cards||[]).map(function(c){return {id:c.id,kind:c.kind,groupId:c.groupId,text:c.text,disabled:!!c.disabled,ts:c.ts}});
    var groups=(state.groups||[]).map(function(g){return {id:g.id,name:g.name,kind:g.kind,disabled:!!g.disabled,w:Number(g.w)||1}});
    return {cards:cards,groups:groups};
  }
  function snapSig(o){return (o.cards.length)+'|'+(o.groups.length)+'|'+(o.cards[o.cards.length-1]&&o.cards[o.cards.length-1].id||'')}
  function loadSnaps(){try{var a=JSON.parse(localStorage.getItem(K_SNAP)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
  function saveSnaps(a){try{localStorage.setItem(K_SNAP,JSON.stringify(a.slice(-7)))}catch(e){}}
  function addSnap(force){
    try{
      var cur=slim(),sig=snapSig(cur);
      if(!cur.cards.length)return false;
      var list=loadSnaps();
      var day=new Date();var dk=day.getFullYear()+'-'+(day.getMonth()+1)+'-'+day.getDate();
      var last=list[list.length-1];
      if(last&&last.day===dk&&!force){
        if(last.sig===sig)return false;
        last.ts=Date.now();last.sig=sig;last.cards=cur.cards;last.groups=cur.groups;
      }else{
        list.push({ts:Date.now(),day:dk,sig:sig,cards:cur.cards,groups:cur.groups});
      }
      saveSnaps(list);return true;
    }catch(e){return false}
  }
  window.__cx3Snap=addSnap;
  function fmt(t){var d=new Date(t);function p(n){return (n<10?'0':'')+n}return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}
  function renderSnapSheet(){
    var list=loadSnaps().slice().reverse();
    var rows=list.map(function(s,i){
      var idx=list.length-1-i;
      return '<div class="cx3-srow" data-si="'+idx+'"><div class="cx3-smeta"><div class="cx3-stitle">'+fmt(s.ts)+'</div>'+
      '<div class="cx3-ssub">'+(s.cards?s.cards.length:0)+' 张字卡 · '+(s.groups?s.groups.length:0)+' 个分组</div></div>'+
      '<button class="cx3-smini" data-srestore="'+idx+'">恢复</button>'+
      '<button class="cx3-smini danger" data-sdel="'+idx+'">删</button></div>';
    }).join('')||'<div class="cx3-sempty">还没有快照，点下面「立即备份」</div>';
    openSheet('<div class="cx3-sh-hd"><span>卡库快照</span><button id="cx3-sn-done">完成</button></div>'+
      '<div class="cx3-sh-bd">'+rows+'</div>'+
      '<div class="cx3-sh-ft"><div style="display:flex;gap:8px;margin-bottom:8px;">'+
      '<button class="cx3-smini" id="cx3-sn-now" style="flex:1">立即备份</button>'+
      '<button class="cx3-smini" id="cx3-sn-exp" style="flex:1">导出 JSON</button></div>'+
      '每天自动留一份，最多保留 7 份；恢复会覆盖当前卡库。</div>');
    $('cx3-sn-done').addEventListener('click',closeSheet);
    $('cx3-sn-now').addEventListener('click',function(){
      var ok=addSnap(true);
      toast2(ok?'已备份当前卡库':'没有字卡可备份');
      renderSnapSheet();
    });
    $('cx3-sn-exp').addEventListener('click',function(){
      try{
        var data={app:'Elevenx11',exportedAt:new Date().toISOString(),cards:state.cards,groups:state.groups};
        var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
        var a=document.createElement('a');var d=new Date();
        function p(n){return (n<10?'0':'')+n}
        a.download='eleven-cards-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+'.json';
        a.href=URL.createObjectURL(blob);document.body.appendChild(a);a.click();
        setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
        toast2('已导出 JSON');
      }catch(e){toast2('导出失败')}
    });
    document.querySelector('#cx3-sheet-card .cx3-sh-bd').addEventListener('click',function(e){
      var r=e.target.closest('[data-srestore],[data-sdel]');if(!r)return;
      var list2=loadSnaps();
      if(r.hasAttribute('data-srestore')){
        var i=Number(r.getAttribute('data-srestore'));var s=list2[i];if(!s)return;
        try{
          var run=function(){
            state.cards=(s.cards||[]).map(function(c){return c});
            state.groups=(s.groups||[]).map(function(g){return g});
            saveAll();rerender();closeSheet();toast2('已恢复到 '+fmt(s.ts));
          };
          if(typeof __iosConfirm==='function'){__iosConfirm('恢复这份快照？当前卡库会被覆盖').then(function(ok){if(ok)run()})}
          else run();
        }catch(err){}
        return;
      }
      var j=Number(r.getAttribute('data-sdel'));if(isNaN(j))return;
      list2.splice(j,1);saveSnaps(list2);renderSnapSheet();
    });
  }

  /* ---------- 工具栏注入 ---------- */
  function injectTools(){
    var hub=$('card-hub');if(!hub||hub.querySelector('#cx3-ctools'))return;
    var bar=document.createElement('div');bar.className='cx3-hub-tools';bar.id='cx3-ctools';
    bar.innerHTML='<button type="button" id="cx3-t-snap">卡库快照</button><button type="button" id="cx3-t-grp">分组权重</button>';
    var note=hub.querySelector('.ch-note');
    if(note)hub.insertBefore(bar,note);else hub.appendChild(bar);
    $('cx3-t-snap').addEventListener('click',renderSnapSheet);
    $('cx3-t-grp').addEventListener('click',renderGroupSheet);
  }

  /* ---------- 批量启用/停用 ---------- */
  function injectBatch(){
    var bar=$('card-sel-bar');if(!bar||$('btn-card-enable'))return;
    var mk=function(id,label,val){
      var b=document.createElement('button');b.className='small-btn ghost';b.id=id;b.textContent=label;
      b.addEventListener('click',function(){
        try{
          if(!cardSel||!cardSel.size)return toast2('请先勾选字卡');
          var n=0;state.cards.forEach(function(c){if(cardSel.has(c.id)&&!!c.disabled!==val){c.disabled=val;n++}});
          saveAll();rerender();toast2((val?'已停用 ':'已启用 ')+n+' 条');
        }catch(e){}
      });
      return b;
    };
    var anchor=$('btn-card-invert')||bar.firstChild;
    bar.insertBefore(mk('btn-card-disable','停用',true),anchor.nextSibling);
    bar.insertBefore(mk('btn-card-enable','启用',false),anchor.nextSibling);
  }

  function boot(){
    injectTools();injectBatch();
    setTimeout(injectTools,800);setTimeout(injectBatch,800);
    setInterval(function(){injectTools();injectBatch()},2500);
    setInterval(function(){try{addSnap(false)}catch(e){}},90000);
    document.addEventListener('visibilitychange',function(){if(document.hidden)try{addSnap(false)}catch(e){}});
    window.addEventListener('beforeunload',function(){try{addSnap(false)}catch(e){}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
