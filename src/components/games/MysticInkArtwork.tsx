import React from 'react';
import { motion } from 'motion/react';
import { CachedImage } from '../common/CachedImage';
import mysticTopHeroImg from '../../assets/images/mystic_ink_top_hero_sorceress_1796946139768.jpg';

export const MYSTIC_TOP_HERO = mysticTopHeroImg || '/assets/aistudio/mystic_ink_top_hero_sorceress_1796946139768.jpg';

// LT JOGOS Brush Logo matching Calavera style
export function MysticLTJogosLogo() {
  return (
    <div className="flex items-center gap-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
      <div className="flex flex-col leading-none">
        <span className="text-[10px] font-black italic tracking-tighter text-red-600 bg-black/70 px-1 py-0.5 rounded-sm border border-red-600/30">
          LT
        </span>
        <span className="text-[7px] font-black uppercase tracking-widest text-white">
          JOGOS
        </span>
      </div>
    </div>
  );
}

// Mystic Ink Arched Neon Title matching Ca_a-n_quel_m_stico_Mystic_Ink_neon
export function MysticInkTitle() {
  return (
    <div className="relative flex flex-col items-center select-none scale-95 sm:scale-100">
      <div className="absolute inset-0 bg-purple-600/30 blur-xl rounded-full pointer-events-none" />
      <div className="relative flex flex-col items-center">
        <h2 
          className="text-2xl sm:text-3xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-cyan-100 via-cyan-400 to-blue-600 drop-shadow-[0_0_15px_rgba(56,189,248,0.8)] uppercase"
          style={{ fontFamily: 'system-ui, sans-serif', WebkitTextStroke: '0.8px rgba(255,255,255,0.9)' }}
        >
          MYSTIC
        </h2>
        <h2 
          className="text-3xl sm:text-4xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-fuchsia-200 via-fuchsia-500 to-purple-800 drop-shadow-[0_0_20px_rgba(232,121,249,0.9)] uppercase -mt-2.5"
          style={{ fontFamily: 'system-ui, sans-serif', WebkitTextStroke: '0.8px rgba(255,255,255,0.9)' }}
        >
          INK
        </h2>
      </div>
    </div>
  );
}

