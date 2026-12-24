/* r288：聊天消息排序修复
   问题：同一分钟内的多条消息 time 完全相同，核心的比较器在时间相等时退回
        "__e11IdSeq + 字符串比较"，于是 m9 会被排到 m10 / m11 后面 ——
        看起来就是"消息错乱"（顺序乱跳，重进一次又换一种）。
   做法：时间相等时按「id 里的数字」比较（数字相当再按自然序字符比较），
        并把它挂回 window.__e11MsgOrder，核心各处排序都会用上。
*/
(function () {
  "use strict";
  if (window.__e11MsgOrderFix) return;
  window.__e11MsgOrderFix = 1;

  function timeMs(v) {
    try { if (typeof window.__e11TimeMs === "function") return Number(window.__e11TimeMs(v)) || 0; } catch (e) {}
    var n = Number(v);
    if (isFinite(n) && n > 0) return n;
    var d = Date.parse(String(v || "").replace(/-/g, "/"));
    return isFinite(d) ? d : 0;
  }
  /* r312：只认“整个 id 就是序号”的形式（m12 / msg12 / rp7 / 纯数字）。
     以前是从任意 id 里抓最后一段数字，UUID 或 时间戳+随机 的 id 抓出来是乱的，
     于是同一秒内的消息顺序随机跳 —— 这就是“消息错乱”的直接来源。 */
  function digits(id) {
    var m = /^(?:m|msg|r|rp|red|c)?(\d{1,12})$/i.exec(String(id == null ? "" : id).trim());
    if (!m) return NaN;
    var n = parseInt(m[1], 10);
    return isFinite(n) ? n : NaN;
  }
  function natural(a, b) {
    a = String(a == null ? "" : a); b = String(b == null ? "" : b);
    var ra = a.match(/(\d+|\D+)/g) || [], rb = b.match(/(\d+|\D+)/g) || [];
    for (var i = 0; i < Math.min(ra.length, rb.length); i++) {
      var x = ra[i], y = rb[i];
      if (x === y) continue;
      var nx = /^\d+$/.test(x), ny = /^\d+$/.test(y);
      if (nx && ny) { var d = Number(x) - Number(y); if (d) return d < 0 ? -1 : 1; continue; }
      return x < y ? -1 : 1;
    }
    return ra.length - rb.length;
  }
  function order(a, b) {
    var t1 = timeMs(a && a.time), t2 = timeMs(b && b.time);
    if (t1 !== t2) return t1 - t2;
    var d1 = digits(a && a.id), d2 = digits(b && b.id);
    var has1 = !isNaN(d1), has2 = !isNaN(d2);
    if (has1 && has2 && d1 !== d2) return d1 - d2;
    /* 拿不到可靠序号就一律返回 0：Array.prototype.sort 是稳定排序，
       相同则保留数组里的到达顺序，绝不会再出现“随机跳位”。 */
    return 0;
  }
  window.__e11MsgOrderV2 = order;
  window.__e11MsgOrder = order;

  /* 核心里有几处直接写死 (t.time - e.time) 的排序，这里在启动后统一再校一次 */
  function resort() {
    try {
      var s = window.state || state;
      if (s && Array.isArray(s.messages) && s.messages.length > 1) s.messages.sort(order);
    } catch (e) {}
  }
  setTimeout(resort, 1200);
  setTimeout(resort, 4000);
  setTimeout(resort, 9000);
})();
