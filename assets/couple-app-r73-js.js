
(function(){
  function $(id){return document.getElementById(id)}
  function S(){try{return (typeof state!=="undefined"&&state)||null}catch(e){return null}}
  function pad(n){return (n<10?"0":"")+n}
  function d0(){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
  function parse(s){var m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s||""));return m?{y:+m[1],m:+m[2],d:+m[3]}:null}
  function fmt(p){return p?(p.y+"."+pad(p.m)+"."+pad(p.d)):"—"}
  
  function daysFrom(p){var t=new Date(p.y,p.m-1,p.d);return Math.round((d0()-t)/864e5)}
  function nextOf(p,repeat){
    if(!repeat)return new Date(p.y,p.m-1,p.d);
    var now=d0(),y=now.getFullYear();
    function mk(yy){var t=new Date(yy,p.m-1,p.d);if(t.getMonth()!==p.m-1)t=new Date(yy,p.m-1,28);return t}
    var t=mk(y);if(t<now)t=mk(y+1);return t;
  }
  function esc2(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function toast2(m){try{typeof toast==="function"?toast(m):0}catch(e){}}
  function persist(){
  /* r314：保存前先过一遍照片槽位，若启动竞态把它清空了，这里会先复原再落盘 */
  try{photoArr()}catch(e){}
  /* r314：背景同理 —— 内存里为空但上次有图，先把值补回去，别让空值覆盖掉 */
  try{
    var c0=cp();
    if(!c0.bg&&__bgKeep){c0.bg=__bgKeep;try{window.__cpApplyBg&&window.__cpApplyBg()}catch(e){}}
    else if(c0.bg&&c0.bg!==__bgKeep){__bgKeep=c0.bg}
  }catch(e){}
  try{typeof save==="function"&&save()}catch(e){}try{window.__flushSave&&window.__flushSave(!0)}catch(e){}}
  function startDate(){var s=S();return parse((s&&s.profile&&s.profile.anniv)||"2025-06-01")}
  function togetherDays(){var p=startDate();return p?Math.max(0,daysFrom(p)):0}
  function cp(){var s=S();if(!s)return{};s.couple=s.couple||{};return s.couple}

  /* ---------- 纪念日 ---------- */
  function annList(){var c=cp();if(!Array.isArray(c.annivs))c.annivs=[];return c.annivs}
  function pastOf(p,repeat){
    var now=d0(),t=new Date(p.y,p.m-1,p.d);
    if(!repeat)return t;
    var t2=new Date(now.getFullYear(),p.m-1,p.d);
    if(t2>now)t2=new Date(now.getFullYear()-1,p.m-1,p.d);
    return t2;
  }
  function signedOf(a,p){
    var rep=!!(a&&a.repeat),mode=(a&&a.mode)||"down";
    var t=(mode==="up")?pastOf(p,rep):nextOf(p,rep);
    return Math.round((t-d0())/864e5);
  }
  function dayTxt(signed){
    if(signed===0)return {cls:" is-today",pre:"",num:"今天",unit:""};
    if(signed>0)return {cls:"",pre:"还有 ",num:signed.toLocaleString(),unit:"<small>天</small>"};
    return {cls:" is-past",pre:"已经 ",num:Math.abs(signed).toLocaleString(),unit:"<small>天</small>"};
  }
  function renderAnn(){
    var box=$("cx-ann-strip");if(!box)return;
    var c0=cp();
    if(!c0.since){var t0=d0();c0.since=t0.getFullYear()+"-"+pad(t0.getMonth()+1)+"-"+pad(t0.getDate());try{persist()}catch(e){}}
    var sp=parse(c0.since),openDays=sp?Math.max(1,daysFrom(sp)+1):1;
    var h='<button type="button" class="ck-row is-auto" data-aid="__auto">'+
      '<span class="ck-rn">开通情侣空间</span>'+
      '<b class="ck-rd"><i>已经 </i>'+openDays.toLocaleString()+'<small>天</small></b></button>';
    var list=annList().map(function(a){
      var p=parse(a&&a.date);if(!p)return null;
      return {a:a,p:p,dd:signedOf(a,p)};
    }).filter(Boolean);
    list.sort(function(x,y){
      var px=x.a.pin?0:1,py=y.a.pin?0:1;
      if(px!==py)return px-py;
      var kx=x.dd>=0?x.dd:100000-x.dd,ky=y.dd>=0?y.dd:100000-y.dd;return kx-ky;
    });
    list.forEach(function(it){
      var t=dayTxt(it.dd);
      h+='<button type="button" class="ck-row'+t.cls+'" data-aid="'+esc2(it.a.id)+'">'+
        '<span class="ck-rn">'+(it.a.pin?'<em></em>':'')+esc2(it.a.name||"纪念日")+'</span>'+
        '<b class="ck-rd">'+(t.pre?'<i>'+t.pre+'</i>':'')+t.num+t.unit+'</b></button>';
    });
    box.innerHTML=h;
    box.querySelectorAll(".ck-row[data-aid]").forEach(function(b){
      b.onclick=function(){
        if(b.__lp){b.__lp=0;return}
        var id=b.getAttribute("data-aid");
        if(id==="__auto"){toast2("这条跟着开通的天数自动算");return}
        openSheet(id);
      };
      var tm=0,sx=0;
      b.addEventListener("pointerdown",function(e){
        sx=e.clientX;tm=setTimeout(function(){
          tm=0;b.__lp=1;
          var id=b.getAttribute("data-aid");if(id==="__auto")return;
          var it=annList().filter(function(x){return x&&x.id===id})[0];
          if(!it)return;
          it.pin=!it.pin;persist();renderAnn();
          toast2(it.pin?"已置顶":"取消置顶");
        },550);
      });
      b.addEventListener("pointermove",function(e){if(tm&&Math.abs(e.clientX-sx)>8){clearTimeout(tm);tm=0}});
      b.addEventListener("pointerup",function(){if(tm){clearTimeout(tm);tm=0}});
      b.addEventListener("pointercancel",function(){if(tm){clearTimeout(tm);tm=0}});
    });
  }
  var editing="";
  function openSheet(id){
    editing=id||"";
    var it=null;
    if(editing)it=annList().filter(function(x){return x&&x.id===editing})[0]||null;
    $("cx-sh-title").textContent=it?"编辑纪念日":"添加纪念日";
    $("cx-ann-name").value=it?String(it.name||""):"";
    $("cx-ann-date").value=it?String(it.date||"").slice(0,10):"";
    $("cx-ann-repeat").checked=it?!!it.repeat:true;
    setMode(it?(it.mode==="up"?"up":"down"):"down");
    $("cx-ann-del").classList.toggle("show",!!it);
    $("cx-sheet").classList.add("open");
  }
  function setMode(m){
    var box=$("cx-ann-mode");if(!box)return;
    if(!box.__b){box.__b=1;box.addEventListener("click",function(e){
      var b=e.target&&e.target.closest?e.target.closest("button[data-m]"):null;
      if(b)setMode(b.getAttribute("data-m"));
    });}
    box.querySelectorAll("button[data-m]").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-m")===m)});
  }
  function closeSheet(){$("cx-sheet").classList.remove("open");editing=""}
  function saveAnn(){
    if(!S())return;
    var name=($("cx-ann-name").value||"").trim();
    var date=$("cx-ann-date").value||"";
    var rep=!!$("cx-ann-repeat").checked;
    var mEl=document.querySelector("#cx-ann-mode button.on"),mode=mEl?mEl.getAttribute("data-m"):"down";
    if(!name){toast2("给这个日子起个名字");return}
    if(!parse(date)){toast2("选一个日期");return}
    var arr=annList();
    if(editing){
      var it=arr.filter(function(x){return x&&x.id===editing})[0];
      if(it){it.name=name;it.date=date;it.repeat=rep;it.mode=mode}
    }else{
      arr.push({id:"a"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:name,date:date,repeat:rep,mode:mode});
    }
    persist();closeSheet();renderAnn();renderEntry();
  }
  function delAnn(){
    if(!editing)return;
    cp().annivs=(annList()||[]).filter(function(x){return !x||x.id!==editing});
    persist();closeSheet();renderAnn();renderEntry();
  }

  /* ---------- 首次进入 ---------- */
  function cxIsOpen(){
    var v=$("view-couple");if(!v)return false;
    var cs=getComputedStyle(v);
    return cs.display!=="none"&&cs.visibility!=="hidden"&&v.getBoundingClientRect().width>10;
  }
  function cxReset(){
    var el=$("cx-intro");if(!el)return null;
    el.classList.remove("out","toB","cx-dark");
    if(document.body.classList.contains("ui-dark"))el.classList.add("cx-dark");
    var st=$("cx-in-stage");if(st)st.classList.remove("done");
    var k=$("cx-in-card");if(k)k.classList.remove("show","bye");
    ["cx-in-j1","cx-in-j2","cx-in-jh","cx-in-jt"].forEach(function(id){
      var e=$(id);if(!e)return;e.style.animation="none";void e.offsetWidth;e.style.animation="";
    });
    var jr=document.querySelector("#cx-in-join .cx-in-jring");
    if(jr){jr.style.animation="none";void jr.offsetWidth;jr.style.animation="";}
    return el;
  }
  function maybeIntro(force){
    var __el0=$("cx-intro");
    /* r306：建立动画默认永久关闭，只有「重看建立动画」才播。
       这层是 z-index:70 的全屏白底，一旦挂住，情侣空间的一切（含换背景）都被它盖住，
       用户看到的永远是那张 elevenx11.txt 卡 —— 这就是“换了背景却没生效”的真凶。 */
    if(!force&&!window.__cxForceIntro){ try{cxSealIntro(__el0)}catch(e){} try{markJoined()}catch(e){} return; }
    if(window.__cxRunning)return;
    var el=__el0;if(!el)return;
    var c=cp();
    /* r298：建立动画一辈子只放一次。之前 joined 一旦没存住，每进一次情侣空间都弹，
       而且这层盖在页面上，「换背景」点在它上面就表现成"点换背景变成建立动画"。 */
    try{
      if(!force&&!window.__cxForceIntro){
        if(localStorage.getItem("e11.cxIntro.seen.v1")==="1"){ markJoined(); cxSealIntro(el); return; }
        /* r300：只要情侣空间里已经有内容（背景/照片/名字/纪念日），就绝不是"首次建立"，
           一律不播建立动画。之前只认 joined 标志，标志一丢就会在点照片面板时又弹出来。 */
        var hasContent=false;
        try{
          var c0=cp();
          if(c0&&c0.bg) hasContent=true;
          try{ var pa=photoArr()||[]; for(var pi=0;pi<pa.length;pi++){ if(pa[pi]){ hasContent=true; break } } }catch(eP){}
          try{
            var pr=(window.state&&state.profile)||{};
            if(pr.cpPhoto||pr.cpPhotoCard||pr.cpPhotoSub||pr.cpMeName||pr.cpPnName) hasContent=true;
          }catch(eS){}
          try{ if(window.state&&state.messages&&state.messages.length>4) hasContent=true }catch(eM){}
        }catch(eC){}
        if(hasContent){ markJoined(); cxSealIntro(el); return; }
        localStorage.setItem("e11.cxIntro.seen.v1","1");
      }
    }catch(e){}
    if((c.joined&&!force&&!window.__cxForceIntro)||el.__done)return;
    el.__done=1;window.__cxRunning=1;
    try{setTimeout(function(){try{if(el.style.display!=="none"&&!el.classList.contains("out")){endIntro()}}catch(e){}},7000)}catch(e){}
    cxReset();
    var avMe=$("cp-av-me"),avPn=$("cp-av-partner");
    var sMe=avMe?avMe.src:"",sPn=avPn?avPn.src:"";
    if($("cx-in-av1"))$("cx-in-av1").src=sPn||sMe||"";
    if($("cx-in-j1"))$("cx-in-j1").src=sPn||sMe||"";
    if($("cx-in-j2"))$("cx-in-j2").src=sMe||sPn||"";
    var ek=document.querySelector("#cx-in-stage .cx-in-ekg");
    if(ek){ek.style.animation="none";void ek.offsetWidth;ek.style.animation="";}
    var nm=(($("cx-nm-pn")&&$("cx-nm-pn").textContent)||"对方").trim();
    if($("cx-in-nm"))$("cx-in-nm").textContent=nm;
    el.style.display="block";el.classList.add("open");
    setTimeout(function(){var st=$("cx-in-stage");if(st)st.classList.add("done")},1500);
    setTimeout(function(){var k=$("cx-in-card");if(k)k.classList.add("show")},1580);
  }
  function cxLeaveToMe(){
    try{showView("view-me")}catch(e){}
  }
  function endIntro(leave){
    var el=$("cx-intro");if(!el)return;
    el.classList.remove("open");el.classList.add("out");
    setTimeout(function(){
      el.classList.remove("out","toB");
      el.style.display="none";window.__cxRunning=0;window.__cxForceIntro=0;
      try{cp().joined=1;persist()}catch(e){}
      if(leave)cxLeaveToMe();
    },480);
  }
  function armIntro(){
    var el=$("cx-intro");if(!el)return;
    if(!window.__cxForceIntro){ try{cxSealIntro(el)}catch(e){} return; }
    var c=cp();
    if(c.joined||el.__done)return;
    /* r301：放过一次 / 已有内容，就不再挂观察器，杜绝视图重排把动画拉回来 */
    try{
      if(localStorage.getItem("e11.cxIntro.seen.v1")==="1"){cxSealIntro(el);return}
    }catch(e){}
    if(cxIsOpen()){try{maybeIntro()}catch(e){}return;}
    if(window.__cxArm)return;
    var v=$("view-couple");if(!v||!window.MutationObserver)return;
    window.__cxArm=1;
    var mo=new MutationObserver(function(){
      if(cxIsOpen()){
        mo.disconnect();window.__cxArm=0;
        try{maybeIntro()}catch(e){}
      }
    });
    mo.observe(v,{attributes:true,attributeFilter:["class","style"]});
  }
  function bindIntro(){
    var el=$("cx-intro");if(!el||el.__b)return;el.__b=1;
    var yes=$("cx-in-yes"),no=$("cx-in-no"),pop=$("cx-in-card");
    if(yes)yes.onclick=function(){
      if(pop)pop.classList.add("bye");
      setTimeout(function(){el.classList.add("toB")},330);
      setTimeout(function(){
        cp().joined=1;try{persist()}catch(e){}
        try{renderHero();renderAnn()}catch(e){}
      },1500);
      setTimeout(function(){endIntro(false)},3300);
    };
    if(no)no.onclick=function(){
      if(pop){pop.classList.add("bye");pop.classList.remove("show")}
      setTimeout(function(){endIntro(true)},320);
    };
  }

  /* ---------- 纪念卡 ---------- */
  function roundRect(c,x,y,w,h,r){
    c.beginPath();
    c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
    c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);
    c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();
  }
  function loadImg(src){
    return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=src});
  }
  function drawCover(c,im,x,y,w,h){
    if(!im)return;
    var sw=im.width,sh=im.height,sc=Math.max(w/sw,h/sh);
    var dw=sw*sc,dh=sh*sc;
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.restore();
  }
  function makeCard(){
    try{
      var W=750,H=1334,cv=document.createElement("canvas");
      cv.width=W;cv.height=H;var c=cv.getContext("2d");
      var dark=document.getElementById("view-couple").classList.contains("ck-ondark");
      var bg=(cp().bg)||"";
      var base=dark?"#0B0B0D":"#F2F2F7";
      if(bg&&bg.indexOf("data:")!==0&&bg.indexOf("http")!==0)base=bg;
      c.fillStyle=base;c.fillRect(0,0,W,H);
      var ink=dark?"#F5F5F7":"#111114",sub=dark?"#9A9AA0":"#8A8A8E";
      c.textAlign="center";
      c.fillStyle=sub;c.font="500 26px -apple-system,PingFang SC,sans-serif";
      c.fillText("我 们",W/2,120);
      c.fillStyle=ink;c.font="700 132px -apple-system,PingFang SC,sans-serif";
      c.fillText(togetherDays().toLocaleString(),W/2,270);
      c.fillStyle=sub;c.font="500 28px -apple-system,PingFang SC,sans-serif";
      var p0=startDate();
      c.fillText("在一起 · 从 "+(p0?fmt(p0):"—")+" 开始",W/2,330);
      var arr=photoArr(),cur=curPhoto(),it=arr[cur];
      var px=75,py=356,pw=W-150,ph=801;
      c.save();
      c.shadowColor=dark?"rgba(0,0,0,.7)":"rgba(60,70,90,.28)";c.shadowBlur=40;c.shadowOffsetY=16;
      c.fillStyle=dark?"#F2F2F2":"#FFFFFF";roundRect(c,px,py,pw,ph,10);c.fill();c.restore();
      if(it&&it.src){
        loadImg(it.src).then(function(im){
          drawCover(c,im,px+18,py+18,pw-36,ph-96);
          finish();
        });
      }else{
        c.fillStyle=sub;c.font="500 30px -apple-system,PingFang SC,sans-serif";
        c.fillText("还没有照片",W/2,py+ph/2);finish();
      }
      function finish(){
        c.textAlign="center";c.fillStyle=sub;c.font="500 26px -apple-system,PingFang SC,sans-serif";
        c.fillText((it&&it.date?it.date+"  ·  ":"")+(cur+1)+" / 9",W/2,py+ph-38);
        c.fillStyle=sub;c.font="500 22px -apple-system,PingFang SC,sans-serif";
        c.fillText("Eleven×11",W/2,H-56);
        var url=cv.toDataURL("image/png");
        var a=document.createElement("a");
        a.href=url;a.download="我们-"+togetherDays()+"天.png";
        document.body.appendChild(a);a.click();
        setTimeout(function(){try{a.remove()}catch(e){}},400);
        toast2("纪念卡已保存");
      }
    }catch(e){toast2("生成失败，再试一次")}
  }

  /* ---------- 更多菜单 / 背景 / 批量 ---------- */
  function lumOf(hex){
    var m=/^#([0-9a-f]{6})$/i.exec(String(hex||""));if(!m)return null;
    var n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
    return (0.299*r+0.587*g+0.114*b)/255;
  }
  var __BIGREF_TAG="\u0000bigref:";
  function applyBg(){
    /* r304：给情侣空间加一个独立背景层。
       之前把图设在 #view-couple 自身，内容层（ck-body 等）铺在上面，
       加上缓存键 __bk 提前 return，换图后常常“看不出变化”或干脆没画上。 */
    var el=$("view-couple");if(!el)return;
    try{if(!window.__cxForceIntro)cxSealIntro($("cx-intro"))}catch(e){}
    var bg=(cp().bg)||"default";
    /* r308：背景图被外置到 IndexedDB 后，这里拿到的是 \0bigref:xxx 引用，
       以前不认识就直接当颜色名塞进 backgroundColor，等于背景丢失。 */
    if(typeof bg==="string"&&bg.slice(0,8)===__BIGREF_TAG){
      var __rid=bg.slice(8);
      try{
        if(typeof window.__bigRefFix==="function"){
          var __nv=window.__bigRefFix(bg,window.__bigPendingMap&&window.__bigPendingMap());
          if(__nv&&__nv!==bg)bg=__nv;
        }
      }catch(e){}
      if(typeof bg==="string"&&bg.slice(0,8)===__BIGREF_TAG){
        try{
          if(typeof dbGet==="function"){
            dbGet("bigimg:"+__rid).then(function(v){
              if(v&&typeof v==="string"){try{cp().bg=v;applyBg()}catch(e){}}
            }).catch(function(){});
          }
        }catch(e){}
        return;
      }
    }
    var key=String(bg)+(document.body.classList.contains("ui-dark")?"|d":"|l");
    var lay=$("cx-bglayer");
    if(!lay){
      lay=document.createElement("div");lay.id="cx-bglayer";lay.className="cx-bglayer";
      try{el.insertBefore(lay,el.firstChild||null)}catch(e){el.appendChild(lay)}
    }
    if(el.__bk===key&&lay.__layK===key)return;
    el.__bk=key;lay.__layK=key;
    el.style.backgroundImage="";el.style.backgroundSize="";el.style.backgroundPosition="";try{el.style.removeProperty("background-color")}catch(_e){el.style.backgroundColor=""}
    el.classList.remove("ck-onlight","ck-ondark");
    lay.style.backgroundImage="";
    if(bg==="default"){
      el.classList.remove("cx-has-bg");
      el.classList.add(document.body.classList.contains("ui-dark")?"ck-ondark":"ck-onlight");
      return;
    }
    var isImg=(bg.indexOf("data:")===0||bg.indexOf("http")===0||bg.indexOf("blob:")===0);
    if(isImg){
      lay.style.backgroundImage='url("'+String(bg).replace(/"/g,"%22")+'")';
      lay.style.backgroundSize="cover";
      lay.style.backgroundPosition="center";
      lay.style.backgroundRepeat="no-repeat";
      el.classList.add("cx-has-bg","ck-ondark");
      var pic=new Image();
      pic.onload=function(){
        try{
          var c=document.createElement("canvas");c.width=16;c.height=16;
          var g=c.getContext("2d");g.drawImage(pic,0,0,16,16);
          var d=g.getImageData(0,0,16,16).data,tot=0;
          for(var i=0;i<d.length;i+=4){tot+=(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2])/255}
          var L=tot/(d.length/4);
          if(el.__bk!==key)return;
          el.classList.remove("ck-onlight","ck-ondark");
          el.classList.add(L>0.58?"ck-onlight":"ck-ondark");
        }catch(e){}
      };
      pic.onerror=function(){};
      pic.src=bg;return;
    }
    el.classList.remove("cx-has-bg");
    /* r318：样式表里有 #view-couple{background:var(--ck-bg,#F7F7F7)!important}，
       普通 inline background-color 永远输给它，点了底色看着完全没反应（实测 5 个色全不变）。
       这里用 important 压过去，切回「默认」或看图时再 remove 掉。 */
    try{el.style.setProperty("background-color",String(bg),"important")}catch(_e2){el.style.backgroundColor=bg}
    var L2=lumOf(bg);
    el.classList.add((L2!=null&&L2>0.55)?"ck-onlight":"ck-ondark");
  }
  function closeMore(){var m=$("cx-more");if(m)m.classList.remove("open");try{markJoined()}catch(e){}}

  /* r278：打开过「照片」面板即视为情侣空间已建立，并彻底关掉建立动画层，
     避免换背景 / 点面板时又弹一次建立动画。 */
  /* r301：判定为"已建立"时，把建立动画层彻底封印：
     display:none + hidden 属性 + data-cx-off，任何途径都显示不出来，
     只有用户主动点「重看建立动画」才会解开。 */
  function cxSealIntro(el){
    try{
      el=el||$("cx-intro");if(!el)return;
      el.__done=1;
      el.classList.remove("open","out","toB");
      el.style.display="none";
      el.setAttribute("hidden","");
      el.setAttribute("data-cx-off","1");
      window.__cxRunning=0;
    }catch(e){}
  }
  window.__cxSealIntro=cxSealIntro;
  function markJoined(){
    try{var c=cp();if(!c.joined){c.joined=1;persist()}}catch(e){}
    try{
      var el=$("cx-intro");
      if(el){el.__done=1;el.classList.remove("open","out","toB");el.style.display="none";}
      window.__cxRunning=0;window.__cxForceIntro=0;
    }catch(e){}
  }
  window.__cxMarkJoined=markJoined;
  function bindMore(){
    var btn=$("btn-couple-more"),m=$("cx-more");
    if(btn&&!btn.__b){btn.__b=1;btn.onclick=function(e){e.stopPropagation();try{markJoined()}catch(_e){};try{cxSealIntro()}catch(_e2){};m.classList.toggle("open")}}
    if(m&&!m.__b){
      m.__b=1;
      $("cx-more-bg").onclick=closeMore;
      $("cx-batch").onclick=function(){try{markJoined()}catch(_e){};closeMore();setTimeout(pickBatch,180)};
      $("cx-share").onclick=function(){try{markJoined()}catch(_e){};closeMore();setTimeout(makeCard,220)};
      if($("cx-replay"))$("cx-replay").onclick=function(){
        closeMore();
        window.__cxForceIntro=1;window.__cxRunning=0;
        var el=$("cx-intro");if(el){el.__done=0;el.removeAttribute("hidden");el.removeAttribute("data-cx-off");el.style.display="";el.classList.remove("out","toB")}
        setTimeout(function(){try{maybeIntro(true)}catch(e){}},240);
      };
      $("cx-clear").onclick=function(){
        try{markJoined()}catch(_e){}
        var arr=photoArr();for(var i=0;i<PH_N;i++)arr[i]=null;
        cp().phIdx=0;persist();renderPhotos();closeMore();toast2("照片清空了");
      };
      $("cx-bgs").onclick=function(e){
        var b=e.target&&e.target.closest?e.target.closest("button[data-bg]"):null;if(!b)return;
        try{markJoined()}catch(_e){}
        var v=b.getAttribute("data-bg");
        if(v==="__img"){pickBg();return}
        cp().bg=(v==="default"?"":v);cp().joined=1;persist();applyBg();
        if(v==="default"){
          try{if(window.state&&state.skin){state.skin.coupleImage=""}}catch(e){}
          try{if(window.__e11BgClearPath)window.__e11BgClearPath(["skin","coupleImage"])}catch(e){}
          try{if(window.__applyCoupleBg)window.__applyCoupleBg()}catch(e){}
          try{var _g=document.querySelector("#view-couple .gb-bg");if(_g){_g.style.backgroundImage=""}}catch(e){}
          try{typeof save==="function"&&save()}catch(e){}
        }
        Array.prototype.forEach.call($("cx-bgs").children,function(x){x.classList.toggle("on",x===b)});
      };
    }
  }
  function pickBg(){
    try{cp().joined=1;persist()}catch(e){}
    var inp=document.createElement("input");
    inp.type="file";inp.accept="image/*";
    /* r302：display:none 的 file input 在部分安卓 WebView / 国产浏览器里点了没反应，
       改成 1px 透明悬浮，保证一定能拉起选择器 */
    inp.style.cssText="position:fixed;left:-9px;top:-9px;width:1px;height:1px;opacity:0;border:0;padding:0;z-index:-1";
    document.documentElement.appendChild(inp);
    var fired=false;
    inp.onchange=function(){
      fired=true;
      var f=inp.files&&inp.files[0];
      try{inp.remove()}catch(e){}
      if(!f)return;
      toast2("正在处理图片…");
      compress(f,1400).then(function(src){
        if(!src){toast2("这张读不出来，换一张试试");return}
        /* r303：先真正把背景画上去，再存档。
           之前 persist() 在前，图一大就抛配额异常，把后面的 applyBg() 整条断掉 →
           用户看到的正是「点了、也选了，但背景没变」。 */
        cp().bg=src;cp().joined=1;
        try{applyBg()}catch(e){}
        try{if(window.state&&state.skin)state.skin.coupleImage=src}catch(e){}
        try{if(window.__applyCoupleBg)window.__applyCoupleBg()}catch(e){}
        try{applyBg()}catch(e){}
        var bgOk=false;
        try{var __L=$("cx-bglayer");bgOk=!!(__L&&String(__L.style.backgroundImage||"").indexOf("url(")>=0)}catch(e){}
        try{persist()}catch(e){toast2("背景已换好，但这张太大存不下，退出后可能丢失")}
        try{typeof save==="function"&&save()}catch(e){}
        if(!bgOk)toast2("背景图没能显示，换一张小一点的图试试");
        Array.prototype.forEach.call($("cx-bgs").children,function(x){x.classList.toggle("on",x.getAttribute("data-bg")==="__img")});
        closeMore();
        toast2("背景已换好");
      }).catch(function(){toast2("这张读不出来，换一张试试")});
    };
    try{inp.click()}catch(e){toast2("打不开选图，请重试")}
    setTimeout(function(){try{if(!fired&&inp.parentNode)inp.remove()}catch(e){}},120000);
  }
  function pickBatch(){
    var inp=document.createElement("input");
    inp.type="file";inp.accept="image/*";inp.multiple=true;
    inp.style.cssText="position:fixed;left:-9px;top:-9px;width:1px;height:1px;opacity:0;border:0;padding:0;z-index:-1";
    document.documentElement.appendChild(inp);
    var firedB=false;
    inp.onchange=function(){
      firedB=true;
      var fs=inp.files?Array.prototype.slice.call(inp.files):[];
      try{inp.remove()}catch(e){}
      if(!fs.length)return;
      var arr=photoArr(),slots=[];
      for(var i=0;i<PH_N;i++){if(!arr[i]||!arr[i].src)slots.push(i)}
      if(!slots.length){toast2("九张都满了，先删一张");return}
      var use=fs.slice(0,slots.length),done=0;
      use.forEach(function(f,k){
        compress(f,900).then(function(src){
          if(src){var now=new Date();arr[slots[k]]={src:src,date:pad(now.getMonth()+1)+"."+pad(now.getDate())}}
          if(++done===use.length){
            persist();renderPhotos();
            toast2(use.length<fs.length?("先放进 "+use.length+" 张，其余放不下了"):("已放进 "+done+" 张"));
          }
        });
      });
    };
    try{inp.click()}catch(e){toast2("打不开选图，请重试")}
    setTimeout(function(){try{if(!firedB&&inp.parentNode)inp.remove()}catch(e){}},120000);
  }

  /* ---------- 拍立得 ---------- */
  var PH_N=9;
  /* r314：照片槽位保护。
   实测故障：导入照片 → 退出 → 重进，DB 里 0.3s 时还是 \0bigref 引用，
   2s 后变成 9 个 null —— 启动竞态期间内存里 photos 还是空壳，
   photoArr() 补了 9 个 null，随便一次 persist/save 就把 null 写回库，
   真图虽还在 IndexedDB 但引用没了，照片等于永久消失。
   现在：有图就记住一份快照；一旦发现被清空，立刻用快照复原，再交给渲染。
   另外不再主动 push null，用 undefined 占位即可（渲染逻辑本来就按 i<PH_N 走）。 */
