'use client';

import React from 'react';
import { Monitor, Terminal, Zap, Play, CheckCircle2, Shield, MousePointer, Cpu, Crosshair, Sparkles } from 'lucide-react';

export function DesktopCompanionCard() {
  return (
    <div className="bg-slate-950/80 border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/[0.08] pb-8">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs tracking-wider uppercase mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Windows Desktop Companion • Professional Edition</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">
            ScrollUp Pro Windows Utility
          </h2>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
            Frameless modern Always-On-Top widget featuring an <strong>Active Target Detector Box</strong>. It live-detects the exact window under your cursor (Chrome, Adobe Acrobat, Edge, VS Code) and scrolls it with zero clipping!
          </p>
        </div>

        <div className="bg-slate-900/90 px-5 py-4 rounded-2xl border border-white/10 flex items-center space-x-4 shrink-0 shadow-lg">
          <Cpu className="w-6 h-6 text-emerald-400" />
          <div className="text-xs">
            <div className="text-slate-400 font-medium">Architecture:</div>
            <div className="font-mono text-xs font-bold text-emerald-400 mt-0.5">
              Frameless Win32 • Zero External Pip Packages
            </div>
          </div>
        </div>
      </div>

      {/* Visual Live Target Mockup */}
      <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-5 shadow-inner">
        <div className="flex items-center justify-between mb-3 text-xs">
          <span className="font-bold text-slate-300 flex items-center gap-1.5">
            <Crosshair className="w-4 h-4 text-sky-400" />
            Live Cursor Target Detection
          </span>
          <span className="text-emerald-400 font-mono text-[11px] font-bold">● Active Target Locked</span>
        </div>

        <div className="bg-slate-950 border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-xl">🎯</span>
            <div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Target Window Detected:</div>
              <div className="text-sm font-bold text-sky-300 font-mono">ChatGPT - Google Chrome</div>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 font-mono bg-slate-900 border border-white/10 px-2 py-1 rounded">
              Ready to Scroll
            </span>
          </div>
        </div>
      </div>

      {/* Target Apps Grid */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-wider flex items-center gap-2">
          <MousePointer className="w-3.5 h-3.5 text-brand-400" />
          Works Everywhere Across Windows Apps:
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-900/60 border border-white/[0.08] p-4 rounded-2xl text-center hover:border-brand-500/30 transition">
            <span className="font-bold text-slate-100 block mb-1">Adobe Acrobat & PDFs</span>
            <span className="text-slate-400 text-[11px]">300+ page books & manuals</span>
          </div>
          <div className="bg-slate-900/60 border border-white/[0.08] p-4 rounded-2xl text-center hover:border-sky-500/30 transition">
            <span className="font-bold text-slate-100 block mb-1">Chrome & Edge</span>
            <span className="text-slate-400 text-[11px]">ChatGPT, Claude, Feeds</span>
          </div>
          <div className="bg-slate-900/60 border border-white/[0.08] p-4 rounded-2xl text-center hover:border-purple-500/30 transition">
            <span className="font-bold text-slate-100 block mb-1">Windows Photos</span>
            <span className="text-slate-400 text-[11px]">Large photo galleries</span>
          </div>
          <div className="bg-slate-900/60 border border-white/[0.08] p-4 rounded-2xl text-center hover:border-pink-500/30 transition">
            <span className="font-bold text-slate-100 block mb-1">VS Code & Word</span>
            <span className="text-slate-400 text-[11px]">Thousands of code lines</span>
          </div>
        </div>
      </div>

      {/* How to Launch Instructions */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Play className="w-4 h-4 text-emerald-400" />
          How to Launch on Windows:
        </h3>

        <div className="bg-slate-900/90 rounded-2xl border border-white/10 p-6 space-y-4 shadow-inner">
          <div className="flex items-start space-x-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0 border border-white/10">1</span>
            <div className="text-xs text-slate-300 leading-relaxed">
              Double-click <code className="text-emerald-400 font-mono font-bold bg-slate-950 px-2 py-0.5 rounded">run.bat</code> in the project directory:
              <pre className="mt-2.5 p-3 rounded-xl bg-slate-950 border border-white/10 font-mono text-[11px] text-slate-300 shadow-inner">
                C:\Users\saura\Desktop\Practice\move-to-top\desktop-companion\run.bat
              </pre>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0 border border-white/10">2</span>
            <div className="text-xs text-slate-300 leading-relaxed">
              Or run with Python directly in PowerShell:
              <pre className="mt-2.5 p-3 rounded-xl bg-slate-950 border border-white/10 font-mono text-[11px] text-sky-400 shadow-inner">
                python desktop-companion/scrollup_companion.py
              </pre>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0 border border-white/10">3</span>
            <div className="text-xs text-slate-300 leading-relaxed">
              Drag the sleek frameless widget anywhere on your screen. The <strong>Target Box</strong> will automatically identify any window your mouse hovers over! Click <strong>&quot;▲ Auto to Top&quot;</strong> or press <kbd className="bg-slate-800 border border-white/10 px-1.5 py-0.5 rounded text-white font-mono font-bold">Space</kbd>! Press <kbd className="bg-slate-800 border border-white/10 px-1.5 py-0.5 rounded text-white font-mono font-bold">Esc</kbd> anytime to pause.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
