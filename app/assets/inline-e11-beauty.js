
/* v268r9 · 外观与美化合并：外观 / 聊天窗口 / 桌面美化；设置改为轻量列表 */
(function () {
  "use strict";
  var V = "v268r14";
  var ICON_KEY = "e11.appIcons.v1";
  var ICON_CHOICES = ["📔","💬","🏠","⭐","🔍","⏱️","🐾","📝","📊","🎵","⚙️","❤️","✉️","📷","🎨","🌙","☀️","🍅","🌿","✨"];
  function isImgIcon(v) { return /^data:image\//.test(String(v || "")); }

  function $(id) { return document.getElementById(id); }
  function tag(name, cls, html) {
    var n = document.createElement(name);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function findHead(root, text) {
    if (!root) return null;
    var list = root.querySelectorAll(".ios-subhead");
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].textContent || "").replace(/\s+/g, " ").trim() === text) return list[i];
    }
    return null;
  }
  function pickCount(root, title, count) {
    var h = findHead(root, title);
    if (!h) return [];
    var out = [h], n = h.nextElementSibling, c = 0;
    while (n && c < count) {
      if (n.classList && (n.classList.contains("ios-subhead") || n.classList.contains("set-sec-title"))) break;
      out.push(n);
      if (n.classList && n.classList.contains("set-group")) c++;
      n = n.nextElementSibling;
    }
    return out;
  }
  function pickUntilHead(root, title) {
    var h = findHead(root, title);
    if (!h) return [];
    var out = [h], n = h.nextElementSibling;
    while (n && !(n.classList && (n.classList.contains("ios-subhead") || n.classList.contains("set-sec-title")))) {
      out.push(n);
      n = n.nextElementSibling;
    }
    return out;
  }
  function take(nodes, parent) {
    (nodes || []).forEach(function (n) {
      if (n && n.parentNode && parent) parent.appendChild(n);
    });
  }
  function toastSafe(txt) {
    try { if (typeof window.toast === "function") return window.toast(txt); } catch (e) {}
    try { if (typeof toast === "function") return toast(txt); } catch (e2) {}
  }

  /* ---------------- 桌面图标 ---------------- */
  function iconMap() {
    try { return JSON.parse(localStorage.getItem(ICON_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveIconMap(m) {
    try { localStorage.setItem(ICON_KEY, JSON.stringify(m || {})); } catch (e) {}
  }
  function applyIconToEl(app, value) {
    if (!app) return;
    var ic = app.querySelector(".me-app-ic");
    if (!ic) return;
    var custom = ic.querySelector(".e11b-custom-ic");
    if (!value) {
      if (custom && custom.parentNode) custom.parentNode.removeChild(custom);
      ic.classList.remove("has-custom");
      ic.classList.remove("has-img");
      return;
    }
    if (!custom) {
      custom = document.createElement("span");
      custom.className = "e11b-custom-ic";
      var base = ic.querySelector("svg,img");
      if (base) ic.insertBefore(custom, base); else ic.appendChild(custom);
    }
    ic.classList.toggle("has-img", isImgIcon(value));
    if (isImgIcon(value)) {
      custom.textContent = "";
      custom.setAttribute("data-img", value);
      custom.classList.add("has-img");
      custom.style.backgroundImage = 'url("' + value.replace(/"/g, "%22") + '")';
      custom.style.backgroundSize = "cover";
      custom.style.backgroundPosition = "center";
      custom.style.backgroundRepeat = "no-repeat";
    } else {
      custom.removeAttribute("data-img");
      custom.classList.remove("has-img");
      custom.style.backgroundImage = "";
      custom.textContent = value;
    }
    ic.classList.add("has-custom");
  }
  function applyIcon(id, emoji) {
    applyIconToEl(document.getElementById(id), emoji);
  }
  function applyAllIcons() {
    var m = iconMap();
    Object.keys(m).forEach(function (id) { applyIcon(id, m[id]); });
  }
  function appList() {
    var out = [], seen = {};
    Array.prototype.slice.call(document.querySelectorAll("#view-me .me-app")).forEach(function (app) {
      var id = app.id;
      if (!id || id === "me-nav-beautify" || seen[id]) return;
      var lb = app.querySelector(".me-app-lb");
      var name = lb ? String(lb.textContent || "").trim() : "";
      if (!name) return;
      seen[id] = 1;
      out.push({ id: id, name: name, app: app });
    });
    return out;
  }
  function chipIcon(app) {
    var box = tag("span", "e11b-chip-ic");
    var ic = app.querySelector(".me-app-ic");
    if (!ic) return box;
    var custom = ic.querySelector(".e11b-custom-ic");
    if (custom) {
      var dataImg = custom.getAttribute("data-img");
      if (dataImg) {
        var ci = document.createElement("img");
        ci.src = dataImg; ci.alt = "";
        box.appendChild(ci);
      } else {
        box.textContent = custom.textContent;
      }
      return box;
    }
    var img = ic.querySelector("img");
    if (img) {
      var im = document.createElement("img");
      im.src = img.getAttribute("src") || "";
      im.alt = "";
      box.appendChild(im);
      return box;
    }
    var svg = ic.querySelector("svg");
    if (svg) {
      var c = svg.cloneNode(true);
      c.removeAttribute("id");
      Array.prototype.slice.call(c.querySelectorAll("[id]")).forEach(function (n) { n.removeAttribute("id"); });
      if (!c.getAttribute("fill")) c.setAttribute("fill", "none");
      if (!c.getAttribute("stroke")) c.setAttribute("stroke", "currentColor");
      if (!c.getAttribute("stroke-width")) c.setAttribute("stroke-width", "1.8");
      if (!c.getAttribute("stroke-linecap")) c.setAttribute("stroke-linecap", "round");
      if (!c.getAttribute("stroke-linejoin")) c.setAttribute("stroke-linejoin", "round");
      box.appendChild(c);
    }
    return box;
  }

  var iconAppId = "";
  function buildIconSheet() {
    var old = $("e11b-icon-sheet");
    if (old) return old;
    var sh = tag("div", "e11b-sheet");
    sh.id = "e11b-icon-sheet";
    sh.innerHTML = '<div class="e11b-sheet-card">' +
      '<div class="e11b-sheet-grip"></div>' +
      '<div class="e11b-sheet-title">更换桌面图标</div>' +
      '<div class="e11b-sheet-sub">在设置里更换，或导入自己的图片；新增应用会自动出现</div>' +
      '<div class="e11b-app-picker" id="e11b-app-picker"></div>' +
      '<button type="button" class="e11b-icon-import" id="e11b-icon-import">导入自定义图片</button>' +
      '<div class="e11b-icon-hint">图片会居中裁成方形；也可以继续用下面的图标。</div>' +
      '<div class="e11b-palette-title">或选择图标</div>' +
      '<div class="e11b-palette" id="e11b-palette"></div>' +
      '<button type="button" class="e11b-icon-reset" id="e11b-icon-reset">恢复默认图标</button>' +
      '<button type="button" class="e11b-icon-done" id="e11b-icon-done">完成</button>' +
      '<input type="file" accept="image/*" id="e11b-icon-file" hidden>' +
      '</div>';
    document.body.appendChild(sh);
    sh.addEventListener("click", function (e) {
      if (e.target === sh || e.target.closest("#e11b-icon-done")) closeIconSheet();
    });
    sh.querySelector("#e11b-icon-reset").addEventListener("click", function () {
      if (!iconAppId) return;
      var m = iconMap();
      try { delete m[iconAppId]; } catch (e) { m[iconAppId] = undefined; }
      saveIconMap(m);
      applyIcon(iconAppId, "");
      renderIconApps();
    });
    var iconFile = sh.querySelector("#e11b-icon-file");
    sh.querySelector("#e11b-icon-import").addEventListener("click", function () {
      if (!iconAppId) return;
      iconFile.value = "";
      iconFile.click();
    });
    iconFile.addEventListener("change", function () {
      var f = iconFile.files && iconFile.files[0];
      if (!f || !iconAppId) return;
      importIconImage(f);
    });
    return sh;
  }
  function importIconImage(file) {
    if (!file || !/^image\//.test(file.type || "")) return;
    var rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        try {
          var size = 160;
          var s = Math.min(img.width, img.height);
          var c = document.createElement("canvas");
          c.width = c.height = size;
          var ctx = c.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, size, size);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
          var out = c.toDataURL("image/jpeg", 0.86);
          var m = iconMap();
          m[iconAppId] = out;
          saveIconMap(m);
          applyIcon(iconAppId, out);
          renderIconApps();
        } catch (e) {}
      };
      img.onerror = function () {};
      img.src = String(rd.result || "");
    };
    rd.readAsDataURL(file);
  }
  function renderIconApps() {
    var sh = buildIconSheet();
    var picker = sh.querySelector("#e11b-app-picker");
    var list = appList();
    if (!iconAppId && list.length) iconAppId = list[0].id;
    picker.innerHTML = "";
    var curIcon = iconMap()[iconAppId] || "";
    var impBtn = sh.querySelector("#e11b-icon-import");
    if (impBtn) {
      impBtn.textContent = isImgIcon(curIcon) ? "更换自定义图片" : "导入自定义图片";
      impBtn.classList.toggle("has-img", isImgIcon(curIcon));
    }
    list.forEach(function (it) {
      var b = tag("button", "e11b-appchip");
      b.type = "button";
      b.setAttribute("data-app", it.id);
      b.appendChild(chipIcon(it.app));
      b.appendChild(tag("span", "e11b-appchip-lb", it.name));
      if (it.id === iconAppId) b.classList.add("on");
      b.addEventListener("click", function () {
        iconAppId = it.id;
        renderIconApps();
      });
      picker.appendChild(b);
    });
    renderIconPalette();
  }
  function renderIconPalette() {
    var sh = $("e11b-icon-sheet");
    if (!sh) return;
    var box = sh.querySelector("#e11b-palette");
    box.innerHTML = "";
    var cur = iconMap()[iconAppId] || "";
    ICON_CHOICES.forEach(function (emoji) {
      var b = tag("button", "e11b-emoji");
      b.type = "button";
      b.textContent = emoji;
      if (emoji === cur) b.classList.add("on");
      b.addEventListener("click", function () {
        if (!iconAppId) return;
        var m = iconMap();
        m[iconAppId] = emoji;
        saveIconMap(m);
        applyIcon(iconAppId, emoji);
        renderIconApps();
      });
      box.appendChild(b);
    });
  }
  function openIconSheet(id) {
    try { if (typeof window.__home3ExitEdit === "function") window.__home3ExitEdit(); } catch (e) {}
    var sh = buildIconSheet();
    if (id) iconAppId = id;
    sh.classList.add("show");
    renderIconApps();
  }
  function closeIconSheet() {
    var sh = $("e11b-icon-sheet");
    if (sh) sh.classList.remove("show");
  }

  /* 长按桌面图标不再弹窗；换图标统一在 设置 → 外观与美化 → 桌面美化 */
  /* r284：取消"长按桌面图标换图标"这套手势 —— 长按不再拦截点击，也不再有任何换图标入口；
     换图标只在 设置 → 外观与美化 → 桌面美化 → 自定义图标 里做。 */
  function bindLongPress() {
    var root = $("view-me");
    if (!root) return;
    root.setAttribute("data-e11b-longpress", "off");
    root.addEventListener("contextmenu", function (e) {
      if (e.target && e.target.closest && e.target.closest(".me-app")) e.preventDefault();
    }, false);
  }

  /* ---------------- 设置里合并后的板块 ---------------- */
  function panelHead(title) {
    var h = tag("div", "e11b-ph");
    h.innerHTML = '<button type="button" class="e11b-back">‹ 外观与美化</button><span class="e11b-ptitle"></span>';
    h.querySelector(".e11b-ptitle").textContent = title;
    return h;
  }
  function panel(title) {
    var p = tag("div", "e11b-panel");
    p.setAttribute("data-e11b-panel", title);
    p.appendChild(panelHead(title));
    return p;
  }

  
  function arrange() {
    var pane = $("ios-pane-beautify");
    var app = $("ios-pane-appearance");
    if (!pane || !app) return;
    if (pane.getAttribute("data-e11b") === V) return;
    /* 等 __mbInject 把桌面元素和聊天主题放进美化面板后再重排 */
    if (!pane.querySelector("#chat-theme-row") && !pane.querySelector(".mt-wrap")) return;

    var mtWrap = pane.querySelector(".mt-wrap");
    var mtBtns = mtWrap ? mtWrap.querySelector(".mt-btns") : null;
    var chatThemeGroup = null;
    var deskHead = findHead(pane, "桌面元素");
    var deskGroup = deskHead && deskHead.nextElementSibling && deskHead.nextElementSibling.classList.contains("set-group") ? deskHead.nextElementSibling : null;
    Array.prototype.slice.call(pane.children).forEach(function (n) {
      if (!chatThemeGroup && n.classList && n.classList.contains("set-group") && String(n.textContent || "").indexOf("聊天主题") >= 0) chatThemeGroup = n;
    });

    /* 外观面板里的基础项 */
    var fontNodes = pickCount(app, "字体与显示", 1);
    var importNodes = pickUntilHead(app, "导入字体");
    var chatDisplayNodes = pickCount(app, "聊天显示", 1);
    var bubbleSizeNodes = pickCount(app, "气泡与表情", 2);
    var themeNodes = pickCount(app, "主题与颜色", 1);
    var barNodes = pickCount(app, "顶栏与底栏", 1);
    var borrowGroup = $("sw-borrow-style2") ? $("sw-borrow-style2").closest(".set-group") : null;

    /* 气泡 CSS 与美化串拆成两组 */
    var cssGroup = tag("div", "set-group");
    var cssHead = tag("div", "set-row");
    cssHead.style.cssText = "flex-direction:column;align-items:stretch;";
    cssHead.innerHTML = '<div class="set-label">气泡 CSS<div class="set-sub">气泡只用 CSS 改；粘贴样式或导入 .css 文件</div></div>';
    var cssBtnRow = tag("div");
    cssBtnRow.style.cssText = "display:flex;gap:8px;margin:8px 0;";
    ["btn-css-file", "btn-css-apply", "btn-css-clear"].forEach(function (id) {
      var b = $(id);
      if (b) cssBtnRow.appendChild(b);
    });
    cssGroup.appendChild(cssHead);
    cssGroup.appendChild(cssBtnRow);
    var cssArea = $("custom-bubble-css");
    var cssFile = $("file-css");
    if (cssArea) cssGroup.appendChild(cssArea);
    if (cssFile) cssGroup.appendChild(cssFile);

    var shareGroup = tag("div", "set-group");
    var shareHead = tag("div", "set-row");
    shareHead.style.cssText = "flex-direction:column;align-items:stretch;";
    shareHead.innerHTML = '<div class="set-label">美化串<div class="set-sub">把聊天主题、字体与气泡 CSS 打包；也可以粘贴别人的美化串</div></div>';
    var shareBtnRow = tag("div");
    shareBtnRow.style.cssText = "display:flex;gap:8px;margin-top:8px;";
    ["btn-skin-export", "btn-skin-import-clip", "btn-skin-import-file"].forEach(function (id) {
      var b = $(id);
      if (b) shareBtnRow.appendChild(b);
    });
    shareGroup.appendChild(shareHead);
    shareGroup.appendChild(shareBtnRow);
    var skinFile = $("file-skin");
    if (skinFile) shareGroup.appendChild(skinFile);

    /* 气泡颜色移到「外观」；字体颜色 / 气泡样式 / 预览继续隐藏：DOM 保留，避免核心 paint() 取空 */
    var bubbleColorHead = findHead(app, "气泡颜色");
    var bubbleColorNext = bubbleColorHead && bubbleColorHead.nextElementSibling;
    var bubbleColorGroup = bubbleColorNext && bubbleColorNext.classList && bubbleColorNext.classList.contains("set-group") ? bubbleColorNext : null;
    var hiddenBubble = tag("div", "e11b-hidden");
    ["字体颜色与气泡样式", "气泡预览"].forEach(function (title) {
      var h = findHead(app, title);
      if (!h) return;
      var n = h;
      while (n) {
        var next = n.nextElementSibling;
        hiddenBubble.appendChild(n);
        if (!next || (next.classList && (next.classList.contains("ios-subhead") || next.classList.contains("set-sec-title")))) break;
        n = next;
      }
    });

    /* 外观面板 */
    var look = panel("外观");
    take(fontNodes, look);
    if (importNodes && importNodes.length) {
      var advFont = tag("details", "e11b-adv");
      advFont.innerHTML = '<summary>高级：导入自定义字体</summary>';
      importNodes.forEach(function (n) { if (n) advFont.appendChild(n); });
      look.appendChild(advFont);
    }
    take(themeNodes, look);
    if (bubbleColorHead) {
      bubbleColorHead.textContent = "聊天页气泡颜色（白天 / 夜间）";
    }
    take(barNodes, look);

    /* 聊天窗口 */
    var chat = panel("聊天窗口");
    if (bubbleColorHead && bubbleColorGroup) {
      chat.appendChild(bubbleColorHead);
      chat.appendChild(bubbleColorGroup);
      var resetBubbleBtn = $("btn-reset-bubble");
      if (resetBubbleBtn) resetBubbleBtn.textContent = "恢复默认";
    }
    if (chatThemeGroup) {
      chat.appendChild(tag("div", "ios-subhead", "聊天主题"));
      chat.appendChild(chatThemeGroup);
    }
    take(chatDisplayNodes, chat);
    take(bubbleSizeNodes, chat);
    chat.appendChild(tag("div", "ios-subhead", "气泡 CSS"));
    chat.appendChild(cssGroup);
    chat.appendChild(tag("div", "ios-subhead", "美化串"));
    chat.appendChild(shareGroup);
    chat.appendChild(hiddenBubble);

    /* 桌面美化 */
    var desk = panel("桌面美化");
    var wallGroup = tag("div", "set-group");
    var wallRow = tag("div", "set-row");
    wallRow.style.cssText = "flex-direction:column;align-items:stretch;";
    wallRow.innerHTML = '<div class="set-label">桌面壁纸<div class="set-sub">换照片或恢复默认渐变，改完立刻生效</div></div><div class="e11b-wallbtns"></div>';
    if (mtBtns) wallRow.querySelector(".e11b-wallbtns").appendChild(mtBtns);
    wallGroup.appendChild(wallRow);
    desk.appendChild(wallGroup);

    var iconEntry = tag("div", "set-group");
    iconEntry.innerHTML = '<button type="button" class="set-row e11b-icon-entry" id="e11b-icon-entry">' +
      '<span class="set-label">桌面图标<div class="set-sub">长按桌面图标也能直接换；新增应用会自动出现在列表里</div></span>' +
      '<span class="ios-chev">›</span></button>';
    desk.appendChild(iconEntry);
    if (deskHead) {
      deskHead.textContent = "桌面图标与元素";
      desk.appendChild(deskHead);
    }
    if (deskGroup) desk.appendChild(deskGroup);
    desk.appendChild(tag("div", "e11b-note", "所有桌面图标统一为同一种灰度；换图标后也保持统一。"));

    /* 分类入口 */
    var cats = tag("div", "ios-group e11b-cats");
    cats.id = "e11b-cats";
    cats.innerHTML =
      '<button class="ios-row" type="button" data-e11b-cat="外观">' +
        '<span class="ios-icon e11b-ic"><svg viewBox="0 0 24 24"><path d="M4 20l4-1 10-10a2 2 0 0 0-3-3L5 16z"/><path d="M14 6l4 4"/></svg></span>' +
        '<span class="ios-row-label">外观</span><span class="ios-row-val">主题 · 气泡色 · 字体</span><span class="ios-chev">›</span>' +
      '</button>' +
      '<button class="ios-row" type="button" data-e11b-cat="聊天窗口">' +
        '<span class="ios-icon e11b-ic"><svg viewBox="0 0 24 24"><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.4 8.4 0 0 1-3.4-.7L4 20l1.2-3.6A7.3 7.3 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/></svg></span>' +
        '<span class="ios-row-label">聊天窗口</span><span class="ios-row-val">主题 · 气泡 CSS</span><span class="ios-chev">›</span>' +
      '</button>' +
      '<button class="ios-row" type="button" data-e11b-cat="桌面美化">' +
        '<span class="ios-icon e11b-ic"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg></span>' +
        '<span class="ios-row-label">桌面美化</span><span class="ios-row-val">壁纸 · 图标 · 元素</span><span class="ios-chev">›</span>' +
      '</button>';
    pane.innerHTML = "";
    pane.appendChild(cats);
    pane.appendChild(look);
    pane.appendChild(chat);
    pane.appendChild(desk);

    /* 外观面板里的信件行为移到信件页 */
    if (borrowGroup) {
      var letters = $("ios-pane-letters");
      if (letters) {
        letters.appendChild(tag("div", "ios-subhead", "信件样式"));
        letters.appendChild(borrowGroup);
      }
    }

    if (mtWrap && mtWrap.parentNode) mtWrap.parentNode.removeChild(mtWrap);
    if (app) app.innerHTML = "";
    pane.setAttribute("data-e11b", V);

    bindPanel(pane);
    updateNav();
  }

  function openPanel(pane, name) {
    var cats = pane.querySelector("#e11b-cats");
    if (cats) {
      cats.style.display = "flex";
      Array.prototype.slice.call(cats.querySelectorAll("[data-e11b-cat]")).forEach(function (b) {
        b.classList.toggle("on", b.getAttribute("data-e11b-cat") === name);
      });
    }
    Array.prototype.slice.call(pane.querySelectorAll(".e11b-panel")).forEach(function (p) {
      p.classList.toggle("on", p.getAttribute("data-e11b-panel") === name);
    });
    var d = pane.closest(".ios-settings-detail") || $("ios-detail-body");
    if (d) d.scrollTop = 0;
  }
  function closePanel(pane) {
    var cats = pane.querySelector("#e11b-cats");
    if (cats) {
      cats.style.display = "flex";
      Array.prototype.slice.call(cats.querySelectorAll("[data-e11b-cat]")).forEach(function (b) { b.classList.remove("on"); });
    }
    Array.prototype.slice.call(pane.querySelectorAll(".e11b-panel")).forEach(function (p) { p.classList.remove("on"); });
    var d = pane.closest(".ios-settings-detail") || $("ios-detail-body");
    if (d) d.scrollTop = 0;
  }
  function bindPanel(pane) {
    if (pane.getAttribute("data-e11b-bound") === "1") return;
    pane.setAttribute("data-e11b-bound", "1");
    pane.addEventListener("click", function (e) {
      var cat = e.target.closest && e.target.closest("[data-e11b-cat]");
      if (cat) {
        e.preventDefault();
        openPanel(pane, cat.getAttribute("data-e11b-cat"));
        return;
      }
      if (e.target.closest && e.target.closest("#e11b-icon-entry")) {
        e.preventDefault();
        openIconSheet();
        return;
      }
      if (e.target.closest && e.target.closest(".e11b-back")) {
        e.preventDefault();
        closePanel(pane);
        return;
      }
    }, false);
  }

  function updateNav() {
    var row = document.querySelector('#ios-settings-home [data-ios-cat="beautify"]');
    if (row) {
      var label = row.querySelector(".ios-row-label");
      if (label && label.textContent !== "外观与美化") label.textContent = "外观与美化";
      var val = row.querySelector(".ios-row-val");
      if (val && val.textContent !== "主题 · 桌面") val.textContent = "主题 · 桌面";
    }
    var appRow = document.querySelector('#ios-settings-home [data-ios-cat="appearance"]');
    if (appRow) {
      appRow.classList.add("e11b-hide");
      appRow.setAttribute("aria-hidden", "true");
    }
    var root = $("view-settings");
    var nav = $("ios-nav-title");
    var pane = $("ios-pane-beautify");
    if (root && nav && pane && root.classList.contains("ios-detail-on") && pane.classList.contains("on") && nav.textContent === "美化") {
      nav.textContent = "外观与美化";
    }
    if (pane && pane.classList.contains("on")) {
      var cbar = pane.querySelector("#e11b-cats");
      if (cbar && !cbar.querySelector(".on")) openPanel(pane, "外观");
    }
    syncCleanHome();
  }


  /* ---------------- 轻量设置首页 ---------------- */
  var cleanSyncTimer = null;
  function buildCleanHome() {
    var view = $("view-settings");
    var old = $("ios-settings-home");
    if (!view || !old || $("e11s-home")) return;
    view.classList.add("e11s");
    var home = tag("div", "e11s-home");
    home.id = "e11s-home";
    home.innerHTML =
      '<div class="e11s-head">' +
        '<div class="e11s-head-tx"><div class="e11s-eyebrow">SETTINGS</div><h1>设置</h1><p><span id="e11s-name">我</span><span class="e11s-dot">·</span><span id="e11s-sub">本机保存</span></p></div>' +
        '<button class="e11s-profile" type="button" id="e11s-profile" aria-label="账号资料"><img id="e11s-av" alt=""><span class="e11s-profile-chev">›</span></button>' +
      '</div>' +
      '<label class="e11s-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4 4"></path></svg><input id="e11s-search" type="search" placeholder="搜索设置" autocomplete="off"></label>' +
      '<div class="e11s-quick" id="e11s-quick">' +
        '<button class="e11s-q" type="button" data-q="theme"><span class="e11s-q-ic"><svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"></path></svg></span><span class="e11s-q-tx"><b>深色模式</b><em id="e11s-q-theme">关闭</em></span><span class="e11s-switch" id="e11s-switch"></span></button>' +
        '<button class="e11s-q" type="button" data-q="font"><span class="e11s-q-ic e11s-aa">Aa</span><span class="e11s-q-tx"><b>字体大小</b><em id="e11s-q-font">标准</em></span></button>' +
        '<button class="e11s-q" type="button" data-q="backup"><span class="e11s-q-ic"><svg viewBox="0 0 24 24"><path d="M4 7h16v13H4z"></path><path d="M3 4h18v3H3z"></path><path d="M9 12h6"></path></svg></span><span class="e11s-q-tx"><b>数据备份</b><em>导出 / 恢复</em></span></button>' +
      '</div>' +
      '<div id="e11s-sections"></div>' +
      '<div class="e11s-note">数据和设置只保存在这台设备上。</div>' +
      '<div class="e11s-empty" id="e11s-empty" hidden>没有找到设置项</div>';
    var detail = $("ios-settings-detail");
    view.insertBefore(home, detail);

    var defs = [
      ["外观与桌面", ["beautify"]],
      ["消息与提醒", ["notify", "chat"]],
      ["社交与信件", ["social", "letters"]],
      ["智能与娱乐", ["ai", "fun"]],
      ["数据与系统", ["data", "general"]]
    ];
    var box = $("e11s-sections");
    defs.forEach(function (def) {
      var sec = tag("div", "e11s-sec");
      sec.appendChild(tag("div", "e11s-h", def[0]));
      var list = tag("div", "e11s-list");
      def[1].forEach(function (cat) {
        var orig = old.querySelector('.ios-row[data-ios-cat="' + cat + '"]');
        if (!orig) return;
        var label = orig.querySelector(".ios-row-label");
        var val = orig.querySelector(".ios-row-val");
        var svg = orig.querySelector(".ios-icon svg");
        var b = tag("button", "e11s-row e11s-srow");
        b.type = "button";
        b.setAttribute("data-e11s-cat", cat);
        var ic = tag("span", "e11s-ic");
        if (svg) ic.appendChild(svg.cloneNode(true));
        var tx = tag("span", "e11s-tx");
        var bb = tag("b", "", (label && label.textContent) || cat);
        var em = tag("em", "", (val && val.textContent && val.textContent !== "—") ? val.textContent : "");
        tx.appendChild(bb); tx.appendChild(em);
        b.appendChild(ic); b.appendChild(tx); b.appendChild(tag("span", "e11s-chev", "›"));
        b.setAttribute("data-search", ((bb.textContent || "") + " " + (em.textContent || "")).toLowerCase());
        b.addEventListener("click", function () { try { orig.click(); } catch (e) {} });
        list.appendChild(b);
      });
      sec.appendChild(list);
      box.appendChild(sec);
    });

    var profile = $("e11s-profile");
    if (profile) profile.addEventListener("click", function () { var a = $("ios-account-card"); if (a) a.click(); });

    var themeQ = home.querySelector('[data-q="theme"]');
    if (themeQ) themeQ.addEventListener("click", function () {
      var sw = $("sw-dark");
      if (sw) { try { sw.click(); } catch (e) {} setTimeout(syncQuickSettings, 80); }
    });
    var fontQ = home.querySelector('[data-q="font"]');
    if (fontQ) fontQ.addEventListener("click", function () {
      var n = currentFontStep(); var next = n >= 4 ? 1 : n + 1;
      var btn = document.querySelector('[data-fsz="' + next + '"]');
      if (btn) { try { btn.click(); } catch (e) {} setTimeout(syncQuickSettings, 120); }
    });
    var backupQ = home.querySelector('[data-q="backup"]');
    if (backupQ) backupQ.addEventListener("click", function () {
      var row = old.querySelector('.ios-row[data-ios-cat="data"]');
      if (row) { try { row.click(); } catch (e) {} }
    });

    var search = $("e11s-search");
    if (search) search.addEventListener("input", function () {
      var q = String(search.value || "").trim().toLowerCase(), any = false;
      Array.prototype.slice.call(box.querySelectorAll(".e11s-sec")).forEach(function (sec) {
        var secAny = false;
        Array.prototype.slice.call(sec.querySelectorAll(".e11s-row")).forEach(function (row) {
          var hit = !q || (row.getAttribute("data-search") || "").indexOf(q) >= 0;
          row.style.display = hit ? "" : "none";
          if (hit) secAny = true;
        });
        sec.style.display = secAny ? "" : "none";
        if (secAny) any = true;
      });
      var empty = $("e11s-empty");
      if (empty) empty.hidden = !q || any;
    });

    try {
      new MutationObserver(function () {
        if (cleanSyncTimer) clearTimeout(cleanSyncTimer);
        cleanSyncTimer = setTimeout(syncCleanHome, 80);
      }).observe(old, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
    try {
      new MutationObserver(function () { setTimeout(syncCleanHome, 30); }).observe(view, { attributes: true, attributeFilter: ["class"] });
    } catch (e) {}
    syncCleanHome();
    syncQuickSettings();
  }

  function currentFontStep() {
    try {
      var m = String(document.body.className || "").match(/(?:^|\s)fs-(\d)(?:\s|$)/);
      if (m) return Number(m[1]);
    } catch (e) {}
    try { return Number(state.settings && state.settings.fontSize) || 2; } catch (e2) { return 2; }
  }

  var _syncingQuick = false;
  function syncQuickSettings() {
    if (_syncingQuick) return;
    _syncingQuick = true;
    try {
    var sw = $("sw-dark");
    var dark = sw ? sw.classList.contains("on") : document.body.classList.contains("ui-dark");
    var t = $("e11s-q-theme"), dot = $("e11s-switch");
    var tl = dark ? "已开启" : "关闭";
    if (t && t.textContent !== tl) t.textContent = tl;
    if (dot && dot.classList.contains("on") !== !!dark) dot.classList.toggle("on", !!dark);
    var names = { 1: "小", 2: "标准", 3: "大", 4: "特大" };
    var f = $("e11s-q-font"), fl = names[currentFontStep()] || "标准";
    if (f && f.textContent !== fl) f.textContent = fl;
    } finally { _syncingQuick = false; }
  }

function syncCleanHome() {
    var old = $("ios-settings-home");
    var home = $("e11s-home");
    if (!old || !home) return;
    var av = $("ios-acc-av"), name = $("ios-acc-name"), sub = $("ios-acc-sub");
    var myAv = $("e11s-av"), myName = $("e11s-name"), mySub = $("e11s-sub");
    if (myAv && av) { var src = av.src || ""; if (myAv.getAttribute("src") !== src) myAv.setAttribute("src", src); }
    if (myName && name) { var nv = name.textContent || "我"; if (myName.textContent !== nv) myName.textContent = nv; }
    if (mySub && sub) { var sv = sub.textContent || "本机保存"; if (mySub.textContent !== sv) mySub.textContent = sv; }
    Array.prototype.slice.call(home.querySelectorAll("[data-e11s-cat]")).forEach(function (row) {
      var cat = row.getAttribute("data-e11s-cat");
      var orig = old.querySelector('.ios-row[data-ios-cat="' + cat + '"]');
      if (!orig) return;
      var lab = orig.querySelector(".ios-row-label");
      var val = orig.querySelector(".ios-row-val");
      var b = row.querySelector(".e11s-tx b"), em = row.querySelector(".e11s-tx em");
      if (b && lab) { var bt = lab.textContent || b.textContent; if (b.textContent !== bt) b.textContent = bt; }
      if (em) {
        var t = val ? String(val.textContent || "") : "";
        if (t === "—") t = "";
        if (em.textContent !== t) em.textContent = t;
      }
      row.setAttribute("data-search", (((b && b.textContent) || "") + " " + ((em && em.textContent) || "")).toLowerCase());
    });
    try { syncQuickSettings(); } catch (e) {}
  }

  var tries = 0;
  function boot() {
    applyAllIcons();
    bindLongPress();
    buildCleanHome();
    var pane = $("ios-pane-beautify");
    if (pane) { arrange(); updateNav(); buildCleanHome(); syncCleanHome(); return; }
    if (tries++ < 30) setTimeout(boot, 300);
  }

  /* 桌面上的美化入口收起，日记占满这一格 */
  function tidyDesktop() {
    var btn = $("me-nav-beautify");
    if (btn) btn.style.display = "none";
    var diary = $("me-nav-diary");
    if (diary && diary.parentElement && !diary.closest("#me-dock-bar") && !diary.parentElement.querySelector("#me-nav-beautify")) {
      diary.parentElement.classList.add("e11b-diary-wide");
    }
  }

  var origBuild = window.__settingsEnsureBuild;
  window.__settingsEnsureBuild = function () {
    var r = origBuild ? origBuild.apply(this, arguments) : undefined;
    setTimeout(function () { arrange(); updateNav(); buildCleanHome(); syncCleanHome(); }, 0);
    return r;
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { tidyDesktop(); boot(); });
  } else {
    tidyDesktop();
    boot();
  }
  setTimeout(tidyDesktop, 1200);
  setTimeout(applyAllIcons, 1500);

  /* 新加的桌面应用也自动套用已保存的图标 */
  function watchApps() {
    var me = $("view-me");
    if (!me || me.getAttribute("data-e11b-watch") === "1") return;
    me.setAttribute("data-e11b-watch", "1");
    try {
      new MutationObserver(function (muts) {
        var m = iconMap();
        muts.forEach(function (mu) {
          Array.prototype.slice.call(mu.addedNodes || []).forEach(function (n) {
            if (!n || n.nodeType !== 1) return;
            if (n.id && n.classList && n.classList.contains("me-app")) applyIcon(n.id, m[n.id] || "");
            Array.prototype.slice.call(n.querySelectorAll ? n.querySelectorAll(".me-app") : []).forEach(function (a) {
              if (a.id) applyIcon(a.id, m[a.id] || "");
            });
          });
        });
      }).observe(me, { childList: true, subtree: true });
    } catch (e) {}
  }
  watchApps();

  if (window.MutationObserver) {
    try {
      new MutationObserver(function () {
        var pane = $("ios-pane-beautify");
        if (pane && pane.getAttribute("data-e11b") !== V) { arrange(); updateNav(); buildCleanHome(); syncCleanHome(); }
      }).observe(document.body, { childList: true, subtree: true });
      var navEl = $("ios-nav-title");
      if (navEl) new MutationObserver(updateNav).observe(navEl, { childList: true, characterData: true, subtree: true });
      var rowEl = document.querySelector('#ios-settings-home [data-ios-cat="beautify"]');
      if (rowEl) new MutationObserver(updateNav).observe(rowEl, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }
  setInterval(function () { watchApps(); bindLongPress(); updateNav(); }, 2500);
})();

