// Handle keyboard shortcut: Ctrl + Shift + V → toggle blur
chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-blur') {
    sendToggleMessageToActiveTab();
  }
});

// 메시지를 현재 활성 탭으로 전송
function sendToggleMessageToActiveTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (tab && tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_BLUR' });
    }
  });
}
