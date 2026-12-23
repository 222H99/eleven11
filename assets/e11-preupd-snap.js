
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
    function snap(tag){
      var data={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);data[k]=localStorage.getItem(k)}}catch(e){}
      var payload={build:tag,ts:Date.now(),ls:data};
      return put("snap:"+tag,payload).then(function(){return keys()}).then(function(ks){
        var mine=ks.filter(function(k){return k.indexOf("snap:")===0}).sort();
        var drop=mine.slice(0,Math.max(0,mine.length-2));
        return Promise.all(drop.map(function(k){return del(k)}));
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
    }else if(!last){try{localStorage.setItem(SEEN,BUILD);if(localStorage.length>3)snap("legacy")}catch(e){}}
  }catch(e){}
})();
