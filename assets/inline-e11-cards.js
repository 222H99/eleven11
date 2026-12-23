
window.__e11BootCards=function(){

/* Eleven×11 · 字卡板块（设置式入口 + 分组折叠）
   1. 首屏像设置一样列出五种用途，点进去再管理；
   2. 分组是一条条可折叠的卡片，展开就是该组的字卡；
   3. 添加、搜索、多选、导入导出继续复用核心逻辑。
*/
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KINDS = [
    { k: "chat", n: "聊天字卡", s: "对方在聊天里回你时抽一句", ic: '<path d="M4 5.5h16v10H9.5L4 19z"/>' },
    { k: "letter", n: "信件字卡", s: "来信正文、回信都用这一套", ic: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>' },
    { k: "moment", n: "动态字卡", s: "评论、点赞你的动态时用", ic: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.6" cy="9.6" r="1.5"/><path d="M4.2 17l4.8-4.6 3.6 3.4 2.8-2.6 4.4 4"/>' },
    { k: "tp", n: "回响字卡", s: "和动态一样，按分组收，回响时随机抽一句", ic: '<path d="M3 12h3l2-5 3 10 2-6 2 4h6"/>' },
    { k: "pomo", n: "番茄钟字卡", s: "专注时浮在头像上的语录", ic: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4.2l2.8 1.8M9 3h6"/>' }
  ];
  var view, body, hub, wrap, list, importOverlay, actionOverlay, listSec, titleEl, curKind = "chat", mode = "hub", openGid = null, lastGroups = [], sig = "", prevCount = -1, pendingKind = null, wasOpen = false;

  function bridge() { return window.__e11CardsBridge || null; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function kindMeta(k) {
    for (var i = 0; i < KINDS.length; i++) if (KINDS[i].k === k) return KINDS[i];
    return KINDS[0];
  }

  function css() {
    if ($("e11-cards-style")) return;
    var st = document.createElement("style");
    st.id = "e11-cards-style";
    st.textContent = [
      "#card-kind-tabs,#cp-nav,#cp-groupbar,#card-group-sec,#pomo-tpl-cards{display:none!important}",
      "#view-cards[data-cmode='hub'] .v-body>:not(#card-hub){display:none!important}",
      "#view-cards[data-cmode='hub'] #cards-top-actions{display:none!important}",
      "#view-cards #cards-count{display:none!important}",
      "#view-cards .lt-tpl-inline{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:2px 2px 6px!important;margin:0 0 4px!important}",
      "#view-cards .lt-tpl-inline .sec-label{color:var(--ttext,#222)!important}",
      "#view-cards .lt-tpl-inline .set-sub{color:var(--tmute,#8e8e93)!important}",
      "body.ui-dark #view-cards .lt-tpl-inline .sec-label{color:#e5e5ea!important}",
      "body.ui-dark #view-cards .lt-tpl-inline .set-sub{color:#9a9aa2!important}",
      "#view-cards[data-cmode='detail'] #card-hub{display:none!important}",
      "#view-cards #card-import-sec{display:block!important}",
      "#view-cards #cards-sec-label{display:none!important}",
      "#view-cards #card-io-row{display:none!important}",
      "#card-import-sec .ci-t{display:none!important}",
      "#view-cards #lt-src-sec,#view-cards #mc-src-sec{display:none!important}",
      ".src-sheet #lt-src-sec,.src-sheet #mc-src-sec{display:block!important}",
      ".src-sheet .sec-label{font-size:13px;color:var(--ttext,#222);margin-top:2px}",
      "#card-hub{padding:4px 16px 30px}",
      ".ch-lead{display:flex;align-items:baseline;justify-content:space-between;margin:4px 3px 12px}",
      ".ch-lead b{font-size:12.5px;font-weight:600;color:var(--tmute,#8e8e93);letter-spacing:.04em}",
      ".ch-lead span{font-size:11px;color:var(--tmute,#b0b4bc)}",
      ".ch-list{background:var(--card,#fff);border:1px solid var(--line,#ececf0);border-radius:20px;overflow:hidden;box-shadow:0 6px 20px rgba(60,70,90,.05)}",
      ".ch-row{width:100%;display:flex;align-items:center;gap:13px;padding:16px 15px;border:0;border-bottom:1px solid var(--line,#f0f0f3);background:transparent;text-align:left;font-family:inherit;cursor:pointer;position:relative}",
      ".ch-row:last-child{border-bottom:0}",
      ".ch-row:active{background:rgba(120,120,128,.06)}",
      ".ch-ic{width:46px;height:46px;flex:0 0 46px;border-radius:14px;background:rgba(52,120,246,.10);color:var(--accent,#3478F6);display:flex;align-items:center;justify-content:center}",
      ".ch-ic svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}",
      ".ch-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}",
      ".ch-tx b{font-size:16px;font-weight:600;color:var(--ttext,#111);line-height:1.2}",
      ".ch-tx em{font-style:normal;font-size:12px;color:var(--tmute,#9a9aa2);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".ch-meta{flex:0 0 auto;text-align:right;display:flex;flex-direction:column;gap:4px}",
      ".ch-meta b{font-size:15px;font-weight:600;color:var(--ttext,#333);font-variant-numeric:tabular-nums}",
      ".ch-meta em{font-style:normal;font-size:11px;color:var(--tmute,#a0a4ad)}",
      ".ch-arr{flex:0 0 auto;color:#c3c7cf;font-size:22px;line-height:1;margin-left:2px}",
      ".ch-note{margin:14px 3px 0;font-size:11px;line-height:1.6;color:var(--tmute,#a0a4ad)}",
      "#cg-wrap{padding:0 0 8px}",
      ".cg-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 2px 10px;min-height:28px}",
      ".cg-sum{font-size:11.5px;color:var(--tmute,#9a9aa2)}",
      ".cg-btns{display:flex;align-items:center;gap:4px}",
      ".cg-btns button{border:0;background:transparent;color:var(--accent,#3478F6);font-size:12px;font-family:inherit;padding:6px 7px;border-radius:9px;cursor:pointer;white-space:nowrap}",
      ".cg-btns button:active{background:rgba(52,120,246,.10)}",
      ".cg-sec{background:var(--card,#fff);border:1px solid var(--line,#ececf0);border-radius:16px;margin-bottom:9px;overflow:hidden;box-shadow:0 4px 14px rgba(60,70,90,.04)}",
      ".cg-hd{display:flex;align-items:center;min-height:50px}",
      ".cg-main{flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:13px 4px 13px 14px;border:0;background:transparent;text-align:left;font-family:inherit;cursor:pointer}",
      ".cg-name{flex:0 1 auto;min-width:0;font-size:14px;font-weight:600;color:var(--ttext,#1c1c1e);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".cg-sec.open .cg-name{color:var(--accent,#3478F6)}",
      ".cg-n{flex:0 0 auto;font-size:11px;color:var(--tmute,#a0a4ad);font-variant-numeric:tabular-nums}",
      ".cg-more{width:36px;height:36px;flex:0 0 36px;border:0;background:transparent;color:#b3b7bf;font-size:19px;line-height:1;letter-spacing:1px;cursor:pointer}",
      ".cg-chev{width:16px;height:16px;flex:0 0 16px;margin-left:auto;color:#c3c7cf;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .18s ease}",
      ".cg-sec.open .cg-chev{transform:rotate(90deg)}",
      ".cg-body{display:none;border-top:1px solid var(--line,#f0f0f3);padding:10px 12px 12px;background:rgba(120,120,128,.015)}",
      ".cg-sec.open .cg-body{display:block}",
      ".cg-body #card-list-sec{display:block!important;padding:0!important;margin:0!important}",
      ".cg-body #card-list-sec .add-group-row{margin-top:0}",
      ".cg-empty{padding:10px 2px 4px;font-size:12px;color:var(--tmute,#a0a4ad);line-height:1.6}",
      ".cg-all .cg-name{color:var(--ttext,#555)}",
      ".cg-all.open .cg-name{color:var(--accent,#3478F6)}",
      ".ci-overlay{position:fixed;inset:0;z-index:1320;background:rgba(20,22,28,.32);display:none;align-items:flex-end;justify-content:center}",
      ".ci-overlay.show{display:flex}",
      ".ci-sheet{width:100%;max-width:520px;background:var(--bg,#fff);border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 36px rgba(0,0,0,.18);max-height:85vh;overflow-y:auto}",
      ".ci-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}",
      ".ci-head b{font-size:16px;color:var(--ttext,#111)}",
      ".ci-x{width:30px;height:30px;border:0;border-radius:50%;background:rgba(120,120,128,.12);color:var(--tmute,#777);font-size:16px;line-height:1;cursor:pointer}",
      "#card-import-sec{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:0!important}",
      "#card-import-sec .ci-t{font-size:13px;font-weight:700;color:var(--ttext,#222)}",
      "#card-import-sec .ci-s{font-size:11.5px;line-height:1.7;color:var(--tmute,#9aa0aa);margin:5px 0 12px}",
      "#card-import-sec .ci-row{display:flex;flex-direction:column;gap:8px}",
      "#card-import-sec .ci-btn{width:100%;border:1px solid var(--line,#ececf0);background:rgba(120,120,128,.04);color:var(--ttext,#333);border-radius:13px;padding:12px;font-size:13px;font-family:inherit;text-align:left;cursor:pointer}",
      "#card-import-sec .ci-btn b{display:block;font-size:13px;margin-bottom:2px}",
      "#card-import-sec .ci-btn span{font-size:11px;color:var(--tmute,#9aa0aa)}",
      ".cg-acts{position:fixed;inset:0;z-index:1330;background:rgba(20,22,28,.32);display:none;align-items:flex-end;justify-content:center}",
      ".cg-acts.show{display:flex}",
      ".cg-act-sheet{width:100%;max-width:520px;background:var(--bg,#fff);border-radius:20px 20px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 36px rgba(0,0,0,.18)}",
      ".cg-act-t{text-align:center;font-size:12px;color:var(--tmute,#8e8e93);margin:2px 0 10px}",
      ".cg-act-w{display:flex;align-items:center;gap:8px;padding:12px 16px;font-size:14px;border-bottom:1px solid rgba(120,120,128,.14)}",
      ".cg-act-w span{flex:1;color:#8e8e93;font-size:13px}",
      ".cg-act-w b{min-width:34px;text-align:center;font-size:15px;color:#3478F6;font-variant-numeric:tabular-nums}",
      ".cg-wb{width:30px;height:30px;border-radius:10px;border:1px solid rgba(52,120,246,.22);background:rgba(52,120,246,.08);color:#3478F6;font-size:16px;font-weight:600;line-height:1;font-family:inherit;padding:0}",
      ".cg-act:disabled{opacity:.35}",
      ".cg-act{width:100%;border:0;border-radius:13px;background:rgba(120,120,128,.07);color:var(--ttext,#222);font-size:14px;font-family:inherit;padding:13px;margin-bottom:8px;cursor:pointer}",
      ".cg-act.danger{color:var(--danger,#FF3B30)}",
      ".cg-act.cancel{background:transparent;color:var(--tmute,#8e8e93);margin-top:2px}",
      "body.ui-dark .ch-list,body.ui-dark .cg-sec{background:rgba(28,28,30,.9);border-color:rgba(255,255,255,.07);box-shadow:none}",
      "body.ui-dark .ch-row,body.ui-dark .cg-hd{border-color:rgba(255,255,255,.06)}",
      "body.ui-dark .ch-row:active{background:rgba(255,255,255,.05)}",
      "body.ui-dark .ch-ic{background:rgba(52,120,246,.2)}",
      "body.ui-dark .cg-body{background:rgba(255,255,255,.02);border-color:rgba(255,255,255,.06)}",
      "body.ui-dark .cg-arr,body.ui-dark .cg-chev,body.ui-dark .cg-more{color:#63636a}",
      "body.ui-dark .ci-sheet,body.ui-dark .cg-act-sheet{background:#1c1c1e}",
      "body.ui-dark .ci-x,body.ui-dark .cg-act{background:rgba(255,255,255,.08);color:#e5e5ea}",
      "body.ui-dark #card-import-sec .ci-btn{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.08);color:#f2f2f7}",
      "@media(max-width:360px){#view-cards #cards-count{display:none!important}#cards-top-actions .small-btn{padding:5px 9px!important;font-size:12px!important}.cg-btns button{font-size:11.5px;padding:5px 5px}.cg-sum{font-size:11px}}",
      /* v268r18 · 字卡库：封面改成便签网格 */
      "#view-cards[data-cmode='hub'] .v-body{padding:0 0 28px!important}",
      "#card-hub{padding:2px 16px 34px}",
      ".ch-hero{position:relative;padding:2px 2px 16px}",
      ".ch-eyebrow{font-size:9.5px;letter-spacing:.22em;color:var(--tmute,#a0a4ad);font-weight:700}",
      ".ch-hero-t{font-size:25px;line-height:1.25;font-weight:700;letter-spacing:-.035em;color:var(--ttext,#111);margin:7px 0 5px}",
      ".ch-hero-s{font-size:12px;line-height:1.6;color:var(--tmute,#8e8e93);max-width:330px}",
      ".ch-total{display:inline-flex;align-items:center;gap:4px;margin-top:11px;padding:5px 10px;border-radius:999px;background:rgba(52,120,246,.08);color:#3478f6;font-size:10.5px;font-weight:600}",
      "#view-cards .ch-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
      "#view-cards .ch-row{position:relative;display:flex;flex-direction:column;align-items:flex-start;min-height:134px;padding:13px 13px 12px;border:1px solid rgba(20,30,50,.06);border-radius:18px;background:var(--card,#fff);box-shadow:0 4px 14px rgba(40,55,80,.045);overflow:hidden;text-align:left;font-family:inherit;cursor:pointer;border-bottom:1px solid rgba(20,30,50,.06)}",
      "#view-cards .ch-row:active{transform:scale(.985);opacity:.92}",
      "#view-cards .ch-row[data-kind='chat']{background:linear-gradient(145deg,#effaf3,#e3f5e9);border-color:#d8eee0}",
      "#view-cards .ch-row[data-kind='letter']{background:linear-gradient(145deg,#eef4ff,#e3edff);border-color:#d7e4fb}",
      "#view-cards .ch-row[data-kind='moment']{background:linear-gradient(145deg,#f8f8f8,#f2f2f2);border-color:#e9e9e9}",
      "#view-cards .ch-row[data-kind='tp']{background:linear-gradient(145deg,#f6f0ff,#ede4ff);border-color:#e3d8f7}",
      "#view-cards .ch-row[data-kind='pomo']{background:linear-gradient(145deg,#f8f8f8,#fff2d8);border-color:#f2e4c2}",
      "#view-cards .ch-row[data-kind='pomo'] .ch-ic{color:#c99a2e}",
      "#view-cards .ch-row .ch-ic{background:rgba(255,255,255,.72)!important;color:inherit}",
      "#view-cards .ch-row.ch-feat{grid-column:1/-1;min-height:112px;flex-direction:row;align-items:center;gap:13px;padding:16px 15px}",
      "#view-cards .ch-row.ch-feat .ch-ic{width:48px;height:48px;flex:0 0 48px;border-radius:15px;margin:0}",
      "#view-cards .ch-row.ch-feat .ch-tx{flex:1;gap:3px}",
      "#view-cards .ch-row.ch-feat .ch-tx b{font-size:17px}",
      "#view-cards .ch-row.ch-feat .ch-tx em{max-width:215px}",
      "#view-cards .ch-row.ch-feat .ch-meta{position:static;flex-direction:column;align-items:flex-end;margin-left:auto;gap:2px}",
      "#view-cards .ch-row.ch-feat .ch-arr{position:static;margin-left:2px;align-self:center}",
      "#view-cards .ch-row:not(.ch-feat) .ch-ic{width:36px;height:36px;flex:0 0 36px;border-radius:11px;margin-bottom:9px}",
      "#view-cards .ch-row .ch-ic svg{width:20px;height:20px}",
      "#view-cards .ch-row .ch-tx{flex:1;gap:2px;width:100%}",
      "#view-cards .ch-row .ch-tx b{font-size:14.5px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;color:var(--ttext,#1c1c1e)}",
      "#view-cards .ch-row .ch-tx em{font-size:10.5px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal;color:rgba(40,55,75,.56)}",
      "#view-cards .ch-row .ch-meta{position:absolute;top:12px;right:12px;display:flex;flex-direction:row;align-items:center;gap:3px;text-align:right}",
      "#view-cards .ch-row .ch-meta b{font-size:11px;font-weight:600;color:rgba(30,40,60,.55)}",
      "#view-cards .ch-row .ch-meta em{font-size:9.5px;color:rgba(30,40,60,.4)}",
      "#view-cards .ch-row:not(.ch-feat) .ch-meta em{display:none}",
      "#view-cards .ch-row .ch-arr{position:absolute;right:12px;bottom:9px;font-size:18px;color:rgba(30,40,60,.25)}",
      ".ch-note{margin:16px 4px 0;font-size:10.5px;line-height:1.6;color:var(--tmute,#a0a4ad);text-align:center}",
      "body.ui-dark #view-cards .ch-row{background:#1c1c1e;border-color:#2c2c2e;box-shadow:none}",
      "body.ui-dark #view-cards .ch-row[data-kind='chat']{background:linear-gradient(145deg,#17251d,#1c2c22);border-color:#2b3b31}",
      "body.ui-dark #view-cards .ch-row[data-kind='letter']{background:linear-gradient(145deg,#181f2e,#1b2436);border-color:#2b3648}",
      "body.ui-dark #view-cards .ch-row[data-kind='moment']{background:linear-gradient(145deg,#222222,#272727);border-color:#353535}",
      "body.ui-dark #view-cards .ch-row[data-kind='tp']{background:linear-gradient(145deg,#221b2e,#281f36);border-color:#372b48}",
      "body.ui-dark #view-cards .ch-row[data-kind='pomo']{background:linear-gradient(145deg,#222222,#282828);border-color:#453c26}",
      "body.ui-dark #view-cards .ch-row .ch-tx b{color:#f2f2f7}",
      "body.ui-dark #view-cards .ch-row .ch-tx em{color:#8e8e93}",
      "body.ui-dark #view-cards .ch-row .ch-meta b{color:#c7c7cc}",
      "body.ui-dark #view-cards .ch-row .ch-meta em{color:#8e8e93}",
      "body.ui-dark #view-cards .ch-row .ch-arr{color:#63636a}",
      "body.ui-dark #view-cards .ch-row .ch-ic{background:rgba(255,255,255,.08)!important}",
      /* 详情页：收掉灰色工具栏，分组更像文件夹 */
      "#view-cards[data-cmode='detail'] .v-body{padding-top:4px}",
      "#view-cards .cg-bar{background:transparent!important;border:0;border-bottom:1px solid var(--line,#ececf0);border-radius:0;padding:0 2px 9px;margin:0 0 12px;min-height:32px}",
      "#view-cards .cg-sum{font-size:11.5px;color:#9a9aa2}",
      "#view-cards .cg-btns button{font-size:11.5px;padding:5px 6px}",
      "#view-cards .cg-sec{border-radius:16px;border:1px solid #ececf0;background:#fff;box-shadow:0 3px 12px rgba(40,55,80,.04);margin-bottom:9px}",
      "#view-cards .cg-hd{min-height:54px}",
      "#view-cards .cg-main{padding:12px 4px 12px 14px;gap:8px}",
      "#view-cards .cg-name{font-size:14.5px;font-weight:600}",
      "#view-cards .cg-name:before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--accent,#3478f6);margin-right:8px;vertical-align:1px;opacity:.65}",
      "#view-cards .cg-n{font-size:10px;color:#8e8e93;background:#f2f2f7;border-radius:999px;padding:3px 7px}",
      "#view-cards .cg-chev{color:#c7c7cc}",
      "#view-cards .cg-body{border-top:1px solid #f2f2f4;background:#fbfbfc;padding:12px 12px 14px}",
      "#view-cards[data-ck='chat'] .cg-name:before{background:#6cc08a}",
      "#view-cards[data-ck='letter'] .cg-name:before{background:#6d9eea}",
      "#view-cards[data-ck='moment'] .cg-name:before{background:#e58aab}",
      "#view-cards[data-ck='tp'] .cg-name:before{background:#a183d8}",
      "#view-cards[data-ck='pomo'] .cg-name:before{background:#e58c79}",
      "#view-cards #card-list-sec{padding:0!important;margin:0!important}",
      "#view-cards #new-card-text{height:42px;border-radius:13px;background:#fff;border:1px solid #e6e7eb;padding:0 12px;font-size:13px}",
      "#view-cards #btn-add-card{height:42px;border-radius:13px;padding:0 15px;background:#3478f6;box-shadow:0 4px 10px rgba(52,120,246,.2);font-size:13px;color:#fff}",
      "#view-cards #card-search{height:38px;border-radius:12px;background:#fff;border:1px solid #ececf0;font-size:12.5px;padding:0 12px}",
      "#view-cards #card-list-sec .add-group-row{gap:7px}",
      "#view-cards #card-list{gap:9px;margin-top:11px}",
      "#view-cards .card-item{position:relative;background:#fff!important;border:1px solid #ececf0;border-left:3px solid #dbe7fb;border-radius:13px;padding:12px 11px 12px 13px;font-size:14px;line-height:1.55;box-shadow:0 2px 8px rgba(40,55,80,.035);align-items:flex-start;gap:6px}",
      "#view-cards .card-item .ci-text{line-height:1.55;padding-top:1px}",
      "#view-cards .card-item .ci-text:before{content:'“';font-family:Georgia,serif;color:#c9d7ea;font-size:15px;margin-right:1px}",
      "#view-cards .card-item .ci-edit,#view-cards .card-item .ci-del,#view-cards .card-item .ci-off{width:24px;height:24px;opacity:.45;padding:0;margin-top:-1px}",
      "#view-cards .card-item .ci-edit{color:#7d96b8}",
      "#view-cards .card-item .ci-del{color:#b5b8bf}",
      "#view-cards .card-item.sel{background:#eef5ff!important;border-color:#b9d3fa;border-left-color:#3478f6}",
      "#view-cards .card-item.sel .ci-check{background:#3478f6;border-color:#3478f6}",
      "#view-cards[data-ck='chat'] .card-item{border-left-color:#b9e6c9}",
      "#view-cards[data-ck='letter'] .card-item{border-left-color:#c8daf8}",
      "#view-cards[data-ck='moment'] .card-item{border-left-color:#f4c8d8}",
      "#view-cards[data-ck='tp'] .card-item{border-left-color:#d8c9f2}",
      "#view-cards[data-ck='pomo'] .card-item{border-left-color:#f5cfc7}",
      "#view-cards .empty-hint{padding:18px 10px;font-size:12.5px;color:#a0a4ad}",
      "#view-cards .cg-empty{padding:12px 2px 6px;font-size:12px}",
      "#view-cards #cards-top-actions .small-btn{background:rgba(120,120,128,.08);border:0;color:#666;font-size:12px;padding:6px 11px;border-radius:999px}",
      "#view-cards #btn-card-clear-all{color:#c56b66!important;background:transparent!important;font-size:11.5px!important;padding:6px 4px!important}",
      "body.ui-dark #view-cards .cg-bar{border-color:#2c2c2e}",
      "body.ui-dark #view-cards .cg-sec{background:#1c1c1e;border-color:#2c2c2e;box-shadow:none}",
      "body.ui-dark #view-cards .cg-body{background:#18181a;border-color:#2c2c2e}",
      "body.ui-dark #view-cards .cg-n{background:#2c2c2e;color:#a1a1a6}",
      "body.ui-dark #view-cards .card-item{background:#1c1c1e!important;border-color:#2c2c2e;border-left-color:#3a3a3c;box-shadow:none}",
      "body.ui-dark #view-cards .card-item.sel{background:#1b2b44!important;border-color:#315c96;border-left-color:#5b9cf5}",
      "body.ui-dark #view-cards #new-card-text,body.ui-dark #view-cards #card-search{background:#2c2c2e!important;border-color:#3a3a3c!important;color:#f2f2f7}",
      "body.ui-dark #view-cards #cards-top-actions .small-btn{background:rgba(255,255,255,.08);color:#c7c7cc}",
      "@media(max-width:360px){.ch-hero-t{font-size:22px}.ch-hero-s{font-size:11.5px}#view-cards .ch-row{min-height:126px;padding:12px}#view-cards .ch-row .ch-tx b{font-size:13.5px}#view-cards .ch-row .ch-tx em{font-size:10px}#view-cards .ch-row.ch-feat{min-height:104px}}",
      /* v268r19 · 字卡库去彩色，改纸卡 */
      "#view-cards[data-cmode='hub']{background:#f5f5f7!important}",
      "#view-cards[data-cmode='hub'] .v-body{background:#f5f5f7!important}",
      "#view-cards[data-cmode='hub'] .ch-eyebrow{color:#9d9da2!important}",
      "#view-cards[data-cmode='hub'] .ch-hero-t{color:#1d1e1b!important}",
      "#view-cards[data-cmode='hub'] .ch-hero-s{color:#8a8a8f!important}",
      "#view-cards[data-cmode='hub'] .ch-total{background:#ffffff!important;color:#6e6e73!important;border:1px solid #e6e6e9!important}",
      "#view-cards[data-cmode='hub'] .ch-row{background:#ffffff!important;border:1px solid #e6e6e9!important;border-radius:16px!important;box-shadow:none!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat{background:#242522!important;border-color:#242522!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-ic{background:#f4f4f6!important;color:#43443f!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-ic{background:rgba(255,255,255,.10)!important;color:#ededed!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-tx b{color:#1f201d!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-tx em{color:#8a8a8f!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-meta b{color:#3d3e39!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-meta em{color:#9d9da2!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-arr{color:#b4b4b4!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-tx b{color:#fff!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-tx em{color:rgba(255,255,255,.58)!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-meta b{color:#fff!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-meta em{color:rgba(255,255,255,.45)!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-arr{color:rgba(255,255,255,.5)!important}",
      "#view-cards[data-cmode='hub'] .ch-note{color:#9d9da2!important}",
      "body.ui-dark #view-cards[data-cmode='hub'],body.ui-dark #view-cards[data-cmode='hub'] .v-body{background:#141412!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row{background:#1d1e1a!important;border-color:#30312c!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat{background:#f4f4f6!important;border-color:#f4f4f6!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-ic{background:#2a2b26!important;color:#cecece!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-ic{background:#dfdfdf!important;color:#252622!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-tx b{color:#ebebeb!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-tx em{color:#909090!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-meta b{color:#e0e0e0!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-meta em{color:#8a8a8f!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-tx b{color:#1d1e1b!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-tx em{color:#696969!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-meta b{color:#1d1e1b!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-meta em{color:#848484!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-hero-t{color:#ebebeb!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-eyebrow{color:#8a8a8f!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-hero-s{color:#929292!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-total{background:#1d1e1a!important;color:#929292!important;border-color:#30312c!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-note{color:#8a8a8f!important}",
      "body.ui-dark #view-cards .back-btn{color:#e0e0e0!important}",
      /* v268r19 · 字卡详情去彩色，统一墨色 */
      "#view-cards .ios-nav-back{color:#484848!important}",
      "#view-cards .cg-sum{color:#8b8b8b!important}",
      "#view-cards .cg-btns button{color:#585858!important}",
      "#view-cards #btn-add-card{background:#252622!important;color:#fff!important;border-color:#252622!important;border-radius:11px!important}",
      "#view-cards #btn-add-card:active{background:#111!important}",
      "#view-cards .cg-sec{background:#ffffff!important;border-color:#e6e6e9!important;box-shadow:none!important}",
      "#view-cards .cg-body{background:#f8f8f8!important;border-color:#e7e7e7!important}",
      "#view-cards .cg-name:before{background:#8b8b8b!important}",
      "#view-cards .cg-n{background:#eaeaea!important;color:#767676!important}",
      "#view-cards #new-card-text,#view-cards #card-search{background:#f2f2f2!important;border-color:#dbdbdb!important;color:#33342f!important;border-radius:10px!important}",
      "#view-cards #new-card-text::placeholder,#view-cards #card-search::placeholder{color:#a8a8ad!important}",
      "#view-cards .card-item{background:#ffffff!important;border-color:#e6e6e9!important;border-left-color:#d5d5d5!important;box-shadow:none!important;border-radius:12px!important}",
      "#view-cards .card-item.sel{background:#eeeeee!important;border-color:#b3b3b3!important;border-left-color:#252622!important}",
      "#view-cards .card-item .ci-text{color:#2c2d29!important}",
      "#view-cards .card-item .ci-edit,#view-cards .card-item .ci-del{color:#a7a7a7!important}",
      "#view-cards #card-hub .ch-row .ch-ic svg{stroke-width:1.7}",
      "#view-cards .back-btn{color:#3d3d3d!important}",
      "#view-cards #cards-top-actions{gap:6px!important;flex:0 0 auto!important}",
      "#view-cards #btn-card-multiselect{background:#f4f4f6!important;color:#585858!important;border:1px solid #e6e6e9!important;border-radius:9px!important;padding:5px 9px!important;font-size:11.5px!important;white-space:nowrap!important}",
      "#view-cards #btn-card-clear-all{font-size:11.5px!important;padding:5px 2px!important;white-space:nowrap!important;background:transparent!important}",
      /* v268r20 · 字卡库：白色液态玻璃 */
      "#view-cards[data-cmode='hub']{background:radial-gradient(90% 52% at 50% -8%,#fff 0,rgba(255,255,255,0) 66%),linear-gradient(168deg,#fafbfc 0%,#f2f4f5 55%,#f8f9fa 100%)!important}",
      "#view-cards[data-cmode='hub'] .v-body{background:transparent!important}",
      "#view-cards[data-cmode='hub'] .ch-eyebrow{color:#92a1b4!important}",
      "#view-cards[data-cmode='hub'] .ch-hero-t{color:#17202b!important}",
      "#view-cards[data-cmode='hub'] .ch-hero-s{color:#7f8d9d!important}",
      "#view-cards[data-cmode='hub'] .ch-total{background:rgba(255,255,255,.55)!important;color:#66788c!important;border:1px solid rgba(255,255,255,.96)!important;box-shadow:0 4px 14px rgba(28,32,38,.06),inset 0 1px 0 #fff!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}",
      "#view-cards[data-cmode='hub'] .ch-row{background:linear-gradient(150deg,rgba(255,255,255,.84),rgba(255,255,255,.52))!important;border:1px solid rgba(255,255,255,.98)!important;border-radius:20px!important;box-shadow:0 10px 30px rgba(28,32,38,.085),inset 0 1px 0 rgba(255,255,255,1)!important;backdrop-filter:blur(22px) saturate(175%);-webkit-backdrop-filter:blur(22px) saturate(175%)}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat{background:linear-gradient(150deg,rgba(255,255,255,.97),rgba(255,255,255,.66))!important;border-color:rgba(255,255,255,1)!important;box-shadow:0 18px 46px rgba(28,32,38,.16),inset 0 1px 0 #fff,0 0 0 1px rgba(255,255,255,.55)!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-ic{background:rgba(255,255,255,.68)!important;color:#5b7086!important;border:1px solid rgba(255,255,255,.95)!important;box-shadow:0 4px 12px rgba(28,32,38,.06),inset 0 1px 0 #fff!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-ic{background:rgba(255,255,255,.82)!important;color:#4f6b87!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-tx b{color:#1b2530!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-tx em{color:#7f8d9d!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-meta b{color:#3f5164!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-meta em{color:#95a3b4!important}",
      "#view-cards[data-cmode='hub'] .ch-row .ch-arr{color:#b3c0ce!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-tx b{color:#1b2530!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-tx em{color:#7f8d9d!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-meta b{color:#3f5164!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-meta em{color:#95a3b4!important}",
      "#view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-arr{color:#b3c0ce!important}",
      "#view-cards[data-cmode='hub'] .ch-note{color:#98a5b5!important}",
      "#view-cards[data-cmode='detail']{background:radial-gradient(90% 52% at 50% -8%,#fff 0,rgba(255,255,255,0) 66%),linear-gradient(168deg,#fafbfc 0%,#f2f4f5 55%,#f8f9fa 100%)!important}",
      "#view-cards[data-cmode='detail'] .v-body{background:transparent!important}",
      "#view-cards .back-btn{color:#3f5265!important}",
      "#view-cards #btn-card-multiselect{background:rgba(255,255,255,.55)!important;color:#5b6c7e!important;border:1px solid rgba(255,255,255,.96)!important;box-shadow:0 3px 10px rgba(28,32,38,.05),inset 0 1px 0 #fff!important;border-radius:10px!important}",
      "#view-cards .cg-sec{background:linear-gradient(150deg,rgba(255,255,255,.84),rgba(255,255,255,.52))!important;border:1px solid rgba(255,255,255,.98)!important;border-radius:18px!important;box-shadow:0 10px 30px rgba(28,32,38,.075),inset 0 1px 0 #fff!important;backdrop-filter:blur(22px) saturate(175%);-webkit-backdrop-filter:blur(22px) saturate(175%)}",
      "#view-cards .cg-body{background:rgba(255,255,255,.28)!important;border-color:rgba(255,255,255,.7)!important}",
      "#view-cards .cg-name:before{background:#8fa3b8!important}",
      "#view-cards .cg-n{background:rgba(255,255,255,.62)!important;color:#718398!important;border:1px solid rgba(255,255,255,.9)!important}",
      "#view-cards #new-card-text,#view-cards #card-search{background:rgba(255,255,255,.55)!important;border:1px solid rgba(255,255,255,.96)!important;color:#2d3b4a!important;box-shadow:inset 0 1px 2px rgba(28,32,38,.04)!important}",
      "#view-cards #new-card-text::placeholder,#view-cards #card-search::placeholder{color:#93a1b2!important}",
      "#view-cards #btn-add-card{background:#334155!important;color:#fff!important;border-color:#334155!important;border-radius:11px!important;box-shadow:0 6px 16px rgba(30,50,80,.16)!important}",
      "#view-cards .add-group-row:has(#new-card-text){background:rgba(255,255,255,.58)!important;border:1px solid rgba(255,255,255,.96)!important;border-radius:14px!important;padding:4px!important;gap:6px!important;box-shadow:0 5px 16px rgba(28,32,38,.05),inset 0 1px 0 #fff!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}",
      "#view-cards .add-group-row:has(#new-card-text) #new-card-text{background:transparent!important;border:0!important;box-shadow:none!important;margin:0!important;height:38px!important;padding:0 10px!important;color:#2d3b4a!important}",
      "#view-cards .add-group-row:has(#new-card-text) #btn-add-card{height:38px!important;min-width:64px!important;border:0!important;background:#334155!important;color:#fff!important;box-shadow:none!important}",
      "#view-cards .card-item{background:linear-gradient(150deg,rgba(255,255,255,.9),rgba(255,255,255,.62))!important;border:1px solid rgba(255,255,255,.96)!important;border-left-color:rgba(255,255,255,.96)!important;box-shadow:0 5px 16px rgba(28,32,38,.055)!important;border-radius:14px!important;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}",
      "#view-cards .card-item.sel{background:rgba(220,234,249,.82)!important;border-color:#9fc0e2!important;border-left-color:#5b7e9f!important}",
      "#view-cards .card-item .ci-text{color:#2a3745!important}",
      "body.ui-dark #view-cards[data-cmode='hub'],body.ui-dark #view-cards[data-cmode='detail']{background:radial-gradient(110% 70% at 15% 0%,rgba(255,255,255,.08) 0,rgba(255,255,255,0) 58%),linear-gradient(158deg,#0d131a,#121a23 55%,#0f161e)!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row,body.ui-dark #view-cards .cg-sec{background:linear-gradient(150deg,rgba(255,255,255,.10),rgba(255,255,255,.045))!important;border-color:rgba(255,255,255,.14)!important;box-shadow:0 12px 30px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.12)!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat{background:linear-gradient(150deg,rgba(255,255,255,.16),rgba(255,255,255,.07))!important;border-color:rgba(255,255,255,.22)!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-ic{background:rgba(255,255,255,.10)!important;border-color:rgba(255,255,255,.16)!important;color:#dce7f3!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-ic{background:rgba(255,255,255,.10)!important;border-color:rgba(255,255,255,.16)!important;color:#dce7f3!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.10)!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-tx b,body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-tx b{color:#eef4fa!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-tx em,body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-tx em{color:#92a2b4!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-meta b,body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-meta b{color:#dce7f3!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-meta em,body.ui-dark #view-cards[data-cmode='hub'] .ch-row.ch-feat .ch-meta em{color:#92a2b4!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-row .ch-arr{color:#7e8fa2!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-hero-t{color:#eef4fa!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-hero-s,body.ui-dark #view-cards[data-cmode='hub'] .ch-note{color:#92a2b4!important}",
      "body.ui-dark #view-cards[data-cmode='hub'] .ch-total{background:rgba(255,255,255,.08)!important;color:#b8c7d8!important;border-color:rgba(255,255,255,.14)!important}",
      "body.ui-dark #view-cards .back-btn{color:#dce7f3!important}"

    ].join("\n");
    document.head.appendChild(st);
  }

  function buildHub() {
    hub = document.createElement("div");
    hub.id = "card-hub";
    var rows = "";
    KINDS.forEach(function (x, i) {
      rows += '<button class="ch-row' + (i === 0 ? ' ch-feat' : '') + '" type="button" data-kind="' + x.k + '">' +
        '<span class="ch-ic"><svg viewBox="0 0 24 24">' + x.ic + '</svg></span>' +
        '<span class="ch-tx"><b>' + x.n + '</b><em>' + x.s + '</em></span>' +
        '<span class="ch-meta"><b data-hc>0</b><em data-hg>0 组</em></span>' +
        '<span class="ch-arr">›</span></button>';
    });
    hub.innerHTML = '<div class="ch-hero">' +
      '<div class="ch-eyebrow">CARD LIBRARY</div>' +
      '<div class="ch-hero-t">把想说的话，先收好。</div>' +
      '<div class="ch-hero-s">聊天、信件、动态、回响、番茄钟，分开收好。</div>' +
      '<div class="ch-total" id="ch-total">5 类 · 0 张</div>' +
      '</div>' +
      '<div class="ch-grid">' + rows + '</div>' +
      '<div class="ch-note">长按字卡可多选 · 分组可以改名、屏蔽或删除</div>';
    body.insertBefore(hub, body.firstChild);
    hub.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-kind]") : null;
      if (b) openKind(b.getAttribute("data-kind"));
    });
  }

  function buildWrap() {
    wrap = document.createElement("div");
    wrap.id = "cg-wrap";
    wrap.innerHTML = '<div class="cg-bar"><span class="cg-sum" id="cg-sum"></span><span class="cg-btns"><button type="button" id="cg-src" hidden>来源</button><button type="button" id="cg-new">＋ 分组</button><button type="button" id="cg-batch">批量导入</button><button type="button" id="cg-import">备份</button></span></div><div id="cg-list"></div>';
    body.insertBefore(wrap, listSec);
    list = $("cg-list");

    $("cg-new").addEventListener("click", function () {
      var btn = $("grp-new");
      if (btn) btn.click();
    });
    $("cg-batch").addEventListener("click", function () { var x = $("btn-batch-open"); if (x) x.click(); });
    $("cg-import").addEventListener("click", function () { importOverlay.classList.add("show"); });
    $("cg-src").addEventListener("click", openSource);
  }

  function buildImport() {
    importOverlay = document.createElement("div");
    importOverlay.className = "ci-overlay";
    importOverlay.id = "card-import-overlay";
    importOverlay.innerHTML = '<div class="ci-sheet"><div class="ci-head"><b>导入与导出</b><button class="ci-x" type="button" id="ci-close">×</button></div></div>';
    document.body.appendChild(importOverlay);
    var sec = $("card-import-sec");
    if (!sec) {
      sec = document.createElement("div");
      sec.id = "card-import-sec";
      sec.innerHTML = '<div class="ci-t">导入与导出</div><div class="ci-s">一行一句，整段粘贴也能自动拆开；重复的句子会自动去重。</div><div class="ci-row"><button class="ci-btn" type="button" id="cp-io-batch"><b>批量导入字卡</b><span>一行一句，支持整段粘贴</span></button><button class="ci-btn" type="button" id="cp-io-json"><b>导入 JSON</b><span>从文件恢复字卡与分组</span></button><button class="ci-btn" type="button" id="cp-io-export"><b>导出 JSON</b><span>备份当前全部字卡</span></button></div>';
    }
    importOverlay.querySelector(".ci-sheet").appendChild(sec);
    $("cp-io-batch").addEventListener("click", function () { var x = $("btn-batch-open"); if (x) x.click(); });
    $("cp-io-json").addEventListener("click", function () { var x = $("btn-import-card-json"); if (x) x.click(); });
    $("cp-io-export").addEventListener("click", function () { var x = $("btn-export-card-json"); if (x) x.click(); });
    importOverlay.addEventListener("click", function (e) {
      if (e.target === importOverlay || (e.target.closest && e.target.closest("#ci-close"))) importOverlay.classList.remove("show");
    });
  }

  var srcOverlay;
  function buildSource() {
    srcOverlay = document.createElement("div");
    srcOverlay.className = "ci-overlay src-overlay";
    srcOverlay.innerHTML = '<div class="ci-sheet src-sheet"><div class="ci-head"><b id="src-title">来源设置</b><button class="ci-x" type="button" id="src-close">×</button></div><div id="src-body"></div></div>';
    document.body.appendChild(srcOverlay);
    srcOverlay.addEventListener("click", function (e) {
      if (e.target === srcOverlay || (e.target.closest && e.target.closest("#src-close"))) srcOverlay.classList.remove("show");
    });
  }
  function openSource() {
    var sec = curKind === "letter" ? $("lt-src-sec") : curKind === "moment" ? $("mc-src-sec") : curKind === "tp" ? $("tp-src-sec") : null;
    if (!sec) return;
    var box = $("src-body");
    if (sec.parentNode !== box) box.appendChild(sec);
    sec.style.display = "block";
    $("src-title").textContent = curKind === "letter" ? "来信正文用哪些字卡" : curKind === "tp" ? "回响抽句子用哪些字卡" : "动态评论用哪些字卡";
    srcOverlay.classList.add("show");
  }

  function buildActions() {
    actionOverlay = document.createElement("div");
    actionOverlay.className = "cg-acts";
    actionOverlay.id = "cg-action-overlay";
    actionOverlay.innerHTML = '<div class="cg-act-sheet"><div class="cg-act-t" id="cg-act-title"></div><div id="cg-act-body"></div></div>';
    document.body.appendChild(actionOverlay);
    actionOverlay.addEventListener("click", function (e) {
      if (e.target === actionOverlay) { actionOverlay.classList.remove("show"); return; }
      var b = e.target.closest ? e.target.closest("[data-act]") : null;
      if (!b) return;
      var act = b.getAttribute("data-act"), gid = actionOverlay.getAttribute("data-gid");
      if ((act === "wdec" || act === "winc") && gid) {
        var _tg = null;
        try { _tg = (state.groups || []).filter(function (x) { return String(x.id) === String(gid); })[0]; } catch (e2) { }
        if (_tg) {
          var _cw = Number(_tg.w); if (!isFinite(_cw) || _cw <= 0) _cw = 1;
          _cw = act === "winc" ? _cw + 0.5 : _cw - 0.5;
          _cw = Math.min(5, Math.max(0.5, Math.round(_cw * 10) / 10));
          _tg.w = _cw;
          try { save(); } catch (e3) { }
          var _lab = document.getElementById("cg-wv"); if (_lab) _lab.textContent = _cw.toFixed(1);
          setTimeout(function () { try { renderGroups(curKind); } catch (e4) { } }, 60);
        }
        return;
      }
      if ((act === "up" || act === "down") && gid) {
        try {
          var _arr = state.groups || [];
          var _me = _arr.filter(function (x) { return String(x.id) === String(gid); })[0];
          if (_me) {
            var _sib = _arr.filter(function (x) { return x && String(x.kind || "chat") === String(_me.kind || "chat"); });
            var _i = _sib.indexOf(_me), _j = act === "up" ? _i - 1 : _i + 1;
            if (_j >= 0 && _j < _sib.length) {
              var _a = _arr.indexOf(_me), _b2 = _arr.indexOf(_sib[_j]);
              if (_a >= 0 && _b2 >= 0) { _arr[_a] = _sib[_j]; _arr[_b2] = _me; save(); }
            }
          }
        } catch (e5) { }
        actionOverlay.classList.remove("show");
        setTimeout(function () { try { renderGroups(curKind); } catch (e6) { }; try { renderCards(); } catch (e7) { } }, 120);
        return;
      }
      actionOverlay.classList.remove("show");
      if (act === "cancel" || !gid) return;
      var attr = act === "rename" ? "data-gedit" : act === "block" ? "data-gdis" : "data-gdel";
      var all = document.querySelectorAll("#group-tabs [" + attr + "]");
      for (var i = 0; i < all.length; i++) {
        if (all[i].getAttribute(attr) === gid) { all[i].click(); break; }
      }
      setTimeout(function () { renderGroups(curKind); }, 160);
    });
  }

  function openActions(gid) {
    var g = null;
    lastGroups.forEach(function (x) { if (String(x.id) === String(gid)) g = x; });
    if (!g) return;
    actionOverlay.setAttribute("data-gid", gid);
    $("cg-act-title").textContent = g.name + " · " + g.count + " 条";
    var canDel = lastGroups.length > 1;
    var _w = 1;
    try {
      var _g = (state.groups || []).filter(function (x) { return String(x.id) === String(gid); })[0];
      var _wv = _g ? Number(_g.w) : 1;
      if (isFinite(_wv) && _wv > 0) _w = _wv;
    } catch (e) { }
    var _pos = lastGroups.map(function (x) { return String(x.id); }).indexOf(String(gid));
    $("cg-act-body").innerHTML =
      '<div class="cg-act-w"><span>抽中权重</span><b id="cg-wv">' + _w.toFixed(1) + '</b><button class="cg-wb" data-act="wdec" type="button">−</button><button class="cg-wb" data-act="winc" type="button">＋</button></div>' +
      '<button class="cg-act" data-act="up" type="button"' + (_pos <= 0 ? " disabled" : "") + '>上移分组</button>' +
      '<button class="cg-act" data-act="down" type="button"' + (_pos >= lastGroups.length - 1 ? " disabled" : "") + '>下移分组</button>' +
      '<button class="cg-act" data-act="rename" type="button">改名</button>' +
      '<button class="cg-act" data-act="block" type="button">' + (g.disabled ? "恢复这个分组" : "屏蔽这个分组") + '</button>' +
      (canDel ? '<button class="cg-act danger" data-act="del" type="button">删除分组和组内字卡</button>' : "") +
      '<button class="cg-act cancel" data-act="cancel" type="button">取消</button>';
    actionOverlay.classList.add("show");
  }

  function openKind(k) {
    curKind = kindMeta(k).k;
    var b = bridge();
    if (b) {
      b.setKind(curKind);
      var gs = b.groups(curKind), gid = b.active(curKind), ok = false;
      gs.forEach(function (g) { if (String(g.id) === String(gid)) ok = true; });
      if (!ok) gid = gs.length ? gs[0].id : null;
      var cur = null;
      gs.forEach(function (g) { if (String(g.id) === String(gid)) cur = g; });
      if (!cur || !cur.count) {
        var full = null;
        gs.forEach(function (g) { if (!full && g.count > 0) full = g; });
        if (full) gid = full.id;
      }
      b.setGroup(curKind, gid);
      b.refresh();
      openGid = gid;
    }
    setMode("detail");
    renderGroups(curKind);
  }

  function setMode(m) {
    mode = m;
    view.setAttribute("data-cmode", m);
    view.setAttribute("data-ck", curKind);
    if (m === "hub") {
      titleEl.textContent = "字卡库";
      renderHub();
      try { body.scrollTop = 0; } catch (e) { }
    } else {
      titleEl.textContent = kindMeta(curKind).n;
      var sb = $("cg-src");
      if (sb) sb.hidden = !(curKind === "letter" || curKind === "moment" || curKind === "tp");
    }
  }

  function renderHub() {
    if (!hub) return;
    try { window.__e11EnsureTpGroupMode && window.__e11EnsureTpGroupMode(); } catch (e) { }
    var b = bridge(), info = b ? b.kinds() : {}, total = 0;
    KINDS.forEach(function (x) {
      var row = hub.querySelector('[data-kind="' + x.k + '"]');
      if (!row) return;
      var d = info[x.k] || { cards: 0, groups: 0 };
      total += d.cards || 0;
      row.querySelector("[data-hc]").textContent = d.cards + " 张";
      var hg = row.querySelector("[data-hg]");
      hg.textContent = d.groups + " 组";
      hg.style.display = d.cards ? "" : "none";
    });
    var tot = $("ch-total");
    if (tot) tot.textContent = KINDS.length + " 类 · " + total + " 张";
  }

  function renderGroups(kind) {
    if (!list) return;
    var b = bridge();
    if (!b) return;
    var gs = b.groups(kind) || [], info = b.kinds()[kind] || { cards: 0 }, orphan = b.orphans(kind) || 0;
    lastGroups = gs;
    var total = info.cards || 0;
    var changedCount = gs.length !== prevCount;
    prevCount = gs.length;
    var newSig = gs.map(function (g) { return g.id + "|" + g.name + "|" + (g.disabled ? 1 : 0); }).join(",") + "|o" + orphan;
    var rebuild = newSig !== sig;
    var visibleGroups = gs.filter(function (g) {
      return !((g.name === "默认分组" || g.name === "默认") && !g.count && gs.some(function (x) { return x.count > 0; }));
    });
    if (rebuild) {
      sig = newSig;
      list.innerHTML = "";
      var arr = [];
      var shown = visibleGroups;
      shown.forEach(function (g) { arr.push(g); });
      if (orphan) arr.push({ id: "__orphan", name: "未分组", count: orphan, orphan: true });
      arr.forEach(function (g) {
        var sec = document.createElement("section");
        sec.className = "cg-sec" + (g.all ? " cg-all" : "");
        sec.setAttribute("data-gid", g.id);
        sec.innerHTML = '<div class="cg-hd">' +
          '<button class="cg-main" type="button" data-cg-open="' + esc(g.id) + '">' +
          '<span class="cg-name">' + esc(g.name) + '</span>' +
          '<span class="cg-n">' + g.count + ' 条</span>' +
          '<svg class="cg-chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>' +
          '</button>' +
          (!g.all && !g.orphan ? '<button class="cg-more" type="button" data-cg-more="' + esc(g.id) + '" aria-label="分组操作">⋯</button>' : "") +
          '</div><div class="cg-body"></div>';
        list.appendChild(sec);
      });
      if (!arr.length) list.innerHTML = '<div class="cg-empty">这一类还没有分组。</div>';
    } else {
      list.querySelectorAll(".cg-sec").forEach(function (sec) {
        var gid = sec.getAttribute("data-gid"), g = null;
        gs.forEach(function (x) { if (String(x.id) === String(gid)) g = x; });
        if (g) {
          var n = sec.querySelector(".cg-n"); if (n) n.textContent = g.count + " 条";
        } else if (gid === "__all") {
          var na = sec.querySelector(".cg-n"); if (na) na.textContent = total + " 条";
        } else if (gid === "__orphan") {
          var no = sec.querySelector(".cg-n"); if (no) no.textContent = orphan + " 条";
        }
      });
    }
    $("cg-sum").textContent = (visibleGroups.length + (orphan ? 1 : 0)) + " 组 · " + total + " 张";
    var valid = false;
    list.querySelectorAll(".cg-sec").forEach(function (sec) { if (String(sec.getAttribute("data-gid")) === String(openGid)) valid = true; });
    if (rebuild && (!valid || changedCount)) {
      var ca = b.active(kind), hasCa = false, firstFull = null;
      gs.forEach(function (g) {
        if (String(g.id) === String(ca)) hasCa = true;
        if (!firstFull && g.count > 0) firstFull = g;
      });
      if (hasCa) openGid = ca;
      else if (firstFull) openGid = firstFull.id;
      else openGid = gs.length ? gs[0].id : (list.querySelector(".cg-sec") ? list.querySelector(".cg-sec").getAttribute("data-gid") : null);
    }
    if (openGid) openGroup(openGid, false);
  }

  function openGroup(gid, applyCore) {
    var target = null;
    list.querySelectorAll(".cg-sec").forEach(function (sec) {
      var on = String(sec.getAttribute("data-gid")) === String(gid);
      sec.classList.toggle("open", on);
      if (on) target = sec;
    });
    if (!target) return;
    openGid = gid;
    var box = target.querySelector(".cg-body");
    if (box && listSec && listSec.parentNode !== box) box.appendChild(listSec);
    if (listSec) listSec.style.display = "block";
    if (applyCore) {
      var b = bridge();
      if (b) { b.setGroup(curKind, gid === "__all" ? null : gid); b.refresh(); }
      try { target.scrollIntoView({ block: "nearest" }); } catch (e) { }
    }
  }

  function bind() {
    wrap.addEventListener("click", function (e) {
      var more = e.target.closest ? e.target.closest("[data-cg-more]") : null;
      if (more) { e.preventDefault(); e.stopPropagation(); openActions(more.getAttribute("data-cg-more")); return; }
      var op = e.target.closest ? e.target.closest("[data-cg-open]") : null;
      if (!op) return;
      var gid = op.getAttribute("data-cg-open");
      var sec = op.closest(".cg-sec");
      if (sec && sec.classList.contains("open")) {
        sec.classList.remove("open");
        openGid = null;
        if (listSec) listSec.style.display = "none";
        return;
      }
      openGroup(gid, true);
    });

    var back = $("btn-cards-back");
    if (back) back.addEventListener("click", function (e) {
      if (mode === "detail") {
        e.preventDefault(); e.stopImmediatePropagation();
        setMode("hub");
      }
    }, true);

    document.addEventListener("click", function (e) {
      var ck = e.target.closest ? e.target.closest("#card-kind-tabs .ckt") : null;
      if (!ck) return;
      var k = ck.getAttribute("data-ck");
      if (view.classList.contains("open")) setTimeout(function () { openKind(k); }, 0);
      else pendingKind = k;
    }, true);

    var tabs = $("group-tabs");
    if (tabs) new MutationObserver(function () {
      if (mode !== "detail") return;
      setTimeout(function () { renderGroups(curKind); }, 0);
    }).observe(tabs, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

    var cl = $("card-list");
    if (cl) new MutationObserver(function () {
      if (mode === "detail") setTimeout(function () { renderGroups(curKind); }, 0);
    }).observe(cl, { childList: true });

    new MutationObserver(function () {
      var open = view.classList.contains("open");
      if (open && !wasOpen) {
        wasOpen = true;
        if (pendingKind) { var pk = pendingKind; pendingKind = null; openKind(pk); }
        else setMode("hub");
      } else if (!open) wasOpen = false;
    }).observe(view, { attributes: true, attributeFilter: ["class"] });
  }

  function boot() {
    view = $("view-cards");
    if (!view || view.__cgBuilt) return;
    view.__cgBuilt = 1;
    css();
    body = view.querySelector(".v-body");
    listSec = $("card-list-sec");
    titleEl = view.querySelector(".v-head .v-title");
    if (!body || !listSec) return;
    buildHub();
    buildWrap();
    var ioRow = $("btn-batch-open") ? $("btn-batch-open").closest(".add-group-row") : null;
    if (ioRow) ioRow.id = "card-io-row";
    buildImport();
    buildSource();
    buildActions();
    bind();
    setMode("hub");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();


};
(function(){var f=window.__e11BootCards;if(window.requestIdleCallback)requestIdleCallback(f,{timeout:2400});else setTimeout(f,1700);})();
