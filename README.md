# ChatGPT Blur

ChatGPT Blur is a Chrome extension that automatically blurs chat titles and conversation content in situations where your ChatGPT screen may be visible to others, such as during screen sharing, capturing, or recording.

You can instantly reveal the original text by hovering the mouse, so it does not interrupt your workflow.

[Chrome Web Store](https://chromewebstore.google.com/detail/chatgpt-blur/ghageddlnooippamdabmohhaaccimkfo)

## Project Summary

```js
{
  title: 'ChatGPT Blur',
  subtitle: '화면 공유·녹화 시 ChatGPT 대화 내용을 자동 블러 처리해 프라이버시를 보호하는 Chrome 확장 프로그램',
  type: 'Solo',
  period: '2025.12 – 01',
  highlights: [
    'MutationObserver(50ms 디바운스)로 ChatGPT DOM 변경을 실시간 감지하고, 사이드바·대화·미디어 등 영역별 CSS filter blur 선택 적용',
    'data-message-id 기반 Set으로 개별 메시지 잠금·해제 상태를 관리하고, Ctrl+Shift+Click 토글로 메시지 단위 블러 제어 구현',
    '아바타·아이콘·프로필 등 UI 예외 요소를 클래스·alt 텍스트·크기 기반으로 필터링해 블러 오적용 방지',
    'Chrome Storage API로 블러 강도·자동 적용·영역 설정을 영속화하고, Background↔Content Script 메시지 패싱으로 단축키 기반 전역 토글 구현',
  ],
  link: 'https://chromewebstore.google.com/detail/chatgpt-blur/ghageddlnooippamdabmohhaaccimkfo',
  linkLabel: 'Chrome Web Store',
  isLive: true,
}
```

## Key Features

- Blur ChatGPT chat list and chat content
- Auto apply blur on page load
- Adjustable blur intensity (0-15px)

## Keyboard Shortcuts

|Shortcut|Function|
|-|-|
|Ctrl+Shift+V|Toggle blur on/off for all content|
|Ctrl+Shift+Click|Unblur selected content|

## Recommended for

- When sharing your screen during meetings or presentations and you do not want personal questions or previous conversations to be exposed
- When capturing or recording ChatGPT screens for YouTube videos, blogs, or educational materials
- When using ChatGPT in public places such as cafes, libraries, or schools

## Project Structure

```
chatgpt-blur-extension/
├── manifest.json
├── LICENSE
├── README.md
├── src/
│   ├── background.js
│   ├── content.js
│   ├── popup.html
│   └── popup.js
├── styles/
│   └── styles.css
└── assets/
    └── icon.png
```

## License

MIT License - see [LICENSE](LICENSE) for details.

Copyright (c) 2025 HAENAM PARK
