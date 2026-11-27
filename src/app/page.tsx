'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { ChatGPTDemo } from '@/components/ChatGPTDemo';
import { PDFDemo } from '@/components/PDFDemo';
import { ImageGalleryDemo } from '@/components/ImageGalleryDemo';
import { BookmarkletCard } from '@/components/BookmarkletCard';
import { ExtensionCard } from '@/components/ExtensionCard';
import { DesktopCompanionCard } from '@/components/DesktopCompanionCard';
import {
  Sparkles,
  FileText,
  Image as ImageIcon,
  Globe,
  Chrome,
  Monitor,
  ArrowUp,
  ArrowDown,
  Zap,
  CheckCircle2,
  Shield,
  Layers,
  Search,
  Compass
} from 'lucide-react';
import { smartScroll } from '@/lib/scroll-engine';

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>('chatgpt');
  const [pageScrolled, setPageScrolled] = useState<boolean>(false);

  useEffect(() => {
    const handleWindowScroll = () => {
      setPageScrolled(window.scrollY > 150);
    };
    window.addEventListener('scroll', handleWindowScroll);
    return () => window.removeEventListener('scroll', handleWindowScroll);
  }, []);

  const handleGlobalScroll = (dir: 'up' | 'down') => {
    smartScroll({
      container: window,
      direction: dir,
      speed: 'turbo'
    });
  };

  const navCards = [
    { id: 'chatgpt', label: 'ChatGPT Simulator', desc: 'Lazy loading + climb to top', icon: Sparkles, color: 'from-emerald-500/20 to-teal-500/10' },
    { id: 'pdf', label: 'PDF Document', desc: 'Multi-page document jumping', icon: FileText, color: 'from-red-500/20 to-orange-500/10' },
    { id: 'images', label: 'Media Gallery', desc: 'Vertical feed navigation', icon: ImageIcon, color: 'from-pink-500/20 to-purple-500/10' },
    { id: 'bookmarklet', label: '1-Click Bookmarklet', desc: 'Drag & use in any browser', icon: Globe, color: 'from-brand-500/20 to-sky-500/10' },
    { id: 'extension', label: 'Browser Extension', desc: 'Manifest V3 with Alt+Up', icon: Chrome, color: 'from-sky-500/20 to-indigo-500/10' },
    { id: 'desktop', label: 'Windows Utility', desc: 'Desktop always-on-top pill', icon: Monitor, color: 'from-purple-500/20 to-violet-500/10' },
  ];

  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col selection:bg-brand-500 selection:text-white">
      {/* Top Glass Navigation */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-10 px-4 sm:px-6 lg:px-8 border-b border-white/[0.06]">
        {/* Ambient background glow spheres */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-brand-500/15 via-sky-500/10 to-indigo-500/15 blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-5xl mx-auto text-center space-y-5 relative z-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-bold tracking-wide shadow-lg shadow-brand-500/10">
            <Zap className="w-3.5 h-3.5 text-brand-400 fill-brand-400" />
            <span>Never struggle to scroll back up in ChatGPT or long documents again</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.15]">
            Reach the{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-400 via-sky-300 to-indigo-400">
              Top, Bottom & Words
            </span>{' '}
            Everywhere
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-normal">
            Effortlessly navigate long ChatGPT threads, multi-page PDFs, and endless feeds. Auto-climbs through lazy-loaded history to Message #1, jumps to bottom, or searches for a word and halts right at it.
          </p>

          {/* Quick Interactive Switcher Cards */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 max-w-5xl mx-auto">
            {navCards.map((card) => {
              const Icon = card.icon;
              const isActive = activeTab === card.id;
              return (
                <button
                  key={card.id}
                  onClick={() => setActiveTab(card.id)}
                  className={`p-3 rounded-2xl text-left transition-all duration-200 border relative group ${
                    isActive
                      ? 'bg-gradient-to-b from-slate-900 to-slate-950 border-brand-500/60 shadow-xl shadow-brand-500/15 ring-2 ring-brand-500/30'
                      : 'bg-slate-950/60 hover:bg-slate-900/80 border-white/[0.08] hover:border-white/20'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 bg-gradient-to-br ${card.color} border border-white/10`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-300' : 'text-slate-300'}`} />
                  </div>
                  <div className="text-xs font-bold text-white truncate">{card.label}</div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">{card.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Interactive Stage */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'chatgpt' && <ChatGPTDemo />}
        {activeTab === 'pdf' && <PDFDemo />}
        {activeTab === 'images' && <ImageGalleryDemo />}
        {activeTab === 'bookmarklet' && <BookmarkletCard />}
        {activeTab === 'extension' && <ExtensionCard />}
        {activeTab === 'desktop' && <DesktopCompanionCard />}

        {/* Feature Highlights Grid */}
        <section className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-950/60 border border-white/[0.08] rounded-3xl p-7 space-y-3.5 hover:border-brand-500/40 transition backdrop-blur-xl">
            <div className="w-10 h-10 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shadow-md">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Dynamic Pagination Breakthrough</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Standard jumps stop midway because ChatGPT lazily fetches older messages only when scrolling upwards. ScrollUp listens to DOM height shifts and continuously climbs until message #1 appears.
            </p>
          </div>

          <div className="bg-slate-950/60 border border-white/[0.08] rounded-3xl p-7 space-y-3.5 hover:border-sky-500/40 transition backdrop-blur-xl">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shadow-md">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Search Word & Automatic Stop</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Type any keyword (e.g. &apos;docker&apos;, &apos;architecture&apos;). The engine scrolls directly to the word, highlights it with a glowing pulse, and halts smoothly without overshooting.
            </p>
          </div>

          <div className="bg-slate-950/60 border border-white/[0.08] rounded-3xl p-7 space-y-3.5 hover:border-purple-500/40 transition backdrop-blur-xl">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-md">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Four Integrated Platforms</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Use this web dashboard, drag the 1-click bookmarklet to Chrome/Edge, install the Manifest V3 extension, or run the native Python floating pill for Adobe Acrobat and Windows desktop apps.
            </p>
          </div>
        </section>
      </main>

      {/* Global Page Floating Top & Bottom Dock */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2 bg-slate-950/90 backdrop-blur-xl px-4 py-2 rounded-full border border-white/15 shadow-2xl">
        <span className="text-xs font-bold text-brand-400 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 fill-brand-400" />
          Page
        </span>
        <span className="text-slate-700 text-xs font-mono">|</span>
        <button
          onClick={() => handleGlobalScroll('up')}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs transition shadow-md shadow-brand-500/20"
          title="Scroll entire page to top"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>Top</span>
        </button>
        <button
          onClick={() => handleGlobalScroll('down')}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition shadow-md shadow-sky-500/20"
          title="Scroll entire page to bottom"
        >
          <ArrowDown className="w-3.5 h-3.5" />
          <span>Bottom</span>
        </button>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] bg-slate-950/90 py-8 text-center text-xs text-slate-400 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-200">ScrollUp Everywhere</span>
            <span>—</span>
            <span>Crafted with Next.js 14, Tailwind CSS, TypeScript & Python Win32.</span>
          </div>
          <div className="flex items-center space-x-3 text-slate-400 text-xs">
            <span>Chrome</span>
            <span>•</span>
            <span>Edge</span>
            <span>•</span>
            <span>ChatGPT 4o</span>
            <span>•</span>
            <span>Adobe PDF</span>
            <span>•</span>
            <span>Images</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
