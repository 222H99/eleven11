/* r347：「存储明细」——看清 5MB 文字池被谁占了，别再盲猜要不要清 */
(function () {
  if (window.__r347) return;
  window.__r347 = 1;

  function b64bytes(v) {
    var re = /data:image\/[a-zA-Z0-9+.\-]+;base64,[A-Za-z0-9+\/=]+/g, m, s = 0;
    while ((m = re.exec(v))) s += m[0].length;
    return s;
  }
  function scan() {
    var a = [], total = 0, imgs = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), v = localStorage.getItem(k) || "";
        total += v.length;
        var b = b64bytes(v);
        imgs += b;
        a.push({ k: k, n: v.length, b: b });
      }
    } catch (e) {}
    a.sort(function (x, y) { return y.n - x.n });
    return { list: a.slice(0, 12), total: total, imgs: imgs };
  }
  function kb(n) { return n >= 1048576 ? (n / 1048576).toFixed(2) + " MB" : (n / 1024).toFixed(1) + " KB" }

  function close() {
    var o = document.getElementById("e11-sd-mask");
    if (o) o.parentNode.removeChild(o);
  }
  function open() {
    close();
    var d = scan();
    var mask = document.createElement("div");
    mask.id = "e11-sd-mask";
    mask.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:#00000066;display:flex;align-items:flex-end;justify-content:center;padding:0 0 env(safe-area-inset-bottom,0)";
    var rows = d.list.map(function (x) {
      var pct = d.total ? Math.round(x.n / d.total * 100) : 0;
      var b = x.b ? ' <span style="color:#c07000">其中图片 ' + kb(x.b) + "</span>" : "";
      return '<div style="display:flex;justify-content:space-between;gap:10px;padding:9px 2px;border-bottom:1px solid #ececf0;font-size:12.5px">' +
        '<span style="color:#1c1c1e;word-break:break-all">' + x.k + "</span>" +
        '<span style="color:#8a8f98;flex:0 0 auto">' + kb(x.n) + " · " + pct + "%" + b + "</span></div>";
    }).join("");
    mask.innerHTML = '<div style="width:100%;max-width:520px;background:#fff;border-radius:18px 18px 0 0;padding:16px 18px calc(18px + env(safe-area-inset-bottom,0));box-shadow:0 -12px 40px #0003">' +
      '<div style="font-size:17px;font-weight:700;margin-bottom:4px">文字存储明细</div>' +
      '<div style="font-size:12px;color:#8a8f98;margin-bottom:10px">合计 ' + kb(d.total) + " / 5.0 MB（" + Math.round(d.total / 5242880 * 100) + "%）· 其中图片副本 " + kb(d.imgs) + "</div>" +
      '<div style="max-height:52vh;overflow:auto">' + rows + "</div>" +
      '<div style="font-size:11.5px;color:#8a8f98;margin-top:10px;line-height:1.5">照片本体在照片库（不受 5MB 限制）；这里只影响“文字”能否继续写入。</div>' +
      '<button id="e11-sd-ok" style="margin-top:12px;width:100%;height:44px;border:0;border-radius:12px;background:#0a84ff;color:#fff;font-size:15px;font-weight:600">知道了</button>' +
      "</div>";
    mask.addEventListener("click", function (e) { if (e.target === mask) close() });
    document.body.appendChild(mask);
    var ok = document.getElementById("e11-sd-ok");
    ok && ok.addEventListener("click", close);
  }
  window.__e11StoreDiag = open;

  function inject() {
    var v = document.getElementById("view-settings");
    if (!v || document.getElementById("e11-sd-row")) return;
    var box = document.createElement("div");
    box.className = "set-group";
    box.style.cssText = "margin:10px 12px 0";
    box.innerHTML = '<div class="set-row" id="e11-sd-row" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between">' +
      '<span class="set-label">存储明细<div class="set-sub">看文字池被哪些数据占着</div></span>' +
      '<span style="color:#9aa0a8;font-size:18px;line-height:1">›</span></div>';
    var anchor = v.querySelector(".set-group") || v.querySelector(".set-sec-title");
    var target = document.getElementById("e11-lock-now");
    var anchorEl = target ? target.parentNode : anchor;
    if (anchorEl && anchorEl.parentNode) anchorEl.parentNode.insertBefore(box, anchorEl);
    else v.insertBefore(box, v.firstChild);
    var row = box.querySelector("#e11-sd-row");
    row && row.addEventListener("click", open);
  }
  setTimeout(inject, 1400);
  setInterval(inject, 1600);
})();
