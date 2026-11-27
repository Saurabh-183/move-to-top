'use client';

import React from 'react';
import { Chrome, FolderOpen, Keyboard, ShieldCheck, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';

export function ExtensionCard() {
  return (
    <div className="bg-slate-950/80 border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/[0.08] pb-8">
        <div>
          <div className="flex items-center space-x-2 text-sky-400 font-bold text-xs tracking-wider uppercase mb-2">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span>Chrome & Edge Extension • Manifest V3</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">
            ScrollUp Everywhere Extension
          </h2>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
            Pre-packaged and ready in <code className="text-brand-300 font-mono bg-slate-900 border border-white/10 px-2 py-0.5 rounded">public/extension</code>. Automatically adds the floating pill and keyboard shortcuts to all websites, ChatGPT, and browser PDFs.
          </p>
        </div>

        <div className="bg-slate-900/90 px-5 py-4 rounded-2xl border border-white/10 flex items-center space-x-4 shrink-0 shadow-lg">
          <Keyboard className="w-6 h-6 text-sky-400" />
          <div className="text-xs">
            <div className="text-slate-400 font-medium">Browser Shortcuts:</div>
            <div className="font-mono text-xs font-bold text-white mt-0.5 flex items-center gap-2">
              <span className="bg-slate-800 px-2 py-0.5 rounded border border-white/10 text-brand-300">Alt + &uarr; Top</span>
              <span className="bg-slate-800 px-2 py-0.5 rounded border border-white/10 text-sky-300">Alt + &darr; Bottom</span>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-900/60 border border-white/[0.08] rounded-2xl p-5 flex items-start space-x-3.5 hover:border-brand-500/40 transition">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-slate-100">ChatGPT Deep Container Scroller</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Finds ChatGPT&apos;s internal viewport and climbs through all lazy-loaded history automatically.
            </p>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-white/[0.08] rounded-2xl p-5 flex items-start space-x-3.5 hover:border-sky-500/40 transition">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-slate-100">Chrome & Edge PDF Support</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Seamlessly navigates multi-page PDF documents opened directly inside your browser.
            </p>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-white/[0.08] rounded-2xl p-5 flex items-start space-x-3.5 hover:border-purple-500/40 transition">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-slate-100">Private & Local</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              100% client-side Manifest V3 script. Zero telemetry, tracking, or network calls.
            </p>
          </div>
        </div>
      </div>

      {/* Step by step installation */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-sky-400" />
          Install into Chrome or Edge in 3 Clicks:
        </h3>

        <div className="bg-slate-900/90 rounded-2xl border border-white/10 p-6 space-y-4 shadow-inner">
          <div className="flex items-start space-x-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0 border border-white/10">1</span>
            <div className="text-xs text-slate-300 leading-relaxed">
              In Google Chrome, navigate to <code className="text-sky-400 font-mono font-bold bg-slate-950 px-2 py-0.5 rounded">chrome://extensions</code> or in Microsoft Edge, go to <code className="text-sky-400 font-mono font-bold bg-slate-950 px-2 py-0.5 rounded">edge://extensions</code>.
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0 border border-white/10">2</span>
            <div className="text-xs text-slate-300 leading-relaxed">
              Toggle ON the <strong>&quot;Developer mode&quot;</strong> switch (top-right corner in Chrome, bottom-left in Edge).
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0 border border-white/10">3</span>
            <div className="text-xs text-slate-300 leading-relaxed">
              Click <strong>&quot;Load unpacked&quot;</strong> and choose this directory:
              <pre className="mt-2.5 p-3 rounded-xl bg-slate-950 border border-white/10 font-mono text-[11px] text-emerald-400 select-all shadow-inner">
                C:\Users\saura\Desktop\Practice\move-to-top\public\extension
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
