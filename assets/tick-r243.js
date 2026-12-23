
(function(){
  if(window.__tk243) return; window.__tk243=1;
  var tasks=[], iv=null;
  function loop(){
    var now=Date.now();
    for(var i=0;i<tasks.length;i++){
      var t=tasks[i]; if(!t) continue;
      if(now>=t.next){ t.next=now+t.every; try{ t.fn() }catch(e){} }
    }
  }
  function ensure(){ if(!iv && !document.hidden) iv=setInterval(loop,200) }
  function stop(){ if(iv){ clearInterval(iv); iv=null } }
  window.__e11Tick=function(key,every,fn){
    for(var i=0;i<tasks.length;i++){ if(tasks[i].key===key){ tasks[i].fn=fn; tasks[i].every=every; return } }
    tasks.push({key:key,every:every,fn:fn,next:Date.now()+Math.round(Math.random()*every)});
    ensure();
  };
  window.__e11TickOff=function(key){ tasks=tasks.filter(function(t){return t.key!==key}) };
  document.addEventListener('visibilitychange',function(){ document.hidden?stop():ensure() });
  ensure();
})();
