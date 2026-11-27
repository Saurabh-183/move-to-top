'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Play,
  Square,
  Sparkles,
  Bot,
  User,
  CheckCircle2,
  RotateCcw,
  Zap,
  Info,
  Search,
  ChevronUp,
  ChevronDown,
  X,
  Copy,
  Check,
  Plus,
  MessageSquare,
  Send,
  Paperclip,
  PanelLeftClose,
  PanelLeft,
  ChevronDown as DropdownIcon,
  Crosshair,
  ArrowRight
} from 'lucide-react';
import {
  smartScroll,
  scrollToBottomInstant,
  scrollToTopInstant,
  searchAndScrollToWord,
  ScrollProgress
} from '@/lib/scroll-engine';

interface Message {
  id: number;
  sender: 'user' | 'assistant';
  text: string;
  code?: string;
  time: string;
}

export function ChatGPTDemo() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Layout states
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [copiedCodeId, setCopiedCodeId] = useState<number | null>(null);

  // Chat message states
  const [minLoadedId, setMinLoadedId] = useState<number>(25);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);
  const [reachedAbsoluteTop, setReachedAbsoluteTop] = useState<boolean>(false);
  const [reachedBottom, setReachedBottom] = useState<boolean>(false);

  // Scroll Engine state
  const [climbController, setClimbController] = useState<{ stop: () => void } | null>(null);
  const [activeDirection, setActiveDirection] = useState<'up' | 'down' | null>(null);
  const [speed, setSpeed] = useState<'smooth' | 'turbo'>('turbo');
  const [progress, setProgress] = useState<ScrollProgress | null>(null);
  const [currentScrollTop, setCurrentScrollTop] = useState<number>(0);

  // Search & Next/Next/Next states
  const [searchWord, setSearchWord] = useState<string>('docker');
  const [matchCount, setMatchCount] = useState<number>(0);
  const [currentMatchIndex, setCurrentMatchIndex] = useState<number>(0);
  const [searchStatus, setSearchStatus] = useState<string>('');
  const [activeMatchElement, setActiveMatchElement] = useState<HTMLElement | null>(null);

  const generateMessages = (start: number, end: number): Message[] => {
    const list: Message[] = [];
    for (let i = start; i <= end; i++) {
      if (i === 1) {
        list.push({
          id: 1,
          sender: 'user',
          text: 'Hello ChatGPT! I am building a scalable web application today. Can you guide me through setting up high-performance scrolling and memory optimization?',
          time: '10:00 AM'
        });
        list.push({
          id: 2,
          sender: 'assistant',
          text: 'Hello! I would be glad to help. We will design an end-to-end architecture covering virtualized scroll viewports, dynamic lazy loading, debounce listeners, and hardware-accelerated CSS rendering.',
          time: '10:01 AM'
        });
        i++;
        continue;
      }

      const isUser = i % 2 !== 0;
      if (isUser) {
        list.push({
          id: i,
          sender: 'user',
          text: `Question #${i}: How do we optimize step ${i} and handle infinite upward scroll without blocking the UI thread? Also how does Docker containerization apply here?`,
          time: `10:${String(Math.min(59, i)).padStart(2, '0')} AM`
        });
      } else {
        list.push({
          id: i,
          sender: 'assistant',
          text: `For step #${i}, here is the breakdown. Modern web clients use virtualized scroll containers with passive listeners and buffer throttling:`,
          code: `function handleScrollBatch(batchIndex = ${i}) {\n  const target = document.querySelector('.chat-container');\n  // Hardware-accelerated smooth boundary calculation\n  return target ? { top: target.scrollTop, max: target.scrollHeight } : null;\n}`,
          time: `10:${String(Math.min(59, i)).padStart(2, '0')} AM`
        });
      }
    }
    return list;
  };

  useEffect(() => {
    resetChat();
  }, []);

  const resetChat = () => {
    if (climbController) climbController.stop();
    setActiveDirection(null);
    setProgress(null);
    setReachedAbsoluteTop(false);
    setReachedBottom(true);
    setMinLoadedId(25);
    clearSearch();
    const initial = generateMessages(25, 60);
    setMessages(initial);

    setTimeout(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    }, 120);
  };

  const handleScroll = () => {
    if (!containerRef.current) return;
    const st = containerRef.current.scrollTop;
    const max = containerRef.current.scrollHeight - containerRef.current.clientHeight;
    setCurrentScrollTop(st);

    if (max - st <= 15) setReachedBottom(true);
    else setReachedBottom(false);

    if (st < 80 && minLoadedId > 1 && !isLoadingHistory) {
      triggerLazyLoad();
    }
  };

  const triggerLazyLoad = () => {
    setIsLoadingHistory(true);
    setTimeout(() => {
      if (minLoadedId <= 1) {
        setIsLoadingHistory(false);
        setReachedAbsoluteTop(true);
        return;
      }

      const prevScrollHeight = containerRef.current?.scrollHeight || 0;
      const prevScrollTop = containerRef.current?.scrollTop || 0;

      const newStart = Math.max(1, minLoadedId - 12);
      const newBatch = generateMessages(newStart, minLoadedId - 1);

      setMinLoadedId(newStart);
      setMessages((prev) => [...newBatch, ...prev]);
      setIsLoadingHistory(false);

      if (newStart === 1) {
        setReachedAbsoluteTop(true);
      }

      requestAnimationFrame(() => {
        if (containerRef.current) {
          const addedHeight = containerRef.current.scrollHeight - prevScrollHeight;
          containerRef.current.scrollTop = prevScrollTop + addedHeight;
        }
      });
    }, 450);
  };

  const handleInstantTop = () => {
    if (climbController) climbController.stop();
    setActiveDirection(null);
    scrollToTopInstant(containerRef.current);
  };

  const handleInstantBottom = () => {
    if (climbController) climbController.stop();
    setActiveDirection(null);
    scrollToBottomInstant(containerRef.current);
    setReachedBottom(true);
  };

  const handleToggleScroll = (dir: 'up' | 'down') => {
    if (activeDirection === dir) {
      if (climbController) climbController.stop();
      setActiveDirection(null);
      return;
    }

    if (!containerRef.current) return;
    if (climbController) climbController.stop();
    setActiveDirection(dir);

    const controller = smartScroll({
      container: containerRef.current,
      direction: dir,
      speed: speed,
      continuousLazyLoad: true,
      onProgress: (p) => setProgress(p),
      onComplete: () => {
        setActiveDirection(null);
        if (dir === 'up') setReachedAbsoluteTop(true);
        if (dir === 'down') setReachedBottom(true);
      }
    });

    setClimbController(controller);
  };

  // ==================== SEARCH & NEXT / NEXT / NEXT ====================
  const executeSearch = (targetIndex: number) => {
    if (!searchWord.trim()) return;

    if (climbController) climbController.stop();
    setActiveDirection(null);

    const res = searchAndScrollToWord(searchWord, containerRef.current, targetIndex);

    if (res.found && res.element) {
      setMatchCount(res.totalMatches);
      setCurrentMatchIndex(res.currentIndex);
      setActiveMatchElement(res.element);
      setSearchStatus(
        `Stopped at match #${res.currentIndex + 1} of ${res.totalMatches} • Press Enter or click 'Next Word ❯' to cycle!`
      );
    } else {
      setMatchCount(0);
      setActiveMatchElement(null);
      setSearchStatus(`"${searchWord}" not found in currently loaded messages.`);
    }
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    executeSearch(0);
  };

  // Jump to NEXT match
  const handleNextMatch = () => {
    if (matchCount <= 0) {
      executeSearch(0);
      return;
    }
    const nextIdx = (currentMatchIndex + 1) % matchCount;
    executeSearch(nextIdx);
  };

  // Jump to PREVIOUS match
  const handlePrevMatch = () => {
    if (matchCount <= 0) return;
    const prevIdx = (currentMatchIndex - 1 + matchCount) % matchCount;
    executeSearch(prevIdx);
  };

  const clearSearch = () => {
    setSearchWord('');
    setMatchCount(0);
    setCurrentMatchIndex(0);
    setSearchStatus('');
    setActiveMatchElement(null);
    const highlights = document.querySelectorAll('.scrollup-word-highlight');
    highlights.forEach((el) => {
      el.classList.remove('scrollup-word-highlight');
    });
  };

  const handleClimbUntilWordFound = () => {
    if (!searchWord.trim() || !containerRef.current) return;

    if (climbController) climbController.stop();
    setActiveDirection('up');
    setSearchStatus(`Auto-climbing up through history until finding "${searchWord}"...`);

    const controller = smartScroll({
      container: containerRef.current,
      direction: 'up',
      speed: 'turbo',
      continuousLazyLoad: true,
      stopAtWord: searchWord,
      onProgress: (p) => setProgress(p),
      onWordFound: (match) => {
        setActiveDirection(null);
        setSearchStatus(`Stopped! Found "${match.word}" in earlier messages.`);
        setMatchCount(1);
        setCurrentMatchIndex(0);
        setActiveMatchElement(match.element);
      },
      onComplete: () => {
        setActiveDirection(null);
        setSearchStatus(`Reached top. Word "${searchWord}" search complete.`);
      }
    });

    setClimbController(controller);
  };

  const copyCodeToClipboard = (id: number, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  return (
    <div className="bg-slate-950/80 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[840px] relative backdrop-blur-xl">
      {/* Top App Context Bar */}
      <div className="bg-slate-900/90 px-4 py-2 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2 text-slate-300">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-medium text-slate-300">
            <strong>ChatGPT 4o Simulator</strong> — Search any word, stop directly at it, and cycle with <strong>Next / Next / Next</strong>!
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-slate-400">
            Loaded: <strong className="text-white">{messages.length} messages</strong>
          </span>
          <span className="text-slate-700">|</span>
          <span
            className={`font-semibold px-2 py-0.5 rounded-full text-[11px] ${
              minLoadedId === 1
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}
          >
            {minLoadedId === 1 ? 'Message #1 Loaded' : `Earliest: Msg #${minLoadedId}`}
          </span>
          <button
            onClick={resetChat}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition"
            title="Reset to conversation bottom"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Workspace: Sidebar + Chat Feed */}
      <div className="flex-1 flex overflow-hidden">
        {/* ChatGPT Authentic Sidebar */}
        <div
          className={`${
            sidebarOpen ? 'w-64' : 'w-0'
          } bg-slate-950 border-r border-white/[0.08] flex flex-col transition-all duration-300 overflow-hidden shrink-0 hidden md:flex`}
        >
          {/* New Chat Button */}
          <div className="p-3 border-b border-white/[0.06]">
            <button
              onClick={resetChat}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800/80 text-white text-xs font-semibold border border-white/10 transition"
            >
              <span className="flex items-center space-x-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>New Chat</span>
              </span>
              <kbd className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-mono">⌘N</kbd>
            </button>
          </div>

          {/* Chat History List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
            <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Today</div>
            <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-slate-800/70 text-slate-100 font-medium border border-white/5 cursor-pointer">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span className="truncate">Web App Scalability & Scroll</span>
            </div>
            <div className="flex items-center space-x-2 px-3 py-2 rounded-xl text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 cursor-pointer transition">
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="truncate">Docker container tuning</span>
            </div>
            <div className="flex items-center space-x-2 px-3 py-2 rounded-xl text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 cursor-pointer transition">
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="truncate">PostgreSQL indexing guide</span>
            </div>

            <div className="px-2 pt-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Previous 7 Days</div>
            <div className="flex items-center space-x-2 px-3 py-2 rounded-xl text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 cursor-pointer transition">
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="truncate">Next.js 14 App Router tips</span>
            </div>
          </div>

          {/* User Profile Footer */}
          <div className="p-3 border-t border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-brand-600 to-sky-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
                U
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-200">User Account</div>
                <div className="text-[10px] text-emerald-400 font-medium">ChatGPT Plus (4o)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Chat Interface */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-900/50">
          {/* ChatGPT Top Navigation Bar */}
          <div className="bg-slate-950/80 px-4 py-2.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 backdrop-blur-md">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition hidden md:block"
                title="Toggle sidebar"
              >
                {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
              </button>

              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-slate-900 border border-white/10 text-xs font-bold text-slate-200 cursor-pointer hover:bg-slate-800 transition">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>ChatGPT 4o</span>
                <DropdownIcon className="w-3 h-3 text-slate-400" />
              </div>
            </div>

            {/* Smart Search Bar with NEXT / NEXT / NEXT Cycling */}
            <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  value={searchWord}
                  onChange={(e) => setSearchWord(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (e.shiftKey) handlePrevMatch();
                      else handleNextMatch();
                    }
                  }}
                  placeholder="Search word (e.g. docker, architecture)..."
                  className="w-full bg-slate-900/90 border border-white/10 focus:border-brand-500 rounded-xl pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500 transition"
                />
                {searchWord && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shrink-0 transition shadow-sm"
              >
                Find & Stop
              </button>

              {/* Dedicated Next / Prev Buttons */}
              <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-white/10 shrink-0">
                {matchCount > 0 ? (
                  <span className="text-[11px] font-mono font-bold text-amber-400 px-1.5">
                    {currentMatchIndex + 1}/{matchCount}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500 px-1">0/0</span>
                )}

                <button
                  type="button"
                  onClick={handlePrevMatch}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition flex items-center gap-1"
                  title="Previous occurrence (Shift+Enter)"
                >
                  <ChevronUp className="w-3 h-3" />
                  <span className="hidden sm:inline">Prev</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextMatch}
                  className="px-2.5 py-1 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
                  title="Next occurrence (Enter)"
                >
                  <span>Next Word</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </form>

            {/* Quick Directional Action Buttons */}
            <div className="flex items-center space-x-1.5">
              {searchWord && matchCount === 0 && minLoadedId > 1 && (
                <button
                  onClick={handleClimbUntilWordFound}
                  className="flex items-center space-x-1 px-2.5 py-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-xl text-xs font-bold transition shadow-md animate-pulse"
                  title="Auto-climb older history until this word is found"
                >
                  <Zap className="w-3 h-3 fill-current" />
                  <span>Climb to &quot;{searchWord}&quot;</span>
                </button>
              )}

              <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-white/10">
                <button
                  onClick={handleInstantTop}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold transition"
                  title="Jump to Top"
                >
                  ▲ Top
                </button>

                <button
                  onClick={() => handleToggleScroll('up')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    activeDirection === 'up'
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-brand-600 hover:bg-brand-500 text-white shadow-sm'
                  }`}
                  title="Continuous auto-scroll upwards"
                >
                  {activeDirection === 'up' ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                  <span>{activeDirection === 'up' ? 'Stop' : 'Auto Up'}</span>
                </button>

                <button
                  onClick={handleInstantBottom}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold transition"
                  title="Jump to Bottom"
                >
                  ▼ Bottom
                </button>

                <button
                  onClick={() => handleToggleScroll('down')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    activeDirection === 'down'
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-sky-600 hover:bg-sky-500 text-white shadow-sm'
                  }`}
                  title="Continuous auto-scroll downwards"
                >
                  {activeDirection === 'down' ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                  <span>{activeDirection === 'down' ? 'Stop' : 'Auto Down'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Search Result Feedback Bar with Active Target Indicator */}
          {searchStatus && (
            <div className="bg-slate-950/95 px-5 py-2 border-b border-amber-500/30 flex items-center justify-between text-xs text-amber-300 backdrop-blur-md">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span className="font-semibold">{searchStatus}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  Tip: Hit Enter anytime to jump to the next word!
                </span>
                <button onClick={() => setSearchStatus('')} className="text-slate-400 hover:text-white">
                  &times;
                </button>
              </div>
            </div>
          )}

          {/* Chat Messages Scroll Viewport */}
          <div
            ref={containerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6 scroll-smooth bg-slate-950/30"
          >
            {/* Absolute Top Celebration Badge */}
            {reachedAbsoluteTop && minLoadedId === 1 && (
              <div className="max-w-2xl mx-auto bg-gradient-to-r from-emerald-950/80 to-slate-900 border border-emerald-500/40 p-4 rounded-2xl flex items-center space-x-3 text-emerald-300 shadow-xl">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-emerald-200">Genesis Message Reached (Message #1)!</h4>
                  <p className="text-xs text-emerald-400/80">
                    Auto-climb continuously polled and dynamically resolved all lazy-loaded batches from the server.
                  </p>
                </div>
              </div>
            )}

            {/* Dynamic Upward History Spinner */}
            {isLoadingHistory && (
              <div className="flex items-center justify-center space-x-2 py-3 bg-sky-950/40 rounded-xl border border-sky-500/20 text-sky-300 text-xs animate-pulse max-w-md mx-auto">
                <div className="w-4 h-4 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
                <span>Loading older conversation history (dynamic pagination)...</span>
              </div>
            )}

            {/* Message Stream */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-3xl mx-auto flex items-start space-x-3.5 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-md shadow-emerald-600/30">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl p-4 text-sm transition-all duration-300 shadow-md ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-tr from-brand-600 to-emerald-600 text-white rounded-tr-xs'
                      : 'bg-slate-900/90 text-slate-100 rounded-tl-xs border border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5 text-[11px] opacity-75">
                    <span className="font-bold tracking-tight">
                      {msg.sender === 'user' ? 'You' : 'ChatGPT 4o'} • Message #{msg.id}
                    </span>
                    <span className="font-mono text-[10px]">{msg.time}</span>
                  </div>

                  <p className="leading-relaxed text-[13px]">{msg.text}</p>

                  {msg.code && (
                    <div className="mt-3 rounded-xl overflow-hidden bg-slate-950 border border-white/10 shadow-inner">
                      <div className="bg-slate-900/80 px-3.5 py-1.5 flex items-center justify-between border-b border-white/[0.06] text-[11px] text-slate-400">
                        <span className="font-mono">typescript</span>
                        <button
                          onClick={() => copyCodeToClipboard(msg.id, msg.code!)}
                          className="flex items-center space-x-1 hover:text-white transition"
                        >
                          {copiedCodeId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400 font-semibold">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy code</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-3.5 text-xs font-mono text-emerald-300 overflow-x-auto">
                        <code>{msg.code}</code>
                      </pre>
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            <div className="text-center py-4 text-xs text-slate-500 border-t border-white/[0.06] max-w-md mx-auto">
              <span>— End of conversation (Latest Response) —</span>
            </div>
          </div>

          {/* ChatGPT Authentic Prompt Input Bar */}
          <div className="p-4 bg-slate-950/80 border-t border-white/[0.08] backdrop-blur-md">
            <div className="max-w-3xl mx-auto relative flex items-center bg-slate-900 border border-white/10 rounded-2xl px-4 py-2.5 shadow-xl focus-within:border-brand-500/60 focus-within:ring-2 focus-within:ring-brand-500/20 transition">
              <button className="text-slate-400 hover:text-white mr-3 transition" title="Attach file">
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                type="text"
                readOnly
                placeholder="Message ChatGPT... (Search bar above with Next ❯ button to cycle words)"
                className="w-full bg-transparent text-xs text-slate-300 placeholder-slate-500 focus:outline-none cursor-default"
              />
              <button
                onClick={handleInstantTop}
                className="ml-2 p-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-md transition"
                title="Scroll back to Top"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
            <div className="text-center mt-2 text-[10px] text-slate-500">
              ChatGPT can make mistakes. Check important info.
            </div>
          </div>
        </div>
      </div>

      {/* Floating ScrollUp Glassmorphism Pill */}
      <div className="absolute bottom-20 right-8 z-30 flex items-center space-x-2 bg-slate-950/90 backdrop-blur-xl px-4 py-2 rounded-full border border-white/15 shadow-2xl">
        <span className="text-xs font-bold text-sky-400 flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 fill-sky-400" />
          Scroll
        </span>
        <span className="text-slate-600 text-xs">|</span>
        <span className="text-xs text-slate-300 font-mono">
          {progress ? `${progress.percentageRemaining}%` : currentScrollTop <= 10 ? 'At Top' : reachedBottom ? 'At Bottom' : 'Ready'}
        </span>
        <button
          onClick={() => handleToggleScroll('up')}
          className={`px-3 py-1 rounded-full text-xs font-bold transition shadow-sm ${
            activeDirection === 'up'
              ? 'bg-rose-600 text-white animate-pulse'
              : 'bg-brand-500 hover:bg-brand-400 text-slate-950'
          }`}
        >
          ▲ Top
        </button>
        <button
          onClick={() => handleToggleScroll('down')}
          className={`px-3 py-1 rounded-full text-xs font-bold transition shadow-sm ${
            activeDirection === 'down'
              ? 'bg-rose-600 text-white animate-pulse'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
          }`}
        >
          ▼ Bottom
        </button>
      </div>
    </div>
  );
}
