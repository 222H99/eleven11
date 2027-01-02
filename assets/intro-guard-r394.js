/* r394：开屏保底 —— 开屏不再可能把人卡住
   问题：开屏是内嵌 iframe 的一套动画，播不到"已说完/已连接"状态时，
   点画面、点 connect、点 skip 都不会结束，页面就停在开屏上出不去。
   做法：
     · 开屏出现后右上角给一个始终可点的「跳过 ›」
     · 出现 9 秒后还没自然结束，自动结束并进站（保留「看过一份」的标记，之后不再播）
     · 结束动作统一走 endIntro()：移除覆盖层、写标记、置 home、触发进站 */
(function(){
  if(window.__introR394) return; window.__introR394=1;

  var K_DONE='e11.intro.done.v1', K_ONCE='e11.gate.once.v1';
  var timer=null, btn=null, watching=false;

  function endIntro(){
    if(timer){ clearTimeout(timer); timer=null; }
    try{
      var ov=document.getElementById('e11-intro-ov');
      if(ov && ov.parentNode) ov.parentNode.removeChild(ov);
    }catch(e){}
    try{ if(btn && btn.parentNode) btn.parentNode.removeChild(btn); }catch(e){}
    try{ localStorage.setItem(K_DONE,'1'); localStorage.setItem(K_ONCE,'1'); }catch(e){}
    try{ sessionStorage.setItem('e11.aboutAck.v1','1'); }catch(e){}
    try{
      document.documentElement.setAttribute('data-gate','home');
      document.body.setAttribute('data-gate','home');
    }catch(e){}
    try{ window.__e11IntroGone=1; }catch(e){}
    try{ if(typeof window.__afterLockPass==='function') window.__afterLockPass(); }catch(e){}
    setTimeout(function(){
      try{
        var g=document.documentElement.getAttribute('data-gate');
        if(g==='intro'||g==='about'){ document.documentElement.setAttribute('data-gate','home'); }
        var l=document.getElementById('lock-screen'); if(l) l.classList.remove('show');
        var a=document.getElementById('about-screen'); if(a) a.classList.remove('show');
      }catch(e){}
    }, 300);
  }
  window.__e11IntroEnd = endIntro;

  function arm(){
    if(timer) return;
    if(!btn){
      btn=document.createElement('div');
      btn.id='e11-intro-skip';
      btn.textContent='跳过 ›';
      btn.style.cssText='position:fixed;right:14px;top:calc(env(safe-area-inset-top,0px) + 14px);z-index:2147483647;'+
        'padding:7px 14px;border-radius:999px;background:rgba(0,0,0,.42);color:#fff;'+
        'font:13px/1.2 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;letter-spacing:.04em;'+
        '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer;user-select:none;';
      btn.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopPropagation(); endIntro(); }, true);
      btn.addEventListener('touchend', function(ev){ ev.preventDefault(); ev.stopPropagation(); endIntro(); }, true);
      try{ document.documentElement.appendChild(btn); }catch(e){}
    }
    timer=setTimeout(endIntro, 20000);
  }

  function scan(){
    var ov=document.getElementById('e11-intro-ov');
    if(ov){ arm(); }
  }

  try{
    var mo=new MutationObserver(function(){ scan(); });
    mo.observe(document.documentElement, {childList:true, subtree:false});
    if(document.body) mo.observe(document.body, {childList:true, subtree:false});
  }catch(e){}
  [0,200,600,1200,2000,3000,5000,8000].forEach(function(t){ setTimeout(scan,t); });
  setInterval(scan, 1500);
  document.addEventListener('DOMContentLoaded', scan);
})();
