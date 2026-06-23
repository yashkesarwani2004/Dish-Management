import React from 'react';
import { Database, Radio, RefreshCw, Layers } from 'lucide-react';

/**
 * Top navigation component showing dashboard stats, database seeding, and real-time status.
 */
export default function Navbar({ 
  isConnected, 
  dishes, 
  onSeed, 
  isSeeding 
}) {
  const totalCount = dishes.length;
  const publishedCount = dishes.filter(d => d.isPublished).length;
  const draftCount = totalCount - publishedCount;

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/5 shadow-lg backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand/Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600/20 text-indigo-400 p-2 rounded-xl border border-indigo-500/20 shadow-inner">
              <Layers className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
                DishDash
              </h1>
              <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase">
                Dish Management Hub
              </p>
            </div>
          </div>

          {/* Stats Badges (Hidden on mobile) */}
          <div className="hidden md:flex items-center gap-3">
            <div className="bg-white/5 border border-white/5 rounded-xl px-3 py-1.5 text-center min-w-[70px]">
              <div className="text-xs text-gray-400 font-medium">Total</div>
              <div className="text-sm font-semibold text-white">{totalCount}</div>
            </div>
            <div className="bg-green-500/5 border border-green-500/20 rounded-xl px-3 py-1.5 text-center min-w-[70px]">
              <div className="text-xs text-green-400 font-medium">Published</div>
              <div className="text-sm font-semibold text-green-400">{publishedCount}</div>
            </div>
            <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl px-3 py-1.5 text-center min-w-[70px]">
              <div className="text-xs text-amber-400 font-medium">Drafts</div>
              <div className="text-sm font-semibold text-amber-400">{draftCount}</div>
            </div>
          </div>

          {/* Actions and Status */}
          <div className="flex items-center gap-4">
            {/* Seed Data Button */}
            <button
              onClick={onSeed}
              disabled={isSeeding}
              className="flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 disabled:text-indigo-300 border border-indigo-400/20 hover:border-indigo-400/40 shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20 transition-all duration-200"
            >
              {isSeeding ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              <span>{isSeeding ? 'Seeding...' : 'Seed Data'}</span>
            </button>

            {/* Socket Connection Badge */}
            <div 
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-300 ${
                isConnected 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5 shadow-lg' 
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse'
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${isConnected ? 'animate-bounce' : ''}`} />
              <span className="hidden sm:inline">
                {isConnected ? 'Real-Time Sync Active' : 'Offline / Reconnecting'}
              </span>
              <span className="sm:hidden">
                {isConnected ? 'Live' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Stats display (shown only on small screens) */}
        <div className="flex md:hidden border-t border-white/5 py-2 justify-around gap-2">
          <span className="text-xs text-gray-400">Total: <strong className="text-white">{totalCount}</strong></span>
          <span className="text-xs text-green-400">Published: <strong>{publishedCount}</strong></span>
          <span className="text-xs text-amber-400">Drafts: <strong>{draftCount}</strong></span>
        </div>
      </div>
    </header>
  );
}
