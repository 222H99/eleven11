
/* r67 · 一次性清理：删掉回响「内置字卡」、内置造出来的 TA 行程 */
(function(){
  var LEGACY=["街角咖啡馆", "小区楼下", "便利店门口", "公园长椅", "地铁站台", "旧书店", "甜品店", "江边步道", "学校/公司", "天台", "写小情诗", "晒太阳散步", "听老歌发呆", "买一杯热饮", "翻一本旧书", "拍了张天空", "给你留了句话", "慢慢走回家", "那天你说的那句话，我到现在还记得。", "这句话我看了很久。", "忽然想起你说过的一句话。", "今天路过那家店，人还是很多，第一反应是拍下来想发给你。", "看到这个就想起你。", "副歌一出来，就想到你。", "🌌", "🌇", "🌸", "🐱", "☕", "今天有没有哪一刻，忽然想起我？", "现在心里在想谁呀？", "你今天开心吗，给自己打几分？", "今天过得怎么样，挑一件讲给我听？", "现在累不累，要不要歇一会儿？", "此刻最想做的一件事是什么？", "今天心情是什么颜色的？", "有没有什么事，让你今天笑了一下？", "现在是安静着，还是有点忙？", "今天有没有什么话，一直没说出口？", "你觉得我们俩最默契的地方是哪儿？", "记得我上次跟你说的那件小事吗？", "我们聊过的话里，哪句你记得最久？", "第一次注意到我，是因为什么？", "我哪个样子，最让你印象深？", "我们之间哪个瞬间，你一直留着？", "你猜我现在在想什么？", "第一反应，你觉得我现在在干嘛？", "我说过的喜好里，你记住了几个？", "哪句话最像我会说的？", "下次见面，你想先带我去哪？", "周末想怎么过，想不想带上我？", "如果现在能打个电话，你想聊多久？", "要是我现在突然出现，你会不会吓一跳？", "见面第一件事，你想做什么？", "想去的地方里，有没有想和我一起去的？", "下次一起吃饭，你想吃什么？", "有什么心愿，想留到见面再说？", "要是能待一整天，你想怎么安排？", "你想把哪个瞬间，一直记到以后？", "今天最想跟我分享的一件事是什么？", "吃到好吃的，第一反应想分给谁？", "今天路过什么，想拍给我看？", "最近循环最多的是哪首歌？", "今天穿了件什么颜色的衣服？", "睡前最想听到我跟你说句什么？", "最近有没有藏着没说出口的小心愿？", "今天有没有想起什么旧片段？", "路上看到什么，会下意识想到我？", "现在手边在做什么？", "在你心里，我是个什么样的人？", "隔着距离，你觉得我们离得近吗？", "什么时候会特别想找我说话？", "我做什么事，会让你觉得踏实？", "你想被我怎么惦记着？", "今天也有一点点想我吗？", "不用很正式，你现在想对我说什么？", "你觉得我们俩，哪里越来越像了？", "靠在你肩上歇了一会儿", "悄悄捏了捏你的手", "把头贴到你那边", "抱了你一下，道晚安", "偷偷亲了你一下", "挨着你坐了一会儿", "牵着手走了一段", "把你往身边拉了拉", "额头抵了抵你", "从背后轻轻抱了你"];
  var FLAG="e11.tpClean.r67";
  function has(){try{return typeof state!=="undefined"&&state&&Array.isArray(state.cards)}catch(e){return false}}
  function isTpGroup(id){
    try{
      if(!id)return true;
      var gs=(state.groups||[]);
      for(var i=0;i<gs.length;i++){if(gs[i]&&gs[i].id===id)return gs[i].kind==="tp"||gs[i].name==="回响字卡"}
    }catch(e){}
    return true;
  }
  function clean(){
    if(!has())return false;
    var set={},i,n=0;
    for(i=0;i<LEGACY.length;i++)set[String(LEGACY[i]).trim()]=1;
    try{
      var keep=[];
      (state.cards||[]).forEach(function(c){
        var t=c&&"tp"===c.kind?String(c.text||"").trim():"";
        if(t&&set[t]&&isTpGroup(c.groupId)){n++;return}
        keep.push(c);
      });
      if(n)state.cards=keep;
      if(n&&Array.isArray(state.groups)){
        state.groups=state.groups.filter(function(g){
          if(!g||"tp"!==g.kind)return true;
          return state.cards.some(function(c){return c&&c.groupId===g.id});
        });
      }
      if(Array.isArray(state.tpTrips)){
        var before=state.tpTrips.length;
        state.tpTrips=state.tpTrips.filter(function(t){return t&&"partner"!==t.side});
        if(before!==state.tpTrips.length)n++;
      }
      if(Array.isArray(state.tpNotes))state.tpNotes=state.tpNotes.filter(function(t){return t&&!t.__demo});
      try{if("tpCards" in state){delete state.tpCards;n++}}catch(e){}
      try{if("tpDays" in state){delete state.tpDays;n++}}catch(e){}
      try{if("tpGroupMode" in state){delete state.tpGroupMode;n++}}catch(e){}
      if(n){
        try{save()}catch(e){}
        try{window.__flushSave&&window.__flushSave(!0)}catch(e){}
        
      }
      try{localStorage.setItem(FLAG,"1")}catch(e){}
      return true;
    }catch(e){return false}
  }
  var tries=0;
  function tick(){
    tries++;
    var ready=!!window.__stateReady||(typeof state!=="undefined"&&state&&state.__savedAt);
    if(ready&&clean())return;
    if(tries<120)setTimeout(tick,300);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(tick,400)});
  else setTimeout(tick,400);
})();
