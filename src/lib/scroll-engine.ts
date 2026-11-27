/**
 * Universal Scroll Engine (Top, Bottom & Word Search with Next/Prev cycling)
 * Handles window, nested scroll containers, dynamic lazy-loading chats (ChatGPT/Claude/Slack),
 * and long documents/PDFs in both directions, plus search-and-scroll-to-word.
 */

export interface ScrollProgress {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
  percentageRemaining: number;
  isWaitingLazyLoad: boolean;
  cyclesCompleted: number;
  direction: 'up' | 'down';
  status: 'idle' | 'scrolling' | 'loading_history' | 'reached_destination' | 'paused' | 'found_word';
}

export interface SmartScrollOptions {
  container?: HTMLElement | Window | null;
  direction?: 'up' | 'down';
  speed?: 'instant' | 'smooth' | 'turbo';
  continuousLazyLoad?: boolean;
  maxWaitMs?: number;
  stopAtWord?: string;
  onProgress?: (progress: ScrollProgress) => void;
  onComplete?: () => void;
  onWordFound?: (match: { word: string; element: HTMLElement }) => void;
}

export interface WordSearchResult {
  found: boolean;
  totalMatches: number;
  currentIndex: number;
  element: HTMLElement | null;
}

/**
 * Detects the most prominent scrollable element on the page.
 */
export function findScrollableContainer(preferredElement?: HTMLElement | null): HTMLElement | Window {
  if (preferredElement) {
    let current: HTMLElement | null = preferredElement;
    while (current && current !== document.body) {
      const style = window.getComputedStyle(current);
      const isScrollable = (style.overflowY === 'auto' || style.overflowY === 'scroll') && current.scrollHeight > current.clientHeight + 10;
      if (isScrollable) return current;
      current = current.parentElement;
    }
  }

  const commonSelectors = [
    'div[class*="react-scroll-to-bottom"]',
    'main div[class*="overflow-y-auto"]',
    'div[role="presentation"] div[class*="overflow-y-auto"]',
    'div[tabindex="0"][class*="overflow"]',
    '#viewerContainer',
    '.pdfViewer',
  ];

  for (const selector of commonSelectors) {
    const el = document.querySelector(selector) as HTMLElement;
    if (el && el.scrollHeight > el.clientHeight + 20) {
      return el;
    }
  }

  const candidates: HTMLElement[] = [];
  const allElements = document.querySelectorAll('div, main, section, article, textarea');
  allElements.forEach((node) => {
    const el = node as HTMLElement;
    if (el.clientHeight > 200 && el.scrollHeight > el.clientHeight + 50) {
      const style = window.getComputedStyle(el);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        candidates.push(el);
      }
    }
  });

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.scrollHeight - a.scrollHeight);
    return candidates[0];
  }

  return window;
}

/**
 * Helper to get current scroll position and dimensions
 */
export function getScrollMetrics(target: HTMLElement | Window) {
  if (target === window) {
    const doc = document.documentElement || document.body;
    const scrollTop = window.scrollY || doc.scrollTop || 0;
    const scrollHeight = doc.scrollHeight || 0;
    const clientHeight = window.innerHeight || doc.clientHeight || 0;
    return { scrollTop, scrollHeight, clientHeight };
  } else {
    const el = target as HTMLElement;
    return {
      scrollTop: el.scrollTop,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    };
  }
}

/**
 * Instant jump to Top
 */
export function scrollToTopInstant(target?: HTMLElement | Window | null): void {
  const container = target || findScrollableContainer();
  if (container === window) {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  } else {
    (container as HTMLElement).scrollTop = 0;
  }
}

/**
 * Instant jump to Bottom
 */
export function scrollToBottomInstant(target?: HTMLElement | Window | null): void {
  const container = target || findScrollableContainer();
  if (container === window) {
    const doc = document.documentElement || document.body;
    const bottom = Math.max(doc.scrollHeight, document.body.scrollHeight);
    window.scrollTo({ top: bottom, left: 0, behavior: 'instant' });
    doc.scrollTop = bottom;
    document.body.scrollTop = bottom;
  } else {
    const el = container as HTMLElement;
    el.scrollTop = el.scrollHeight;
  }
}

