// popup.js — handles button click and communicates with content script

const btnFill = document.getElementById('btnFill');
const statusEl = document.getElementById('status');
const statsEl = document.getElementById('stats');

function setStatus(message, type = 'info') {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
}

function setStats(filled, total) {
  statsEl.textContent = `${total}개 필드 감지 → ${filled}개 입력 완료`;
  statsEl.style.display = 'block';
}

function setLoading(isLoading) {
  btnFill.disabled = isLoading;
  btnFill.textContent = isLoading ? '⏳ 분석 중...' : 'AI 자동 입력';
}

btnFill.addEventListener('click', async () => {
  setLoading(true);
  setStatus('페이지 폼을 분석하는 중...', 'info');
  statsEl.style.display = 'none';

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.id) {
      setStatus('현재 탭을 가져올 수 없습니다.', 'error');
      setLoading(false);
      return;
    }

    // Send message to the content script already injected on the page
    chrome.tabs.sendMessage(tab.id, { action: 'AUTOFILL' }, (response) => {
      setLoading(false);

      if (chrome.runtime.lastError) {
        // Content script may not be loaded on special pages (chrome://, etc.)
        setStatus(
          '이 페이지에서는 실행할 수 없습니다.\n일반 웹페이지에서 시도해 주세요.',
          'error'
        );
        return;
      }

      if (!response) {
        setStatus('콘텐츠 스크립트 응답 없음. 페이지를 새로고침 후 재시도하세요.', 'error');
        return;
      }

      if (response.success) {
        setStatus(`자동 입력 완료! ✅`, 'success');
        setStats(response.filled, response.total);
      } else {
        setStatus(`오류: ${response.error || '알 수 없는 오류'}`, 'error');
      }
    });
  } catch (err) {
    setLoading(false);
    setStatus(`오류 발생: ${err.message}`, 'error');
  }
});
