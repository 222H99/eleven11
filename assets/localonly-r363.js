/* r363：只存本地 —— 停用云端同步
   站内配过云（e11.cloudCfg）就会在保存时把数据 POST 到服务器。
   用户要求“所有数据只存本地”，这里清掉云配置并常驻看守，
   任何一次被写回来都会再次清掉；本地数据（localStorage + 浏览器数据库）一律不动。 */
(function () {
  if (window.__r363local) return;
  window.__r363local = 1;

  var KEYS = ["e11.cloudCfg", "e11.cloudCfg.v1", "e11.cloudMeta"];
  var FLAG = "e11.localOnly.v1";

  function wipe() {
    var hit = 0;
    KEYS.forEach(function (k) {
      try { if (localStorage.getItem(k) !== null) { localStorage.removeItem(k); hit = 1 } } catch (e) {}
    });
    try {
      if (state) {
        ["cloud", "cloudCfg", "cloudMeta"].forEach(function (k) {
          if (state[k]) { try { delete state[k]; hit = 1 } catch (e) { state[k] = null } }
        });
      }
    } catch (e) {}
    return hit;
  }

  wipe();
  try { localStorage.setItem(FLAG, "1") } catch (e) {}
  setTimeout(wipe, 3000);
  setTimeout(wipe, 8000);
  setInterval(wipe, 6000);

  window.__e11LocalOnly = 1;
  window.__e11CloudRestore = function () {
    try { localStorage.removeItem(FLAG) } catch (e) {}
    try { toast && toast("已允许重新配置云端，刷新后生效") } catch (e) {}
  };
})();
