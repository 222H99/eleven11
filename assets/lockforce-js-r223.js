
(function(){
  if(window.__lk223) return; window.__lk223=1;
  function gate(){ return document.documentElement.getAttribute('data-gate') }
  function force(){
    try{
      var g=gate(), lk=document.getElementById('lock-screen');
      if(lk){
        if(g==='lock'){
          lk.style.setProperty('display','flex','important');
          lk.style.setProperty('visibility','visible','important');
          lk.style.setProperty('opacity','1','important');
          lk.style.setProperty('pointer-events','auto','important');
          var ui=document.getElementById('ui-root'); if(ui) ui.style.setProperty('visibility','hidden','important');
        }else{
          lk.style.removeProperty('display');
          lk.style.removeProperty('visibility');
          lk.style.removeProperty('opacity');
          lk.style.removeProperty('pointer-events');
          var ui2=document.getElementById('ui-root'); if(ui2) ui2.style.removeProperty('visibility');
          if(/[?&]lock=1/.test(location.search)){
            try{ history.replaceState(null,'',location.pathname+location.hash) }catch(e){}
          }
        }
      }
      var ab=document.getElementById('about-screen');
      if(ab&&g==='about'){
        ab.style.setProperty('display','flex','important');
        ab.style.setProperty('visibility','visible','important');
        ab.style.setProperty('opacity','1','important');
      }
    }catch(e){}
  }
  window.__e11Tick('lockforce',150,force);
  force();
})();
