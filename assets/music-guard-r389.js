/* r389：音乐不被打断
   症状：关掉「后台保活」之后，随便点个按钮/切个页面，正在播的歌就停了；
        iOS、部分安卓 WebView、微信内置浏览器尤其明显。
   原因：这些环境对页面里的 media element 很敏感（切页、DOM 大改、mediaSession 状态变化、
        其他音频抢会话都会触发 pause），站点又没有“被动暂停就续上”的逻辑。
   做法：只守住一种情况 —— 不是用户自己按的暂停，且页面还在前台，就自动接着播。
       判定“用户主动暂停”：点过播放/暂停控件、按过系统媒体键（mediaSession pause）、音频自然播完。 */
(function () {
  if (window.__e11MusicGuard) return;
  window.__e11MusicGuard = 1;

  var allowPauseUntil = 0;   // 主动暂停的窗口
  var wasPlaying = false;
  var resumeTimer = null;
  var lastResumeAt = 0;

  function el() { try { return document.getElementById("music-audio") } catch (e) { return null } }
  function allow(ms) { allowPauseUntil = Date.now() + (ms || 1500) }

  /* 用户点了播放/暂停相关的控件 → 视为主动 */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var hit = t.closest('[data-act="pause"],[data-music-play],[data-playpause],#myh-play,#myh-play-btn,.myh-play,.myh-playbtn,[data-pause],.myh-pause');
    if (hit) { allow(1800); return; }
    /* 播放条/进度条拖动也不算被动 */
    if (t.closest('.myh-progress,.myh-bar,input[type="range"]')) allow(1200);
  }, true);

  /* 系统媒体键（锁屏/耳机）暂停 → 尊重 */
  try {
    if ("mediaSession" in navigator && navigator.mediaSession.setActionHandler) {
      var prev = null;
      try { prev = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession) } catch (e) {}
      ["pause", "stop"].forEach(function (act) {
        try { navigator.mediaSession.setActionHandler(act, function () { allow(4000) }) } catch (e) {}
      });
    }
  } catch (e) {}

  function hook(a) {
    if (!a || a.__e11Guard) return;
    a.__e11Guard = 1;
    a.addEventListener("play", function () {
      wasPlaying = true;
    });
    a.addEventListener("pause", function () {
      if (document.hidden) return;                    /* 切后台/锁屏：不强行续播 */
      if (Date.now() < allowPauseUntil) { wasPlaying = false; return }
      if (!wasPlaying) return;
      if (a.ended) return;
      if (a.__e11ResumeIng) return;
      if (Date.now() - lastResumeAt < 800) return;    /* 防抖动 */
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(function () {
        var b = el();
        if (!b || !b.paused || document.hidden) return;
        if (Date.now() < allowPauseUntil) return;
        b.__e11ResumeIng = 1;
        lastResumeAt = Date.now();
        try {
          var p = b.play();
          if (p && p.catch) p.catch(function () { wasPlaying = false });
        } catch (e) { wasPlaying = false }
        setTimeout(function () { try { b.__e11ResumeIng = 0 } catch (e) {} }, 900);
      }, 320);
    });
    a.addEventListener("ended", function () { wasPlaying = false });
  }

  function scan() { hook(el()) }

  scan();
  setInterval(scan, 1500);
  document.addEventListener("DOMContentLoaded", scan);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) { wasPlaying = true; scan() }
  });
  window.__e11MusicGuardAllow = allow;
})();