/**
 * Searches for a word inside a container and scrolls directly to it.
 * Highlights the element and centers it smoothly in the viewport.
 * Supports Next / Previous cycling through matchIndex.
 */
export function searchAndScrollToWord(
  word: string,
  container?: HTMLElement | Window | null,
  matchIndex: number = 0
): WordSearchResult {
  if (!word || !word.trim()) {
    return { found: false, totalMatches: 0, currentIndex: 0, element: null };
  }

  const query = word.trim().toLowerCase();
  const root = (container && container !== window ? container : document.body) as HTMLElement;

  // Clear previous highlights
  const previousHighlights = document.querySelectorAll('.scrollup-word-highlight');
  previousHighlights.forEach((el) => {
    el.classList.remove('scrollup-word-highlight', 'ring-4', 'ring-amber-400', 'bg-amber-400/30', 'rounded');
  });

  // Collect matching elements
  const matches: HTMLElement[] = [];
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    null
  );

  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (node.textContent && node.textContent.toLowerCase().includes(query)) {
      const parent = node.parentElement;
      if (
        parent &&
        !matches.includes(parent) &&
        !parent.closest('button') &&
        !parent.closest('script') &&
        !parent.closest('style') &&
        !parent.closest('#scrollup-floating-pill')
      ) {
        matches.push(parent);
      }
    }
  }

  if (matches.length === 0) {
    return { found: false, totalMatches: 0, currentIndex: 0, element: null };
  }

  // Wrap around index for continuous Next / Prev cycling
  const safeIndex = ((matchIndex % matches.length) + matches.length) % matches.length;
  const targetElement = matches[safeIndex];

  // Apply glowing animated highlight
  targetElement.classList.add('scrollup-word-highlight');

  // Scroll element into view smoothly centered
  targetElement.scrollIntoView({
    behavior: 'smooth',
    block: 'center',
    inline: 'nearest'
  });

  return {
    found: true,
    totalMatches: matches.length,
    currentIndex: safeIndex,
    element: targetElement
  };
}

/**
 * Smart bidirectional continuous scroll engine.
 * Can also auto-climb and STOP automatically when a specific word is encountered!
 */
