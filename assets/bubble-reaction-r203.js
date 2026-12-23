
/* r203：头顶气泡跟随主题配色；贴表情可删除 */
(function(){
  if(window.__br203) return; window.__br203=1;
  var st=document.createElement('style'); st.id='br203-css';
  st.textContent=[
    '#cx3-head-bubble{background:var(--cx3-bg,rgba(255,255,255,.74))!important;color:var(--cx3-fg,#0b0b0c)!important;border-color:var(--cx3-ln,rgba(0,0,0,.06))!important}',
    '#cx3-head-bubble::after{background:var(--cx3-bg,rgba(255,255,255,.74))!important;border-color:var(--cx3-ln,rgba(0,0,0,.06))!important}',
    '#tapback-panel .tb-del{min-width:38px;height:38px;border-radius:50%;border:1px solid rgba(128,128,128,.28);background:transparent;color:#E0607E;font-size:15px;line-height:1;display:flex;align-items:center;justify-content:center}',
    '.tapback{cursor:pointer}'
  ].join('\n');
  document.head.appendChild(st);

  function syncBubble(){
    var b=document.getElementById('cx3-head-bubble');
    if(!b||!b.classList.contains('on')) return;
    var vc=document.getElementById('view-chat');
    var dark=document.body.classList.contains('ui-dark');
    var bg='',fg='',ln='';
    try{
      if(vc){
        var cs=getComputedStyle(vc);
        bg=(cs.getPropertyValue('--card')||cs.getPropertyValue('--panel')||'').trim();
        fg=(cs.getPropertyValue('--ttext')||'').trim();
        ln=(cs.getPropertyValue('--line')||'').trim();
      }
    }catch(e){}
    if(!bg) bg=dark?'rgba(52,52,56,.86)':'rgba(255,255,255,.74)';
    if(!fg) fg=dark?'#F2F2F7':'#0b0b0c';
    if(!ln) ln=dark?'rgba(255,255,255,.14)':'rgba(0,0,0,.06)';
    if(b.getAttribute('data-brbg')!==bg){ b.setAttribute('data-brbg',bg); b.style.setProperty('--cx3-bg',bg) }
    if(b.getAttribute('data-brfg')!==fg){ b.setAttribute('data-brfg',fg); b.style.setProperty('--cx3-fg',fg) }
    if(b.getAttribute('data-brln')!==ln){ b.setAttribute('data-brln',ln); b.style.setProperty('--cx3-ln',ln) }
  }
  window.__e11Tick('bubtheme',500,syncBubble);

  /* 贴表情：点徽章删除 */
  document.addEventListener('click',function(e){
    var badge=e.target&&e.target.closest?e.target.closest('.tapback'):null;
    if(!badge) return;
    var row=badge.closest('.msg-row[data-id]'); if(!row) return;
    var id=row.getAttribute('data-id');
    try{
      var m=window.msgById?msgById(id):null;
      if(!m||!m.react) return;
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      m.react=null;
      try{ window.__tbRefreshRow&&__tbRefreshRow(id) }catch(x){}
      try{ save() }catch(x){}
      try{ toast&&toast('已删除贴表情') }catch(x){}
    }catch(x){}
  },true);

  /* 贴表情面板：加「删除」 */
  function panelChip(){
    var p=document.getElementById('tapback-panel'), row=document.getElementById('tb-row');
    if(!p||!row||!p.classList.contains('show')) return;
    var id=window.__tbTarget; if(!id) return;
    var m=window.msgById?msgById(id):null;
    var has=!!(m&&m.react);
    var chip=row.querySelector('.tb-del');
    if(has&&!chip){
      var b=document.createElement('button'); b.type='button'; b.className='tb-del'; b.setAttribute('aria-label','删除贴表情'); b.textContent='✕';
      b.addEventListener('click',function(ev){
        ev.preventDefault(); ev.stopPropagation();
        try{ var mm=msgById(id); if(mm){ mm.react=null; try{__tbRefreshRow(id)}catch(x){}; try{save()}catch(x){}; try{__tbClose&&__tbClose()}catch(x){}; try{toast&&toast('已删除贴表情')}catch(x){} } }catch(x){}
      },true);
      row.appendChild(b);
    } else if(!has&&chip){ chip.remove() }
  }
  window.__e11Tick('tapchip',300,panelChip);
})();
