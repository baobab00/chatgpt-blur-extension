# ChatGPT Blur

ChatGPT Blur is a Chrome extension that automatically blurs chat titles and conversation content in situations where your ChatGPT screen may be visible to others, such as during screen sharing, capturing, or recording.

You can instantly reveal the original text by hovering the mouse, so it does not interrupt your workflow.

[Chrome Web Store](https://chromewebstore.google.com/detail/chatgpt-blur/ghageddlnooippamdabmohhaaccimkfo)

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
