
(function(){
  if(window.__lo179)return; window.__lo179=1;
  var THRESH=150000, MAXSIDE=1440, HARD=220000;
  window.__loStat={compressed:0,saved:0,blocked:0,skipped:0};

  function note(t){
    var d=document.getElementById('lo-note');
    if(!d){d=document.createElement('div');d.id='lo-note';document.body.appendChild(d)}
    d.textContent=t; d.classList.add('on');
    clearTimeout(d.__t); d.__t=setTimeout(function(){d.classList.remove('on')},2600);
  }

  /* ---------- 1. 上传拦截：图片和状态都不再离开本机 ---------- */
  function blocked(url,method){
    if(!url)return false;
    /* r180：用户自己配了云端就照常同步，只有没配（内置已删）时才拦上传 */
    try{ if(window.__e11HasCloud&&window.__e11HasCloud()) return false; }catch(e){}
    if(url.indexOf('/storage/v1/object/')<0)return false;
    var m=String(method||'GET').toUpperCase();
    return m!=='GET'&&m!=='HEAD';
  }
  var of=window.fetch;
  if(typeof of==='function'){
    window.fetch=function(input,init){
      try{
        var url=typeof input==='string'?input:((input&&input.url)||'');
        var method=(init&&init.method)||(input&&input.method)||'GET';
        if(blocked(url,method)){
          window.__loStat.blocked++;
          return Promise.resolve(new Response('{}',{status:200,statusText:'OK',headers:{'Content-Type':'application/json'}}));
        }
      }catch(e){}
      return of.apply(this,arguments);
    };
  }
  var ox=window.XMLHttpRequest&&window.XMLHttpRequest.prototype.open;
  var os=window.XMLHttpRequest&&window.XMLHttpRequest.prototype.send;
  if(ox&&os){
    window.XMLHttpRequest.prototype.open=function(method,url){this.__lo=(blocked(url,method)?1:0);this.__loMethod=method;return ox.apply(this,arguments)};
    window.XMLHttpRequest.prototype.send=function(){
      if(this.__lo){
        window.__loStat.blocked++;
        var self=this;
        setTimeout(function(){
          try{
            Object.defineProperty(self,'status',{value:200,configurable:true});
            Object.defineProperty(self,'readyState',{value:4,configurable:true});
            Object.defineProperty(self,'responseText',{value:'{}',configurable:true});
            Object.defineProperty(self,'response',{value:'{}',configurable:true});
            self.dispatchEvent(new Event('load'));self.dispatchEvent(new Event('loadend'));
          }catch(e){}
        },0);
        return;
      }
      return os.apply(this,arguments);
    };
  }

  /* ---------- 2. 图片自动压缩 ---------- */
  var skip=new Set();
  function key(s){return s.length+':'+s.slice(0,48)}
  function isImg(s){return typeof s==='string'&&s.length>THRESH&&s.slice(0,11)==='data:image/'}
  function load(src){
    return new Promise(function(res,rej){
      var im=new Image();
      im.onload=function(){res(im)};
      im.onerror=rej;
      im.src=src;
    });
  }
  function encode(img,hasAlpha){
    var w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
    if(!w||!h)return null;
    var scale=Math.min(1,MAXSIDE/Math.max(w,h));
    var cw=Math.max(1,Math.round(w*scale)), ch=Math.max(1,Math.round(h*scale));
    var cv=document.createElement('canvas'); cv.width=cw; cv.height=ch;
    var cx=cv.getContext('2d',{alpha:true});
    cx.drawImage(img,0,0,cw,ch);
    var alpha=hasAlpha;
    if(alpha==null){
      alpha=false;
      try{
        var d=cx.getImageData(0,0,cw,ch).data;
        for(var i=3;i<d.length;i+=4*53){ if(d[i]<248){alpha=true;break} }
      }catch(e){alpha=true}
    }
    var out;
    if(alpha){
      out=cv.toDataURL('image/png');
      var q=1, guard=0;
      while(out.length>HARD && guard<3 && cw>320){
        cw=Math.round(cw*0.72); ch=Math.round(ch*0.72);
        var c2=document.createElement('canvas');c2.width=cw;c2.height=ch;
        c2.getContext('2d').drawImage(img,0,0,cw,ch);
        out=c2.toDataURL('image/png'); guard++;
      }
    }else{
      var qq=0.86;
      out=cv.toDataURL('image/jpeg',qq);
      while(out.length>HARD && qq>0.52){
        qq-=0.08;
        out=cv.toDataURL('image/jpeg',qq);
      }
      if(out.length>HARD && cw>720){
        cw=Math.round(cw*0.7); ch=Math.round(ch*0.7);
        var c3=document.createElement('canvas');c3.width=cw;c3.height=ch;
        c3.getContext('2d').drawImage(img,0,0,cw,ch);
        out=c3.toDataURL('image/jpeg',0.76);
      }
    }
    return out;
  }
  async function one(src){
    var k=key(src);
    if(skip.has(k))return null;
    try{
      var img=await load(src);
      var out=encode(img, src.slice(0,15)==='data:image/png'?null:false);
      if(!out||out.length>=src.length){ skip.add(k); return null; }
      window.__loStat.compressed++;
      window.__loStat.saved += (src.length-out.length);
      return out;
    }catch(e){ skip.add(k); return null; }
  }

  function walk(root,hit){
    var stack=[root], seen=new Set(), guard=0;
    while(stack.length && guard<20000){
      guard++;
      var cur=stack.pop();
      if(!cur||typeof cur!=='object')continue;
      if(seen.has(cur))continue;
      seen.add(cur);
      var keys=Array.isArray(cur)?cur.map(function(_,i){return i}):Object.keys(cur);
      for(var i=0;i<keys.length;i++){
        var k=keys[i], v;
        try{v=cur[k]}catch(e){continue}
        if(typeof v==='string'){
          if(isImg(v))hit(cur,k,v);
        }else if(v&&typeof v==='object'){
          stack.push(v);
        }
      }
    }
  }

  var running=false;
  async function sweep(){
    if(running)return; running=true;
    try{
      var st=window.__e11StateGet?window.__e11StateGet():null;
      if(!st){running=false;return}
      var jobs=[];
      walk(st,function(obj,k,v){ if(jobs.length<6)jobs.push({obj:obj,k:k,v:v}) });
      if(!jobs.length){running=false;return}
      var done=0;
      for(var i=0;i<jobs.length;i++){
        var j=jobs[i];
        var out=await one(j.v);
        if(out){ try{ j.obj[j.k]=out }catch(e){} done++; }
        await new Promise(function(r){setTimeout(r,60)});
      }
      if(done){
        try{save()}catch(e){}
        note('已压缩 '+window.__loStat.compressed+' 张 · 省 '+Math.round(window.__loStat.saved/1024)+'KB · 仅存本机');
      }
    }catch(e){}
    running=false;
  }

  window.__loSweep=sweep;
  setTimeout(sweep,2500);
  setInterval(function(){ if(document.visibilityState!=='hidden') sweep(); },12000);

  /* 首次把云端上传关掉时提示一次 */
  setTimeout(function(){
    if(window.__loStat.blocked>0) note('内置云端已删除 · 内容只存本机');
  },6000);
})();
