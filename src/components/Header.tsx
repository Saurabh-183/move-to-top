'use client';

import React from 'react';
import { ArrowUpCircle, Sparkles, Chrome, Globe, Monitor, FileText, Image as ImageIcon, Zap, Command } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Header({ activeTab, setActiveTab }: HeaderProps) {
  const tabs = [
    { id: 'chatgpt', label: 'ChatGPT 4o', badge: 'Dynamic', icon: Sparkles },
    { id: 'pdf', label: 'PDF Reader', badge: '12 Pgs', icon: FileText },
    { id: 'images', label: 'Media Gallery', badge: 'Visual', icon: ImageIcon },
    { id: 'bookmarklet', label: 'Bookmarklet', badge: '1-Click', icon: Globe },
    { id: 'extension', label: 'Extension', badge: 'Alt+Up', icon: Chrome },
    { id: 'desktop', label: 'Windows App', badge: 'Native', icon: Monitor },
  ];

  return (
    <header className="border-b border-white/[0.08] bg-slate-950/70 backdrop-blur-xl sticky top-0 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => setActiveTab('chatgpt')}
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-sky-500 rounded-xl blur-sm opacity-60 group-hover:opacity-100 transition duration-300" />
              <div className="relative bg-slate-900 border border-white/10 p-2 rounded-xl text-white shadow-lg">
                <ArrowUpCircle className="w-5 h-5 text-brand-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center space-x-2">
                <span className="text-lg font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-brand-300">
                  ScrollUp
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/10 text-brand-400 border border-brand-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mr-1 animate-pulse" />
                  v1.2 PRO
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium hidden sm:inline-block">
                Universal Top, Bottom & Word-Search Suite
              </span>
            </div>
          </div>

          {/* Desktop Segmented Tab Switcher */}
          <nav className="hidden lg:flex items-center bg-slate-900/90 p-1.5 rounded-2xl border border-white/10 shadow-inner">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-600 to-emerald-600 text-white shadow-lg shadow-brand-500/25 border border-white/15'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono ${
                        isActive
                          ? 'bg-black/25 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Shortcut Quick Hints */}
          <div className="hidden sm:flex items-center space-x-2 text-[11px] text-slate-400 font-mono">
            <span className="flex items-center space-x-1 px-2 py-1 rounded-lg bg-slate-900/80 border border-white/5">
              <kbd className="text-brand-400 font-bold">Alt + &uarr;</kbd>
              <span>Top</span>
            </span>
            <span className="flex items-center space-x-1 px-2 py-1 rounded-lg bg-slate-900/80 border border-white/5">
              <kbd className="text-sky-400 font-bold">Alt + &darr;</kbd>
              <span>Bottom</span>
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Scrollable Tabs */}
      <div className="lg:hidden flex overflow-x-auto px-4 py-2 space-x-2 border-t border-white/[0.06] bg-slate-950/80 no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap font-semibold transition-all ${
                isActive
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40 shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