var __photoKeep=null,__bgKeep="";
/* r314：跨页面重开后模块变量是空的，先从 DB 把上次的照片快照捞回来，
   这样即使启动竞态把内存清空，photoArr() 也有东西可复原。 */
try{
  if(typeof dbGet==="function"){
    dbGet("state").then(function(d){
      var dp=d&&d.couple&&d.couple.photos,dbg=d&&d.couple&&d.couple.bg;
      if(Array.isArray(dp)&&dp.some(function(x){return x&&x.src})){
        if(!__photoKeep){__photoKeep=dp}
        try{var c=(window.state||(typeof state!=="undefined"&&state)||{}).couple;if(c&&!(c.photos||[]).some(function(x){return x&&x.src})){c.photos=dp;window.renderPhotos&&window.renderPhotos()}}catch(e){}
      }
      /* r314：背景同样会在启动竞态里被清空，先把 DB 里的值记下来 */
      if(typeof dbg==="string"&&dbg){__bgKeep=dbg}
    }).catch(function(){});
  }
}catch(e){}
function photoArr(){
  var c=cp();
  if(!Array.isArray(c.photos))c.photos=[];
  var has=false;
  try{has=c.photos.some(function(x){return x&&x.src})}catch(e){}
  if(has){try{__photoKeep=JSON.parse(JSON.stringify(c.photos))}catch(e){}}
  else if(__photoKeep&&__photoKeep.some(function(x){return x&&x.src})){
    try{c.photos=JSON.parse(JSON.stringify(__photoKeep))}catch(e){}
  }
  if(c.photos.length>PH_N)c.photos.length=PH_N;
  return c.photos
}
  function curPhoto(){var v=(cp().phIdx|0)||0;return Math.max(0,Math.min(PH_N-1,v))}
  function layoutPhoto(){
    var box=$("cx-photos");if(!box)return;
    var cur=curPhoto();
    Array.prototype.forEach.call(box.children,function(el,i){
      var N=box.children.length||PH_N,rel=(i-cur+N)%N;
      el.classList.remove("pos-l","pos-c","pos-r","off");
      if(rel===0)el.classList.add("pos-c");
      else if(rel===1)el.classList.add("pos-r");
      else if(rel===N-1)el.classList.add("pos-l");
      else el.classList.add("off");
      if(!el.__dragging)el.style.transform="";
    });
    var cnt=$("cx-ph-count");if(cnt)cnt.textContent=(cur+1)+" / "+(box.children.length||PH_N);
  }
  function goPhoto(n){
    var c=cp(),cur=curPhoto(),N=(photoArr().length||PH_N),ni=((n%N)+N)%N;
    if(ni===cur)return;
    c.phIdx=ni;try{persist()}catch(e){}
    layoutPhoto();
  }
  try{window.__cpApplyBg=applyBg}catch(e){}
  function renderPhotos(){
    var box=$("cx-photos");if(!box)return;
    try{if(window.__avFixState)window.__avFixState()}catch(e){}
    var arr=photoArr(),h="";
    for(var i=0;i<PH_N;i++){
      var p=arr[i];
      if(p&&p.src){
        h+='<div class="ck-card" data-pi="'+i+'"><img src="'+String(p.src).replace(/"/g,"&quot;")+'" alt="" draggable="false"><span class="cap">'+esc2(p.date||"")+'</span></div>';
      }else{
        h+='<div class="ck-card empty" data-add="'+i+'"><span class="plus">&#65291;</span></div>';
      }
    }
    box.innerHTML=h;
    box.querySelectorAll("img").forEach(function(im){
      if(im.complete&&im.naturalWidth)im.classList.add("in");
      else im.addEventListener("load",function(){im.classList.add("in")});
    });
    layoutPhoto();
    if(!box.__bind){box.__bind=1;bindStage(box)}
    applyBg();bindMore();bindIntro();armIntro();
  }
  function bindStage(box){
    var sx=0,sy=0,dx=0,active=null,down=false,moved=false,timer=0;
    function stopTimer(){if(timer){clearTimeout(timer);timer=0}}
    box.addEventListener("pointerdown",function(e){
      var el=e.target&&e.target.closest?e.target.closest(".ck-card"):null;
      if(!el)return;
      active=el;down=true;moved=false;dx=0;sx=e.clientX;sy=e.clientY;
      el.style.transition="none";
      stopTimer();
      timer=setTimeout(function(){
        timer=0;
        var pi=el.getAttribute("data-pi");
        if(!moved&&pi!=null){
          var a=photoArr(),it=a[+pi];
          if(it&&it.src){moved=true;el.style.transition="";el.style.transform="";openViewer(it.src,"photo",+pi)}
        }
      },620);
    });
    box.addEventListener("pointermove",function(e){
      if(!down||!active)return;
      var mx=e.clientX-sx,my=e.clientY-sy;
      if(Math.abs(mx)>7||Math.abs(my)>7){moved=true;stopTimer()}
      if(Math.abs(mx)>Math.abs(my)+2&&active.classList.contains("pos-c")){
        dx=mx;
        active.style.transform="translate(-50%,-50%) translateX("+(dx*0.9)+"px) rotate("+(dx*0.014)+"deg) scale(1)";
      }
    });
    function finish(e){
      if(!down)return;
      down=false;stopTimer();
      var el=active;active=null;
      if(!el)return;
      el.style.transition="";el.style.transform="";
      if(Math.abs(dx)>62){
        var cur=curPhoto();
        setTimeout(function(){goPhoto(cur+(dx<0?1:-1))},0);return;
      }
      if(e&&e.type==="pointerup"&&!moved){
        var pi=el.getAttribute("data-pi"),ai=el.getAttribute("data-add");
        if(ai!=null){pickPhoto(+ai);return}
        if(pi!=null){
          if(el.classList.contains("pos-c"))pickPhoto(+pi);
          else goPhoto(+pi);
        }
      }
    }
    box.addEventListener("pointerup",finish);
    box.addEventListener("pointercancel",finish);
  }
  function pop(el){el.classList.add("pop");setTimeout(function(){el.classList.remove("pop")},200)}
  function pickPhoto(idx){
    var inp=document.createElement("input");
    inp.type="file";inp.accept="image/*";inp.style.display="none";
    document.body.appendChild(inp);
    inp.onchange=function(){
      var f=inp.files&&inp.files[0];
      try{inp.remove()}catch(e){}
      if(f)addPhoto(f,idx);
    };
    inp.click();
  }
  function compress(file,max){
    return new Promise(function(res){
      var __done=false;
      function fin(v){if(__done)return;__done=true;res(v)}
      setTimeout(function(){fin("")},9000);
      function draw(img){
        try{
          var w=img.width||img.naturalWidth,h=img.height||img.naturalHeight;
          var sc=Math.min(1,max/Math.max(w,h));
          var c=document.createElement("canvas");
          c.width=Math.max(1,Math.round(w*sc));c.height=Math.max(1,Math.round(h*sc));
          var x=c.getContext("2d");x.imageSmoothingQuality="high";
          x.drawImage(img,0,0,c.width,c.height);
          var u="";
          try{u=c.toDataURL("image/webp",.84)}catch(e){}
          if(!u||u.indexOf("data:image")<0)u=c.toDataURL("image/jpeg",.84);
          fin(u);
        }catch(e){fin("")}
      }
      try{
        if(window.createImageBitmap&&file.slice){
          createImageBitmap(file).then(draw).catch(function(){
            var u=URL.createObjectURL(file),im=new Image();
            im.onload=function(){URL.revokeObjectURL(u);draw(im)};
            im.onerror=function(){URL.revokeObjectURL(u);res("")};
            im.src=u;
          });
        }else{
          var u2=URL.createObjectURL(file),im2=new Image();
          im2.onload=function(){URL.revokeObjectURL(u2);draw(im2)};
          im2.onerror=function(){URL.revokeObjectURL(u2);res("")};
          im2.src=u2;
        }
      }catch(e){fin("")}
    });
  }
  function addPhoto(file,idx){
    compress(file,900).then(function(src){
      if(!src){toast2("这张读不出来，换一张");return}
      var arr=photoArr(),now=new Date();
      arr[idx]={src:src,date:pad(now.getMonth()+1)+"."+pad(now.getDate())};
      persist();renderPhotos();
    });
  }
  function delPhoto(idx){var arr=photoArr();arr[idx]=null;persist();renderPhotos()}

  /* ---------- 大图 ---------- */
  var vCtx=null,vIdx=null;
  function openViewer(src,ctx,idx){
    vCtx=ctx||null;vIdx=(idx==null?null:idx);
    $("cx-vimg").src=src;
    var sw=$("cx-vswap");if(sw)sw.style.display=(ctx==="photo")?"":"none";
    $("cx-viewer").classList.add("open");
  }
  function closeViewer(){$("cx-viewer").classList.remove("open");vCtx=null;vIdx=null}

  /* ---------- 顶部 ---------- */
  function renderHero(){
    var s=S();if(!s)return;
    var dn=$("cx-dnum");if(dn)dn.textContent=togetherDays().toLocaleString();
    var p=startDate(),sc=$("cx-since");if(sc)sc.textContent=p?("从 "+fmt(p)+" 开始"):"";
    var me=$("cx-nm-me"),pn=$("cx-nm-pn");
    if(me)me.textContent=__cxMeName();
    if(pn)pn.textContent=__cxPnName();
    var am=$("cp-av-me");if(am){var a1=(s.me&&s.me.avatar)||"";try{if(window.__avatarPickFor)a1=window.__avatarPickFor("couple","me")||a1}catch(e){}if(a1&&am.getAttribute("src")!==a1)am.src=a1;if(!am.__fb){am.__fb=1;am.addEventListener("error",function(){if(!this.__fbd){this.__fbd=1;try{this.src=window.__avatarPickFor?window.__avatarPickFor("couple","me"):this.src}catch(e){}}})}}
    var ap=$("cp-av-partner");if(ap){var a2=(s.partner&&s.partner.avatar)||"";try{if(window.__avatarPickFor)a2=window.__avatarPickFor("couple","partner")||a2}catch(e){}if(a2&&ap.getAttribute("src")!==a2)ap.src=a2;if(!ap.__fb){ap.__fb=1;ap.addEventListener("error",function(){if(!this.__fbd){this.__fbd=1;try{this.src=window.__avatarPickFor?window.__avatarPickFor("couple","partner"):this.src}catch(e){}}})}}
  }

  /* ---------- 入口 ---------- */
  function renderEntry(){
    var s=S();if(!s)return;
    var days=togetherDays(),n=annList().length;
    var me=$("cx3-av-me"),pn=$("cx3-av-pn");
    if(me&&s.me)me.src=s.me.avatar||"";
    if(pn&&s.partner)pn.src=s.partner.avatar||"";
    var sub=$("cx3-sub");
    if(sub)sub.textContent="在一起 "+days.toLocaleString()+" 天"+(n?(" · "+n+" 个纪念日"):"");
    var t=$("cp2-block-couple");
    if(t){
      var tt=t.querySelector(".cx3-t");
      if(tt&&tt.textContent!=="我们")tt.textContent="我们";
    }
    try{
      var e=$("cp2-block-couple"),st=$("cp2-block-stats"),ch=$("cp2-block-chat"),inner=$("cp2-inner");
      if(e&&ch&&inner&&ch.offsetHeight>8){
        var rt=ch.getBoundingClientRect(),ri=inner.getBoundingClientRect();
        var k=(inner.offsetHeight&&ri.height)?(ri.height/inner.offsetHeight):1;
        if(!k||!isFinite(k))k=1;
        var top=Math.round((rt.top-ri.top)/k+(rt.height/k-84)/2);
        if(top<8)top=8;
        var lw=Math.round((rt.left-ri.left)/k);
        var leftA=lw-172,leftB=leftA+84;
        if(leftA<8){leftA=8;leftB=92}
        if(e.style.top!==top+"px")e.style.top=top+"px";
        if(e.style.left!==leftA+"px")e.style.left=leftA+"px";
        if(st){
          if(st.style.top!==top+"px")st.style.top=top+"px";
          if(st.style.left!==leftB+"px")st.style.left=leftB+"px";
        }
      }
    }catch(err){}
  }
  function renderAll(){
    try{renderHero()}catch(e){}
    try{renderAnn()}catch(e){}
    try{renderPhotos()}catch(e){}
    try{renderEntry()}catch(e){}
  }

  /* ---------- 绑定 ---------- */
  var bound=0;
  function bind(){
    if(bound)return true;
    var v=$("view-couple");if(!v)return false;
    bound=1;
    var add=$("cx-ann-add");if(add)add.onclick=function(){openSheet("")};
    var addRow=$("cx-ann-add-row");if(addRow)addRow.onclick=function(){openSheet("")};
    var cl=$("cx-sh-close");if(cl)cl.onclick=closeSheet;
    var bg=$("cx-sheet-bg");if(bg)bg.onclick=closeSheet;
    var sv=$("cx-ann-save");if(sv)sv.onclick=saveAnn;
    var dl=$("cx-ann-del");if(dl)dl.onclick=delAnn;
    var x=$("cx-vx");if(x)x.onclick=closeViewer;
    var vw=$("cx-viewer");if(vw)vw.onclick=function(e){if(e.target===vw)closeViewer()};
    var vd=$("cx-vdel");if(vd)vd.onclick=function(){var idx=vIdx;closeViewer();if(idx!=null)delPhoto(idx)};
    var vs=$("cx-vswap");if(vs)vs.onclick=function(){var idx=vIdx;closeViewer();if(idx!=null)pickPhoto(idx)};
    var tpl=$("cx-tpls");
    if(tpl)tpl.querySelectorAll("[data-tpl]").forEach(function(b){
      b.onclick=function(){
        var n=b.getAttribute("data-tpl");
        $("cx-ann-name").value=n;
        if(n==="一周年"){var p=startDate();if(p)$("cx-ann-date").value=p.y+"-"+pad(p.m)+"-"+pad(p.d)}
      };
    });
    var en=$("cp2-block-couple");
    if(en)en.onclick=function(){
      try{showView("view-couple")}catch(e){}
      renderAll();
    };
    try{
      var mo=new MutationObserver(function(){if(v.classList.contains("open"))renderAll()});
      mo.observe(v,{attributes:true,attributeFilter:["class"]});
    }catch(e){}
    try{
      var ch=$("cp2-block-chat");
      if(ch){
        if(window.ResizeObserver)new ResizeObserver(function(){renderEntry()}).observe(ch);
        new MutationObserver(function(){renderEntry()}).observe(ch,{attributes:true,attributeFilter:["style"]});
      }
      window.addEventListener("resize",function(){renderEntry()});
    }catch(e){}
    return true;
  }

  /* r263: 老用户早就建好了情侣空间，只是 joined 没存住 —— 有内容就自动视为已建立，不再弹建立动画 */
  function healJoined(){
    try{
      var c=cp();
      if(c.joined) return;
      var hasData=!!(c.bg)||(photoArr().some(function(p){return p&&p.src}))||(annList().length>0)||
        !!(S()&&S().profile&&S().profile.anniv);
      if(hasData){ c.joined=1; persist(); }
    }catch(e){}
  }
  /* r264: 跟着设置里的深浅色走 —— body 的 ui-dark 一变就重算情侣页底色 */
  function watchTheme(){
    try{
      if(window.__cxThemeWatch) return; window.__cxThemeWatch=1;
      var last=document.body.classList.contains("ui-dark");
      new MutationObserver(function(){
        var now=document.body.classList.contains("ui-dark");
        if(now===last) return; last=now;
        try{ applyBg(); renderHero(); renderAnn(); }catch(e){}
      }).observe(document.body,{attributes:true,attributeFilter:["class"]});
    }catch(e){}
  }
  var n=0,polled=0;
  function tick(){
    var s=S();
    if(s&&s.profile){
      healJoined();watchTheme();bind();renderAll();
      [400,900,1800].forEach(function(d){setTimeout(renderEntry,d)});
      if(!polled){polled=1;setInterval(function(){
        var v=$("view-couple");
        if(v&&v.classList.contains("open"))renderAll();else renderEntry();
      },4000)}
      return;
    }
    if(n++>80)return;
    setTimeout(tick,300);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(tick,300)});
  else setTimeout(tick,300);
  window.__cxRender=renderAll;
})();
