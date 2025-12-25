// --- config ---
let currentConfig = {
  blurSidebar: true,
  blurChat: true,
  blurStrength: 6,
  autoBlurEnabled: true
};
let blurEnabled = true;

// --- 사이드바 예외 영역 탐지 ---
function isSidebarException(el) {
  // 최상단 header
  const header = document.querySelector('nav #sidebar-header');
  if (header && (header === el || header.contains(el) || el.contains(header))) return true;

  const firstAside = document.querySelector('nav > aside:first-of-type');
  if (firstAside && (firstAside === el || firstAside.contains(el) || el.contains(firstAside))) return true;

  // 사이드바 하단 사용자 프로필 영역 예외 처리
  if (el.classList && el.className.includes('group-data-scrolled-from-end')) return true;
  const bottomProfile = el.closest('div[class*="group-data-scrolled-from-end"]');
  if (bottomProfile) return true;

  // 사이드바 상단 '앱', 'Codex' 영역 예외 처리 (CSS 클래스 기반)
  if (el.classList && el.className.includes('pb-[calc(var(--sidebar-section-margin-top)-var(--sidebar-section-first-margin-top))')) return true;
  const topSection = el.closest('div[class*="pb-[calc(var(--sidebar-section-margin-top)-var(--sidebar-section-first-margin-top))"]');
  if (topSection) return true;

  // '새 프로젝트'와 '더 보기' 항목의 텍스트가 포함된 요소를 예외 처리
  if (el.textContent.includes('새 프로젝트') || el.textContent.includes('New project')) return true;
  if (el.textContent.includes('더 보기') || el.textContent.includes('See more')) return true;

  // GPT 카테고리 내 'GPT 탐색' 예외 처리
  const text = el.textContent.trim();
  if (text === 'GPT 탐색' || text === 'Explore GPTs') return true;

  return false;
}

// --- 사이드바 blur ---
function applySidebarBlur(blur) {
  const nav = document.querySelector('nav[class*="group/scrollport"]');
  if (!nav) return;

  const menuItems = nav.querySelectorAll('a[class*="menu-item"][class*="hoverable"], div[class*="menu-item"][class*="hoverable"]');

  menuItems.forEach(item => {
    // isSidebarException에 해당하는 요소는 블러를 적용하지 않고 건너뜁니다.
    if (isSidebarException(item)) {
      item.classList.remove('chat-blur', 'blur-unlocked');
      item.style.removeProperty('--blur-amount');
      item.style.filter = 'none';
      return;
    }

    // 그 외 일반 메뉴 항목 처리
    if (blur && blurEnabled && !item.classList.contains('blur-unlocked')) {
      if (!item.classList.contains('chat-blur')) {
        item.classList.add('chat-blur');
        item.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      } else {
        item.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      }
      item.style.filter = '';
    } else {
      item.classList.remove('chat-blur');
      item.style.removeProperty('--blur-amount');
      item.style.filter = 'none';
    }
  });
}


// --- 채팅 blur ---
// ctrl+shift+click 해제 상태를 data-message-id 기반 Set으로 관리
const unlockedSet = new Set();

function getMessageKey(container) {
  // data-message-id가 있으면 그 값을 key로 사용
  return container.getAttribute('data-message-id') || container.innerText.trim();
}

