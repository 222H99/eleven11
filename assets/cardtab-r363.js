/* r363：字卡分组每次进来都掉回默认分组
   站内把“当前分组”记在 state.settings.cardActiveGid 里，但它存的是分组 id；
   只要分组被规范化/重建过一次，旧 id 就失效，读取时直接回 null —— 界面就跳回默认组。
   这里用“分组名”做兜底：记住你上次点的那个分组名字，下次进来自动点回同名标签。 */
(function () {
  if (window.__r363) return;
  window.__r363 = 1;
  var K = "e11.cardTabName.v1";

  function tabs() { return document.getElementById("group-tabs") }
  function norm(t) { return String(t || "").replace(/\s+/g, " ").trim() }

  function saveName(name) {
    try { if (name) localStorage.setItem(K, name) } catch (e) {}
  }
  function getName() { try { return localStorage.getItem(K) || "" } catch (e) { return "" } }

  function isSel(el) {
    var c = " " + String(el.className || "") + " ";
    return / on | active | cur | selected | checked /.test(c) || el.getAttribute("aria-selected") === "true";
  }

  document.addEventListener("click", function (e) {
    var box = tabs();
    if (!box || !box.contains(e.target)) return;
    var el = e.target;
    var depth = 0;
    while (el && el !== box && depth++ < 5) {
      if (el.tagName === "BUTTON" || el.getAttribute("data-gid") || el.getAttribute("role") === "tab") {
        saveName(norm(el.textContent).slice(0, 12));
        return;
      }
      el = el.parentNode;
    }
    saveName(norm(e.target.textContent).slice(0, 12));
  }, true);

  var tried = 0;
  function restore() {
    var box = tabs();
    var want = getName();
    if (!box || !want || tried >= 3) return;
    var kids = Array.prototype.slice.call(box.querySelectorAll("button,[role=tab],[data-gid],div,span"))
      .filter(function (el) { return el.children.length <= 2 });
    var hit = null;
    for (var i = 0; i < kids.length; i++) {
      if (norm(kids[i].textContent).indexOf(want) >= 0 && norm(kids[i].textContent).length <= want.length + 6) { hit = kids[i]; break }
    }
    if (!hit) return;
    if (isSel(hit)) return;
    tried++;
    try { hit.click() } catch (e) {}
  }

  setTimeout(restore, 2500);
  setTimeout(restore, 5000);
  setTimeout(restore, 9000);
  document.addEventListener("click", function (e) {
    var t = e.target;
    while (t && t !== document.body) {
      if (t.id === "view-cards" || (t.closest && t.closest("#view-cards"))) { setTimeout(restore, 700); return }
      t = t.parentNode;
    }
  }, true);
})();
