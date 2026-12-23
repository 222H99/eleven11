(function(){
  window.__E11_BOOT_T0=Date.now();
  var FAILED=[];

  /* ---- 全屏兜底面板（只在真的进不去时才出，且永远可关） ---- */
  function panel(msg,detail){
    if(document.getElementById("e11-boot-err"))return;
    var d=document.createElement("div");
    d.id="e11-boot-err";
    d.setAttribute("style","position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;background:#fff;color:#111;font:14px/1.65 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:30px 22px;display:flex;flex-direction:column;justify-content:center;gap:14px;box-sizing:border-box;");
    d.innerHTML='<div style="font-size:18px;font-weight:700">页面没能加载完</div>'
      +'<div style="color:#666">'+msg+"</div>"
      +'<div style="color:#999;font-size:12px;white-space:pre-wrap;word-break:break-all;max-height:34vh;overflow:auto"></div>'
      +'<button data-act="retry" style="border:none;border-radius:13px;padding:13px;background:#3478F6;color:#fff;font-size:15px;font-weight:600">重试</button>'
      +'<button data-act="clean" style="border:none;border-radius:13px;padding:13px;background:#F1F1F4;color:#333;font-size:15px">清除缓存后重试</button>'
      +'<button data-act="wait" style="border:none;background:transparent;color:#8E8E93;font-size:13px;padding:6px">继续等待</button>';
    document.body.appendChild(d);
    try{d.children[2].textContent=detail||""}catch(e){}
    d.addEventListener("click",function(ev){
      var b=ev.target&&ev.target.closest?ev.target.closest("[data-act]"):null;
      if(!b)return;
      var act=b.getAttribute("data-act");
      if(act==="retry"){location.reload();return}
      if(act==="clean"){
        try{
          if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations){
            navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){try{r.unregister()}catch(_){}})})}
          if(window.caches&&caches.keys){caches.keys().then(function(ks){ks.forEach(function(k){try{caches.delete(k)}catch(_){}})})}
        }catch(e){}
        setTimeout(function(){location.reload()},300);
        return
      }
      if(act==="wait"){d.remove();startWatch(4e4)}
    })
  }
  window.__e11BootFail=panel;

  /* ---- 常驻守护：应用一旦就绪，任何残留的兜底面板立刻摘掉 ----
     r318c：原来面板只在 startWatch 的 interval 里移除，一旦 __stateReady 先变 true、
     interval 已 clear，之后某个分片 503 又触发面板，就永久盖住整页 ——
     表现就是「什么都点不动、作者声明打不开、密码点了没反应」。 */
  setInterval(function(){
    try{
      if(window.__stateReady){
        var p=document.getElementById("e11-boot-err");
        if(p)p.remove();
      }
    }catch(e){}
  },800);

  /* ---- 分片加载失败：先记账，4 秒后再决定要不要打扰用户 ---- */
  window.addEventListener("error",function(ev){
    var t=ev&&ev.target;
    if(t&&t.tagName==="SCRIPT"&&t.src){
      var name=t.src.split("/").pop();
      FAILED.push(name+" 加载失败");
      setTimeout(function(){
        try{
          if(window.__stateReady||window.__e11DataReady){
            try{console.warn("[e11] 已进入应用，忽略分片失败:",name)}catch(e){}
            return;
          }
          panel("有主程序文件没加载到（多半是网络抖动 503）。页面已尽量继续加载，你也可以重试。",
            "build: "+((document.querySelector('meta[name="app-build"]')||{}).content||"?")+"\n"+FAILED.join("\n"));
        }catch(e){}
      },4000);
    }
  },true);

  var __t=null;
  function startWatch(ms){
    if(__t)clearInterval(__t);
    var t0=Date.now();
    __t=setInterval(function(){
      if(window.__stateReady){
        clearInterval(__t);__t=null;
        var p=document.getElementById("e11-boot-err");
        if(p)p.remove();
        return
      }
      if(Date.now()-t0>ms){
        clearInterval(__t);__t=null;
        panel("等了 "+ms/1e3+" 秒还没进入应用。可能是文件没传全、网络太慢，或浏览器缓存了旧版本。",
          "build: "+((document.querySelector('meta[name="app-build"]')||{}).content||"?")+"\n需要这几个文件同目录: index.html / e11.css / e11-core.js / buji.html / sw.js / manifest.json"+(FAILED.length?"\n"+FAILED.join("\n"):""));
      }
    },500)
  }
  startWatch(45e3);
})();
