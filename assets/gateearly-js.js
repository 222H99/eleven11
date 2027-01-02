
/* r404：首帧 gate 判断（在所有业务脚本之前执行，必须同步、且只能读原生 localStorage）
   背景：r364 起数据都搬到 IndexedDB，localStorage 变成"内存镜像 + 异步落盘"。
        免密标记 e11.gate.once.v1 / e11.pwDeviceOk.v1 之前不在关键键白名单里，
        于是只写进了 IDB —— 而本脚本必须在 IDB 打开前跑完，读不到标记
        → 一律先判 lock → 每次打开都先闪一下密码页，然后才自己进站。
   现在：这两个标记已加入 idbboot 的 CRIT（同步写一份原生 localStorage），
        这里同时认免密标记，只有真没解锁 / 强制锁定 / 重置后 才显示密码页。 */
(function(){try{
  var g=function(k){try{return localStorage.getItem(k)}catch(e){return null}};
  var force=false;
  try{force=g('e11.forceLock.v1')==='1'}catch(e){}
  if(/[?&]lock=1\b/.test(location.search)||/[#&]lock=1\b/.test(location.hash)) force=true;

  var once=g('e11.gate.once.v1')==='1';
  var dev=String(g('e11.pwDeviceOk.v1')||'');
  var devHash=dev?String(dev).split('|')[0]:'';
  var cur=String(g('e11.lockPwd.v1')||'');
  /* 免密标记：没有当前密码记录时只要标记在就认；有记录时要求哈希一致
     （改过密码 → 标记自动失效，必须重新输一次） */
  var devOk=!!devHash&&(!cur||devHash===cur);

  document.documentElement.setAttribute('data-gate', force?'lock':((once||devOk)?'home':'lock'));
}catch(e){try{document.documentElement.setAttribute('data-gate','lock')}catch(e2){}}})();