// --- 전역 미디어 블러 적용 (모든 채팅방의 이미지에 대응) ---
function applyGlobalMediaBlur(blur) {
  // 확장된 미디어 선택자: oaiusercontent 호스트, data/blob, picture, 이미지 생성 그룹 컨테이너, id 시작 image-
  const mediaSelector = [
    'img[src*="oaiusercontent.com"]',
    'img[src^="data:"]',
    'img[src^="blob:"]',
    'picture img',
    'div.aspect-square',
    'div.aspect-square img',
    'div[class*="group/imagegen-image"] img',
    'div[id^="image-"] img',
    'div[class*="group/imagegen-image"]',
    'div[id^="image-"]'
  ].join(',');

  document.querySelectorAll(mediaSelector).forEach(node => {
    let el = node;
    // div 컨테이너가 선택된 경우 내부 img를 우선 사용
    if (el && el.tagName && el.tagName.toLowerCase() === 'div') {
      const innerImg = el.querySelector('img');
      if (innerImg) el = innerImg;
    }

    if (!el) return;

    // 아바타/아이콘 제외: 클래스, alt 텍스트, 또는 매우 작은 크기
    if (el.tagName && el.tagName.toLowerCase() === 'img') {
      const cls = (el.className || '').toString();
      const alt = (el.getAttribute && el.getAttribute('alt')) || '';
      if (cls.includes('avatar') || cls.includes('rounded-full') || alt.toLowerCase().includes('avatar')) return;
      try {
        const w = el.naturalWidth || el.width || 0;
        const h = el.naturalHeight || el.height || 0;
        if ((w && w <= 48) || (h && h <= 48)) return;
      } catch (e) {}
    }

    // 이미지의 적절한 적용 대상 결정: 생성된 이미지처럼 컨테이너에 필터가 걸려있을 수 있으므로
    // 가능한 경우 그룹/이미지 컨테이너에 블러 클래스를 적용한다.
    const wrapper = el.closest('div[class*="group/imagegen-image"], div[id^="image-"]');
    const targetEl = wrapper || el;

    // 소속 메시지 컨테이너가 잠금 해제 상태면 블러를 적용하지 않음
    const msgContainer = targetEl.closest('div[data-message-author-role]');
    if (msgContainer) {
      const key = getMessageKey(msgContainer);
      if (unlockedSet.has(key)) {
        targetEl.classList.remove('chat-content-blur');
        targetEl.style.removeProperty('--blur-amount');
        targetEl.style.filter = 'none';
        return;
      }
    }

    if (blur && blurEnabled) {
      targetEl.classList.add('chat-content-blur');
      targetEl.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      targetEl.style.filter = '';
    } else {
      targetEl.classList.remove('chat-content-blur');
      targetEl.style.removeProperty('--blur-amount');
      targetEl.style.filter = 'none';
    }
  });
}

