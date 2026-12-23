
(function(){
  var root=document.documentElement, chat=null, lastV="", L=null, goodAt=0;
  function el(){ if(!chat||!chat.isConnected) chat=document.getElementById('view-chat'); return chat; }
  function applyCls(){
    var c=el(); if(!c)return;
    if(L===null){c.classList.remove("wall-light","wall-dark");return}
    if(L>0.58){c.classList.add("wall-light");c.classList.remove("wall-dark")}
    else{c.classList.add("wall-dark");c.classList.remove("wall-light")}
  }
  function probe(v){
    var m=/url\(\s*["']?([^"')]+)["']?\s*\)/.exec(v);
    if(!m)return;
    var im=new Image();
    im.onload=function(){
      try{
        var c=document.createElement('canvas');c.width=16;c.height=16;
        var g=c.getContext('2d');g.drawImage(im,0,0,16,16);
        var d=g.getImageData(0,0,16,16).data,t=0;
        for(var i=0;i<d.length;i+=4)t+=(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2])/255;
        L=t/(d.length/4);
      }catch(e){ L=0.5; }
      applyCls();
    };
    im.onerror=function(){ L=0.5; applyCls(); };
    im.src=m[1];
  }
  function tick(){
    try{
      var v=getComputedStyle(root).getPropertyValue('--wallimg').trim();
      if(!v||v==='none'){
        if(lastV && Date.now()-goodAt<2500){ applyCls(); return; }
        L=null; lastV=""; applyCls(); return;
      }
      goodAt=Date.now();
      var tint=getComputedStyle(root).getPropertyValue('--walltint').trim();
      if(tint && tint!=='rgba(0, 0, 0, 0)' && tint!=='rgba(0,0,0,0)' && tint!=='transparent'){
        root.style.setProperty('--walltint','rgba(0,0,0,0)');
      }
      if(v!==lastV){ lastV=v; L=null; probe(v); }
      applyCls();
    }catch(e){}
  }
  setInterval(tick,450);
  document.addEventListener('DOMContentLoaded',function(){setTimeout(tick,100)});
  tick();
})();