export function smartScroll(options: SmartScrollOptions = {}) {
  const container = options.container || findScrollableContainer();
  const direction = options.direction || 'up';
  const speed = options.speed || 'turbo';
  const continuousLazyLoad = options.continuousLazyLoad !== false;
  const stopAtWord = options.stopAtWord ? options.stopAtWord.trim().toLowerCase() : null;

  let isRunning = true;
  let rafId: number | null = null;
  let idleTimer: NodeJS.Timeout | null = null;
  let lastScrollHeight = 0;
  let cycles = 0;

  const updateReport = (status: ScrollProgress['status'], isWaitingLazyLoad = false) => {
    if (!options.onProgress) return;
    const { scrollTop, scrollHeight, clientHeight } = getScrollMetrics(container);
    const maxScroll = Math.max(1, scrollHeight - clientHeight);
    
    let percentageRemaining = 0;
    if (direction === 'up') {
      percentageRemaining = Math.max(0, Math.min(100, Math.round((scrollTop / maxScroll) * 100)));
    } else {
      const distFromBottom = Math.max(0, maxScroll - scrollTop);
      percentageRemaining = Math.max(0, Math.min(100, Math.round((distFromBottom / maxScroll) * 100)));
    }

    options.onProgress({
      scrollTop,
      scrollHeight,
      clientHeight,
      percentageRemaining,
      isWaitingLazyLoad,
      cyclesCompleted: cycles,
      direction,
      status,
    });
  };

  const checkForWord = (): boolean => {
    if (!stopAtWord) return false;
    const res = searchAndScrollToWord(stopAtWord, container);
    if (res.found && res.element) {
      isRunning = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (idleTimer) clearTimeout(idleTimer);
      updateReport('found_word', false);
      if (options.onWordFound) {
        options.onWordFound({ word: stopAtWord, element: res.element });
      }
      return true;
    }
    return false;
  };

  const step = () => {
    if (!isRunning) return;

    if (stopAtWord && checkForWord()) {
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = getScrollMetrics(container);
    lastScrollHeight = scrollHeight;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);

    if (direction === 'up') {
      if (scrollTop <= 2) {
        if (continuousLazyLoad) {
          updateReport('loading_history', true);
          if (idleTimer) clearTimeout(idleTimer);
          idleTimer = setTimeout(() => {
            if (!isRunning) return;

            if (stopAtWord && checkForWord()) return;

            const fresh = getScrollMetrics(container);
            if (fresh.scrollHeight > lastScrollHeight || fresh.scrollTop > 5) {
              cycles++;
              if (container === window) {
                window.scrollTo({ top: 0, behavior: 'instant' });
              } else {
                (container as HTMLElement).scrollTop = 0;
              }
              rafId = requestAnimationFrame(step);
            } else {
              isRunning = false;
              updateReport('reached_destination', false);
              if (options.onComplete) options.onComplete();
            }
          }, 400);
          return;
        } else {
          isRunning = false;
          updateReport('reached_destination', false);
          if (options.onComplete) options.onComplete();
          return;
        }
      }

      let stepAmount = 0;
      if (speed === 'instant') {
        stepAmount = scrollTop;
      } else if (speed === 'turbo') {
        stepAmount = Math.max(120, Math.floor(scrollTop * 0.35));
      } else {
        stepAmount = Math.max(30, Math.floor(scrollTop * 0.15));
      }

      const nextScroll = Math.max(0, scrollTop - stepAmount);
      if (container === window) {
        window.scrollTo({ top: nextScroll, behavior: 'instant' });
      } else {
        (container as HTMLElement).scrollTop = nextScroll;
      }

      updateReport('scrolling', false);
      rafId = requestAnimationFrame(step);

    } else {
      const distFromBottom = maxScroll - scrollTop;

      if (distFromBottom <= 3) {
        if (continuousLazyLoad) {
          updateReport('loading_history', true);
          if (idleTimer) clearTimeout(idleTimer);
          idleTimer = setTimeout(() => {
            if (!isRunning) return;

            if (stopAtWord && checkForWord()) return;

            const fresh = getScrollMetrics(container);
            if (fresh.scrollHeight > lastScrollHeight) {
              cycles++;
              rafId = requestAnimationFrame(step);
            } else {
              isRunning = false;
              updateReport('reached_destination', false);
              if (options.onComplete) options.onComplete();
            }
          }, 400);
          return;
        } else {
          isRunning = false;
          updateReport('reached_destination', false);
          if (options.onComplete) options.onComplete();
          return;
        }
      }

      let stepAmount = 0;
      if (speed === 'instant') {
        stepAmount = distFromBottom;
      } else if (speed === 'turbo') {
        stepAmount = Math.max(120, Math.floor(distFromBottom * 0.35));
      } else {
        stepAmount = Math.max(30, Math.floor(distFromBottom * 0.15));
      }

      const nextScroll = Math.min(maxScroll, scrollTop + stepAmount);
      if (container === window) {
        window.scrollTo({ top: nextScroll, behavior: 'instant' });
      } else {
        (container as HTMLElement).scrollTop = nextScroll;
      }

      updateReport('scrolling', false);
      rafId = requestAnimationFrame(step);
    }
  };

  rafId = requestAnimationFrame(step);

  return {
    stop: () => {
      isRunning = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (idleTimer) clearTimeout(idleTimer);
      updateReport('paused', false);
    },
    resume: () => {
      if (!isRunning) {
        isRunning = true;
        rafId = requestAnimationFrame(step);
      }
    }
  };
}

export function smartClimbToTop(options: Omit<SmartScrollOptions, 'direction'> = {}) {
  return smartScroll({ ...options, direction: 'up' });
}

export function smartClimbToBottom(options: Omit<SmartScrollOptions, 'direction'> = {}) {
  return smartScroll({ ...options, direction: 'down' });
}