function applyChatBlur(blur) {
  applyGlobalMediaBlur(blur);

  // 프로젝트 내 채팅 리스트 blur 처리
  document.querySelectorAll('li[class*="group/project-item"]').forEach(el => {
    if (isSidebarException(el)) {
      el.classList.remove('chat-blur', 'blur-unlocked');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
      return;
    }
    if (blur && blurEnabled && !el.classList.contains('blur-unlocked')) {
      if (!el.classList.contains('chat-blur')) {
        el.classList.add('chat-blur');
        el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      } else {
        el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      }
      el.style.filter = '';
    } else {
      el.classList.remove('chat-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });

  document.querySelectorAll('div.group.relative.flex.flex-col.gap-1.p-3').forEach(el => {
    if (blur && blurEnabled) {
      el.classList.add('chat-content-blur');
      el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      el.style.filter = '';
    } else {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });

  // data-message-author-role 속성을 가진 div 요소가 사용자/어시스턴트 메시지를 모두 포함합니다.
  document.querySelectorAll('div[data-message-author-role]').forEach(messageContainer => {
    const key = getMessageKey(messageContainer); // messageContainer 자체에서 key를 가져옴

    // 이벤트 리스너는 한 번만 추가하도록 보장
    if (!messageContainer.hasAttribute('data-blur-unlock-listener')) {
      messageContainer.addEventListener('click', function (e) {
        if (e.button === 0 && e.ctrlKey && e.shiftKey) {
          const clickedKey = getMessageKey(messageContainer);
          if (unlockedSet.has(clickedKey)) {
            // 이미 잠금 해제 상태면 다시 잠그기 (토글)
            unlockedSet.delete(clickedKey);
            // 블러 해제 대상이 될 수 있는 모든 자식 요소에 대해 블러 제거
            messageContainer.querySelectorAll('.chat-content-blur').forEach(el => {
              el.classList.remove('blur-unlocked', 'chat-content-blur');
              el.style.removeProperty('--blur-amount');
              el.style.filter = 'none';
            });
          } else {
            // 잠금 해제
            unlockedSet.add(clickedKey);
            // 블러 해제 대상이 될 수 있는 모든 자식 요소에 대해 블러 해제 적용
            messageContainer.querySelectorAll('.chat-content-blur').forEach(el => {
              el.classList.add('blur-unlocked');
              el.classList.remove('chat-content-blur');
              el.style.removeProperty('--blur-amount');
              el.style.filter = 'none';
            });
          }
        }
      });
      messageContainer.setAttribute('data-blur-unlock-listener', 'true');
    }

    // unlockedSet에 있으면 해당 메시지 컨테이너의 모든 블러 가능한 자식 요소에 블러 완전 해제
    if (unlockedSet.has(key)) {
      messageContainer.querySelectorAll('.chat-content-blur').forEach(el => {
        el.classList.add('blur-unlocked');
        el.classList.remove('chat-content-blur');
        el.style.removeProperty('--blur-amount');
        el.style.filter = 'none';
      });
      // 이 메시지 컨테이너는 더 이상 블러 처리하지 않음
      return;
    } else {
      // unlockedSet에 없으면 blur-unlocked 클래스 제거 (혹시 모를 잔여 클래스 방지)
      messageContainer.querySelectorAll('.blur-unlocked').forEach(el => {
        el.classList.remove('blur-unlocked');
      });
    }

    // 이제 messageContainer의 자식 요소들에 개별적으로 블러를 적용합니다.
    // div.markdown.prose (ChatGPT 메시지)
    messageContainer.querySelectorAll('div.markdown.prose').forEach(el => {
      if (blur && blurEnabled) {
        el.classList.add('chat-content-blur');
        el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
        el.style.filter = '';
      } else {
        el.classList.remove('chat-content-blur');
        el.style.removeProperty('--blur-amount');
        el.style.filter = 'none';
      }
    });

    // whitespace-pre-wrap (사용자 메시지 텍스트)
    messageContainer.querySelectorAll('.whitespace-pre-wrap').forEach(el => {
      if (blur && blurEnabled) {
        el.classList.add('chat-content-blur');
        el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
        el.style.filter = '';
      } else {
        el.classList.remove('chat-content-blur');
        el.style.removeProperty('--blur-amount');
        el.style.filter = 'none';
      }
    });

    const mediaSelector = [
      'img[src^="https://chatgpt.com/backend-api/estuary/content"]',
      'img[src^="data:"]',
      'img[src^="blob:"]',
      'picture img',
      'div.aspect-square',
      'div.aspect-square img'
    ].join(',');

    messageContainer.querySelectorAll(mediaSelector).forEach(node => {
      // node가 div.aspect-square인 경우 내부 img 우선 사용
      let el = node;
      if (el.tagName && el.tagName.toLowerCase() === 'div') {
        const innerImg = el.querySelector('img');
        if (innerImg) el = innerImg;
      }

      if (!el) return;

      // 아바타 또는 작은 아이콘으로 보이는 이미지는 무시
      if (el.tagName && el.tagName.toLowerCase() === 'img') {
        const cls = (el.className || '').toString();
        const alt = (el.getAttribute && el.getAttribute('alt')) || '';
        // 클래스에 avatar나 rounded-full 포함, 또는 alt가 avatar면 제외
        if (cls.includes('avatar') || cls.includes('rounded-full') || alt.toLowerCase().includes('avatar')) return;
        // 가능하면 크기 기반으로도 제외 (로딩 전 0일 수 있어 방어적으로 처리)
        try {
          const w = el.naturalWidth || el.width || 0;
          const h = el.naturalHeight || el.height || 0;
          if ((w && w <= 48) || (h && h <= 48)) return;
        } catch (e) {}
      }

      if (blur && blurEnabled) {
        el.classList.add('chat-content-blur');
        el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
        el.style.filter = '';
      } else {
        el.classList.remove('chat-content-blur');
        el.style.removeProperty('--blur-amount');
        el.style.filter = 'none';
      }
    });
  });

  // 나머지 독립적인 요소들 (이전 코드에서 messageContainer 내부에 속하지 않았던 요소들)
  // 메시지 bubble(popover)
  document.querySelectorAll('div.popover.bg-token-bg-primary, div.popover.bg-token-bg-elevated-secondary').forEach(el => {
    if (blur && blurEnabled) {
      el.classList.add('chat-content-blur');
      el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      el.style.filter = '';
    } else {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });
  // '대신 채팅에서 답합니다' 안내 텍스트 영역
  document.querySelectorAll('div.flex.items-center.rounded-xl').forEach(el => {
    if (blur && blurEnabled) {
      el.classList.add('chat-content-blur');
      el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      el.style.filter = '';
    } else {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });
  // 프로젝트 보관 페이지 주요 컨텐츠 blur
  // 헤더
  document.querySelectorAll('div.mb-8.inline-flex.w-full.justify-center.gap-2').forEach(el => {
    if (blur && blurEnabled) {
      el.classList.add('chat-content-blur');
      el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      el.style.filter = '';
    } else {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });
  // 에디터(입력창)
  document.querySelectorAll('div.ProseMirror').forEach(el => {
    // 입력창에 이미 리스너가 있으면 중복 등록 방지
    if (!el.hasAttribute('data-blur-listener')) {
      el.addEventListener('input', function () {
        const text = el.innerText.trim();
        if (text.length === 0 && blur && blurEnabled) {
          el.classList.add('chat-content-blur');
          el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
          el.style.filter = '';
        } else {
          el.classList.remove('chat-content-blur');
          el.style.removeProperty('--blur-amount');
          el.style.filter = 'none';
        }
      });
      el.setAttribute('data-blur-listener', 'true');
    }
    // blur 적용/해제(초기 상태 및 포커스 여부와 무관)
    const text = el.innerText.trim();
    if (text.length === 0 && blur && blurEnabled) {
      el.classList.add('chat-content-blur');
      el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      el.style.filter = '';
    } else {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });
  // 리스트/카드/파일/지침 등
  document.querySelectorAll('div.relative.mx-5.my-4.flex.items-center.justify-between.gap-3.overflow-hidden').forEach(el => {
    if (blur && blurEnabled) {
      el.classList.add('chat-content-blur');
      el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      el.style.filter = '';
    } else {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });
  // 리스트(ol)
  document.querySelectorAll('div.mt-6.mb-14.contain-inline-size').forEach(el => {
    if (blur && blurEnabled) {
      el.classList.add('chat-content-blur');
      el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      el.style.filter = '';
    } else {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });

  // 라이브러리 그리드(파일/카드) blur
  document.querySelectorAll('div.grid.min-h-60.w-full.grid-cols-2, div.grid.min-h-60.w-full').forEach(grid => {
    grid.querySelectorAll(':scope > *').forEach(card => {
      if (blur && blurEnabled) {
        card.classList.add('chat-content-blur');
        card.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
        card.style.filter = '';
      } else {
        card.classList.remove('chat-content-blur');
        card.style.removeProperty('--blur-amount');
        card.style.filter = 'none';
      }
    });
  });

  // 채팅 검색(사이드바) 결과 항목 blur (단, '새 채팅'만 blur 제외)
  document.querySelectorAll('div[role="dialog"] div.cursor-pointer').forEach(el => {
    const isNewChatText = el.textContent.trim();
    const isNewChat = isNewChatText === '새 채팅' || isNewChatText === 'New chat' || (el.querySelector('svg') && (isNewChatText.includes('새 채팅') || isNewChatText.includes('New chat')));
    if (isNewChat) {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    } else if (blur && blurEnabled) {
      el.classList.add('chat-content-blur');
      el.style.setProperty('--blur-amount', `${currentConfig.blurStrength}px`);
      el.style.filter = '';
    } else {
      el.classList.remove('chat-content-blur');
      el.style.removeProperty('--blur-amount');
      el.style.filter = 'none';
    }
  });
}

// --- 전체 blur 적용 ---
function applyBlur(config) {
  currentConfig = config;

  if (!blurEnabled) {
    applySidebarBlur(false);
    applyChatBlur(false);
    return;
  }
  applySidebarBlur(config.blurSidebar);
  applyChatBlur(config.blurChat);
}

// --- 설정 불러오기 및 자동 blur ---
chrome.storage.local.get(['blurSidebar', 'blurChat', 'blurStrength', 'autoBlurEnabled'], (result) => {
  currentConfig = {
    blurSidebar: result.blurSidebar ?? true,
    blurChat: result.blurChat ?? true,
    blurStrength: result.blurStrength ?? 6,
    autoBlurEnabled: result.autoBlurEnabled ?? true
  };
  if (currentConfig.autoBlurEnabled) {
    if (currentConfig.blurSidebar || currentConfig.blurChat) {
      blurEnabled = true;
      applyBlur(currentConfig);
    } else {
      blurEnabled = false;
      applyBlur({
        ...currentConfig,
        blurSidebar: false,
        blurChat: false
      });
    }
    chrome.runtime.sendMessage({ type: 'BLUR_STATE_CHANGED', blurEnabled });
  } else {
    // 자동 blur가 꺼져 있으면 blurSidebar/blurChat을 무조건 false로 적용
    blurEnabled = false;
    applyBlur({
      ...currentConfig,
      blurSidebar: false,
      blurChat: false
    });
  }
});

// --- DOM 변화 감지 ---
// MutationObserver 콜백 내에 디바운싱 적용
let applyBlurTimeout;
const observer = new MutationObserver(() => {
  clearTimeout(applyBlurTimeout);
  applyBlurTimeout = setTimeout(() => {
    applyBlur(currentConfig);
  }, 50); // 50ms 딜레이 후 적용
});
observer.observe(document.body, { childList: true, subtree: true });

// --- 메시지 수신 처리 ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'APPLY_BLUR') {
    currentConfig = message.config;
    blurEnabled = !!(currentConfig.blurSidebar || currentConfig.blurChat);
    // APPLY_BLUR 메시지를 받으면 모든 잠금 해제 상태 초기화 (옵션 변경 시)
    unlockedSet.clear();
    document.querySelectorAll('.blur-unlocked').forEach(el => {
      el.classList.remove('blur-unlocked');
    });
    applyBlur(currentConfig);
    chrome.runtime.sendMessage({ type: 'BLUR_STATE_CHANGED', blurEnabled });
  }
  if (message.type === 'TOGGLE_BLUR') {
    blurEnabled = !blurEnabled;
    // currentConfig가 undefined/null이면 안전하게 초기값 사용
    if (!currentConfig || typeof currentConfig !== 'object') {
      currentConfig = {
        blurSidebar: true,
        blurChat: true,
        blurStrength: 6,
        autoBlurEnabled: true
      };
    }
    // blurEnabled가 true로 바뀌는 순간 blurSidebar/blurChat이 모두 false면 둘 다 true로 강제
    if (blurEnabled && !currentConfig.blurSidebar && !currentConfig.blurChat) {
      currentConfig.blurSidebar = true;
      currentConfig.blurChat = true;
    }
    // TOGGLE_BLUR 메시지를 받으면 모든 잠금 해제 상태 초기화
    unlockedSet.clear();
    document.querySelectorAll('.blur-unlocked').forEach(el => {
      el.classList.remove('blur-unlocked');
    });
    applyBlur(currentConfig);
    chrome.runtime.sendMessage({ type: 'BLUR_STATE_CHANGED', blurEnabled });
  }
  if (message.type === 'GET_BLUR_STATE') {
    sendResponse({ blurEnabled });
  }
  return true;
});