// Moldura Dourada Multiplier Plaque with 4 slots
export function MysticMultiplierPlaque({ multipliers = [10, 100, 100, 5], winningMults = [] }: { multipliers?: number[]; winningMults?: number[] }) {
  return (
    <div className="relative p-[1.5px] rounded-xl bg-gradient-to-b from-[#fff5b8] via-[#e2a919] to-[#875804] shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
      <div className="rounded-[10px] bg-[#0c0612] px-2 py-1 flex flex-col items-center">
        <span className="text-[7.5px] font-black uppercase tracking-widest text-[#ffd43b] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] mb-0.5">
          MOLDURA DOURADA!
        </span>
        <div className="flex items-center gap-1.5">
          {multipliers.map((m, i) => {
            const isWinning = winningMults.includes(i);
            return (
              <div 
                key={i} 
                className={`px-1.5 py-0.5 rounded-md border text-[11px] font-black tabular-nums transition-all ${
                  isWinning 
                    ? 'bg-amber-400 text-black border-yellow-200 shadow-[0_0_8px_rgba(250,204,21,0.8)] scale-105' 
                    : 'bg-black/60 text-[#ffd43b] border-amber-500/40'
                }`}
              >
                x{m}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Vertical 243 Linhas Side Plaque
export function MysticSidePlaque({ side }: { side: 'left' | 'right' }) {
  return (
    <div className={`absolute top-1/2 -translate-y-1/2 z-30 pointer-events-none hidden sm:flex flex-col items-center ${side === 'left' ? '-left-6' : '-right-6'}`}>
      <div className="w-5 py-3 rounded-lg bg-gradient-to-b from-[#fff5b8] via-[#e2a919] to-[#875804] p-[1.5px] shadow-[0_0_12px_rgba(245,197,24,0.4)]">
        <div className="rounded-md bg-[#0a0512] py-2 flex flex-col items-center justify-center text-[8px] font-black text-[#ffd43b] uppercase tracking-widest leading-tight">
          <span>2</span>
          <span>4</span>
          <span>3</span>
          <span className="my-1 border-t border-amber-500/30 w-3" />
          <span className="text-[6px] text-white/70">L</span>
          <span className="text-[6px] text-white/70">I</span>
          <span className="text-[6px] text-white/70">N</span>
          <span className="text-[6px] text-white/70">H</span>
          <span className="text-[6px] text-white/70">A</span>
          <span className="text-[6px] text-white/70">S</span>
        </div>
      </div>
    </div>
  );
}

// Candle Cluster for Bottom Corners
export function MysticCandleCluster() {
  return (
    <div className="flex items-end gap-1 pointer-events-none drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]">
      <div className="w-2.5 h-6 bg-gradient-to-t from-amber-900 via-amber-700 to-amber-200 rounded-t-sm relative">
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-1.5 h-2.5 bg-yellow-300 rounded-full animate-pulse shadow-[0_0_6px_#F59E0B]" />
      </div>
      <div className="w-3.5 h-8 bg-gradient-to-t from-amber-900 via-amber-700 to-amber-200 rounded-t-sm relative">
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-2 h-3 bg-yellow-300 rounded-full animate-pulse shadow-[0_0_8px_#F59E0B]" />
      </div>
    </div>
  );
}

// Exact Symbol Renderer matching reference screenshot (Glowing Star WILD, Crystal Ball SCATTER, Alembic POTION, Balance SCALES, A, K, Q, J, 10, 9)
export function MysticSymbolArt({ symbol, isWinning = false }: { symbol: string; isWinning?: boolean }) {
  const glowClass = isWinning ? 'drop-shadow-[0_0_18px_rgba(250,204,21,0.95)] scale-110' : 'drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]';

  switch (symbol) {
    case 'WILD':
      return (
        <div className={`relative w-full h-full flex flex-col items-center justify-center p-0.5 ${glowClass}`}>
          <div className="w-[94%] h-[74%] flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(250,204,21,0.9)]">
              <polygon points="50,8 62,38 93,42 69,64 76,94 50,78 24,94 31,64 7,42 38,38" fill="#FACC15" stroke="#FEF08A" strokeWidth="3" />
            </svg>
          </div>
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-black bg-pink-500 px-2 py-0.5 rounded shadow-md -mt-1 leading-none">
            WILD
          </span>
        </div>
      );

    case 'SCATTER':
      return (
        <div className={`relative w-full h-full flex flex-col items-center justify-center p-0.5 ${glowClass}`}>
          <div className="w-[94%] h-[74%] flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_14px_rgba(168,85,247,0.9)]">
              <circle cx="50" cy="40" r="32" fill="url(#crystalGrad)" stroke="#C084FC" strokeWidth="2.5" />
              <ellipse cx="50" cy="78" rx="24" ry="8" fill="#E2E8F0" />
              <defs>
                <radialGradient id="crystalGrad" cx="35%" cy="35%">
                  <stop offset="0%" stopColor="#E879F9" />
                  <stop offset="50%" stopColor="#7E22CE" />
                  <stop offset="100%" stopColor="#3B0764" />
                </radialGradient>
              </defs>
            </svg>
          </div>
          <span className="text-[8.5px] sm:text-[9.5px] font-black uppercase tracking-wider text-black bg-amber-400 px-2 py-0.5 rounded shadow-md -mt-1 leading-none">
            SCATTER
          </span>
        </div>
      );

    case 'POTION':
      return (
        <div className={`relative w-full h-full flex items-center justify-center p-0.5 ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[92%] h-[92%] drop-shadow-xl">
            <path d="M 44,18 L 56,18 L 56,34 C 68,42 74,54 74,70 C 74,84 63,92 50,92 C 37,92 26,84 26,70 C 26,54 32,42 44,34 Z" fill="#9333EA" stroke="#C084FC" strokeWidth="3" />
            <path d="M 43,14 L 57,14 L 57,19 L 43,19 Z" fill="#E2E8F0" />
            <circle cx="50" cy="64" r="10" fill="#FDE047" opacity="0.95" />
          </svg>
        </div>
      );

    case 'SCALES':
      return (
        <div className={`relative w-full h-full flex items-center justify-center p-0.5 ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[94%] h-[94%] drop-shadow-xl">
            <path d="M 50,12 L 50,80 M 24,24 L 76,24 M 20,24 L 14,48 L 32,48 Z M 80,24 L 68,48 L 86,48 Z" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="18" r="5.5" fill="#FACC15" />
            <path d="M 12,50 Q 23,64 34,50 Z" fill="#CA8A04" />
            <path d="M 66,50 Q 77,64 88,50 Z" fill="#CA8A04" />
          </svg>
        </div>
      );

    case 'A':
    case 'K':
    case 'Q':
    case 'J':
    case '10':
    case '9': {
      const color = 
        symbol === 'A' ? 'text-red-500' :
        symbol === 'K' ? 'text-orange-500' :
        symbol === 'Q' ? 'text-yellow-400' :
        symbol === 'J' ? 'text-cyan-400' :
        symbol === '10' ? 'text-emerald-400' : 'text-purple-400';

      const fontSize = symbol === '10' 
        ? 'text-4xl sm:text-5xl' 
        : 'text-5xl sm:text-6xl';

      return (
        <div className={`relative w-full h-full flex items-center justify-center p-0 ${glowClass}`}>
          <span className={`${fontSize} font-black font-display tracking-tight leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] ${color} select-none`}>
            {symbol}
          </span>
        </div>
      );
    }

    default:
      return <div className="text-white text-xs font-bold">{symbol}</div>;
  }
}
