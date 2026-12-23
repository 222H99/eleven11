
/* 更新前快照：设置里可见；只有「恢复」，只补缺失/清空的数据，不覆盖现有内容 */
(function(){
  var DB="e11preupd",ST="snaps",CHATDB="privateChatDB_v1_anon";
  function openDB(){return new Promise(function(res,rej){var r=indexedDB.open(DB,1);
    r.onupgradeneeded=function(){try{r.result.createObjectStore(ST)}catch(e){}};
    r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
  function list(){return openDB().then(function(db){return new Promise(function(res){
    var out=[];if(!db.objectStoreNames.contains(ST)){try{db.close()}catch(e){}return res(out)}
    var tx=db.transaction(ST,"readonly"),q=tx.objectStore(ST).openCursor();
    q.onsuccess=function(e){var c=e.target.result;
      if(c){var v=c.value||{};out.push({tag:String(c.key).slice(5),n:v.ls?Object.keys(v.ls).length:0,ts:v.ts||0});c.continue()}
      else{try{db.close()}catch(e){}out.sort(function(a,b){return b.ts-a.ts});res(out)}};
    q.onerror=function(){res(out)}})}).catch(function(){return[]})}
  function readSnap(tag){return openDB().then(function(db){return new Promise(function(res){
    var q=db.transaction(ST,"readonly").objectStore(ST).get("snap:"+tag);
    q.onsuccess=function(){var v=q.result;try{db.close()}catch(e){}res(v&&v.ls?v:null)};
    q.onerror=function(){res(null)}})}).catch(function(){return null})}
  /* 内容计数：数组长度之和；对象递归找数组 */
  function count(v,d){
    if(v===null||v===undefined)return 0;d=d||0;
    if(typeof v==="string"){try{v=JSON.parse(v)}catch(e){return v.trim()?1:0}}
    if(Array.isArray(v)){var n=v.length;return n}
    if(typeof v==="object"){var t=0,k;for(k in v){if(Object.prototype.hasOwnProperty.call(v,k)){var x=v[k];
      if(Array.isArray(x))t+=x.length;else if(x&&typeof x==="object"&&d<2)t+=count(x,d+1)}}return t}
    return 1;
  }
  function lost(cur,snap){
    if(cur===null||cur===undefined||cur===""||cur==="null")return true;
    var c=count(cur,0);if(c===0)return true;
    return false;
  }
  /* 把快照里的 privateChat 写回 IDB 主库（仅在主库没有消息时） */
  function rebuildIdb(snapLs){
    var raw=snapLs&&snapLs["privateChat"];if(!raw)return Promise.resolve(0);
    var snapMsgs=0;try{snapMsgs=(JSON.parse(raw).messages||[]).length}catch(e){return Promise.resolve(0)}
    if(!snapMsgs)return Promise.resolve(0);
    return new Promise(function(res){
      var r;try{r=indexedDB.open(CHATDB)}catch(e){return res(0)}
      r.onupgradeneeded=function(){try{r.result.createObjectStore("kv")}catch(e){}};
      r.onsuccess=function(){var db=r.result;
        if(!db.objectStoreNames.contains("kv")){try{db.close()}catch(e){}return res(0)}
        var g=db.transaction("kv","readonly").objectStore("kv").get("state");
        g.onsuccess=function(){var v=g.result;var cur=0;try{cur=(v&&v.messages||[]).length}catch(e){}
          if(cur>0){try{db.close()}catch(e){}return res(0)}
          try{var w=db.transaction("kv","readwrite").objectStore("kv").put(JSON.parse(raw),"state");
            w.oncomplete=function(){try{db.close()}catch(e){}res(1)};
            w.onerror=function(){try{db.close()}catch(e){}res(0)}}catch(e){try{db.close()}catch(_){}res(0)}
        };
        g.onerror=function(){try{db.close()}catch(e){}res(0)};
      };
      r.onerror=function(){res(0)};
    }).catch(function(){return 0});
  }
  function fill(tag){
    return readSnap(tag).then(function(s){
      if(!s)return{ok:false,msg:"读不到这份快照"};
      var n=0,hit=[],chatHit=false;
      for(var k in s.ls){try{var cur=localStorage.getItem(k);
        if(lost(cur)){localStorage.setItem(k,s.ls[k]);n++;hit.push(k);if(k==="privateChat")chatHit=true}}catch(e){}}
      return rebuildIdb(s.ls).then(function(idb){
        return {ok:true,n:n,total:Object.keys(s.ls).length,keys:hit,idb:idb};
      });
    });
  }
  function fmt(ts){if(!ts)return"";var d=new Date(ts);function p(n){return(n<10?"0":"")+n}
    return (d.getMonth()+1)+"/"+d.getDate()+" "+p(d.getHours())+":"+p(d.getMinutes())}
  function inject(){
    var body=document.getElementById("autobk-body");if(!body)return;
    if(document.getElementById("e11-preupd-box"))return;
    list().then(function(items){
      if(!items.length)return;
      try{if(/还没有可用备份/.test(body.innerText||""))body.innerHTML=""}catch(e){}
      var box=document.createElement("div");box.id="e11-preupd-box";
      box.style.cssText="border-bottom:1px solid #ececee;margin-bottom:8px;padding-bottom:10px";
      var html='<div style="font-size:12px;color:#8e8e93;margin:4px 0 10px">换版自动快照（整份本机数据，换版第一次打开时自动生成）</div>';
      items.forEach(function(it,i){
        var label=it.tag==="legacy"?(i===0?"最近一次更新前":"更新前"):"更新前 "+it.tag.replace(/^.*?v265/,"v265");
        if(it.tag==="legacy")label+="（版本未知）";
        html+='<div class="an-item" style="padding-left:0;display:flex;align-items:center;gap:8px">'
          +'<div style="flex:1;min-width:0"><div style="font-size:14px;color:#111">'+label+'</div>'
          +'<div style="font-size:11px;color:#8e8e93;margin-top:3px">'+it.n+' 项 · '+fmt(it.ts)+'</div></div>'
          +'<button class="an-bk-btn" data-preupd="'+it.tag+'">恢复</button></div>';
      });
      box.innerHTML=html;body.insertBefore(box,body.firstChild);
    });
  }
  document.addEventListener("click",function(e){
    var t=e.target;if(!t||!t.closest)return;
    if(t.closest("#btn-autobk")){setTimeout(inject,250);setTimeout(inject,1400);return}
    var b=t.closest("[data-preupd]");
    if(b){
      e.preventDefault();e.stopImmediatePropagation();
      var tag=b.getAttribute("data-preupd");
      var msg="把这份快照里缺失或空掉的数据补回来？现有的内容不会被覆盖。";
      var go=function(){
        fill(tag).then(function(r){
          if(!r||!r.ok){alert((r&&r.msg)||"恢复失败");return}
          if(!r.n&&!r.idb){alert("没有需要补的数据，现在的内容比快照更完整");return}
          alert("已补回 "+r.n+" 项数据"+(r.idb?"，聊天主库已重建":"")+"，页面将刷新");
          setTimeout(function(){location.reload()},700);
        });
      };
      if(window.__iosConfirm){window.__iosConfirm(msg,{okText:"恢复"}).then(function(y){if(y)go()})}
      else if(confirm(msg))go();
      return;
    }
  },true);
  window.__e11PreupdUI={list:list,fill:fill,inject:inject,count:count};
})();
