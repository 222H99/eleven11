
/* 更新前自动快照：换版第一次打开时，把整份 localStorage 存进 IndexedDB，任何一步出错都能回滚 */
(function(){
  try{
    var meta=document.querySelector('meta[name="app-build"]');
    var BUILD=(meta&&meta.content)||"";
    if(!BUILD)return;
    var SEEN="e11.preUpdBuildSeen.v1",DB="e11preupd",ST="snaps";
    var last="";try{last=window.__E11_PRE_SEEN||localStorage.getItem(SEEN)||""}catch(e){}
    function openDB(){return new Promise(function(res,rej){var r=indexedDB.open(DB,1);
      r.onupgradeneeded=function(){try{r.result.createObjectStore(ST)}catch(e){}};
      r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
    function put(k,v){return openDB().then(function(db){return new Promise(function(res,rej){
      var tx=db.transaction(ST,"readwrite");tx.objectStore(ST).put(v,k);
      tx.oncomplete=function(){try{db.close()}catch(e){}res(1)};
      tx.onerror=function(){try{db.close()}catch(e){}rej(tx.error)}})})}
    function del(k){return openDB().then(function(db){return new Promise(function(res){
      var tx=db.transaction(ST,"readwrite");try{tx.objectStore(ST).delete(k)}catch(e){}
      tx.oncomplete=function(){try{db.close()}catch(e){}res(1)};tx.onerror=function(){res(0)}})})}
    function keys(){return openDB().then(function(db){return new Promise(function(res){
      var tx=db.transaction(ST,"readonly"),q=tx.objectStore(ST).getAllKeys();
      q.onsuccess=function(){try{db.close()}catch(e){}res(q.result||[])};
      q.onerror=function(){res([])}})})}
    function collectLS(){
      var out={};
      try{var m=window.__E11LS&&window.__E11LS.mem;
        if(m&&typeof m==="object"){for(var k in m){if(Object.prototype.hasOwnProperty.call(m,k)){var v=m[k];if(v==null)continue;out[k]=typeof v==="string"?v:String(v);}}}
      }catch(e){}
      try{var st=(window.__E11LS&&window.__E11LS.native)||null;
        if(!st&&!(window.__E11LS&&window.__E11LS.isIdb))st=window.localStorage;
        if(st&&typeof st.length==="number"){for(var i=0;i<st.length;i++){var k2=st.key(i);if(!k2||(k2 in out))continue;var v2=st.getItem(k2);if(v2!=null)out[k2]=String(v2);}}
      }catch(e){}
      return out;
    }
    function collectIdb(){
      return new Promise(function(res){
        try{
          var q=indexedDB.open("e11ls_v1");
          q.onerror=function(){res({})};
          q.onsuccess=function(){var db=q.result,out={};
            try{var rq=db.transaction("kv").objectStore("kv").openCursor();
              rq.onerror=function(){try{db.close()}catch(e){}res(out)};
              rq.onsuccess=function(){var c=rq.result;
                if(!c){try{db.close()}catch(e){}res(out);return;}
                try{var k=String(c.key);if(k.indexOf("ls:")===0){var v=c.value;out[k.slice(3)]=typeof v==="string"?v:String(v);}}catch(e){}
                c.continue();};
            }catch(e){try{db.close()}catch(_){}res({});}
          };
        }catch(e){res({});}
      });
    }
    function snap(tag){
      var base=collectLS();
      return collectIdb().then(function(extra){
        try{for(var k in extra){if(!(k in base))base[k]=extra[k];}}catch(e){}
        return {build:tag,ts:Date.now(),ls:base,n:(function(){var c=0;try{c=Object.keys(base).length}catch(e){}return c})()};
      }).then(function(payload){
      return put("snap:"+tag,payload).then(function(){return keys()}).then(function(ks){
        var mine=ks.filter(function(k){return k.indexOf("snap:")===0}).sort();
        var drop=mine.slice(0,Math.max(0,mine.length-2));
        return Promise.all(drop.map(function(k){return del(k)}));
      });
      });
    }
    window.__e11RestorePreUpdate=function(tag,opts){
      var q=tag?Promise.resolve(tag):keys().then(function(ks){
        var m=ks.filter(function(k){return k.indexOf("snap:")===0}).sort();return m.length?m[m.length-1].slice(5):""});
      return q.then(function(t){if(!t)return{ok:false,msg:"没有快照"};return openDB().then(function(db){return new Promise(function(res){
        var q2=db.transaction(ST,"readonly").objectStore(ST).get("snap:"+t);
        q2.onsuccess=function(){var v=q2.result;try{db.close()}catch(e){}
          if(!v||!v.ls)return res({ok:false,msg:"读不到这份快照"});
          var n=0,force=!!(opts&&opts.force);
          for(var k in v.ls){try{var cur=localStorage.getItem(k);
            if(force?cur!==v.ls[k]:cur===null){localStorage.setItem(k,v.ls[k]);n++}}catch(e){}}
          res({ok:true,build:v.build,restored:n})};
        q2.onerror=function(){res({ok:false,msg:"读取失败"})}})})});
    };
    window.__e11ListPreUpdate=function(){return keys().then(function(ks){return ks.filter(function(k){return k.indexOf("snap:")===0})})};
    if(last&&last!==BUILD){
      snap(last).then(function(){try{localStorage.setItem(SEEN,BUILD)}catch(e){};window.__e11LastSnapTag=last}).catch(function(){});
    }else if(!last){try{localStorage.setItem(SEEN,BUILD);var nn=0;try{nn=Object.keys(collectLS()).length}catch(e){}if(nn>3)snap("legacy")}catch(e){}}
  }catch(e){}
})();
