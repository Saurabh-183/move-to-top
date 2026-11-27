'use client';

import React, { useRef, useState } from 'react';
import {
  FileText,
  ArrowUp,
  ArrowDown,
  Layers,
  ZoomIn,
  ZoomOut,
  Download,
  Printer,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { smartScroll } from '@/lib/scroll-engine';

export function PDFDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isScrolling, setIsScrolling] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const pages = Array.from({ length: 12 }, (_, i) => ({
    number: i + 1,
    title: `Section 0${i + 1}: High-Velocity Memory Architecture & Layout Paging`,
    content: `This section addresses the memory footprint constraints of multi-threaded layout recalculations. Modern desktop and browser engines (Chromium Blink, WebKit, Edge WebView2) allocate virtual page canvases progressively. When scrolling backwards towards document origin, predictive page pre-fetching eliminates render stutter and ensures 120 FPS rasterization.`
  }));

  const handleScroll = () => {
    if (!containerRef.current) return;
    const st = containerRef.current.scrollTop;
    const pageHeight = 440 * (zoomLevel / 100);
    const calculatedPage = Math.min(12, Math.max(1, Math.floor(st / pageHeight) + 1));
    setCurrentPage(calculatedPage);
  };

  const handleScrollDirection = (dir: 'up' | 'down') => {
    if (!containerRef.current) return;
    setIsScrolling(true);
    smartScroll({
      container: containerRef.current,
      direction: dir,
      speed: 'turbo',
      continuousLazyLoad: false,
      onComplete: () => setIsScrolling(false)
    });
  };

  const jumpToPage = (num: number) => {
    if (containerRef.current) {
      containerRef.current.scrollTop = (num - 1) * (440 * (zoomLevel / 100));
    }
  };

  return (
    <div className="bg-slate-950/80 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[820px] relative backdrop-blur-xl">
      {/* PDF Acrobat-Style Toolbar */}
      <div className="bg-slate-900/90 px-6 py-2.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400 shadow-md">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              System_Specification_v2.4.pdf
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded">
                Verified PDF
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">12 Pages • Technical Whitepaper Simulation</p>
          </div>
        </div>

        {/* Page Jump & Navigation */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => jumpToPage(Math.max(1, currentPage - 1))}
            className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="bg-slate-950 border border-white/10 px-3 py-1 rounded-xl text-xs text-slate-300 font-mono">
            Page <span className="text-sky-400 font-bold">{currentPage}</span> / 12
          </div>
          <button
            onClick={() => jumpToPage(Math.min(12, currentPage + 1))}
            className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Zoom & Action Controls */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 bg-slate-950 px-2 py-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setZoomLevel((z) => Math.max(75, z - 15))}
              className="p-1 text-slate-400 hover:text-white"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-slate-300 text-[11px] px-1">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(130, z + 15))}
              className="p-1 text-slate-400 hover:text-white"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Directional Scroll Buttons */}
          <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => handleScrollDirection('up')}
              disabled={isScrolling}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-bold shadow-md transition disabled:opacity-50"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>▲ Scroll to Top</span>
            </button>

            <button
              onClick={() => handleScrollDirection('down')}
              disabled={isScrolling}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold shadow-md transition disabled:opacity-50"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>▼ Scroll to Bottom</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Document Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Thumbnails Sidebar */}
        <div className="w-60 bg-slate-950 border-r border-white/[0.08] p-4 hidden md:block overflow-y-auto">
          <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-sky-400" /> Page Thumbnails
          </h4>
          <div className="space-y-3">
            {pages.map((p) => (
              <div
                key={p.number}
                onClick={() => jumpToPage(p.number)}
                className={`p-3 rounded-xl cursor-pointer transition border text-left ${
                  currentPage === p.number
                    ? 'bg-brand-500/10 border-brand-500/50 shadow-md ring-1 ring-brand-400/30'
                    : 'bg-slate-900/60 border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="flex justify-between items-center mb-1 text-[10px] font-mono text-slate-400">
                  <span className="font-bold">PAGE {p.number}</span>
                  {currentPage === p.number && <span className="text-brand-400 font-bold">• Active</span>}
                </div>
                <div className="h-10 bg-slate-950 rounded p-1.5 overflow-hidden">
                  <div className="h-1.5 bg-slate-700 rounded w-3/4 mb-1" />
                  <div className="h-1.5 bg-slate-800 rounded w-full mb-1" />
                  <div className="h-1.5 bg-slate-800 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Paper Document Canvas */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-8 space-y-10 bg-slate-900/40 flex flex-col items-center"
        >
          {pages.map((page) => (
            <div
              key={page.number}
              style={{ width: `${640 * (zoomLevel / 100)}px` }}
              className="bg-slate-950 border border-white/10 rounded-2xl p-8 sm:p-10 shadow-2xl transition-all duration-300 relative group"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-6 text-xs text-slate-400 font-mono">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand-400" />
                  SPEC-2026 // SYSTEM CORE DOCS
                </span>
                <span className="font-bold px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-slate-200">
                  PAGE {page.number} OF 12
                </span>
              </div>

              <h2 className="text-xl font-bold text-white mb-4 tracking-tight leading-snug">
                {page.title}
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed mb-6 font-normal">
                {page.content}
              </p>

              <div className="p-4 rounded-xl bg-slate-900 border border-white/10 font-mono text-xs text-emerald-300 mb-6 shadow-inner">
                <code>[IO_BUFFER_CACHE: 0x88F02 - PAGE_SLOT_{page.number}] STATUS: PASSING</code>
              </div>

              <div className="pt-6 border-t border-white/[0.08] text-[11px] text-slate-500 flex justify-between items-center">
                <span>SCROLLUP AUTOMATION • ALL RIGHTS RESERVED</span>
                <span className="font-mono">Page {page.number}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
