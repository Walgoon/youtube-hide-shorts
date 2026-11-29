// ==UserScript==
// @name         YouTube - Hide Shorts
// @description  Hide YouTube Shorts everywhere, plus a one-click unsubscribe button and latest-video preview in the sidebar subscription list
// @description:ko  검색 결과·홈·사이드바에서 Shorts 숨기기 + 사이드바 구독 목록에 구독 취소 버튼·최신 영상 미리보기 추가
// @version      1.3.3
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
    ytd-guide-entry-renderer:has(a#endpoint[title="Shorts"]),
    ytd-mini-guide-entry-renderer:has(a[title="Shorts"]),

    /* 모바일 웹 (m.youtube.com) */
    ytm-reel-shelf-renderer,
    ytm-video-with-context-renderer:has(a[href*="/shorts/"]),
    ytm-pivot-bar-item-renderer:has(.pivot-shorts)
    { display: none !important; }

    /* ── 사이드바 구독 취소 버튼 (body에 하나 띄워두고 위치만 옮김) ── */
    #yt-unsub-btn {
      position: fixed; z-index: 99999; display: none;
      width: 24px; height: 24px; padding: 0; border: 0; border-radius: 50%;
      background: #e5e5e5; color: #0f0f0f;
      font: 600 16px/24px Roboto, Arial, sans-serif; text-align: center;
      cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,.25);
    }
    html[dark] #yt-unsub-btn { background: #3f3f3f; color: #f1f1f1; }
    #yt-unsub-btn:hover { background: #cc0000; color: #fff; }
    #yt-unsub-btn[data-busy] { opacity: .5; cursor: progress; }
    ytd-guide-entry-renderer.yt-unsub-done { display: none !important; }

    /* ── 채널 hover 시 최신 영상 미리보기 카드 ── */
    #yt-latest-card {
      position: fixed; z-index: 99998; display: none; width: 300px;
      padding: 8px; border-radius: 12px; text-decoration: none;
      background: #fff; color: #0f0f0f;
      box-shadow: 0 4px 16px rgba(0,0,0,.2);
      font-family: Roboto, Arial, sans-serif;
    }
    html[dark] #yt-latest-card { background: #282828; color: #f1f1f1; }
    #yt-latest-card img {
      display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover;
      border-radius: 8px; background: rgba(128,128,128,.2);
    }
    #yt-latest-card .t {
      margin-top: 8px; font-size: 14px; font-weight: 500; line-height: 20px;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    #yt-latest-card .d { margin-top: 2px; font-size: 12px; opacity: .7; }
    #yt-latest-card .msg { padding: 12px 4px; font-size: 13px; opacity: .7; }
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

  // ───────────── 사이드바 구독 목록에 구독 취소(×) 버튼 ─────────────
  if (location.hostname === "m.youtube.com") return;

  const ORIGIN = "https://www.youtube.com";

  // 페이지에 박혀 있는 ytcfg 값 읽기 (유저스크립트는 격리된 환경이라 window.ytcfg 대신 스크립트 본문을 파싱)
  const cfgCache = {};
  function cfg(key) {
    if (key in cfgCache) return cfgCache[key];
    const re = new RegExp(`"${key}":"?([^",}]*)"?`);
    for (const s of document.scripts) {
      const m = s.textContent.match(re);
      if (m) return (cfgCache[key] = m[1]);
    }
    return null;
  }

  function getCookie(name) {
    const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }

  async function sha1Hex(str) {
    const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(str));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function authHeader() {
    const sapisid = getCookie("SAPISID") || getCookie("__Secure-3PAPISID");
    if (!sapisid) throw new Error("로그인 쿠키(SAPISID)를 찾을 수 없습니다.");
    const ts = Math.floor(Date.now() / 1000);
    return `SAPISIDHASH ${ts}_${await sha1Hex(`${ts} ${sapisid} ${ORIGIN}`)}`;
  }

  // 사이드바 링크(/@handle 또는 /channel/UC...)에서 채널 ID 얻기
  const idCache = new Map();
  async function resolveChannelId(href) {
    if (!idCache.has(href)) {
      const p = fetchChannelId(href);
      idCache.set(href, p);
      p.catch(() => idCache.delete(href));
    }
    return idCache.get(href);
  }

  async function fetchChannelId(href) {
    const direct = href.match(/\/channel\/(UC[\w-]{22})/);
    if (direct) return direct[1];
    const html = await (await fetch(href, { credentials: "include" })).text();
    const m =
      html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/) ||
      html.match(/"externalId":"(UC[\w-]{22})"/) ||
      html.match(/"browseId":"(UC[\w-]{22})"/);
    if (!m) throw new Error("채널 ID를 찾지 못했습니다.");
    return m[1];
  }

  async function unsubscribe(channelId) {
    const headers = {
      "Content-Type": "application/json",
      Authorization: await authHeader(),
      "X-Origin": ORIGIN,
      "X-Goog-AuthUser": cfg("SESSION_INDEX") || "0",
    };
    const pageId = cfg("DELEGATED_SESSION_ID"); // 브랜드 계정 사용 시
    if (pageId) headers["X-Goog-PageId"] = pageId;

    const res = await fetch(`${ORIGIN}/youtubei/v1/subscription/unsubscribe?prettyPrint=false`, {
      method: "POST",
      credentials: "include",
      headers,
      body: JSON.stringify({
        context: {
          client: {
            clientName: "WEB",
            clientVersion: cfg("INNERTUBE_CLIENT_VERSION") || "2.20251120.01.00",
            hl: cfg("HL") || "ko",
          },
        },
        channelIds: [channelId],
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  }

  // ── 최신 영상 (채널 RSS, Shorts 제외) ──
  const latestCache = new Map(); // channelId -> { at, promise }
  function getLatest(channelId) {
    const c = latestCache.get(channelId);
    if (c && Date.now() - c.at < 10 * 60 * 1000) return c.promise;
    const promise = (async () => {
      const res = await fetch(`${ORIGIN}/feeds/videos.xml?channel_id=${channelId}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // DOMParser도 Trusted Types에 막힐 수 있어 문자열로 직접 파싱
      const xml = await res.text();
      const unescape = (t) =>
        t.replace(/&(amp|lt|gt|quot|apos|#(\d+)|#x([\da-f]+));/gi, (m, n, d, h) =>
          d ? String.fromCodePoint(+d) : h ? String.fromCodePoint(parseInt(h, 16))
            : { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[n.toLowerCase()]);
      for (const [, en] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
        const link = (en.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] || "";
        if (link.includes("/shorts/")) continue;
        const id = (en.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1];
        if (!id) continue;
        return {
          id,
          title: unescape((en.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || ""),
          published: (en.match(/<published>([^<]+)<\/published>/) || [])[1],
        };
      }
      return null;
    })();
    latestCache.set(channelId, { at: Date.now(), promise });
    promise.catch(() => latestCache.delete(channelId));
    return promise;
  }

  function timeAgo(iso) {
    const sec = (Date.now() - new Date(iso)) / 1000;
    const units = [[31536000, "년"], [2592000, "개월"], [604800, "주"], [86400, "일"], [3600, "시간"], [60, "분"]];
    for (const [n, u] of units) if (sec >= n) return `${Math.floor(sec / n)}${u} 전`;
    return "방금 전";
  }

  let card = null;
  let cardFor = null;
  let cardTimer = null;

  function ensureCard() {
    if (card && card.isConnected) return card;
    card = document.createElement("a");
    card.id = "yt-latest-card";
    document.body.appendChild(card);
    return card;
  }

  function placeCard(entry) {
    const c = ensureCard();
    const sidebar = entry.closest("#guide-inner-content, tp-yt-app-drawer") || entry;
    const r = entry.getBoundingClientRect();
    c.style.left = `${sidebar.getBoundingClientRect().right + 8}px`;
    c.style.display = "block";
    const h = c.offsetHeight;
    c.style.top = `${Math.max(8, Math.min(r.top - 8, innerHeight - h - 8))}px`;
  }

  // YouTube는 Trusted Types 정책 때문에 HTML 문자열 삽입이 막혀 있어 DOM을 직접 만듦
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const msg = (text) => [el("div", "msg", text)];

  function renderCard(entry, nodes, href) {
    if (cardFor !== entry) return;
    const c = ensureCard();
    c.replaceChildren(...nodes);
    if (href) c.href = href; else c.removeAttribute("href");
    placeCard(entry);
  }

  function showCard(entry) {
    if (cardFor === entry) return;
    clearTimeout(cardTimer);
    hideCard();
    cardFor = entry;
    // 마우스로 목록을 훑을 때마다 요청하지 않도록 잠깐 머문 뒤에만 불러옴
    cardTimer = setTimeout(async () => {
      const href = entry.querySelector("a[href]")?.getAttribute("href");
      if (!href || cardFor !== entry) return;
      renderCard(entry, msg("최신 영상 불러오는 중…"));
      try {
        const v = await getLatest(await resolveChannelId(href));
        if (!v) return renderCard(entry, msg("최근 일반 영상이 없어요 (Shorts만 있음)"));
        const img = el("img");
        img.alt = "";
        img.src = `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`;
        renderCard(
          entry,
          [img, el("div", "t", v.title), el("div", "d", v.published ? timeAgo(v.published) : "")],
          `/watch?v=${v.id}`
        );
      } catch (err) {
        renderCard(entry, msg(`불러오지 못했어요 (${err.message})`));
      }
    }, 350);
  }

  function hideCard() {
    clearTimeout(cardTimer);
    cardFor = null;
    if (card) card.style.display = "none";
  }

  // ── 버튼 UI ──
  const SKIP_SECTION = 'a[href="/feed/you"], a[href="/feed/history"], a[href="/feed/playlists"]';
  let btn = null;
  let current = null; // 지금 버튼이 붙어 있는 사이드바 항목

  function subEntryFrom(node) {
    const entry = node && node.closest && node.closest("ytd-guide-entry-renderer");
    if (!entry || entry.closest("ytd-mini-guide-renderer")) return null;
    const link = entry.querySelector("a[href]");
    if (!link || !/^\/(@|channel\/UC)/.test(link.getAttribute("href"))) return null;
    const section = entry.closest("ytd-guide-section-renderer");
    if (section && section.querySelector(SKIP_SECTION)) return null; // "내 채널" 등 제외
    return entry;
  }

  function ensureButton() {
    if (btn && btn.isConnected) return btn;
    btn = document.createElement("button");
    btn.id = "yt-unsub-btn";
    btn.type = "button";
    btn.title = "구독 취소";
    btn.textContent = "×";
    btn.addEventListener("click", onClick);
    btn.addEventListener("mouseleave", (e) => {
      if (!subEntryFrom(e.relatedTarget)) hide();
    });
    document.body.appendChild(btn);
    return btn;
  }

  function show(entry) {
    const b = ensureButton();
    const r = entry.getBoundingClientRect();
    b.style.top = `${r.top + r.height / 2 - 12}px`;
    b.style.left = `${r.right - 30}px`;
    b.style.display = "block";
    current = entry;
  }

  function hide() {
    if (btn && !btn.dataset.busy) btn.style.display = "none";
    current = null;
    hideCard();
  }

  // 항목 → 카드로 마우스를 옮기는 사이 빈 틈을 지나도 바로 닫히지 않게 약간 늦게 닫음
  let hideTimer = null;
  document.addEventListener("mouseover", (e) => {
    const t = e.target;
    if ((btn && t === btn) || (card && card.contains(t))) {
      clearTimeout(hideTimer);
      return;
    }
    const entry = subEntryFrom(t);
    if (entry) {
      clearTimeout(hideTimer);
      show(entry);
      showCard(entry);
    } else if (current || cardFor) {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hide, 250);
    }
  }, true);
  // 사이드바 자체가 스크롤될 때만 닫기 (페이지 다른 곳의 scroll 이벤트는 무시)
  document.addEventListener("scroll", (e) => {
    const t = e.target;
    const anchor = current || cardFor;
    if (anchor && t !== document && t.contains && t.contains(anchor)) hide();
  }, true);

  async function onClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!current || btn.dataset.busy) return;
    const entry = current;
    const link = entry.querySelector("a[href]");
    const name = (link.getAttribute("title") || entry.textContent).trim();
    if (!confirm(`'${name}' 채널 구독을 취소할까요?`)) return;

    btn.dataset.busy = "1";
    try {
      await unsubscribe(await resolveChannelId(link.getAttribute("href")));
      entry.classList.add("yt-unsub-done");
    } catch (err) {
      alert(`구독 취소 실패: ${err.message}`);
    } finally {
      delete btn.dataset.busy;
      hide();
      hideCard();
    }
  }

  console.log("[YouTube Hide Shorts] v1.3.3 구독 취소 버튼·최신 영상 미리보기 활성화");
})();
