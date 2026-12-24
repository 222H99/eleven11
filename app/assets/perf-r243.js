
(function(){
  /* ---------- 3. 聊天列表限流：离开聊天时把 #msglist 收敛到最后 140 条 ---------- */
  function trimList(force){
    var l=document.getElementById('msglist'); if(!l) return;
    var rows=l.getElementsByClassName('msg-row');
    var n=rows.length; if(n<=140) return;
    var vc=document.getElementById('view-chat');
    if(!force && vc && vc.classList.contains('open')) return;
    var drop=n-140, k=0;
    while(k<drop && l.firstElementChild){
      var el=l.firstElementChild;
      if(el.classList.contains('msg-row')) k++;
      l.removeChild(el);
    }
  }
  window.__e11TrimChat=trimList;
  window.__e11Tick('chatcap',4000,function(){ try{ trimList(0) }catch(e){} });

  /* ---------- 5. 存储减负：同值不重写 / 大值合并写入 ---------- */
  try{
    var P=(window.Storage&&Storage.prototype)||null;
    if(P && P.setItem && !P.__e11Throttled){
      var orig=P.setItem, lastVal={}, pend={}, timer=null, MAXBIG=48000;
      /* r317：localStorage 只有约 5MB。之前各模块把自己那份"图片保险"整段写进来
         （cardface 829KB、keep4 332KB、safety.core 339KB、musicRoom 166KB），
         加上离站快照 exit.v1 一度到 1.4MB，空库用两天就顶到 85% 报"空间快满"。
         真图都在 IndexedDB 的 bigimg: 里，localStorage 这份只是兜底，所以这里
         统一把超过 1500 字符的 data:image 串剥成空，纯图值直接不写。 */
      var RE_BIGDATA=/"(data:image\/[a-z0-9.+\-]+;base64,[^"]{1500,})"/gi;
      /* r318b：这两个键是头像 / 主页背景 / 字卡头像的「最后一份可用图」。
         以前在这里被剥成空串，恢复时又把页面上的头像写成空 → 头像变两个字、背景不显示。
         现在整键原样保留，不再剥。 */
      var KEEP_FULL={"e11.keep4.v1":1,"e11.cardface.v1":1};
      /* r323：这两个键豁免"剥图"，但页面每次保存都会把原图整段写回来，
         事后压缩永远追不上（压完又被覆盖 → 文字存储反复涨回 2MB）。
         这里在写入通道口就把大图异步压到 200px 再落盘，压完直接覆盖原值。 */
      var SLIMQ={}, SLIM_MAX=200, SLIM_Q=0.62;
      function slimImg(u){
        return new Promise(function(res){
          var im=new Image(), done=0;
          function fin(v){ if(done) return; done=1; res(v) }
          im.onload=function(){
            try{
              var s=Math.min(1,SLIM_MAX/Math.max(im.width||1,im.height||1));
              var c=document.createElement('canvas');
              c.width=Math.max(1,Math.round((im.width||1)*s));
              c.height=Math.max(1,Math.round((im.height||1)*s));
              var x=c.getContext('2d');
              x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
              x.drawImage(im,0,0,c.width,c.height);
              var o=c.toDataURL('image/jpeg',SLIM_Q);
              fin(o.length<u.length*0.8?o:u);
            }catch(e){ fin(u) }
          };
          im.onerror=function(){ fin(u) };
          im.src=u;
          setTimeout(function(){ fin(u) },4500);
        });
      }
      function asyncSlim(k,nv){
        if(SLIMQ[k]) return;
        SLIMQ[k]=1;
        var RE=/data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]{80000,}/g;
        var hits=nv.match(RE)||[];
        var uniq=[], seen={};
        hits.forEach(function(u){ if(!seen[u]){seen[u]=1;uniq.push(u)} });
        uniq=uniq.slice(0,4);
        if(!uniq.length){ delete SLIMQ[k]; return }
        Promise.all(uniq.map(function(u){ return slimImg(u).then(function(n){return {f:u,t:n}}) })).then(function(arr){
          var out=nv;
          arr.forEach(function(p){ if(p.t&&p.t!==p.f) out=out.split(p.f).join(p.t) });
          if(out!==nv){
            try{ orig.call(localStorage,k,out); lastVal[k]=out; }catch(e){}
            try{ window.renderStorageInfo&&window.renderStorageInfo() }catch(e){}
          }
        }).catch(function(){}).then(function(){ delete SLIMQ[k] });
      }
      function slimBig(k,nv){
        try{
          if(KEEP_FULL[k]) return nv;
          if(nv.length>1500 && /^data:image\/[a-z0-9.+\-]+;base64,/i.test(nv)) return "";  /* 整个值就是一张图：真图在 IndexedDB，不落 localStorage */
          if(nv.length>20000 && nv.indexOf("data:image")>-1){
            RE_BIGDATA.lastIndex=0;
            return nv.replace(RE_BIGDATA,'""');
          }
        }catch(e){}
        return nv;
      }
      function flush(){
        timer=null;
        var ks=Object.keys(pend);
        for(var i=0;i<ks.length;i++){
          var k=ks[i];
          /* r318m：写成功才清 pending、才记 lastVal。以前写失败也把 pend 清空，
             值就永远没落盘（表现：聊天/动态/信件/留言丢数据）。 */
          try{ orig.call(localStorage,k,pend[k]); lastVal[k]=pend[k]; delete pend[k]; }catch(e){}
        }
      }
      var origGet=P.getItem;
      P.getItem=function(k){ try{ if(Object.prototype.hasOwnProperty.call(pend,k)) return pend[k]; }catch(e){} return origGet.call(this,k) };
      P.setItem=function(k,v){
        try{
          var nv=slimBig(k,String(v));
          if(nv==="") return;
          if(KEEP_FULL[k] && nv.length>100000) asyncSlim(k,nv);                          /* 纯图片值：交给 IndexedDB，不占文字存储 */
          if(lastVal[k]===nv && !Object.prototype.hasOwnProperty.call(pend,k)) return; /* 同值不写 */
          if(nv.length>MAXBIG){                        /* 大对象：延迟合并写，成功后才算写过 */
            pend[k]=nv;
            if(!timer) timer=setTimeout(flush,320);
            return;
          }
          try{ orig.call(this,k,nv); lastVal[k]=nv; }
          catch(e){
            /* r318m：容量满时先冲掉 pending 再重试；仍失败就不记 lastVal，
               下一次写入会重新尝试，不再“永久跳过”。 */
            try{ flush() }catch(_f){}
            try{ orig.call(this,k,nv); lastVal[k]=nv; }catch(_e){}
          }
        }catch(e){ try{ return orig.call(this,k,v) }catch(_e){} }
      };
      P.__e11Throttled=1;
      window.__e11FlushStorage=flush;
      window.addEventListener('pagehide',function(){ try{ flush() }catch(e){} });
      document.addEventListener('visibilitychange',function(){ if(document.hidden){ try{ flush() }catch(e){} } });

      /* r317 一次性：老版本已经把这几个「图片保险」键写到几百 KB~1MB 了，
         只拦新写入不够，升级后要主动把它们瘦一次（真图都在 IndexedDB）。 */
      try{
        if(localStorage.getItem("e11.slim.v1")!=="318b"){
          ["e11.safety.core.v1","e11.appearanceText.v1","e11.musicRoom","e11.socialBak.v1"].forEach(function(k){
            try{
              var v=localStorage.getItem(k); if(!v||v.length<8000) return;
              RE_BIGDATA.lastIndex=0;
              var nv=v.replace(RE_BIGDATA,'""');
              if(nv!==v) localStorage.setItem(k,nv);
            }catch(e){}
          });
          try{ localStorage.setItem("e11.slim.v1","317") }catch(e){}
        }
      }catch(e){}
    }
  }catch(e){}

  /* ---------- 4b. 首屏让路：非首屏模块空闲再启动 ---------- */
  try{
    var idle=window.requestIdleCallback?function(f){requestIdleCallback(f,{timeout:2600})}:function(f){setTimeout(f,1800)};
    idle(function(){
      try{ window.__e11BootWords && window.__e11BootWords() }catch(e){}
      try{ window.__e11BootCards && window.__e11BootCards() }catch(e){}
    });
  }catch(e){}

})();
