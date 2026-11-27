'use client';

import React, { useState } from 'react';
import { Bookmark, Copy, Check, ExternalLink, Zap, HelpCircle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { getBookmarkletHref } from '@/lib/bookmarklet-code';

export function BookmarkletCard() {
  const [copied, setCopied] = useState(false);
  const bookmarkletHref = getBookmarkletHref();

  const handleCopy = () => {
    navigator.clipboard.writeText(bookmarkletHref);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-950/80 border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/[0.08] pb-8">
        <div>
          <div className="flex items-center space-x-2 text-brand-400 font-bold text-xs tracking-wider uppercase mb-2">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            <span>Zero Install • Drag-and-Drop Utility</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">
            Universal Bookmarklet
          </h2>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
            Compatible with <strong>Google Chrome, Microsoft Edge, Brave, Safari, and Firefox</strong>. Drag this button to your bookmarks bar. Click it on any webpage, ChatGPT thread, or browser PDF to summon the floating navigation pill!
          </p>
        </div>

        {/* The Draggable Button */}
        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <a
            href={bookmarkletHref}
            onClick={(e) => {
              e.preventDefault();
              alert('👉 Drag this button to your Chrome or Edge Bookmarks bar (Ctrl+Shift+B to show bar)!');
            }}
            className="group relative inline-flex items-center space-x-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 text-white font-bold text-sm shadow-xl shadow-brand-500/25 cursor-grab active:cursor-grabbing border border-white/20 transition transform hover:-translate-y-1 hover:shadow-2xl"
            title="Drag me to your Bookmarks Bar!"
          >
            <Bookmark className="w-5 h-5 fill-current text-white group-hover:scale-110 transition-transform" />
            <span>🚀 Drag to Bookmarks Bar</span>
          </a>
          <span className="text-[11px] text-slate-400 font-medium">Or copy the JavaScript URI below</span>
        </div>
      </div>

      {/* Copy Code Box */}
      <div className="bg-slate-900/90 rounded-2xl p-5 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-inner">
        <div className="overflow-hidden w-full sm:w-auto">
          <div className="text-xs font-bold text-slate-200 mb-1 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            Bookmarklet JavaScript Code
          </div>
          <code className="text-xs text-slate-400 font-mono block truncate max-w-xl">
            {bookmarkletHref.substring(0, 100)}...
          </code>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl text-xs font-bold shrink-0 transition border border-white/10 shadow-md"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied to Clipboard!' : 'Copy Code'}</span>
        </button>
      </div>

      {/* Visual Step-by-Step Cards */}
      <div>
        <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-brand-400" />
          Setup Guide in 3 Quick Steps:
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-slate-900/60 border border-white/[0.08] rounded-2xl p-6 space-y-3 relative group hover:border-brand-500/40 transition">
            <div className="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-400 font-black flex items-center justify-center text-sm border border-brand-500/30">
              1
            </div>
            <h4 className="font-bold text-sm text-slate-100">Show Bookmarks Bar</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              In Google Chrome or Microsoft Edge, press <kbd className="bg-slate-800 border border-white/10 px-2 py-0.5 rounded text-white font-mono font-bold">Ctrl + Shift + B</kbd> to make your bookmarks bar visible.
            </p>
          </div>

          <div className="bg-slate-900/60 border border-white/[0.08] rounded-2xl p-6 space-y-3 relative group hover:border-sky-500/40 transition">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 font-black flex items-center justify-center text-sm border border-sky-500/30">
              2
            </div>
            <h4 className="font-bold text-sm text-slate-100">Drag & Drop Button</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Drag the green <strong>&quot;🚀 Drag to Bookmarks Bar&quot;</strong> button above and drop it directly onto your browser bar.
            </p>
          </div>

          <div className="bg-slate-900/60 border border-white/[0.08] rounded-2xl p-6 space-y-3 relative group hover:border-purple-500/40 transition">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 font-black flex items-center justify-center text-sm border border-purple-500/30">
              3
            </div>
            <h4 className="font-bold text-sm text-slate-100">Click & Navigate Anywhere</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Open <strong>chatgpt.com</strong>, an online PDF, or long article. Click the bookmark to reveal Top, Bottom, and Word Search controls!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
