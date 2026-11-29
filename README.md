# YouTube Hide Shorts

A userscript that **hides YouTube Shorts** everywhere, adds a one-click **unsubscribe button** to the sidebar subscription list, and shows a **preview of each channel's latest video** when you hover over it.
Built for Safari + [Userscripts](https://apps.apple.com/app/userscripts/id1463298887), and also works with Tampermonkey, Violentmonkey, and other userscript managers.

[한국어 설명은 아래에 있습니다 ↓](#한국어)

## Features

### Hide Shorts

- Shorts shelves in search results (including the horizontal grid with a "Show more" button)
- Individual Shorts mixed into search results and related videos
- The Shorts shelf on the home page
- The Shorts item in the left sidebar
- Shorts on mobile web (m.youtube.com)

### Unsubscribe button in the sidebar

Hover over a channel in the **Subscriptions** list in the left sidebar and an `×` button appears on the right.
Click it and confirm. You're unsubscribed right away without opening the channel page, and the channel disappears from the list.

- It calls YouTube's own internal API (`youtubei/v1/subscription/unsubscribe`) with your logged-in session. Nothing is sent to any other server.
- Desktop web (www.youtube.com) only.

### Latest video preview

Rest your mouse on a channel in the sidebar Subscriptions list for a moment. A card appears next to the sidebar with that channel's **most recent video (Shorts excluded)**: thumbnail, title, and upload time. Click the card to open the video.

- Uses the channel's public RSS feed (`/feeds/videos.xml`). Results are cached for 10 minutes.

## Installation (Safari + Userscripts)

1. Install the **Userscripts** app from the App Store, then enable it in Safari → Settings → Extensions.
2. Open [`youtube-hide-shorts.user.js`](youtube-hide-shorts.user.js) and click **Raw**.
3. Click the Userscripts icon next to Safari's address bar → **Install**.
   - Or download the file and put it in your Userscripts scripts folder.
4. Reload YouTube.

## How it works

Shorts are hidden with CSS (`display: none`), so it doesn't slow the page down. The script collects no data.

If YouTube changes its page layout, Shorts or the buttons may stop working. Please open an Issue if that happens.

## License

MIT

---

<a id="한국어"></a>

## 한국어

YouTube **Shorts를 숨기고**, 왼쪽 사이드바 구독 목록에 **구독 취소 버튼**과 **채널 최신 영상 미리보기**를 추가하는 유저스크립트입니다.
Safari + [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) 기준으로 만들었지만, Tampermonkey / Violentmonkey 등 다른 유저스크립트 매니저에서도 동작합니다.

### 기능

**Shorts 숨기기**
- 검색 결과의 Shorts 선반 (가로 그리드 + "더보기" 버튼 형태 포함)
- 검색 결과·관련 영상에 섞여 나오는 개별 Shorts
- 홈 화면 Shorts 선반
- 왼쪽 사이드바 Shorts 메뉴
- 모바일 웹(m.youtube.com)의 Shorts

**사이드바 구독 취소 버튼**
왼쪽 사이드바 **구독** 목록에서 채널에 마우스를 올리면 오른쪽에 `×` 버튼이 나타납니다. 누르고 확인하면 채널 페이지에 들어가지 않고 바로 구독이 취소되며 목록에서 사라집니다.
- 로그인된 세션으로 YouTube 내부 API(`youtubei/v1/subscription/unsubscribe`)를 호출합니다. 다른 서버로는 아무것도 보내지 않습니다.
- PC 웹(www.youtube.com)에서만 동작합니다.

**채널 최신 영상 미리보기**
구독 목록의 채널에 마우스를 잠깐 올려두면, 사이드바 옆에 그 채널의 **가장 최신 영상(Shorts 제외)** 썸네일·제목·업로드 시간이 카드로 뜹니다. 카드를 누르면 그 영상으로 이동합니다.
- 채널의 공개 RSS 피드(`/feeds/videos.xml`)를 사용하며, 결과는 10분간 캐시합니다.

### 설치 방법 (Safari + Userscripts)

1. App Store에서 **Userscripts** 앱 설치 후 Safari 설정 → 확장 프로그램에서 활성화
2. [`youtube-hide-shorts.user.js`](youtube-hide-shorts.user.js) 파일을 열어 **Raw** 버튼 클릭
3. Safari 주소창 옆 Userscripts 아이콘 → 설치(Install)
   - 또는 파일을 다운로드해서 Userscripts 스크립트 폴더에 직접 넣어도 됩니다
4. YouTube 새로고침

### 동작 방식

Shorts는 CSS(`display: none`)로 숨기므로 페이지를 느리게 하지 않으며, 데이터를 수집하지 않습니다.
YouTube가 화면 구조를 바꾸면 Shorts가 다시 보이거나 버튼이 동작하지 않을 수 있습니다. 그럴 땐 Issue로 알려주세요.
