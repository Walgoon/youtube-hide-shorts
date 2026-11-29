// ==UserScript==
// @name         YouTube - Hide Shorts
// @description  검색 결과·홈·사이드바에서 Shorts 숨기기
// @version      1.0
// @namespace    https://github.com/Walgoon/youtube-hide-shorts
// @downloadURL  https://raw.githubusercontent.com/Walgoon/youtube-hide-shorts/main/youtube-hide-shorts.user.js
// @updateURL    https://raw.githubusercontent.com/Walgoon/youtube-hide-shorts/main/youtube-hide-shorts.user.js
// @match        *://*.youtube.com/*
// @run-at       document-start
// ==/UserScript==

(function () {
  "use strict";

  const css = `
    /* 검색 결과의 Shorts 선반 (구버전 / 신버전 그리드) */
    ytd-reel-shelf-renderer,
    grid-shelf-view-model:has(a[href*="/shorts/"]),
    ytd-shelf-renderer:has(a[href*="/shorts/"]),

    /* 검색 결과·채널·관련영상에 섞인 개별 Shorts */
    ytd-video-renderer:has(a[href*="/shorts/"]),
    ytd-rich-item-renderer:has(a[href*="/shorts/"]),
    ytd-grid-video-renderer:has(a[href*="/shorts/"]),
    ytd-compact-video-renderer:has(a[href*="/shorts/"]),
    ytm-shorts-lockup-view-model,
    ytm-shorts-lockup-view-model-v2,

    /* 홈 화면 Shorts 선반 */
    ytd-rich-shelf-renderer[is-shorts],
    ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),

    /* 왼쪽 사이드바 Shorts 메뉴 */
    ytd-guide-entry-renderer:has(a[href^="/shorts"]),
    ytd-mini-guide-entry-renderer:has(a[href^="/shorts"]),

    /* 모바일 웹 (m.youtube.com) */
    ytm-reel-shelf-renderer,
    ytm-video-with-context-renderer:has(a[href*="/shorts/"]),
    ytm-pivot-bar-item-renderer:has(.pivot-shorts)
    { display: none !important; }
  `;

  function inject() {
    if (document.getElementById("hide-yt-shorts-style")) return;
    const style = document.createElement("style");
    style.id = "hide-yt-shorts-style";
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  inject();
  // YouTube는 SPA라 head가 교체될 수 있어 혹시 빠지면 다시 넣기
  new MutationObserver(inject).observe(document.documentElement, {
    childList: true,
    subtree: false,
  });
  document.addEventListener("DOMContentLoaded", inject);
})();
