# YouTube Hide Shorts

YouTube 검색 결과·홈·사이드바에서 **Shorts를 숨겨주는** 유저스크립트입니다.
Safari + [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) 기준으로 만들었지만, Tampermonkey / Violentmonkey 등 다른 유저스크립트 매니저에서도 동작합니다.

## 숨겨지는 것

- 검색 결과의 Shorts 선반 (가로 그리드 + "더보기" 버튼 형태 포함)
- 검색 결과·관련 영상에 섞여 나오는 개별 Shorts
- 홈 화면 Shorts 선반
- 왼쪽 사이드바 Shorts 메뉴
- 모바일 웹(m.youtube.com)의 Shorts

## 설치 방법 (Safari + Userscripts)

1. App Store에서 **Userscripts** 앱 설치 후 Safari 설정 → 확장 프로그램에서 활성화
2. [`youtube-hide-shorts.user.js`](youtube-hide-shorts.user.js) 파일을 열어 **Raw** 버튼 클릭
3. Safari 주소창 옆 Userscripts 아이콘 → 설치(Install)
   - 또는 파일을 다운로드해서 Userscripts 스크립트 폴더에 직접 넣어도 됩니다
4. YouTube 새로고침

## 동작 방식

CSS로 Shorts 관련 요소를 `display: none` 처리합니다. 페이지를 느리게 하지 않고, 데이터를 수집하지 않습니다.

YouTube가 화면 구조를 바꾸면 다시 보일 수 있습니다. 그럴 땐 Issue로 알려주세요.

## License

MIT
