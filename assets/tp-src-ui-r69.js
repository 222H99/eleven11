
/* r69 · 回响栏补上与「动态」同款的来源设置；并清掉这次更新前自动生成的回响内容，只留占位 */
(function(){
  var FLAG="e11.tpClear.r69";
  function T(){return Number(localStorage.getItem(FLAG)||0)||0}
  function renderSrc(){
    try{
      var cur=String((state.settings&&state.settings.tpSrc)||"chat");
      ["chat","mix","tp"].forEach(function(k){
        var b=document.getElementById("tp-src-"+k);if(!b)return;
        b.classList.toggle("on",cur===k);
        b.style.background=cur===k?"var(--accent,#3478F6)":"";
        b.style.color=cur===k?"#fff":"";
        b.style.borderColor=cur===k?"var(--accent,#3478F6)":"";
      });
      var w=document.getElementById("tp-group-wrap");
      if(w)w.style.display="";
      var gk=("tp"===cur)?"tp":"chat";
      var hint=document.querySelector("#tp-group-wrap .set-sub");
      if(hint)hint.textContent="一个都不选＝用全部"+(("tp"===cur)?"回响":"聊天")+"分组";
      var box=document.getElementById("tp-groups");
      if(!box)return;
      var sel=(state.settings&&Array.isArray(state.settings.tpGroups))?state.settings.tpGroups:[];
      var gs=(typeof groupsOfKind==="function"?groupsOfKind(gk):[]).filter(function(g){return g&&!g.disabled});
      if(!gs.length){box.innerHTML='<span class="set-sub">没有可用的分组；已被屏蔽的分组请到字卡页恢复</span>';return}
      box.innerHTML=gs.map(function(g){
        var on=sel.indexOf(g.id)>=0;
        return '<button class="small-btn ghost" type="button" data-tpg="'+g.id+'" style="font-size:12px;'+(on?'background:var(--accent,#3478F6);color:#fff;border-color:var(--accent,#3478F6);':'')+'">'+esc(g.name)+'</button>';
      }).join("");
      box.querySelectorAll("[data-tpg]").forEach(function(b){
        b.addEventListener("click",function(){
          try{
            state.settings.tpGroups=Array.isArray(state.settings.tpGroups)?state.settings.tpGroups:[];
            var id=b.getAttribute("data-tpg"),i=state.settings.tpGroups.indexOf(id);
            if(i>=0)state.settings.tpGroups.splice(i,1);else state.settings.tpGroups.push(id);
            save();try{__flushSave()}catch(e){}
          }catch(e){}
          renderSrc();
        });
      });
    }catch(e){}
  }
  function bind(){
    try{
      if(typeof state==="undefined"||!state)return!1;
      state.settings||(state.settings={});
      state.settings.tpSrc||(state.settings.tpSrc="moment");
      Array.isArray(state.settings.tpGroups)||(state.settings.tpGroups=[]);
      ["chat","mix","tp"].forEach(function(k){
        var b=document.getElementById("tp-src-"+k);
        if(b&&!b.__b){b.__b=1;b.addEventListener("click",function(){try{state.settings.tpSrc=k;save();try{__flushSave()}catch(e){}}catch(e){}renderSrc()})}
      });
      renderSrc();
      return!0;
    }catch(e){return!1}
  }
  var n=0;
  function tick(){
    if(bind())return;
    if(n++>60)return;
    setTimeout(tick,400);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tick);else tick();
  window.__tpRenderSrc=renderSrc;
  window.__tpOpenCards=function(){
    try{
      if(typeof showView==="function")showView("view-cards");
      var go=function(){try{var b=document.querySelector('#card-kind-tabs .ckt[data-ck="tp"]');if(b&&!b.classList.contains("active"))b.click()}catch(e){}};
      setTimeout(go,60);setTimeout(go,280);
    }catch(e){}
  };
})();
