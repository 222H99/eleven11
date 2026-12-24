
/* Eleven×11 · 问卷
   对方的反向问卷：题库 / 导入 / 单多选 / 抽题来问
   我的问卷：仍然从聊天里的问卷入口写
*/
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toast(msg) {
    try { if (typeof window.toast === "function") return window.toast(msg); } catch (e) { }
    try { console.log("[问卷]", msg); } catch (e) { }
  }
  function BR() { return window.__e11SurveyBridge || null; }
  var draft = { kind: "single", options: ["", ""] };
  var importKind = "single";
  var STYLE_ID = "e11-survey-style";
  var TAGS = { single: "单选", multi: "多选", custom: "自定义" };

  function css() {
    if ($(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#view-survey{background:var(--bg,#fff)}",
      "#view-survey .v-head{background:transparent!important;border-bottom-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
      "#view-survey .sv-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:6px 16px 28px}",
      "#view-survey .sv-head{padding-left:14px;padding-right:14px}",
      ".sv-hero{position:relative;overflow:hidden;border-radius:22px;padding:18px 16px 16px;background:linear-gradient(135deg,var(--panel,#F2F2F7),var(--bg,#fff) 70%);box-shadow:0 8px 24px rgba(60,70,90,.06),inset 0 1px 0 rgba(255,255,255,.7);border:1px solid var(--line,#E5E5EA)}",
      ".sv-hero-top{display:flex;align-items:center;gap:12px;position:relative;z-index:1}",
      ".sv-av{width:56px;height:56px;border-radius:50%;object-fit:cover;background:#d9dde6;box-shadow:0 4px 12px rgba(0,0,0,.12);flex:0 0 auto}",
      ".sv-hname{font-size:17px;font-weight:700;color:#1c1c1e;line-height:1.2}",
      ".sv-hsub{font-size:12px;color:#8a8f99;margin-top:4px}",
      ".sv-hint{margin-top:12px;font-size:12px;line-height:1.6;color:#7a7f89;position:relative;z-index:1}",
      ".sv-stats{display:flex;gap:8px;margin-top:12px;position:relative;z-index:1;flex-wrap:wrap}",
      ".sv-stat{flex:1;min-width:64px;background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.9);border-radius:14px;padding:8px 6px;text-align:center}",
      ".sv-stat b{display:block;font-size:17px;color:#1c1c1e;line-height:1.2}",
      ".sv-stat span{font-size:10px;color:#9aa0aa}",
      ".sv-acts{display:flex;gap:10px;margin-top:14px;position:relative;z-index:1}",
      ".sv-btn{flex:1;border:0;border-radius:14px;padding:12px 10px;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap}",
      ".sv-btn.primary{background:var(--accent,#3478F6);color:#fff;box-shadow:0 8px 18px rgba(25,30,38,.14)}",
      ".sv-btn.ghost{background:rgba(255,255,255,.9);color:#444;border:1px solid rgba(0,0,0,.06)}",
      ".sv-sec{display:flex;align-items:center;justify-content:space-between;margin:20px 2px 10px}",
      ".sv-sec-t{font-size:13px;font-weight:700;color:#333}",
      ".sv-sec-s{font-size:11px;color:#a0a4ad}",
      ".sv-mine{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:rgba(255,255,255,.86);border:1px solid rgba(255,255,255,.9);box-shadow:0 8px 20px rgba(120,130,150,.08)}",
      ".sv-mine-ic{width:40px;height:40px;border-radius:13px;background:rgba(120,160,255,.14);color:#5a7fe0;display:flex;align-items:center;justify-content:center;flex:0 0 auto}",
      ".sv-mine-t{font-size:14px;font-weight:600;color:#222}",
      ".sv-mine-s{font-size:11px;color:#9aa0aa;margin-top:3px;line-height:1.5}",
      ".sv-mine .sv-btn{flex:0 0 auto;padding:9px 12px;font-size:12px;border-radius:11px;min-width:52px}",
      ".sv-list{display:flex;flex-direction:column;gap:9px}",
      ".sv-item{background:rgba(255,255,255,.9);border:1px solid rgba(255,255,255,.95);border-radius:16px;padding:12px 12px 11px;box-shadow:0 5px 16px rgba(120,130,150,.07)}",
      ".sv-item-hd{display:flex;align-items:flex-start;gap:8px}",
      ".sv-tag{flex:0 0 auto;font-size:10px;padding:3px 7px;border-radius:7px;background:rgba(52,120,246,.12);color:var(--accent,#3478F6);margin-top:1px}",
      ".sv-tag.multi{background:rgba(88,86,214,.14);color:#5856D6}",
      ".sv-tag.custom{background:rgba(140,200,160,.18);color:#3f8a5a}",
      ".sv-qtext{flex:1;font-size:13.5px;line-height:1.5;color:#222;word-break:break-word}",
      ".sv-del{flex:0 0 auto;border:0;background:transparent;color:#b9bec8;font-size:18px;line-height:1;padding:2px 4px;cursor:pointer}",
      ".sv-opts{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px;padding-left:2px}",
      ".sv-opt{font-size:11px;color:#6d727c;background:rgba(0,0,0,.04);border-radius:8px;padding:4px 7px}",
      ".sv-empty{padding:28px 14px;text-align:center;color:#a7abb4;font-size:12px;line-height:1.8;background:rgba(255,255,255,.6);border-radius:16px;border:1px dashed rgba(0,0,0,.08)}",
      ".sv-addwrap{margin-top:10px;background:rgba(255,255,255,.9);border-radius:18px;border:1px solid rgba(255,255,255,.95);overflow:hidden}",
      ".sv-addhd{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;cursor:pointer}",
      ".sv-addhd b{font-size:13px;color:#333}",
      ".sv-addhd span{font-size:12px;color:#9aa0aa}",
      ".sv-addbody{padding:0 14px 14px;display:none}",
      ".sv-addwrap.open .sv-addbody{display:block}",
      ".sv-kind{display:flex;gap:6px;margin-bottom:9px}",
      ".sv-kind button{flex:1;border:1px solid rgba(0,0,0,.06);background:rgba(0,0,0,.03);color:#666;border-radius:10px;padding:8px 0;font-size:12px;font-family:inherit;cursor:pointer}",
      ".sv-kind button.on{background:rgba(52,120,246,.10);color:var(--accent,#3478F6);border-color:rgba(52,120,246,.38);box-shadow:0 3px 8px rgba(52,120,246,.12);font-weight:600}",
      ".sv-import-kind{display:flex;align-items:center;gap:6px;margin:0 0 8px}",
      ".sv-import-kind>span{font-size:12px;color:#8E8E93;flex:0 0 auto;margin-right:2px}",
      ".sv-import-kind button{flex:1;border:1px solid rgba(0,0,0,.06);background:rgba(0,0,0,.03);color:#666;border-radius:10px;padding:7px 0;font-size:12px;font-family:inherit;cursor:pointer}",
      ".sv-import-kind button.on{background:rgba(52,120,246,.10);color:var(--accent,#3478F6);border-color:rgba(52,120,246,.38);font-weight:600}",
      ".sv-import-tip{font-size:11px;line-height:1.5;color:#9aa0aa;margin:0 0 9px}",
      ".sv-input{width:100%;box-sizing:border-box;border:1px solid rgba(0,0,0,.08);background:#fff;border-radius:12px;padding:10px 11px;font-size:13px;font-family:inherit;color:#222;outline:none}",
      ".sv-input+.sv-input{margin-top:7px}",
      ".sv-opts-edit{margin-top:8px;display:flex;flex-direction:column;gap:6px}",
      ".sv-optrow{display:flex;gap:6px;align-items:center}",
      ".sv-optrow .sv-input{flex:1}",
      ".sv-mini{border:0;background:rgba(0,0,0,.04);color:#888;border-radius:9px;width:30px;height:32px;font-size:16px;line-height:1;cursor:pointer;flex:0 0 auto}",
      ".sv-addfoot{display:flex;gap:8px;margin-top:10px}",
      ".sv-addfoot .sv-btn{padding:10px 8px;font-size:12.5px}",
      ".sv-count-note{font-size:11px;color:#a0a4ad;margin-top:8px;text-align:center}",
      ".sv-overlay{position:fixed;inset:0;z-index:1200;background:rgba(20,22,28,.34);display:none;align-items:flex-end;justify-content:center}",
      ".sv-overlay.show{display:flex}",
      ".sv-sheet{width:100%;max-width:520px;background:#fff;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(0,0,0,.18);max-height:86vh;overflow-y:auto}",
      ".sv-sheet-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}",
      ".sv-sheet-hd b{font-size:16px;color:#1c1c1e}",
      ".sv-sheet-x{border:0;background:rgba(0,0,0,.05);width:30px;height:30px;border-radius:50%;font-size:16px;color:#666;cursor:pointer}",
      ".sv-sheet textarea{width:100%;box-sizing:border-box;min-height:150px;border:1px solid rgba(0,0,0,.09);border-radius:14px;padding:11px;font-size:12.5px;line-height:1.6;font-family:ui-monospace,Menlo,monospace;outline:none;resize:vertical;background:#fafbfc;color:#222}",
      ".sv-fmt{font-size:11px;line-height:1.7;color:#9398a1;margin:8px 0 10px;background:rgba(0,0,0,.03);border-radius:10px;padding:9px 10px;white-space:pre-wrap}",
      ".sv-file{display:none}",
      ".sv-sheet-acts{display:flex;gap:9px;margin-top:10px}",
      ".sv-sheet-acts .sv-btn{font-size:13px;padding:11px 8px}",
      "body.ui-dark #view-survey{background:linear-gradient(180deg,#161618 0%,#101012 100%)}",
      "body.ui-dark .sv-hero{background:linear-gradient(135deg,#242426,#1c1c1e);border-color:rgba(255,255,255,.08);box-shadow:0 12px 30px rgba(0,0,0,.35)}",
      "body.ui-dark .sv-hname{color:#f2f2f7}",
      "body.ui-dark .sv-hsub,body.ui-dark .sv-hint{color:#9a9aa2}",
      "body.ui-dark .sv-stat{background:rgba(255,255,255,.055);border-color:rgba(255,255,255,.06)}",
      "body.ui-dark .sv-stat b{color:#f2f2f7}",
      "body.ui-dark .sv-stat span{color:#8e8e93}",
      "body.ui-dark .sv-btn.ghost{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.08);color:#e5e5ea}",
      "body.ui-dark .sv-mine,body.ui-dark .sv-item,body.ui-dark .sv-addwrap{background:rgba(28,28,30,.9);border-color:rgba(255,255,255,.06);box-shadow:none}",
      "body.ui-dark .sv-mine-t,body.ui-dark .sv-qtext,body.ui-dark .sv-sec-t,body.ui-dark .sv-addhd b{color:#e5e5ea}",
      "body.ui-dark .sv-mine-s,body.ui-dark .sv-sec-s,body.ui-dark .sv-count-note,body.ui-dark .sv-bank-note{color:#8e8e93}",
      "body.ui-dark .sv-mine-ic{background:rgba(90,127,224,.2);color:#8fb0ff}",
      "body.ui-dark .sv-opt{background:rgba(255,255,255,.06);color:#b8bcc6}",
      "body.ui-dark .sv-del{color:#63636a}",
      "body.ui-dark .sv-empty{background:rgba(255,255,255,.03);border-color:rgba(255,255,255,.08);color:#7d7d85}",
      "body.ui-dark .sv-kind button{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.06);color:#b8bcc6}",
      "body.ui-dark .sv-kind button.on{background:rgba(52,120,246,.22);color:#9fc0ff;border-color:rgba(52,120,246,.42)}",
      "body.ui-dark .sv-import-kind button{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.06);color:#b8bcc6}",
      "body.ui-dark .sv-import-kind button.on{background:rgba(52,120,246,.22);color:#9fc0ff;border-color:rgba(52,120,246,.42)}",
      "body.ui-dark .sv-import-kind>span,body.ui-dark .sv-import-tip{color:#8e8e93}",
      "body.ui-dark .sv-input{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.08);color:#f2f2f7}",
      "body.ui-dark .sv-mini{background:rgba(255,255,255,.08);color:#c7c7cc}",
      "body.ui-dark .sv-sheet{background:#1c1c1e}",
      "body.ui-dark .sv-sheet-hd b{color:#f2f2f7}",
      "body.ui-dark .sv-sheet-x{background:rgba(255,255,255,.1);color:#d1d1d6}",
      "body.ui-dark .sv-sheet textarea{background:#111;border-color:rgba(255,255,255,.1);color:#f2f2f7}",
      "body.ui-dark .sv-fmt{background:rgba(255,255,255,.05);color:#8e8e93}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureView() {
    css();
    if ($("view-survey")) return;
    var v = document.createElement("div");
    v.className = "view";
    v.id = "view-survey";
    v.innerHTML = [
      '<div class="v-head sv-head">',
      '  <button class="back-btn" id="sv-back" type="button" aria-label="返回"><svg class="icon"><use xlink:href="#i-back"/></svg></button>',
      '  <div class="v-title">问卷</div>',
      '  <span style="width:38px"></span>',
      '</div>',
      '<div class="sv-body">',
      '  <div class="sv-hero">',
      '    <div class="sv-hero-top">',
      '      <img class="sv-av" id="sv-av" alt="">',
      '      <div><div class="sv-hname" id="sv-name">对方</div><div class="sv-hsub">对方的反向问卷</div></div>',
      '    </div>',
      '    <div class="sv-hint">TA 会从下面的题库里抽 2–4 题来问你。题库支持单选、多选和自定义输入；导入后就能直接用。</div>',
      '    <div class="sv-stats">',
      '      <div class="sv-stat"><b id="sv-st-total">0</b><span>题库</span></div>',
      '      <div class="sv-stat"><b id="sv-st-single">0</b><span>单选</span></div>',
      '      <div class="sv-stat"><b id="sv-st-multi">0</b><span>多选</span></div>',
      '      <div class="sv-stat"><b id="sv-st-custom">0</b><span>自定义</span></div>',
      '    </div>',
      '    <div class="sv-acts">',
      '      <button class="sv-btn primary" id="sv-send" type="button">让 TA 现在发一份</button>',
      '      <button class="sv-btn ghost" id="sv-import" type="button">导入题库</button>',
      '    </div>',
      '  </div>',
      '  <div class="sv-sec"><span class="sv-sec-t">我的问卷</span><span class="sv-sec-s">还是从聊天里写</span></div>',
      '  <div class="sv-mine">',
      '    <div class="sv-mine-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V6a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h5"/></svg></div>',
      '    <div style="flex:1;min-width:0"><div class="sv-mine-t">去聊天里创建问卷</div><div class="sv-mine-s">和以前一样，用「+ → 问卷」写标题、加题、发给 TA</div></div>',
      '    <button class="sv-btn ghost" id="sv-mine" type="button">去写</button>',
      '  </div>',
      '  <div class="sv-sec"><span class="sv-sec-t">对方的题库</span><span class="sv-sec-s" id="sv-bank-note">0 题</span></div>',
      '  <div class="sv-list" id="sv-list"></div>',
      '  <div class="sv-addwrap" id="sv-addwrap">',
      '    <div class="sv-addhd" id="sv-addhd"><b>＋ 添加题目</b><span id="sv-addarrow">展开</span></div>',
      '    <div class="sv-addbody">',
      '      <div class="sv-kind">',
      '        <button type="button" data-sk="single" class="on">单选</button>',
      '        <button type="button" data-sk="multi">多选</button>',
      '        <button type="button" data-sk="custom">自定义</button>',
      '      </div>',
      '      <input class="sv-input" id="sv-qtext" maxlength="60" placeholder="题目，例如：周末一般怎么过？">',
      '      <div class="sv-opts-edit" id="sv-optsedit"></div>',
      '      <button class="sv-mini" id="sv-addopt" type="button" style="width:auto;padding:0 10px;height:30px;margin-top:7px;font-size:12px">＋ 选项</button>',
      '      <div class="sv-addfoot"><button class="sv-btn ghost" id="sv-reset" type="button">清空</button><button class="sv-btn primary" id="sv-submit" type="button">加入题库</button></div>',
      '      <div class="sv-count-note">单选 / 多选至少 2 个选项；自定义题由你直接输入答案</div>',
      '    </div>',
      '  </div>',
      '  <div style="height:10px"></div>',
      '</div>',
      '<div class="sv-overlay" id="sv-import-overlay">',
      '  <div class="sv-sheet">',
      '    <div class="sv-sheet-hd"><b>导入题库</b><button class="sv-sheet-x" id="sv-import-x" type="button">×</button></div>',
      '    <div class="sv-import-kind" id="sv-import-kind"><span>导入为</span><button type="button" data-ik="single" class="on">单选</button><button type="button" data-ik="multi">多选</button></div>',
      '    <div class="sv-import-tip">题目上方写「单选 / 多选」可以单独覆盖；不写就按这里选。</div>',
      '    <textarea id="sv-import-text" placeholder="粘贴题目块：第一行题目，下面每行一个选项…"></textarea>',
      '    <div class="sv-fmt">最省事的写法：第一行写题目，接下来每行一个选项，空行分隔下一题。\n想标类型就在题目上面加一行「单选」或「多选」。\n\n单选\n你最喜欢的季节？\n春天\n秋天\n\n多选\n会哪些语言？\n中文\n英文\n日语\n\n也认 JSON、CSV 和「题目|选项1|选项2」。</div>',
      '    <input type="file" class="sv-file" id="sv-import-file" accept=".json,.txt,.csv,application/json,text/plain">',
      '    <div class="sv-sheet-acts">',
      '      <button class="sv-btn ghost" id="sv-file-btn" type="button">选择文件</button>',
      '      <button class="sv-btn primary" id="sv-import-go" type="button">导入文本</button>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("");
    (document.getElementById("ui-root") || document.body).appendChild(v);
    bind();
  }

  function bind() {
    $("sv-back").addEventListener("click", function () {
      try { showView(window.__svFrom || "view-me"); } catch (e) { $("view-survey").classList.remove("open"); }
    });
    $("sv-addhd").addEventListener("click", function () {
      var w = $("sv-addwrap");
      w.classList.toggle("open");
      $("sv-addarrow").textContent = w.classList.contains("open") ? "收起" : "展开";
    });
    Array.prototype.forEach.call(document.querySelectorAll("#view-survey [data-sk]"), function (b) {
      b.addEventListener("click", function () {
        draft.kind = b.getAttribute("data-sk");
        Array.prototype.forEach.call(document.querySelectorAll("#view-survey [data-sk]"), function (x) { x.classList.toggle("on", x === b); });
        renderOpts();
      });
    });
    $("sv-addopt").addEventListener("click", function () {
      if (draft.options.length >= 8) return toast("最多 8 个选项");
      draft.options.push("");
      renderOpts();
    });
    $("sv-reset").addEventListener("click", function () { draft = { kind: draft.kind, options: ["", ""] }; $("sv-qtext").value = ""; renderOpts(); });
    $("sv-submit").addEventListener("click", submitQuestion);
    $("sv-import").addEventListener("click", openImport);
    Array.prototype.forEach.call(document.querySelectorAll("#sv-import-overlay [data-ik]"), function (b) {
      b.addEventListener("click", function () {
        importKind = b.getAttribute("data-ik") || "single";
        syncImportKind();
      });
    });
    $("sv-import-x").addEventListener("click", closeImport);
    $("sv-import-overlay").addEventListener("click", function (e) { if (e.target === $("sv-import-overlay")) closeImport(); });
    $("sv-import-go").addEventListener("click", doImportText);
    $("sv-file-btn").addEventListener("click", function () { $("sv-import-file").click(); });
    $("sv-import-file").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { $("sv-import-text").value = String(r.result || ""); };
      r.readAsText(f, "utf-8");
      e.target.value = "";
    });
    $("sv-send").addEventListener("click", function () {
      var br = BR(); if (!br) return toast("问卷服务还没准备好");
      var r = br.sendPartner();
      if (!r || !r.ok) return toast((r && r.msg) || "发送失败");
      toast("TA 发来 " + r.count + " 道题");
      setTimeout(function () { try { showView("view-chat"); } catch (e) { } }, 420);
    });
    $("sv-mine").addEventListener("click", function () {
      var br = BR(); if (br && br.openMine) return br.openMine();
      try { showView("view-chat"); } catch (e) { }
    });
    $("sv-list").addEventListener("click", function (e) {
      var d = e.target.closest ? e.target.closest("[data-svdel]") : null;
      if (!d) return;
      var br = BR(); if (!br) return;
      br.del(d.getAttribute("data-svdel"));
      render();
      toast("已从题库移除");
    });
  }

  function renderOpts() {
    var box = $("sv-optsedit"); if (!box) return;
    if (draft.kind === "custom") {
      box.innerHTML = '<div style="font-size:11.5px;color:#9aa0aa;padding:2px 2px 4px;line-height:1.6">自定义题不设选项，答的人直接输入文字。</div>';
      $("sv-addopt").style.display = "none";
      return;
    }
    $("sv-addopt").style.display = "";
    box.innerHTML = draft.options.map(function (v, i) {
      return '<div class="sv-optrow"><input class="sv-input" data-svopt="' + i + '" maxlength="24" placeholder="选项 ' + (i + 1) + '" value="' + esc(v) + '"><button class="sv-mini" type="button" data-svoptdel="' + i + '">×</button></div>';
    }).join("");
    Array.prototype.forEach.call(box.querySelectorAll("[data-svopt]"), function (inp) {
      inp.addEventListener("input", function () { draft.options[+inp.getAttribute("data-svopt")] = inp.value; });
    });
    Array.prototype.forEach.call(box.querySelectorAll("[data-svoptdel]"), function (b) {
      b.addEventListener("click", function () {
        if (draft.options.length <= 2) return toast("至少保留 2 个选项");
        draft.options.splice(+b.getAttribute("data-svoptdel"), 1);
        renderOpts();
      });
    });
  }

  function submitQuestion() {
    var br = BR(); if (!br) return toast("问卷服务还没准备好");
    var text = String($("sv-qtext").value || "").trim();
    if (!text) return toast("先写题目");
    var opts = draft.kind === "custom" ? [] : draft.options.map(function (x) { return String(x || "").trim(); }).filter(Boolean);
    var r = br.add({ text: text, kind: draft.kind, options: opts });
    if (!r || !r.ok) return toast((r && r.msg) || "没加上");
    draft = { kind: draft.kind, options: ["", ""] };
    $("sv-qtext").value = "";
    renderOpts(); render();
    toast("已加入题库");
  }

  function syncImportKind() {
    Array.prototype.forEach.call(document.querySelectorAll("#sv-import-overlay [data-ik]"), function (x) {
      x.classList.toggle("on", (x.getAttribute("data-ik") || "single") === importKind);
    });
  }
  function openImport() { syncImportKind(); $("sv-import-overlay").classList.add("show"); setTimeout(function () { try { $("sv-import-text").focus(); } catch (e) { } }, 80); }
  function closeImport() { $("sv-import-overlay").classList.remove("show"); }
  function doImportText() {
    var br = BR(); if (!br) return;
    var t = String($("sv-import-text").value || "").trim();
    if (!t) return toast("先粘贴内容");
    var n = br.importText(t, importKind);
    if (!n) return toast("没有识别到新题目");
    $("sv-import-text").value = "";
    closeImport(); render();
    toast("已导入 " + n + " 题");
  }

  function render() {
    ensureView();
    var br = BR();
    var st = br ? br.stats() : { total: 0, single: 0, multi: 0, custom: 0 };
    $("sv-st-total").textContent = st.total;
    $("sv-st-single").textContent = st.single;
    $("sv-st-multi").textContent = st.multi;
    $("sv-st-custom").textContent = st.custom;
    $("sv-bank-note").textContent = st.total + " 题";
    var av = $("top-avatar-partner");
    var _svav = av ? String(av.getAttribute("src") || "") : "";
    if (!_svav || _svav.indexOf("file:") === 0 || _svav === location.href) { _svav = (state.partner && state.partner.avatar) || ""; }
    if (!_svav && typeof __avatarPickFor === "function") { try { _svav = __avatarPickFor("chat", "partner") || ""; } catch (_e) {} }
    if (_svav) { try { $("sv-av").src = _svav; } catch (_e2) {} }
    var nm = $("top-name-partner");
    if (nm && nm.textContent) $("sv-name").textContent = nm.textContent;
    var list = br ? br.list() : [];
    var box = $("sv-list");
    if (!list.length) {
      box.innerHTML = '<div class="sv-empty">题库还空着<br>先加一道，或者把导入的题库贴进来</div>';
      return;
    }
    box.innerHTML = list.map(function (q) {
      var k = q.kind || "single";
      var opts = (q.options || []).filter(Boolean);
      return '<div class="sv-item">' +
        '<div class="sv-item-hd"><span class="sv-tag ' + (k === "multi" ? "multi" : k === "custom" ? "custom" : "") + '">' + (TAGS[k] || "单选") + '</span>' +
        '<div class="sv-qtext">' + esc(q.text) + '</div>' +
        '<button class="sv-del" type="button" data-svdel="' + esc(q.id) + '" aria-label="删除">×</button></div>' +
        (opts.length ? '<div class="sv-opts">' + opts.map(function (o) { return '<span class="sv-opt">' + esc(o) + '</span>'; }).join("") + '</div>' : '') +
        '</div>';
    }).join("");
  }

  function open() {
    window.__svFrom = (window.__curView && window.__curView !== "view-survey") ? window.__curView : (window.__svFrom || "view-me");
    ensureView();
    renderOpts();
    render();
    try { showView("view-survey"); } catch (e) { $("view-survey").classList.add("open"); }
  }
  window.__e11SurveyOpen = open;

  function bindApp() {
    var b = $("me-nav-survey");
    if (b && !b.__svb) {
      b.__svb = 1;
      b.addEventListener("click", function (e) { e.preventDefault(); open(); });
    }
  }

  function trimMineSheet() {
    var list = $("quiz-bank-list");
    if (!list || list.__svTrim) return;
    list.__svTrim = 1;
    var lab = list.previousElementSibling;
    if (lab && /题库/.test(lab.textContent || "")) lab.style.display = "none";
    list.style.display = "none";
    var x = list.nextElementSibling;
    while (x) { var y = x.nextElementSibling; x.style.display = "none"; x = y; }
    var cb = $("survey-import-bank");
    if (cb && cb.closest) { var lb = cb.closest("label"); if (lb) lb.style.display = "none"; }
  }

  function boot() {
    ensureView();
    css();
    bindApp();
    trimMineSheet();
    // 题库可能被其他入口改动，回到问卷时重画
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("#me-nav-survey")) setTimeout(render, 30);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

