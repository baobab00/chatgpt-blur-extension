// DOM 요소 선택
const blurTitlesCheckbox = document.getElementById('blurTitles');
const blurContentsCheckbox = document.getElementById('blurContents');
const blurStrengthSlider = document.getElementById('blurStrength');
const blurValueLabel = document.getElementById('blurValue');
const autoBlurCheckbox = document.getElementById('autoBlur');
const applyBtn = document.getElementById('applyBtn');
const toggleBtn = document.getElementById('toggleBtn');

// 저장된 설정 불러오기 → UI에 반영
chrome.storage.local.get(['blurSidebar', 'blurChat', 'blurStrength', 'autoBlurEnabled'], (result) => {
  blurTitlesCheckbox.checked = result.blurSidebar ?? true;
  blurContentsCheckbox.checked = result.blurChat ?? true;
  blurStrengthSlider.value = result.blurStrength ?? 6;
  autoBlurCheckbox.checked = result.autoBlurEnabled ?? true;
  blurValueLabel.textContent = blurStrengthSlider.value;
});

// 슬라이더 → 숫자 라벨 실시간 반영
blurStrengthSlider.addEventListener('input', () => {
  blurValueLabel.textContent = blurStrengthSlider.value;
});

// 설정 적용 버튼
applyBtn.addEventListener('click', () => {
  let blurSidebar = blurTitlesCheckbox.checked;
  let blurChat = blurContentsCheckbox.checked;
  const autoBlurEnabled = autoBlurCheckbox.checked;
  // blurSidebar 또는 blurChat이 true일 때만 on, 둘 다 false면 off (autoBlurEnabled와 무관)
  const blurEnabled = !!(blurSidebar || blurChat);
  setToggleBtnUI(blurEnabled);
  const config = {
    blurSidebar,
    blurChat,
    blurStrength: parseInt(blurStrengthSlider.value),
    autoBlurEnabled
  };
  // 저장
  chrome.storage.local.set(config, () => {
    // content.js에 메시지 전송
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (tab?.id && tab.url && (tab.url.startsWith('https://chat.openai.com/') || tab.url.startsWith('https://chatgpt.com/'))) {
        chrome.tabs.sendMessage(tab.id, { type: 'APPLY_BLUR', config }).catch(() => {});
      }
    });
  });
});

// Blur 버튼 상태만 관리 (UI만)
function setToggleBtnUI(isOn) {
  if (!toggleBtn) return;
  if (isOn) {
    toggleBtn.classList.add('blur-on');
    toggleBtn.classList.remove('blur-off');
    toggleBtn.textContent = 'Blur ØŇ';
  } else {
    toggleBtn.classList.remove('blur-on');
    toggleBtn.classList.add('blur-off');
    toggleBtn.textContent = 'Blur Ø₣₣';
  }
}

// 팝업 오픈 시 실제 상태 동기화 1회만
document.addEventListener('DOMContentLoaded', () => {
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    if (!tabs || !tabs[0]) return;
    chrome.tabs.sendMessage(tabs[0].id, {type: 'GET_BLUR_STATE'}, (res) => {
      if (res && typeof res.blurEnabled === 'boolean') {
        setToggleBtnUI(res.blurEnabled);
      }
    });
  });
});

// content script에서 blur 상태 변경 메시지 수신 시 버튼 UI 갱신
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === 'BLUR_STATE_CHANGED' && typeof message.blurEnabled === 'boolean') {
    setToggleBtnUI(message.blurEnabled);
  }
});

// 전체 blur on/off 토글 버튼
toggleBtn.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (tab?.id && tab.url && (tab.url.startsWith('https://chat.openai.com/') || tab.url.startsWith('https://chatgpt.com/'))) {
      // UI를 즉시 토글하지 않고, content script의 BLUR_STATE_CHANGED 메시지를 기다림
      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_BLUR' }).catch(() => {});
    }
  });
});
