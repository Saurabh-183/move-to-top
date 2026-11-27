document.getElementById('searchBtn').addEventListener('click', async () => {
  const word = document.getElementById('searchInput').value;
  if (!word) return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      args: [word],
      func: (w) => {
        if (window.__SCROLLUP_SEARCH_WORD__) {
          window.__SCROLLUP_SEARCH_WORD__(w);
        }
      }
    });
  }
});

document.getElementById('nextBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (window.__SCROLLUP_NEXT_WORD__) {
          window.__SCROLLUP_NEXT_WORD__();
        }
      }
    });
  }
});

document.getElementById('searchInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    document.getElementById('nextBtn').click();
  }
});

document.getElementById('autoTopBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));
      }
    });
  }
});

document.getElementById('instantTopBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const scroller = document.querySelector('div[class*="react-scroll-to-bottom"], main div[class*="overflow-y-auto"], #viewerContainer') || window;
        if (scroller === window) {
          window.scrollTo({ top: 0, behavior: 'instant' });
        } else {
          scroller.scrollTop = 0;
        }
      }
    });
  }
});

document.getElementById('autoBottomBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
      }
    });
  }
});

document.getElementById('instantBottomBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const scroller = document.querySelector('div[class*="react-scroll-to-bottom"], main div[class*="overflow-y-auto"], #viewerContainer') || window;
        if (scroller === window) {
          const doc = document.documentElement || document.body;
          const b = Math.max(doc.scrollHeight, document.body.scrollHeight);
          window.scrollTo({ top: b, behavior: 'instant' });
        } else {
          scroller.scrollTop = scroller.scrollHeight;
        }
      }
    });
  }
});
