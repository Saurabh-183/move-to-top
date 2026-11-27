// ScrollUp Everywhere Content Script (Top, Bottom & Word Search with Next / Prev)
(function() {
  if (window.__SCROLLUP_EXT_INJECTED__) return;
  window.__SCROLLUP_EXT_INJECTED__ = true;

  function findScroller() {
    const selectors = [
      'div[class*="react-scroll-to-bottom"]',
      'main div[class*="overflow-y-auto"]',
      'div[role="presentation"] div[class*="overflow-y-auto"]',
      'div[tabindex="0"][class*="overflow"]',
      '#viewerContainer',
      '.pdfViewer',
      'embed[type="application/pdf"]'
    ];

    for (let s of selectors) {
      const el = document.querySelector(s);
      if (el && el.scrollHeight > el.clientHeight + 20) return el;
    }

    const all = Array.from(document.querySelectorAll('div, main, section, article'));
    let best = null, maxH = 0;
    for (let el of all) {
      if (el.clientHeight > 200 && el.scrollHeight > el.clientHeight + 50) {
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

  const pill = document.createElement('div');
  pill.id = 'scrollup-extension-floating-pill';

  let isScrolling = false;
  let rafId = null;
  let timer = null;

  // Search match collection
  let extMatches = [];
  let extMatchIdx = 0;
  let extLastTerm = '';

  function stopScroll() {
    isScrolling = false;
    if (rafId) cancelAnimationFrame(rafId);
    if (timer) clearTimeout(timer);
    autoUpBtn.innerText = '⚡ Up';
    autoUpBtn.style.background = '#2563eb';
    autoDownBtn.innerText = '⚡ Down';
    autoDownBtn.style.background = '#0284c7';
    statusText.innerText = 'Ready';
    statusText.style.color = '#10b981';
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
    statusText.innerText = 'Top!';
    setTimeout(stopScroll, 1200);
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
    statusText.innerText = 'Bottom!';
    setTimeout(stopScroll, 1200);
  }

  function startAuto(dir) {
    if (isScrolling) {
      stopScroll();
      return;
    }
    isScrolling = true;
    if (dir === 'up') {
      autoUpBtn.innerText = '⏸ Stop';
      autoUpBtn.style.background = '#dc2626';
    } else {
      autoDownBtn.innerText = '⏸ Stop';
      autoDownBtn.style.background = '#dc2626';
    }

    let lastHeight = 0;
    let cycles = 0;

    function step() {
      if (!isScrolling) return;
      const scroller = findScroller();
      const m = getMetrics(scroller);
      lastHeight = m.scrollHeight;
      const maxScroll = Math.max(0, m.scrollHeight - m.clientHeight);

      if (dir === 'up') {
        if (m.scrollTop <= 2) {
          statusText.innerText = 'Checking...';
          statusText.style.color = '#38bdf8';
          timer = setTimeout(() => {
            if (!isScrolling) return;
            const fresh = getMetrics(scroller);
            if (fresh.scrollHeight > lastHeight || fresh.scrollTop > 5) {
              cycles++;
              statusText.innerText = '#' + cycles;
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

        const stepSize = Math.max(90, Math.floor(m.scrollTop * 0.35));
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
        const stepSize = Math.max(90, Math.floor(dist * 0.35));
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

  // Word Search & Next / Next / Next Cycling
  function executeSearch(word, targetIdx = 0) {
    if (!word || !word.trim()) return;
    stopScroll();
    const q = word.trim().toLowerCase();

    if (q !== extLastTerm || extMatches.length === 0) {
      extMatches = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      while (node = walker.nextNode()) {
        if (node.textContent && node.textContent.toLowerCase().includes(q)) {
          const parent = node.parentElement;
          if (parent && !parent.closest('#scrollup-extension-floating-pill') && !parent.closest('script')) {
            if (!extMatches.includes(parent)) extMatches.push(parent);
          }
        }
      }
      extLastTerm = q;
      extMatchIdx = 0;
    }

    const prior = document.querySelectorAll('.ext-search-highlight');
    prior.forEach(el => {
      el.style.outline = '';
      el.style.backgroundColor = '';
      el.classList.remove('ext-search-highlight');
    });

    if (extMatches.length > 0) {
      extMatchIdx = ((targetIdx % extMatches.length) + extMatches.length) % extMatches.length;
      const target = extMatches[extMatchIdx];

      target.classList.add('ext-search-highlight');
      target.style.outline = '3px solid #f59e0b';
      target.style.backgroundColor = 'rgba(245, 158, 11, 0.25)';
      target.style.borderRadius = '4px';
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });

      statusText.innerText = (extMatchIdx + 1) + '/' + extMatches.length;
      statusText.style.color = '#f59e0b';
    } else {
      statusText.innerText = '0 found';
      statusText.style.color = '#ef4444';
      setTimeout(() => { statusText.innerText = 'Ready'; statusText.style.color = '#10b981'; }, 2000);
    }
  }

  function nextMatch() {
    executeSearch(searchInput.value, extMatchIdx + 1);
  }

  function prevMatch() {
    executeSearch(searchInput.value, extMatchIdx - 1);
  }

  window.__SCROLLUP_SEARCH_WORD__ = (w) => executeSearch(w, 0);
  window.__SCROLLUP_NEXT_WORD__ = nextMatch;
  window.__SCROLLUP_PREV_WORD__ = prevMatch;

  // Label
  const label = document.createElement('span');
  label.innerText = '↕';

  // Status
  const statusText = document.createElement('span');
  statusText.innerText = 'Ready';
  statusText.style.color = '#10b981';
  statusText.style.minWidth = '35px';

  // Instant Top
  const instantTopBtn = document.createElement('button');
  instantTopBtn.innerText = '▲';
  instantTopBtn.title = 'Instant Jump to Top';
  instantTopBtn.style.background = '#374151';
  instantTopBtn.style.color = '#ffffff';
  instantTopBtn.onclick = doInstantTop;

  // Auto Up
  const autoUpBtn = document.createElement('button');
  autoUpBtn.innerText = '⚡ Up';
  autoUpBtn.title = 'Auto-scroll to top (Alt+Up)';
  autoUpBtn.style.background = '#2563eb';
  autoUpBtn.style.color = '#ffffff';
  autoUpBtn.onclick = () => startAuto('up');

  // Instant Bottom
  const instantBottomBtn = document.createElement('button');
  instantBottomBtn.innerText = '▼';
  instantBottomBtn.title = 'Instant Jump to Bottom';
  instantBottomBtn.style.background = '#374151';
  instantBottomBtn.style.color = '#ffffff';
  instantBottomBtn.onclick = doInstantBottom;

  // Auto Down
  const autoDownBtn = document.createElement('button');
  autoDownBtn.innerText = '⚡ Down';
  autoDownBtn.title = 'Auto-scroll to bottom (Alt+Down)';
  autoDownBtn.style.background = '#0284c7';
  autoDownBtn.style.color = '#ffffff';
  autoDownBtn.onclick = () => startAuto('down');

  // Search input
  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.placeholder = 'Search word...';
  searchInput.setAttribute('style', 'background: #1f2937 !important; color: white !important; border: 1px solid #4b5563 !important; padding: 4px 7px !important; border-radius: 6px !important; font-size: 11px !important; width: 90px !important; outline: none !important;');
  searchInput.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      nextMatch();
    }
  };

  // Next Match Button
  const nextBtn = document.createElement('button');
  nextBtn.innerText = 'Next ❯';
  nextBtn.title = 'Stop at next occurrence (or press Enter)';
  nextBtn.setAttribute('style', 'background: #d97706 !important; color: white !important; font-weight: bold !important;');
  nextBtn.onclick = nextMatch;

  // Minimize
  const minBtn = document.createElement('button');
  minBtn.innerHTML = '&minus;';
  minBtn.title = 'Minimize';
  minBtn.style.background = 'transparent';
  minBtn.style.color = '#9ca3af';
  minBtn.onclick = () => { pill.style.display = 'none'; };

  pill.appendChild(label);
  pill.appendChild(statusText);
  pill.appendChild(instantTopBtn);
  pill.appendChild(autoUpBtn);
  pill.appendChild(instantBottomBtn);
  pill.appendChild(autoDownBtn);
  pill.appendChild(searchInput);
  pill.appendChild(nextBtn);
  pill.appendChild(minBtn);

  // Keyboard shortcut listeners
  window.addEventListener('keydown', (e) => {
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'PageUp')) {
      e.preventDefault();
      if (pill.style.display === 'none') pill.style.display = 'flex';
      startAuto('up');
    } else if (e.altKey && (e.key === 'ArrowDown' || e.key === 'PageDown')) {
      e.preventDefault();
      if (pill.style.display === 'none') pill.style.display = 'flex';
      startAuto('down');
    }
  });

  function checkAndAttach() {
    if (!document.body) return;
    if (!document.getElementById('scrollup-extension-floating-pill')) {
      document.body.appendChild(pill);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAndAttach);
  } else {
    checkAndAttach();
  }
})();
