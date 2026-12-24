/* r351：桌面大头像换了不显示
   原因：#me-av 的点击被绑到 #file-me-av，而那个 input 的 change 里写的是
        __setAvatar("me", 图, "card") —— 落进「字卡头像」字段，
        桌面渲染读的是 profile.meAvatar（"home"），所以换完桌面不变。
   做法：#me-av 单独走一个 input，写入 profile.meAvatar，并立刻重绘 + 落盘。 */
(function () {
  if (window.__r351) return;
  window.__r351 = 1;

  function ensureInput() {
    var i = document.getElementById("file-me-av-home");
    if (i) return i;
    i = document.createElement("input");
    i.type = "file";
    i.accept = "image/*";
    i.id = "file-me-av-home";
    i.style.cssText = "position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;border:0;padding:0;z-index:-1";
    document.body.appendChild(i);
    i.addEventListener("change", function () {
      var f = i.files && i.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var v = String(r.result || "");
        if (!v) return;
        try {
          state.profile = state.profile || {};
          state.profile.meAvatar = v;
          state.profile.__homeAvatarTs = Date.now();
        } catch (e) {}
        try { if (typeof save === "function") save() } catch (e) {}
        try { var el = document.getElementById("me-av"); if (el) el.setAttribute("src", v) } catch (e) {}
        try { var el2 = document.getElementById("me-av-edit"); if (el2) el2.setAttribute("src", v) } catch (e) {}
        try { if (window.__e11AvSyncRun) window.__e11AvSyncRun() } catch (e) {}
        try { if (typeof renderMe === "function") renderMe() } catch (e) {}
        try { if (typeof renderAll === "function") renderAll() } catch (e) {}
        try { if (typeof toast === "function") toast("桌面头像已更新") } catch (e) {}
      };
      r.readAsDataURL(f);
      i.value = "";
    });
    return i;
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var av = t.closest("#me-av");
    if (!av) return;
    /* 编辑面板里的小头像也由这里接管；其余情况（如长按菜单）不动 */
    e.preventDefault();
    e.stopPropagation();
    try { e.stopImmediatePropagation() } catch (x) {}
    ensureInput().click();
  }, true);

  /* 打开时先把桌面头像按 profile.meAvatar 渲染一次，防止被别的逻辑写成聊天头像 */
  function fix() {
    try {
      var v = String((state.profile || {}).meAvatar || "");
      if (!/^data:image\//i.test(v) && !/^blob:|^https?:/i.test(v)) return;
      var el = document.getElementById("me-av");
      if (el && el.getAttribute("src") !== v) el.setAttribute("src", v);
      var el2 = document.getElementById("me-av-edit");
      if (el2 && el2.getAttribute("src") !== v) el2.setAttribute("src", v);
    } catch (e) {}
  }
  setTimeout(fix, 1600);
  setInterval(fix, 4000);
})();
