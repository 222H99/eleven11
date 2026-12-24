/* r357：止血 + 头像主字段同步
   A) 存储瘦身不再自动跑。
      slim 的做法是“读出键 → 解码压缩 → setItem 写回”，中间有几百毫秒；
      这段时间里如果主程序又保存了信件/留言/动态/日记（同一个键），
      slim 会用旧内容覆盖回去 —— 表现就是“数据丢了”。
      现在只允许在用户主动点「整理空间」后的 20 秒内执行，其它一律跳过。
   B) 昵称/头像“更新不了”
      各处头像读的是各自字段，但聊天气泡、资料页、通话读的是主头像 state.me.avatar。
      换图只写了 profile 里的字段，主头像没动，所以聊天里一直是旧的。
      这里把“我”的主头像跟着最新设置同步（只同步主头像，字卡/情侣仍各用各的）。 */
(function () {
  if (window.__r357) return;
  window.__r357 = 1;

  /* ---------- A. 瘦身只在手动整理时执行 ---------- */
  var allowUntil = 0;
  document.addEventListener("click", function (e) {
    var t = e.target, txt = "";
    for (var i = 0; i < 3 && t && t !== document.body; i++) {
      txt += " " + (t.textContent || "");
      t = t.parentNode;
    }
    if (/整理空间/.test(txt)) allowUntil = Date.now() + 20000;
  }, true);

  function gate() {
    var fn = window.__e11StoreSlimRun;
    if (typeof fn !== "function" || fn.__r357gated) return;
    var wrapped = function () {
      if (Date.now() > allowUntil) {
        try { console.log("[e11] 自动瘦身已跳过（防止覆盖新数据）") } catch (e) {}
        return Promise.resolve(0);
      }
      try { return fn.apply(this, arguments) } catch (e) { return Promise.resolve(0) }
    };
    wrapped.__r357gated = 1;
    window.__e11StoreSlimRun = wrapped;
  }
  gate();
  setTimeout(gate, 2000);
  setTimeout(gate, 6000);

  /* ---------- B. 主头像跟随（谁最后被换，聊天/资料/通话就跟谁） ---------- */
  function st0() { try { return state } catch (e) { return null } }
  function pk(o, k) { try { return String((o && o[k]) || "") } catch (e) { return "" } }
  function isImg(v) { return /^data:image\//i.test(v) || /^blob:/i.test(v) || /^https?:\/\//i.test(v) || String(v).slice(0, 8) === "\0bigref:" }

  var ME_KEYS = ["meAvatar", "cardMeAvatar", "cpMeAvatar"];
  var PT_KEYS = ["partnerAvatar", "cardPartnerAvatar", "cpPartnerAvatar"];
  var seenMe = {}, seenPt = {}, primed = false;

  function snapshot(p) {
    var a = {}, b = {};
    ME_KEYS.forEach(function (k) { a[k] = pk(p, k) });
    PT_KEYS.forEach(function (k) { b[k] = pk(p, k) });
    return [a, b];
  }

  function syncMain() {
    var st = st0();
    if (!st) return;
    st.profile = st.profile || {};
    var p = st.profile, cur = snapshot(p), changedMe = "", changedPt = "";

    ME_KEYS.forEach(function (k) {
      var v = cur[0][k];
      if (v && isImg(v) && v !== seenMe[k] && primed) changedMe = v;
      seenMe[k] = v;
    });
    PT_KEYS.forEach(function (k) {
      var v = cur[1][k];
      if (v && isImg(v) && v !== seenPt[k] && primed) changedPt = v;
      seenPt[k] = v;
    });

    var dirty = false;
    if (changedMe && pk(st.me, "avatar") !== changedMe) { st.me = st.me || {}; st.me.avatar = changedMe; dirty = true }
    if (changedPt && pk(st.partner, "avatar") !== changedPt) { st.partner = st.partner || {}; st.partner.avatar = changedPt; dirty = true }
    if (dirty) {
      try { save() } catch (e) {}
      try { window.__e11AvSyncRun && window.__e11AvSyncRun() } catch (e) {}
      try { typeof renderAll === "function" && renderAll() } catch (e) {}
      try { typeof renderChat === "function" && renderChat() } catch (e) {}
      try { typeof renderCouple === "function" && renderCouple() } catch (e) {}
      try { typeof applySkin === "function" && applySkin() } catch (e) {}
    }
    if (!primed) primed = true;
  }

  setTimeout(syncMain, 3000);
  setInterval(syncMain, 1500);
  window.__e11SyncMainAvatar = syncMain;
})();
