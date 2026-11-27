/**
 * Universal ScrollUp & ScrollDown Bookmarklet Source Code
 * Provides Top/Bottom controls AND Word Search with Next/Next/Next cycling.
 */

export const BOOKMARKLET_RAW_SCRIPT = `
(function() {
  if (window.__SCROLL_BAR_LOADED__) {
    const existing = document.getElementById('scrollup-floating-pill');
    if (existing) {
      existing.style.display = existing.style.display === 'none' ? 'flex' : 'none';
      return;
    }
  }
  window.__SCROLL_BAR_LOADED__ = true;

  function findScroller() {
    const selectors = [
      'div[class*="react-scroll-to-bottom"]',
      'main div[class*="overflow-y-auto"]',
      'div[role="presentation"] div[class*="overflow-y-auto"]',
      'div[tabindex="0"][class*="overflow"]',
      '#viewerContainer',
      '.pdfViewer'
    ];
    for (let s of selectors) {
      const el = document.querySelector(s);
      if (el && el.scrollHeight > el.clientHeight + 30) return el;
    }
    const all = Array.from(document.querySelectorAll('div, main, section, article'));
    let best = null, maxH = 0;
    for (let el of all) {
      if (el.clientHeight > 200 && el.scrollHeight > el.clientHeight + 60) {
        const style = window.getComputedStyle(el);
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
          if (el.scrollHeight > maxH) {
            maxH = el.scrollHeight;
            best = el;
          }
        }
      }
    }
    return best || window;
  }

  function getMetrics(target) {
    if (target === window) {
      const doc = document.documentElement || document.body;
      return {
        scrollTop: window.scrollY || doc.scrollTop || 0,
        scrollHeight: doc.scrollHeight || 0,
        clientHeight: window.innerHeight || doc.clientHeight || 0
      };
    }
    return {
      scrollTop: target.scrollTop,
      scrollHeight: target.scrollHeight,
      clientHeight: target.clientHeight
    };
  }

  // Create UI Pill
  const pill = document.createElement('div');
  pill.id = 'scrollup-floating-pill';
  pill.setAttribute('style', [
    'position: fixed',
    'bottom: 24px',
    'right: 24px',
    'z-index: 2147483647',
    'background: #0f172a',
    'color: #ffffff',
    'padding: 8px 12px',
    'border-radius: 9999px',
    'box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.6), 0 8px 10px -6px rgba(0, 0, 0, 0.4)',
    'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'font-size: 12px',
    'font-weight: 500',
    'display: flex',
    'align-items: center',
    'gap: 6px',
    'border: 1px solid rgba(255, 255, 255, 0.15)',
    'user-select: none',
    'transition: all 0.2s ease',
    'cursor: default'
  ].join(';'));

  let isAutoScrolling = false;
  let scrollTimer = null;
  let rafId = null;

  // Search match tracking
  let cachedMatches = [];
  let currentMatchIdx = 0;
  let lastSearchTerm = '';

  function stopScroll() {
    isAutoScrolling = false;
    if (rafId) cancelAnimationFrame(rafId);
    if (scrollTimer) clearTimeout(scrollTimer);
    statusText.innerText = 'Ready';
    statusText.style.color = '#10b981';
    autoUpBtn.innerText = '⚡ Up';
    autoUpBtn.style.background = '#2563eb';
    autoDownBtn.innerText = '⚡ Down';
    autoDownBtn.style.background = '#0284c7';
  }

  function doInstantTop() {
    stopScroll();
    const scroller = findScroller();
    if (scroller === window) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } else {
      scroller.scrollTop = 0;
    }
    statusText.innerText = 'At Top!';
    statusText.style.color = '#10b981';
    setTimeout(stopScroll, 1500);
  }

  function doInstantBottom() {
    stopScroll();
    const scroller = findScroller();
    if (scroller === window) {
      const doc = document.documentElement || document.body;
      const b = Math.max(doc.scrollHeight, document.body.scrollHeight);
      window.scrollTo({ top: b, behavior: 'instant' });
      doc.scrollTop = b;
    } else {
      scroller.scrollTop = scroller.scrollHeight;
    }
    statusText.innerText = 'At Bottom!';
    statusText.style.color = '#10b981';
    setTimeout(stopScroll, 1500);
  }

  function startAuto(direction) {
    if (isAutoScrolling) {
      stopScroll();
      return;
    }
    isAutoScrolling = true;
    if (direction === 'up') {
      autoUpBtn.innerText = '⏸ Stop';
      autoUpBtn.style.background = '#dc2626';
    } else {
      autoDownBtn.innerText = '⏸ Stop';
      autoDownBtn.style.background = '#dc2626';
    }

    let lastHeight = 0;
    let cycles = 0;

    function step() {
      if (!isAutoScrolling) return;
      const scroller = findScroller();
      const m = getMetrics(scroller);
      lastHeight = m.scrollHeight;
      const maxScroll = Math.max(0, m.scrollHeight - m.clientHeight);

      if (direction === 'up') {
        if (m.scrollTop <= 2) {
          statusText.innerText = 'Checking...';
          statusText.style.color = '#38bdf8';
          scrollTimer = setTimeout(() => {
            if (!isAutoScrolling) return;
            const fresh = getMetrics(scroller);
            if (fresh.scrollHeight > lastHeight || fresh.scrollTop > 5) {
              cycles++;
              statusText.innerText = 'Batch #' + cycles;
              if (scroller === window) window.scrollTo({ top: 0, behavior: 'instant' });
              else scroller.scrollTop = 0;
              rafId = requestAnimationFrame(step);
            } else {
              statusText.innerText = 'At Top!';
              stopScroll();
            }
          }, 400);
          return;
        }
        const stepSize = Math.max(80, Math.floor(m.scrollTop * 0.35));
        const nextPos = Math.max(0, m.scrollTop - stepSize);
        if (scroller === window) window.scrollTo({ top: nextPos, behavior: 'instant' });
        else scroller.scrollTop = nextPos;
        const pct = Math.round((nextPos / Math.max(1, maxScroll)) * 100);
        statusText.innerText = pct + '% left';
        rafId = requestAnimationFrame(step);
      } else {
        const dist = maxScroll - m.scrollTop;
        if (dist <= 3) {
          statusText.innerText = 'At Bottom!';
          stopScroll();
          return;
        }
        const stepSize = Math.max(80, Math.floor(dist * 0.35));
        const nextPos = Math.min(maxScroll, m.scrollTop + stepSize);
        if (scroller === window) window.scrollTo({ top: nextPos, behavior: 'instant' });
        else scroller.scrollTop = nextPos;
        const pct = Math.round((dist / Math.max(1, maxScroll)) * 100);
        statusText.innerText = pct + '% left';
        rafId = requestAnimationFrame(step);
      }
    }

    rafId = requestAnimationFrame(step);
  }

  // Word Search with NEXT / NEXT / NEXT Cycling
  function executeSearch(word, targetIdx = 0) {
    if (!word || !word.trim()) return;
    stopScroll();
    const q = word.trim().toLowerCase();

    // Re-scan if term changed
    if (q !== lastSearchTerm || cachedMatches.length === 0) {
      cachedMatches = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      while (node = walker.nextNode()) {
        if (node.textContent && node.textContent.toLowerCase().includes(q)) {
          const parent = node.parentElement;
          if (parent && !parent.closest('#scrollup-floating-pill') && !parent.closest('script')) {
            if (!cachedMatches.includes(parent)) cachedMatches.push(parent);
          }
        }
      }
      lastSearchTerm = q;
      currentMatchIdx = 0;
    }

    // Clear previous highlight styles
    const prior = document.querySelectorAll('.bookmarklet-highlight');
    prior.forEach(el => {
      el.style.outline = '';
      el.style.backgroundColor = '';
      el.classList.remove('bookmarklet-highlight');
    });

    if (cachedMatches.length > 0) {
      currentMatchIdx = ((targetIdx % cachedMatches.length) + cachedMatches.length) % cachedMatches.length;
      const target = cachedMatches[currentMatchIdx];

      target.classList.add('bookmarklet-highlight');
      target.style.outline = '3px solid #f59e0b';
      target.style.backgroundColor = 'rgba(245, 158, 11, 0.25)';
      target.style.borderRadius = '4px';
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });

      statusText.innerText = (currentMatchIdx + 1) + '/' + cachedMatches.length;
      statusText.style.color = '#f59e0b';
    } else {
      statusText.innerText = '0 found';
      statusText.style.color = '#ef4444';
      setTimeout(() => { statusText.innerText = 'Ready'; statusText.style.color = '#10b981'; }, 2000);
    }
  }

  function nextMatch() {
    executeSearch(searchInput.value, currentMatchIdx + 1);
  }

  // Label
  const label = document.createElement('span');
  label.innerText = '🚀';

  // Status Indicator
  const statusText = document.createElement('span');
  statusText.innerText = 'Ready';
  statusText.style.color = '#10b981';
  statusText.style.minWidth = '35px';

  // Instant Top Button
  const instantTopBtn = document.createElement('button');
  instantTopBtn.innerText = '▲';
  instantTopBtn.title = 'Instant Top';
  instantTopBtn.setAttribute('style', 'background: #334155; color: white; border: none; padding: 4px 6px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 600;');
  instantTopBtn.onclick = doInstantTop;

  // Auto Up Button
  const autoUpBtn = document.createElement('button');
  autoUpBtn.innerText = '⚡ Up';
  autoUpBtn.setAttribute('style', 'background: #2563eb; color: white; border: none; padding: 4px 7px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 600;');
  autoUpBtn.onclick = () => startAuto('up');

  // Instant Bottom Button
  const instantBottomBtn = document.createElement('button');
  instantBottomBtn.innerText = '▼';
  instantBottomBtn.title = 'Instant Bottom';
  instantBottomBtn.setAttribute('style', 'background: #334155; color: white; border: none; padding: 4px 6px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 600;');
  instantBottomBtn.onclick = doInstantBottom;

  // Auto Down Button
  const autoDownBtn = document.createElement('button');
  autoDownBtn.innerText = '⚡ Down';
  autoDownBtn.setAttribute('style', 'background: #0284c7; color: white; border: none; padding: 4px 7px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 600;');
  autoDownBtn.onclick = () => startAuto('down');

  // Search Input Box
  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.placeholder = 'Search word...';
  searchInput.setAttribute('style', 'background: #1e293b; color: white; border: 1px solid #475569; padding: 4px 7px; border-radius: 6px; font-size: 11px; width: 95px; outline: none;');
  searchInput.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      nextMatch();
    }
  };

  // Dedicated "Next ❯" button for cycling
  const nextBtn = document.createElement('button');
  nextBtn.innerText = 'Next ❯';
  nextBtn.title = 'Stop at next occurrence (or press Enter)';
  nextBtn.setAttribute('style', 'background: #d97706; color: white; border: none; padding: 4px 7px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: bold;');
  nextBtn.onclick = nextMatch;

  // Close Button
  const closeBtn = document.createElement('button');
  closeBtn.innerHTML = '&times;';
  closeBtn.setAttribute('style', 'background: transparent; color: #94a3b8; border: none; font-size: 16px; cursor: pointer; line-height: 1; padding: 0 4px;');
  closeBtn.onclick = () => { stopScroll(); pill.remove(); window.__SCROLL_BAR_LOADED__ = false; };

  pill.appendChild(label);
  pill.appendChild(statusText);
  pill.appendChild(instantTopBtn);
  pill.appendChild(autoUpBtn);
  pill.appendChild(instantBottomBtn);
  pill.appendChild(autoDownBtn);
  pill.appendChild(searchInput);
  pill.appendChild(nextBtn);
  pill.appendChild(closeBtn);

  // Global key shortcuts:
  window.addEventListener('keydown', (e) => {
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'PageUp')) {
      e.preventDefault();
      startAuto('up');
    } else if (e.altKey && (e.key === 'ArrowDown' || e.key === 'PageDown')) {
      e.preventDefault();
      startAuto('down');
    }
  });

  document.body.appendChild(pill);
})();
`;

export function getBookmarkletHref(): string {
  const minified = BOOKMARKLET_RAW_SCRIPT
    .replace(/\/\*[\s\S]*?\*\/|([^:]|^)\/\/.*$/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  return `javascript:${encodeURIComponent(minified)}`;
}
