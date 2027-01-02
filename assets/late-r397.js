/* r397：非首屏脚本延后注入
   背景：站点把 35 个脚本串行按顺序执行（async=false），其中 8 个只在进站之后才需要
        （每日快照、库清理、拍一拍对账、图片瘦身、音乐续播、重看开屏、大图转二进制等）。
        它们在首屏白占执行时间，低端机上就是"点开半天没反应"的一部分。
   做法：这些标签改成 type="e11-late"，不进 idbboot 的顺序队列；
        本脚本在页面 load 后 1.2 秒按原顺序异步插入，功能与原来完全一致。
   顺序严格保持 index.html 里的书写顺序。 */
(function () {
  "use strict";
  var list = [], nodes = document.querySelectorAll('script[type="e11-late"]');
  for (var i = 0; i < nodes.length; i++) {
    var src = nodes[i].getAttribute("src");
    if (src) list.push(src);
    nodes[i].parentNode && nodes[i].parentNode.removeChild(nodes[i]);
  }
  if (!list.length) return;
  function fire() {
    list.forEach(function (u) {
      try {
        var s = document.createElement("script");
        s.async = false;
        s.src = u;
        document.head.appendChild(s);
      } catch (e) {}
    });
  }
  function go() { setTimeout(fire, 1200) }
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
})();
