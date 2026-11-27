'use client';

import React, { useRef, useState } from 'react';
import { Image as ImageIcon, ArrowUp, ArrowDown, Heart, Eye, Sparkles, Filter } from 'lucide-react';
import { smartScroll } from '@/lib/scroll-engine';

export function ImageGalleryDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [likedIds, setLikedIds] = useState<number[]>([]);

  const items = Array.from({ length: 15 }, (_, i) => ({
    id: i + 1,
    title: `Cinematic Composition #${i + 1}`,
    author: ['Elena Rostova', 'Marcus Vance', 'Aria Chen', 'Liam O’Connor', 'Sora Tanaka'][i % 5],
    likes: 120 + i * 23,
    aspect: i % 3 === 0 ? 'h-80' : i % 2 === 0 ? 'h-96' : 'h-72',
    gradient: [
      'from-rose-600 via-pink-700 to-purple-900',
      'from-blue-600 via-indigo-700 to-violet-950',
      'from-emerald-600 via-teal-700 to-cyan-950',
      'from-amber-600 via-orange-700 to-red-950',
      'from-fuchsia-600 via-purple-700 to-slate-950',
      'from-cyan-600 via-blue-700 to-indigo-950'
    ][i % 6],
    category: ['Abstract', 'Architecture', 'Nature', 'Cyberpunk', 'Urban', 'Minimalism'][i % 6]
  }));

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const max = scrollHeight - clientHeight;
    setScrollProgress(max > 0 ? Math.round((scrollTop / max) * 100) : 0);
  };

  const handleScrollDirection = (dir: 'up' | 'down') => {
    if (!containerRef.current) return;
    setIsScrolling(true);
    smartScroll({
      container: containerRef.current,
      direction: dir,
      speed: 'turbo',
      onComplete: () => setIsScrolling(false)
    });
  };

  const toggleLike = (id: number) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-slate-950/80 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[820px] relative backdrop-blur-xl">
      {/* Gallery Header */}
      <div className="bg-slate-900/90 px-6 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-pink-600/20 border border-pink-500/30 flex items-center justify-center text-pink-400 shadow-md">
            <ImageIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Unsplash / Pinterest Vertical Media Feed
              <span className="text-[10px] text-pink-400 bg-pink-500/10 border border-pink-500/20 px-1.5 py-0.2 rounded font-mono">
                15 High-Res Cards
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Deep infinite visual feed simulation</p>
          </div>
        </div>

        {/* Scroll Progress Meter & Directional Triggers */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
            <span className="text-slate-400 font-mono">Feed Depth:</span>
            <div className="w-20 bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-full rounded-full transition-all duration-150"
                style={{ width: `${scrollProgress}%` }}
              />
            </div>
            <span className="font-mono font-bold text-pink-400">{scrollProgress}%</span>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => handleScrollDirection('up')}
              disabled={isScrolling}
              className="flex items-center space-x-1 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-bold shadow-md transition disabled:opacity-50"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>▲ Top</span>
            </button>

            <button
              onClick={() => handleScrollDirection('down')}
              disabled={isScrolling}
              className="flex items-center space-x-1 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold shadow-md transition disabled:opacity-50"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>▼ Bottom</span>
            </button>
          </div>
        </div>
      </div>

      {/* Media Feed Grid */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 bg-slate-950/40"
      >
        {items.map((item) => {
          const isLiked = likedIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`rounded-2xl overflow-hidden bg-slate-900 border border-white/10 shadow-xl flex flex-col justify-between p-5 relative group transition transform hover:-translate-y-1.5 hover:shadow-2xl hover:border-white/20 ${item.aspect}`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-85 group-hover:opacity-100 transition duration-500`}
              />
              <div className="absolute inset-0 bg-black/35 backdrop-blur-[0.5px]" />

              {/* Card Header Overlay */}
              <div className="relative z-10 flex justify-between items-start">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/50 text-white border border-white/20 backdrop-blur-md">
                  {item.category}
                </span>

                <button
                  onClick={() => toggleLike(item.id)}
                  className={`p-2 rounded-full backdrop-blur-md transition ${
                    isLiked
                      ? 'bg-rose-500 text-white'
                      : 'bg-black/40 text-slate-300 hover:text-white hover:bg-black/60'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Card Footer Overlay */}
              <div className="relative z-10 bg-black/40 p-3.5 rounded-xl border border-white/10 backdrop-blur-md">
                <h4 className="text-sm font-bold text-white mb-0.5">{item.title}</h4>
                <div className="flex justify-between items-center text-[11px] text-slate-300">
                  <span>Photo by {item.author}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {item.likes + (isLiked ? 1 : 0)} likes
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
