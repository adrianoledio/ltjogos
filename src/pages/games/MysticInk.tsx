import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAudio } from '../../context/AudioContext';
import { db } from '../../data/db';
import { PrizeService } from '../../services/prizeService';
import { SlotService } from '../../services/slotService';
import {
  ArrowLeft, Info, Wallet, Coins, Zap, Minus, Plus, Play,
  RefreshCw, Volume2, VolumeX, Menu, X, LogOut, Star
} from 'lucide-react';
import { GameLoader } from '../../components/GameLoader';
import { ConfirmExitModal } from '../../components/ConfirmExitModal';
import { GameBackgroundStage, isImageBackground } from '../../components/GameBackgroundStage';
import { StandardGameHeader } from '../../components/games/StandardGameHeader';
import { triggerWinConfetti, triggerBigWinConfetti } from '../../lib/confetti';
import { CachedImage } from '../../components/common/CachedImage';
import { preloadAssets } from '../../lib/assetCache';
import {
  MYSTIC_TOP_HERO,
  MysticLTJogosLogo,
  MysticInkTitle,
  MysticMultiplierPlaque,
  MysticSidePlaque,
  MysticCandleCluster,
  MysticSymbolArt,
} from '../../components/games/MysticInkArtwork';

export const MYSTIC_INK_SALON_BG = '/assets/aistudio/718b8d40-b3e3-4abb-b1bb-183049810182_37ffb868.png';

const SYMBOLS_WEIGHTS = {
  '9': 25,
  '10': 25,
  'J': 20,
  'Q': 20,
  'K': 15,
  'A': 15,
  'TAROT': 12,
  'PENTAGRAM': 10,
  'MOON': 8,
  'CAT': 6,
  'POTION': 5,
  'WILD': 4,
  'SCATTER': 3
};

const WEIGHTED_SYMBOLS: string[] = [];
Object.entries(SYMBOLS_WEIGHTS).forEach(([symbol, weight]) => {
  for (let i = 0; i < weight; i++) {
    WEIGHTED_SYMBOLS.push(symbol);
  }
});

const SYMBOL_ASSETS: Record<string, string> = {};

const renderSymbol = (symbol: string, isWinning: boolean = false, isWildTattoo: boolean = false) => {
  if (!isWildTattoo) {
    return <MysticSymbolArt symbol={symbol} isWinning={isWinning} />;
  }

  const containerClass = `flex flex-col items-center justify-center w-full h-full p-1 transition-all duration-500 ${isWinning ? 'scale-110' : ''}`;
  
  if (isWildTattoo) {
    // Render symbols in Japanese/Yakuza Tattoo style matching Yakuza Honor screenshot
    const glowClass = isWinning ? 'drop-shadow-[0_0_12px_rgba(234,179,8,0.8)] brightness-125' : 'drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]';
    
    switch (symbol) {
      case 'WILD':
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            {/* Golden Crossed Pistols with WILD tag */}
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <defs>
                <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF2A3" />
                  <stop offset="50%" stopColor="#DAA520" />
                  <stop offset="100%" stopColor="#8B6508" />
                </linearGradient>
                <linearGradient id="wildGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FF80BF" />
                  <stop offset="100%" stopColor="#E11D48" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="32" fill="rgba(234,179,8,0.15)" filter="blur(8px)" />
              
              {/* Left Gun */}
              <g transform="translate(50,50) rotate(-35) translate(-50,-50)">
                <path d="M 25,42 h 40 v 10 H 25 Z" fill="url(#goldGrad)" stroke="#1e1b4b" strokeWidth="1.5" />
                <path d="M 55,52 v 18 c 0,2 -2,4 -4,4 h -8 v -10 Z" fill="url(#goldGrad)" stroke="#1e1b4b" strokeWidth="1.5" />
                <rect x="42" y="47" width="10" height="5" rx="1" fill="#1e1b4b" />
                <circle cx="28" cy="45" r="2" fill="#fff" />
              </g>

              {/* Right Gun */}
              <g transform="translate(50,50) scale(-1, 1) rotate(-35) translate(-50,-50)">
                <path d="M 25,42 h 40 v 10 H 25 Z" fill="url(#goldGrad)" stroke="#1e1b4b" strokeWidth="1.5" />
                <path d="M 55,52 v 18 c 0,2 -2,4 -4,4 h -8 v -10 Z" fill="url(#goldGrad)" stroke="#1e1b4b" strokeWidth="1.5" />
                <rect x="42" y="47" width="10" height="5" rx="1" fill="#1e1b4b" />
                <circle cx="28" cy="45" r="2" fill="#fff" />
              </g>

              {/* Glowing WILD Badge */}
              <rect x="15" y="66" width="70" height="20" rx="6" fill="#1e1b4b" stroke="#FF007F" strokeWidth="2" filter="drop-shadow(0 0 4px rgba(255,0,127,0.5))" />
              <text x="50" y="81" textAnchor="middle" fill="url(#wildGrad)" fontSize="14" fontWeight="900" fontStyle="italic" letterSpacing="2">WILD</text>
            </svg>
          </div>
        );

      case 'SCATTER':
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            {/* Oni Mask */}
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <defs>
                <linearGradient id="oniGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#9333EA" />
                  <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>
                <linearGradient id="goldAccent" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FDE047" />
                  <stop offset="100%" stopColor="#CA8A04" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(220,38,38,0.4)" strokeWidth="3" />
              <circle cx="50" cy="50" r="38" fill="#180c24" />
              
              {/* Oni Horns */}
              <path d="M 28,30 C 22,20 15,22 18,10 C 25,12 32,18 34,26 Z" fill="url(#goldAccent)" stroke="#180c24" strokeWidth="1" />
              <path d="M 72,30 C 78,20 85,22 82,10 C 75,12 68,18 66,26 Z" fill="url(#goldAccent)" stroke="#180c24" strokeWidth="1" />
              
              {/* Oni Face */}
              <path d="M 30,30 C 30,30 25,48 28,68 C 30,80 70,80 72,68 C 75,48 70,30 70,30 Z" fill="url(#oniGrad)" stroke="#180c24" strokeWidth="1.5" />
              
              {/* Eyebrows & Eyes */}
              <path d="M 34,38 L 46,42 M 66,38 L 54,42" stroke="url(#goldAccent)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="39" cy="46" r="4" fill="#FDE047" />
              <circle cx="39" cy="46" r="1.5" fill="#DC2626" />
              <circle cx="61" cy="46" r="4" fill="#FDE047" />
              <circle cx="61" cy="46" r="1.5" fill="#DC2626" />
              
              {/* Fangs & Mouth */}
              <path d="M 40,64 Q 50,58 60,64" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <path d="M 37,62 L 39,68 L 42,62 Z M 63,62 L 61,68 L 58,62 Z" fill="#fff" />
              
              {/* SCATTER text */}
              <rect x="20" y="75" width="60" height="14" rx="4" fill="#E11D48" stroke="#FFF" strokeWidth="1" />
              <text x="50" y="85" textAnchor="middle" fill="#FFF" fontSize="7" fontWeight="900" letterSpacing="1">SCATTER</text>
            </svg>
          </div>
        );

      case 'POTION': // Tattooed Katana Sword
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <circle cx="50" cy="50" r="38" fill="rgba(127,29,29,0.3)" />
              {/* Katana blade */}
              <path d="M 15,85 L 75,25 Q 78,22 80,25 L 82,27 Q 79,30 75,33 L 15,85 Z" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.5" />
              <path d="M 15,85 L 75,25" stroke="#94A3B8" strokeWidth="1" />
              {/* Blood splash on blade */}
              <path d="M 60,35 Q 65,33 62,38 Q 66,35 68,40 Q 72,36 71,43 Z" fill="#EF4444" />
              
              {/* Guard (Tsuba) */}
              <ellipse cx="22" cy="78" rx="8" ry="5" transform="rotate(-45 22 78)" fill="#CA8A04" stroke="#0F172A" strokeWidth="1.5" />
              
              {/* Hilt (Tsuka) */}
              <path d="M 22,78 L 10,90 L 6,86 L 18,74 Z" fill="#7F1D1D" stroke="#0F172A" strokeWidth="1.5" />
              <path d="M 22,78 L 10,90" stroke="#CA8A04" strokeWidth="1.5" strokeDasharray="3 3" />
            </svg>
          </div>
        );

      case 'SCALES': // Sake Ceramic Bottle & Cup
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <circle cx="50" cy="50" r="38" fill="rgba(30,58,138,0.2)" />
              {/* Sake Bottle */}
              <path d="M 45,25 C 45,20 55,20 55,25 C 55,30 40,40 40,55 C 40,75 60,75 60,55 C 60,40 45,30 45,25 Z" fill="#1E3A8A" stroke="#3B82F6" strokeWidth="2" />
              <path d="M 47,20 L 53,20" stroke="#FFF" strokeWidth="1.5" />
              {/* Golden Japanese wave painting */}
              <path d="M 42,60 Q 50,55 58,60 M 42,64 Q 50,59 58,64" stroke="#FDE047" strokeWidth="1.5" fill="none" />
              
              {/* Small Sake Cup */}
              <path d="M 62,65 L 72,65 L 75,75 L 59,75 Z" fill="#1E40AF" stroke="#3B82F6" strokeWidth="1.5" />
              <ellipse cx="67" cy="65" rx="5" ry="2" fill="#DBEAFE" />
            </svg>
          </div>
        );

      case 'A': // Kanji 仁 (Benevolence)
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <circle cx="50" cy="50" r="38" fill="#2d1d36" stroke="#4F46E5" strokeWidth="2.5" />
              <circle cx="50" cy="50" r="33" fill="#1d0d26" stroke="#4F46E5" strokeWidth="1" strokeDasharray="4 2" />
              <text x="51" y="61" textAnchor="middle" fill="#C084FC" fontSize="34" fontWeight="900" fontFamily="sans-serif">仁</text>
            </svg>
          </div>
        );

      case 'K': // Kanji 極 (Extreme)
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <circle cx="50" cy="50" r="38" fill="#3b2d12" stroke="#D97706" strokeWidth="2.5" />
              <circle cx="50" cy="50" r="33" fill="#291d08" stroke="#D97706" strokeWidth="1" strokeDasharray="4 2" />
              <text x="51" y="61" textAnchor="middle" fill="#FBBF24" fontSize="34" fontWeight="900" fontFamily="sans-serif">極</text>
            </svg>
          </div>
        );

      case 'Q': // Kanji 忠 (Loyalty)
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <circle cx="50" cy="50" r="38" fill="#3b1a1a" stroke="#DC2626" strokeWidth="2.5" />
              <circle cx="50" cy="50" r="33" fill="#290a0a" stroke="#DC2626" strokeWidth="1" strokeDasharray="4 2" />
              <text x="51" y="61" textAnchor="middle" fill="#F87171" fontSize="34" fontWeight="900" fontFamily="sans-serif">忠</text>
            </svg>
          </div>
        );

      case 'J': // Kanji 道 (Way)
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <circle cx="50" cy="50" r="38" fill="#1a2e3b" stroke="#2563EB" strokeWidth="2.5" />
              <circle cx="50" cy="50" r="33" fill="#0a1a29" stroke="#2563EB" strokeWidth="1" strokeDasharray="4 2" />
              <text x="51" y="61" textAnchor="middle" fill="#60A5FA" fontSize="34" fontWeight="900" fontFamily="sans-serif">道</text>
            </svg>
          </div>
        );

      case '10': // Kanji 義 (Righteousness)
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <circle cx="50" cy="50" r="38" fill="#132f22" stroke="#059669" strokeWidth="2.5" />
              <circle cx="50" cy="50" r="33" fill="#081f13" stroke="#059669" strokeWidth="1" strokeDasharray="4 2" />
              <text x="51" y="61" textAnchor="middle" fill="#34D399" fontSize="34" fontWeight="900" fontFamily="sans-serif">義</text>
            </svg>
          </div>
        );

      case '9': // Kanji 名 (Honor)
        return (
          <div className={`${containerClass} ${glowClass} relative w-full h-full flex items-center justify-center`}>
            <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
              <circle cx="50" cy="50" r="38" fill="#351a2e" stroke="#DB2777" strokeWidth="2.5" />
              <circle cx="50" cy="50" r="33" fill="#200a1a" stroke="#DB2777" strokeWidth="1" strokeDasharray="4 2" />
              <text x="51" y="61" textAnchor="middle" fill="#F472B6" fontSize="34" fontWeight="900" fontFamily="sans-serif">名</text>
            </svg>
          </div>
        );

      default:
        return <div className="text-white text-lg font-bold">{symbol}</div>;
    }
  }

  // Mystic Ink default render
  const imgClass = `w-[85%] h-[85%] object-contain drop-shadow-2xl transition-all duration-500 ${isWinning ? 'brightness-125 drop-shadow-[0_0_15px_rgba(255,204,0,0.8)]' : ''}`;
  const isLetter = ['A', 'K', 'Q', 'J', '10', '9'].includes(symbol);

  return (
    <div className={containerClass}>
      <div className="relative w-full h-full flex items-center justify-center">
        {isWinning && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.2, opacity: 1 }}
            transition={{ repeat: Infinity, duration: 1, repeatType: 'reverse' }}
            className="absolute inset-0 bg-brand-primary/20 blur-xl rounded-full"
          />
        )}
        {isLetter ? (
          <div className="relative flex items-center justify-center w-full h-full">
             <CachedImage src={SYMBOL_ASSETS[symbol]} alt={symbol} className="absolute inset-0 w-full h-full opacity-20 blur-sm" />
             <span className={`text-3xl sm:text-5xl font-black font-display tracking-tighter drop-shadow-lg ${
               symbol === 'A' ? 'text-red-500' :
               symbol === 'K' ? 'text-orange-500' :
               symbol === 'Q' ? 'text-yellow-500' :
               symbol === 'J' ? 'text-blue-500' :
               symbol === '10' ? 'text-emerald-500' : 'text-purple-500'
             }`}>
               {symbol}
             </span>
          </div>
        ) : (
          <CachedImage 
            src={SYMBOL_ASSETS[symbol]} 
            alt={symbol} 
            className={imgClass}
            referrerPolicy="no-referrer"
          />
        )}
        {(symbol === 'WILD' || symbol === 'SCATTER') && (
          <div className="absolute bottom-0 left-0 right-0 text-center">
            <span className={`text-[8px] sm:text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md ${
              symbol === 'WILD' ? 'bg-brand-secondary text-white shadow-[0_0_10px_rgba(255,0,127,0.5)]' : 'bg-brand-primary text-surface-dark shadow-[0_0_10px_rgba(255,204,0,0.5)]'
            }`}>
              {symbol}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

const getRandomMultiplier = () => {
  const rand = Math.random();
  if (rand < 0.50) return 2;
  if (rand < 0.75) return 3;
  if (rand < 0.85) return 4;
  if (rand < 0.92) return 5;
  if (rand < 0.96) return 10;
  if (rand < 0.98) return 20;
  if (rand < 0.995) return 50;
  return 100;
};

const COLS = 5;

const ReelColumn = ({
  spinning,
  symbols,
  colIndex,
  winningPositions,
  isTurbo,
  isWildTattoo
}: {
  key?: number | string;
  spinning: boolean;
  symbols: string[];
  colIndex: number;
  winningPositions: {r: number, c: number}[];
  isTurbo: boolean;
  isWildTattoo: boolean;
}) => {
  const [spinSymbols] = useState(() => 
    Array.from({ length: 12 }, () => WEIGHTED_SYMBOLS[Math.floor(Math.random() * WEIGHTED_SYMBOLS.length)])
  );

  const cellAspect = isWildTattoo ? 'aspect-square' : 'aspect-[4/5]';
  const gapClass = isWildTattoo ? 'gap-[1px]' : 'gap-0';

  return (
    <div className={`flex flex-col ${gapClass} h-full overflow-hidden relative backdrop-blur-sm ${isWildTattoo ? 'border-x border-white/5 bg-black/45' : 'border-r border-white/10 last:border-r-0 bg-black/20'}`}>
      {/* Invisible placeholder to maintain height */}
      <div className={`flex flex-col ${gapClass} w-full invisible`}>
        {symbols.map((sym, i) => (
          <div key={i} className={`${cellAspect} w-full`} />
        ))}
      </div>

      {spinning ? (
        <motion.div 
          className={`flex flex-col ${gapClass} absolute top-0 left-0 w-full`}
          animate={{ y: ["-66.6%", "0%"] }}
          transition={{ repeat: Infinity, duration: isTurbo ? 0.05 : 0.08, ease: "linear" }}
        >
          {[...spinSymbols, ...spinSymbols, ...spinSymbols].map((sym, i) => {
            return (
              <div key={i} className={`${cellAspect} flex items-center justify-center`}>
                <div className="w-full h-full flex items-center justify-center blur-[6px] opacity-40 scale-90">
                  {renderSymbol(sym, false, isWildTattoo)}
                </div>
              </div>
            );
          })}
        </motion.div>
      ) : (
        <motion.div 
          className={`flex flex-col ${gapClass} absolute top-0 left-0 w-full h-full`}
          initial={{ y: isTurbo ? "-3%" : "-8%" }}
          animate={{ y: "0%" }}
          transition={{ type: "spring", stiffness: 520, damping: 28, mass: 0.45 }}
        >
          {symbols.map((sym, rIndex) => {
            const isWinning = winningPositions.some(p => p.r === rIndex && p.c === colIndex);
            
            return (
              <div key={rIndex} className={`${cellAspect} flex items-center justify-center overflow-hidden relative transition-all duration-500 ${isWinning ? (isWildTattoo ? 'bg-amber-500/10 shadow-[inset_0_0_30px_rgba(245,158,11,0.35)] z-10' : 'bg-brand-primary/10 shadow-[inset_0_0_30px_rgba(255,204,0,0.2)] z-10') : ''}`}>
                <div className="w-full h-full flex items-center justify-center">
                  {renderSymbol(sym, isWinning, isWildTattoo)}
                </div>
                {isWinning && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                    className={`absolute inset-0 border-[3px] rounded-xl ${isWildTattoo ? 'border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.8),_inset_0_0_15px_rgba(245,158,11,0.5)]' : 'border-brand-primary/50 shadow-[0_0_10px_rgba(255,204,0,0.5)]'}`}
                  />
                )}
              </div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};

const BigWinModal = ({ amount, onComplete }: { amount: number, onComplete: () => void }) => {
  const [displayAmount, setDisplayAmount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 3000;
    const increment = amount / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= amount) {
        setDisplayAmount(amount);
        clearInterval(timer);
        setTimeout(onComplete, 2000);
      } else {
        setDisplayAmount(start);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [amount, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md"
    >
      <div className="relative flex flex-col items-center">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          className="relative z-10"
        >
          <h2 className="text-6xl sm:text-8xl font-black italic text-gradient tracking-tighter drop-shadow-[0_0_30px_rgba(255,204,0,0.8)] animate-bounce">
            BIG WIN!
          </h2>
        </motion.div>
        
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <p className="text-4xl sm:text-6xl font-black font-display text-white drop-shadow-lg">
            R$ {displayAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </motion.div>

        {/* Particles/Glow effect */}
        <div className="absolute inset-0 -z-10 bg-brand-primary/20 blur-[100px] rounded-full animate-pulse" />
      </div>
    </motion.div>
  );
};

const WinCelebration = ({ amount, onComplete }: { amount: number, onComplete: () => void }) => {
  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: -100 }}
      exit={{ scale: 1.5, opacity: 0, y: -200 }}
      className="absolute z-50 pointer-events-none"
    >
      <div className="flex flex-col items-center">
        <span className="text-4xl sm:text-6xl font-black italic text-brand-primary drop-shadow-[0_0_15px_rgba(255,204,0,0.8)]">
          +R$ {amount.toFixed(2)}
        </span>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-[10px] font-black uppercase tracking-[0.4em] text-white/50 mt-2"
        >
          Excelente!
        </motion.div>
      </div>
    </motion.div>
  );
};

export function MysticInk() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isWildTattoo = id === 'wild-tattoo' || window.location.pathname.includes('wild-tattoo');
  
  const { user, updateBalance } = useAuth();
  const { playSfx, playGameMusic, stopGameMusic, isMuted, toggleMute } = useAudio();
  
  const rowsCount = isWildTattoo ? 5 : 4;

  const [isGameLoaded, setIsGameLoaded] = useState(false);
  const [gameConfig, setGameConfig] = useState<any>(null);
  const [bet, setBet] = useState(0.5);
  const [grid, setGrid] = useState<string[][]>(() => {
    const isTattoo = window.location.pathname.includes('wild-tattoo') || id === 'wild-tattoo';
    if (isTattoo) {
      return [
        ['POTION', 'SCALES', 'A', 'SCALES', 'K'],
        ['SCATTER', 'SCATTER', 'K', 'SCALES', 'K'],
        ['SCALES', 'A', 'A', 'WILD', 'SCALES'],
        ['K', 'K', 'SCATTER', 'K', 'K'],
        ['K', 'SCATTER', 'POTION', 'POTION', 'A']
      ];
    }
    return [
      ['K', 'SCALES', 'POTION', 'K', 'J'],
      ['9', '10', 'WILD', 'A', 'SCALES'],
      ['POTION', 'WILD', 'SCATTER', 'POTION', 'WILD'],
      ['10', 'K', '10', 'POTION', '10']
    ];
  });
  const [topMultipliers, setTopMultipliers] = useState<number[]>([2, 3, 5, 2, 4]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [lockedCols, setLockedCols] = useState<boolean[]>([true, true, true, true, true]);
  const [lockedMults, setLockedMults] = useState<boolean[]>([true, true, true, true, true]);
  const [winAmount, setWinAmount] = useState(0);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showBigWin, setShowBigWin] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [winningPositions, setWinningPositions] = useState<{r: number, c: number}[]>([]);
  const [winningMults, setWinningMults] = useState<number[]>([]);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isTurbo, setIsTurbo] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [isShaking, setIsShaking] = useState(false);

  // Free Spins State
  const [freeSpins, setFreeSpins] = useState(0);
  const [freeSpinMultiplier, setFreeSpinMultiplier] = useState(1);
  const [totalFreeSpinWin, setTotalFreeSpinWin] = useState(0);
  const [targetPrize, setTargetPrize] = useState(0);
  const [showBuyFeatureModal, setShowBuyFeatureModal] = useState(false);

  useEffect(() => {
    const fetchConfig = async () => {
      const config = await db.getGame(isWildTattoo ? 'wild-tattoo' : 'mystic-ink');
      const themeName = isWildTattoo ? 'wild-tattoo' : 'mystic-ink';
      if (config) {
        setGameConfig(config);
        setBet(config.minBet);
        if (config.bgMusic) {
          playGameMusic(config.bgMusic);
        }
      }
      // Preload symbol images into persistent cache
      preloadAssets(Object.values(SYMBOL_ASSETS), 'image').catch(() => {});
    };
    fetchConfig();
    
    const updateTime = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      const secs = now.getSeconds().toString().padStart(2, '0');
      setCurrentTime(isWildTattoo ? `${hrs}:${mins}:${secs}` : `${hrs}:${mins}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    
    return () => {
      stopGameMusic();
      clearInterval(timer);
    };
  }, []);

  const generateGrid = (target: number) => {
    if (target >= 150) {
      const highSymbols = ['POTION', 'SCALES'];
      const targetSymbol = highSymbols[Math.floor(Math.random() * highSymbols.length)];
      const grid = Array.from({ length: rowsCount }, () =>
        Array.from({ length: COLS }, () => WEIGHTED_SYMBOLS[Math.floor(Math.random() * WEIGHTED_SYMBOLS.length)])
      );
      for (let c = 0; c < COLS; c++) {
        const r = Math.floor(Math.random() * rowsCount);
        grid[r][c] = targetSymbol;
      }
      return grid;
    } 
    else if (target >= 50) {
      const mediumSymbols = ['A', 'K', 'Q', 'J'];
      const targetSymbol = mediumSymbols[Math.floor(Math.random() * mediumSymbols.length)];
      const matchCount = Math.floor(Math.random() * 2) + 3;
      const grid = Array.from({ length: rowsCount }, () =>
        Array.from({ length: COLS }, () => WEIGHTED_SYMBOLS[Math.floor(Math.random() * WEIGHTED_SYMBOLS.length)])
      );
      for (let c = 0; c < matchCount; c++) {
        const r = Math.floor(Math.random() * rowsCount);
        grid[r][c] = targetSymbol;
      }
      if (matchCount < COLS) {
        for (let r = 0; r < rowsCount; r++) {
          if (grid[r][matchCount] === targetSymbol || grid[r][matchCount] === 'WILD') {
            grid[r][matchCount] = '9';
          }
        }
      }
      return grid;
    }
    else {
      const grid = Array.from({ length: rowsCount }, () =>
        Array.from({ length: COLS }, () => WEIGHTED_SYMBOLS[Math.floor(Math.random() * WEIGHTED_SYMBOLS.length)])
      );
      const firstColSymbols = new Set(grid.map(row => row[0]));
      for (let r = 0; r < rowsCount; r++) {
        const sym = grid[r][2];
        if (firstColSymbols.has(sym) || sym === 'WILD') {
          grid[r][2] = '9';
        }
      }
      if (target > 0 && Math.random() < 0.5) {
        grid[0][0] = '10';
        grid[0][1] = '10';
        grid[0][2] = '10';
      }
      return grid;
    }
  };

  const spin = async () => {
    if (isSpinning) return;
    if (freeSpins === 0 && (!user || user.balance < bet)) return;

    // 0ms Instant visual & audio response
    setIsSpinning(true);
    setWinAmount(0);
    setShowWinModal(false);
    setShowBigWin(false);
    setLockedCols([false, false, false, false, false]);
    setLockedMults([false, false, false, false, false]);
    setWinningPositions([]);
    setWinningMults([]);
    setIsShaking(false);
    playSfx('spin');
    
    // Background balance debit
    const balancePromise = freeSpins === 0
      ? updateBalance(-bet, 'bet', isWildTattoo ? 'wild-tattoo' : 'mystic-ink', { bet })
      : Promise.resolve();

    // Start background outcome calculation immediately
    const spinOutcomePromise = SlotService.requestSpin({
      userId: user?.id,
      gameId: isWildTattoo ? 'wild-tattoo' : 'mystic-ink',
      bet,
      freeSpins,
      freeSpinMultiplier,
      isWildTattoo,
    });

    let currentMultipliers = [...topMultipliers];
    const multInterval = setInterval(() => {
      const next = [...currentMultipliers];
      for (let i = 0; i < 5; i++) {
        next[i] = getRandomMultiplier();
      }
      currentMultipliers = next;
      setTopMultipliers(next);
    }, 50);

    const [outcome] = await Promise.all([spinOutcomePromise, balancePromise]);
    clearInterval(multInterval);

    const finalGrid = outcome.finalGrid;
    const finalTopMults = outcome.topMultipliers || currentMultipliers;
    setGrid(finalGrid);
    setTopMultipliers(finalTopMults);

    const stepDelay = isTurbo ? 25 : 45;
    let currentLockedCols = [false, false, false, false, false];
    let currentLockedMults = [false, false, false, false, false];

    for (let c = 0; c < 5; c++) {
      await new Promise(r => setTimeout(r, stepDelay));
      currentLockedCols[c] = true;
      setLockedCols([...currentLockedCols]);
      playSfx('click');
    }

    for (let m = 0; m < 5; m++) {
      await new Promise(r => setTimeout(r, stepDelay));
      currentLockedMults[m] = true;
      setLockedMults([...currentLockedMults]);
      playSfx('click');
    }

    const totalWin = outcome.totalWin || 0;
    const winningPositions = outcome.winningPositions || [];
    const winningMults = outcome.winningMults || [];
    const wonFreeSpins = outcome.wonFreeSpins || false;

    if (wonFreeSpins) {
      playSfx('win');
    }

    if (totalWin > 0) {
      setWinningPositions(winningPositions);
      setWinningMults(winningMults);
      setWinAmount(totalWin);

      if (totalWin >= bet * 20) {
        setShowBigWin(true);
        setIsShaking(true);
        triggerBigWinConfetti();
      } else if (totalWin > bet) {
        setShowWinModal(true);
        triggerWinConfetti(totalWin, bet);
      }

      if (user) {
        await updateBalance(totalWin, 'win', isWildTattoo ? 'wild-tattoo' : 'mystic-ink', {
          winningPositions,
          winningMults,
        });
        await PrizeService.commitPrize(user.id, totalWin);
      }
      playSfx('win');
      if (freeSpins > 0) {
        setTotalFreeSpinWin(prev => prev + totalWin);
      }
    }

    if (freeSpins > 0) {
      setFreeSpins(prev => prev - 1 + (wonFreeSpins ? 10 : 0));
      setFreeSpinMultiplier(prev => prev + 1);
    } else if (wonFreeSpins) {
      setFreeSpins(10);
      setFreeSpinMultiplier(1);
      setTotalFreeSpinWin(0);
    }

    setIsSpinning(false);
  };

  const buyFreeSpins = async () => {
    const cost = bet * 50;
    if (user && user.balance >= cost) {
      setShowBuyFeatureModal(false);
      await updateBalance(-cost, 'bet', isWildTattoo ? 'wild-tattoo' : 'mystic-ink', { isBuyFeature: true, cost });
      setFreeSpins(10);
      setFreeSpinMultiplier(1);
      setTotalFreeSpinWin(0);
      playSfx('win');
      setTimeout(spin, 500);
    }
  };

  useEffect(() => {
    if (showWinModal) {
      const timer = setTimeout(() => {
        setShowWinModal(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showWinModal]);

  useEffect(() => {
    if (!isSpinning) {
      if (freeSpins > 0) {
        const timer = setTimeout(spin, isTurbo ? 400 : 1200);
        return () => clearTimeout(timer);
      } else if (autoPlay && user && user.balance >= bet) {
        const timer = setTimeout(spin, isTurbo ? 350 : 800);
        return () => clearTimeout(timer);
      } else if (autoPlay && user && user.balance < bet) {
        setAutoPlay(false);
      }
    }
  }, [autoPlay, isSpinning, user, bet, freeSpins, isTurbo]);

  if (!gameConfig?.active) {
    return <div className="text-center mt-20 text-red-500 font-bold text-sm">Jogo Indisponível</div>;
  }

  const defaultSalonBg = isWildTattoo
    ? '/assets/aistudio/wild-tattoo_9f45522e.jpg'
    : MYSTIC_INK_SALON_BG;

  const currentSalonBg =
    !isWildTattoo && (!gameConfig?.bgPage || gameConfig.bgPage === '/assets/aistudio/mystik-ink_eeb7e131.jpg')
      ? MYSTIC_INK_SALON_BG
      : (gameConfig?.bgPage || defaultSalonBg);

  const defaultMachineBg = isWildTattoo
    ? '/assets/aistudio/wild-tattoo_9f45522e.jpg'
    : (MYSTIC_TOP_HERO || '/assets/aistudio/mystic_ink_top_hero_sorceress_1796946139768.jpg');

  return (
    <>
      <style>{`
        @media (max-height: 850px) {
          .game-board-container {
            max-width: 440px !important;
            gap: 0.375rem !important;
          }
        }
        @media (max-height: 750px) {
          .game-board-container {
            max-width: 390px !important;
            gap: 0.25rem !important;
          }
          .game-board-container .glass-panel,
          .game-board-container .glass-card {
            padding: 0.25rem !important;
          }
        }
        @media (max-height: 680px) {
          .game-board-container {
            max-width: 350px !important;
            gap: 0.25rem !important;
          }
        }
      `}</style>
      <GameBackgroundStage
        salonBg={currentSalonBg}
        fallbackSalonBg={defaultSalonBg}
        machineBg={isWildTattoo ? undefined : (isImageBackground(gameConfig?.bgContainer) ? gameConfig.bgContainer : undefined)}
        fallbackMachineBg={defaultMachineBg}
        machineScrimClass="bg-gradient-to-b from-black/25 via-black/15 to-black/55"
        machineBaseClass={isWildTattoo ? 'bg-gradient-to-b from-[#1a0709]/95 via-[#0b0304]/95 to-[#140608]/95' : 'bg-surface-dark/95'}
        maxWidthClass={isWildTattoo ? "max-w-[460px]" : "max-w-[470px]"}
        className="font-sans"
        overlays={
          <>
            {!isGameLoaded && (
              <GameLoader 
                onComplete={() => setIsGameLoaded(true)} 
                gameName={isWildTattoo ? "WILD TATTOO" : "MYSTIC INK"} 
                backgroundImage={currentSalonBg} 
              />
            )}
            <AnimatePresence>
              {showBigWin && <BigWinModal amount={winAmount} onComplete={() => setShowBigWin(false)} />}
            </AnimatePresence>

            {/* Info Modal */}
            <AnimatePresence>
              {showInfoModal && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm"
                  onClick={() => setShowInfoModal(false)}
                >
                  <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="bg-[#1a2456] border-2 border-[#B8860B] rounded-xl p-6 max-w-md w-full shadow-[0_0_30px_rgba(218,165,32,0.3)] max-h-[80vh] overflow-y-auto"
                    onClick={e => e.stopPropagation()}
                  >
                    <h2 className="text-2xl font-serif font-bold text-[#DAA520] mb-4 text-center border-b border-[#B8860B]/30 pb-2">Regras e Pagamentos</h2>
                    
                    <div className="space-y-6 text-sm text-white/90">
                      <section>
                        <h3 className="text-lg font-bold text-[#f472b6] mb-2">1024 Formas de Ganhar</h3>
                        <p className="mb-2">Os ganhos são pagos para símbolos adjacentes da esquerda para a direita, começando pelo rolo mais à esquerda.</p>
                        <p>O prêmio é multiplicado pelo valor da aposta, pelo número de formas vencedoras e pelos multiplicadores do topo.</p>
                      </section>

                      <section>
                        <h3 className="text-lg font-bold text-[#f472b6] mb-2">Multiplicadores do Topo</h3>
                        <p>A cada giro, multiplicadores aleatórios deslizam no rolo superior. Se uma coluna participar de uma vitória, o multiplicador acima dela será somado e aplicado ao prêmio final!</p>
                      </section>

                      <section>
                        <h3 className="text-lg font-bold text-[#f472b6] mb-2">Rodadas Grátis</h3>
                        <p>Consiga 3 ou mais símbolos SCATTER em qualquer lugar para ativar 10 Rodadas Grátis.</p>
                        <p>Durante as Rodadas Grátis, um multiplicador global crescente é aplicado a todas as vitórias, aumentando a cada rodada!</p>
                      </section>

                      <section>
                        <h3 className="text-lg font-bold text-[#f472b6] mb-3">Tabela de Pagamentos (Multiplicadores Base)</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-[#0a0514] p-3 rounded-lg border border-[#B8860B]/20">
                            <div className="flex justify-center mb-2">{renderSymbol('POTION')}</div>
                            <div className="text-center text-xs space-y-1">
                              <p>5x = 5.0</p>
                              <p>4x = 2.5</p>
                              <p>3x = 1.0</p>
                            </div>
                          </div>
                          <div className="bg-[#0a0514] p-3 rounded-lg border border-[#B8860B]/20">
                            <div className="flex justify-center mb-2">{renderSymbol('SCALES')}</div>
                            <div className="text-center text-xs space-y-1">
                              <p>5x = 4.0</p>
                              <p>4x = 2.0</p>
                              <p>3x = 0.8</p>
                            </div>
                          </div>
                          <div className="bg-[#0a0514] p-3 rounded-lg border border-[#B8860B]/20">
                            <div className="flex justify-center mb-2">{renderSymbol('A')}</div>
                            <div className="text-center text-xs space-y-1">
                              <p>5x = 3.0</p>
                              <p>4x = 1.5</p>
                              <p>3x = 0.5</p>
                            </div>
                          </div>
                          <div className="bg-[#0a0514] p-3 rounded-lg border border-[#B8860B]/20">
                            <div className="flex justify-center mb-2">{renderSymbol('K')}</div>
                            <div className="text-center text-xs space-y-1">
                              <p>5x = 2.5</p>
                              <p>4x = 1.2</p>
                              <p>3x = 0.4</p>
                            </div>
                          </div>
                          <div className="bg-[#0a0514] p-3 rounded-lg border border-[#B8860B]/20">
                            <div className="flex justify-center mb-2">{renderSymbol('Q')}</div>
                            <div className="text-center text-xs space-y-1">
                              <p>5x = 2.0</p>
                              <p>4x = 1.0</p>
                              <p>3x = 0.3</p>
                            </div>
                          </div>
                          <div className="bg-[#0a0514] p-3 rounded-lg border border-[#B8860B]/20">
                            <div className="flex justify-center mb-2">{renderSymbol('J')}</div>
                            <div className="text-center text-xs space-y-1">
                              <p>5x = 1.5</p>
                              <p>4x = 0.8</p>
                              <p>3x = 0.2</p>
                            </div>
                          </div>
                          <div className="bg-[#0a0514] p-3 rounded-lg border border-[#B8860B]/20">
                            <div className="flex justify-center mb-2">{renderSymbol('10')}</div>
                            <div className="text-center text-xs space-y-1">
                              <p>5x = 1.0</p>
                              <p>4x = 0.5</p>
                              <p>3x = 0.1</p>
                            </div>
                          </div>
                          <div className="bg-[#0a0514] p-3 rounded-lg border border-[#B8860B]/20">
                            <div className="flex justify-center mb-2">{renderSymbol('9')}</div>
                            <div className="text-center text-xs space-y-1">
                              <p>5x = 1.0</p>
                              <p>4x = 0.5</p>
                              <p>3x = 0.1</p>
                            </div>
                          </div>
                        </div>
                      </section>

                      <section className="bg-[#0a0514] p-4 rounded-lg border border-[#B8860B]/20">
                        <div className="flex items-center gap-4 mb-2">
                          <div className="w-16 h-16 shrink-0">{renderSymbol('WILD')}</div>
                          <div>
                            <h4 className="font-bold text-[#DAA520]">Símbolo WILD</h4>
                            <p className="text-xs">Substitui todos os símbolos, exceto SCATTER.</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-4">
                          <div className="w-16 h-16 shrink-0">{renderSymbol('SCATTER')}</div>
                          <div>
                            <h4 className="font-bold text-[#DAA520]">Símbolo SCATTER</h4>
                            <p className="text-xs">3 ou mais ativam as Rodadas Grátis.</p>
                          </div>
                        </div>
                      </section>
                    </div>

                    <button 
                      onClick={() => setShowInfoModal(false)}
                      className="mt-6 w-full py-3 bg-gradient-to-r from-[#B8860B] to-[#DAA520] text-black font-bold rounded-lg shadow-lg hover:brightness-110 transition-all"
                    >
                      ENTENDI
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Buy Feature Modal */}
            <AnimatePresence>
              {showBuyFeatureModal && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/85 z-[110] flex items-center justify-center p-4 backdrop-blur-md"
                  onClick={() => setShowBuyFeatureModal(false)}
                >
                  <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="bg-[#1f090b] border-2 border-amber-500/40 rounded-2xl p-6 max-w-sm w-full shadow-[0_0_35px_rgba(245,158,11,0.25)] text-center relative overflow-hidden"
                    onClick={e => e.stopPropagation()}
                  >
                    {/* Decorative Japanese dragon pattern / lantern overlay */}
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600" />
                    
                    <h2 className="text-xl font-black uppercase tracking-widest text-amber-400 mb-2 mt-2">
                      Comprar Funcionalidade
                    </h2>
                    
                    <p className="text-xs text-white/70 mb-5 leading-relaxed">
                      Adquira <span className="text-amber-400 font-bold">10 Rodadas Grátis</span> com multiplicadores globais que aumentam a cada rodada!
                    </p>

                    <div className="bg-black/45 border border-amber-950/50 p-4 rounded-xl mb-6">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-amber-500/60 block mb-1">Preço Total</span>
                      <span className="text-2xl font-black text-amber-400">
                        R$ {(bet * 50).toFixed(2)}
                      </span>
                      <span className="text-[10px] text-white/40 block mt-1">(50x o valor da aposta de R$ {bet.toFixed(2)})</span>
                    </div>

                    <div className="flex gap-3">
                      <button 
                        onClick={() => setShowBuyFeatureModal(false)}
                        className="flex-1 py-3 bg-white/5 hover:bg-white/10 active:scale-95 text-white/80 font-bold rounded-xl transition-all border border-white/5"
                      >
                        VOLTAR
                      </button>
                      {user && user.balance >= (bet * 50) ? (
                        <button 
                          onClick={buyFreeSpins}
                          className="flex-1 py-3 bg-gradient-to-b from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 active:scale-95 text-black font-black uppercase tracking-wider rounded-xl shadow-lg shadow-amber-900/20 transition-all"
                        >
                          CONFIRMAR
                        </button>
                      ) : (
                        <button 
                          disabled
                          className="flex-1 py-3 bg-white/5 text-red-500/50 border border-red-950/30 font-black uppercase tracking-wider rounded-xl cursor-not-allowed"
                        >
                          SALDO INSuf.
                        </button>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <ConfirmExitModal
              isOpen={showExitModal}
              isSpinning={isSpinning || freeSpins > 0}
              onConfirm={() => window.location.href = '/app'}
              onCancel={() => setShowExitModal(false)}
            />
          </>
        }
      >
        
        {/* Top Header padronizado para todos os jogos */}
        <StandardGameHeader
          onExit={() => setShowExitModal(true)}
          onInfo={() => setShowInfoModal(true)}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          currentTime={currentTime}
          gameTitle={isWildTattoo ? "Wild Tattoo" : undefined}
        />

        {/* Arched Title (Only for Mystic Ink) */}
        {!isWildTattoo && (
          <div className="relative z-30 pt-0.5 pb-0.5 px-2.5 flex items-center justify-center shrink-0">
            <MysticInkTitle />
          </div>
        )}

        {/* Main Game Area */}
        <motion.div 
          animate={{
            backgroundColor: freeSpins > 0 ? (isWildTattoo ? 'rgba(245, 158, 11, 0.05)' : 'rgba(147, 51, 234, 0.05)') : 'rgba(0,0,0,0)',
            x: isShaking ? [-2, 2, -2, 2, 0] : 0,
            y: isShaking ? [-2, 2, -2, 2, 0] : 0
          }}
          transition={{ 
            backgroundColor: { duration: 1 },
            x: { repeat: Infinity, duration: 0.1 },
            y: { repeat: Infinity, duration: 0.1 }
          }}
          className="flex-1 flex flex-col items-center justify-center px-1 sm:px-2 relative overflow-hidden py-0"
        >
          {/* Background Glows */}
          <div className={`absolute top-1/4 -left-20 w-64 h-64 blur-[100px] rounded-full animate-pulse transition-colors duration-1000 ${freeSpins > 0 ? 'bg-purple-600/20' : 'bg-cyan-600/15'}`} />
          <div className={`absolute bottom-1/4 -right-20 w-64 h-64 blur-[100px] rounded-full animate-pulse-slow transition-colors duration-1000 ${freeSpins > 0 ? 'bg-amber-600/20' : 'bg-purple-600/15'}`} />

          <div className="w-full max-w-[460px] px-0.5 sm:px-1 flex flex-col gap-1 relative z-10 game-board-container h-full max-h-[460px] justify-center mx-auto">
            
            {/* Free Spins Indicator */}
            <AnimatePresence>
              {freeSpins > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="absolute -top-8 left-0 right-0 flex justify-center z-40"
                >
                  <div className="px-5 py-0.5 rounded-full shadow-lg border border-purple-400/40 bg-gradient-to-r from-purple-900 to-indigo-900">
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-300">
                      Rodadas Grátis: {freeSpins} · x{freeSpinMultiplier}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reels Frame with Top Multipliers and Bottom Banner */}
            <div className="relative w-full flex items-center justify-center h-full">
              <div className="relative w-full h-full p-1.5 rounded-[1.4rem] bg-gradient-to-b from-[#fff5b8] via-[#e2a919] to-[#875804] shadow-[0_0_28px_rgba(218,165,32,0.35)] flex flex-col">
                
                {/* Integrated Top Multiplier Row (Only for Mystic Ink) */}
                {!isWildTattoo && (
                  <div className="grid grid-cols-5 gap-1 mb-1 px-0.5 pt-0.5">
                    {topMultipliers.map((m, i) => {
                      const isWinning = winningMults.includes(i);
                      return (
                        <div 
                          key={i} 
                          className={`h-7 sm:h-8 rounded-lg flex items-center justify-center text-xs font-black italic tracking-tighter border transition-all ${
                            isWinning 
                              ? 'bg-amber-400 text-black border-yellow-200 shadow-[0_0_10px_rgba(250,204,21,0.8)] scale-105' 
                              : 'bg-[#160b29] text-white/60 border-purple-900/50'
                          }`}
                        >
                          x{m}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Reels Grid Container */}
                <div className="w-full flex-1 p-0.5 rounded-[1.1rem] bg-[#0c0614] flex flex-col overflow-hidden">
                  <div className={`grid grid-cols-5 ${isWildTattoo ? 'gap-1' : 'gap-0'} rounded-[0.9rem] overflow-hidden bg-black/95 relative h-full w-full`}>
                    <AnimatePresence>
                      {showWinModal && <WinCelebration amount={winAmount} onComplete={() => setShowWinModal(false)} />}
                    </AnimatePresence>
                    
                    {Array.from({ length: COLS }).map((_, cIndex) => (
                      <ReelColumn
                        key={cIndex}
                        spinning={!lockedCols[cIndex]}
                        symbols={grid.map(row => row[cIndex])}
                        colIndex={cIndex}
                        winningPositions={winningPositions}
                        isTurbo={isTurbo}
                        isWildTattoo={isWildTattoo}
                      />
                    ))}
                  </div>
                </div>

                {/* Integrated Bottom Pill Banner: MULTIPLICADORES NO TOPO! (Only for Mystic Ink) */}
                {!isWildTattoo && (
                  <div className="mt-1 h-7 rounded-lg bg-[#0c0614] border border-amber-500/30 flex items-center justify-center shadow-inner">
                    <span className="text-[9px] font-black uppercase tracking-[0.25em] text-[#ffd43b] drop-shadow">
                      MULTIPLICADORES NO TOPO!
                    </span>
                  </div>
                )}

                {!isWildTattoo && (
                  <>
                    <div className="absolute -bottom-1 -left-1 z-30 pointer-events-none">
                      <MysticCandleCluster />
                    </div>
                    <div className="absolute -bottom-1 -right-1 z-30 pointer-events-none">
                      <MysticCandleCluster />
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>
        </motion.div>

        {/* Calavera-Style 2-Row Bottom Control Layout for Mystic Ink */}
        <div className="flex-none bg-black/85 backdrop-blur-2xl border-t border-purple-900/30 p-2.5 pb-4 flex flex-col gap-2">
          
          {/* Row 1: Full-Width 3 Gold Capsules (SALDO | APOSTA [-/+] | GANHO) */}
          <div className="max-w-[440px] w-full mx-auto grid grid-cols-[1fr_1.25fr_1fr] gap-2 items-stretch">
            {/* Capsule 1: SALDO */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#fff5b8] via-[#e2a919] to-[#875804] shadow-[0_2px_8px_rgba(0,0,0,0.85)] min-w-0">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#1a1026] to-[#05030b] px-1.5 py-1 flex flex-col items-center justify-center text-center">
                <span className="text-[8px] font-black tracking-wider text-white/90 uppercase leading-none">
                  SALDO
                </span>
                <span className="text-[12px] font-black text-white tabular-nums mt-0.5 truncate max-w-full leading-tight">
                  R$ {Number(user?.balance || 0).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Capsule 2: APOSTA with (-) and (+) */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#fff5b8] via-[#e2a919] to-[#875804] shadow-[0_2px_8px_rgba(0,0,0,0.85)] min-w-0">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#1a1026] to-[#05030b] px-1.5 py-1 flex items-center justify-between gap-1">
                <button
                  onClick={() => setBet(Math.max(gameConfig?.minBet || 0.5, bet - 0.5))}
                  disabled={isSpinning || bet <= (gameConfig?.minBet || 0.5)}
                  aria-label="Diminuir aposta"
                  className="w-7 h-7 rounded-full bg-gradient-to-b from-[#fff5b8] to-[#b47408] text-black flex items-center justify-center shrink-0 active:scale-95 disabled:opacity-35 cursor-pointer transition-all shadow-sm"
                >
                  <Minus size={13} strokeWidth={3.2} />
                </button>

                <button
                  onClick={() => !isSpinning && setShowBuyFeatureModal(true)}
                  disabled={isSpinning}
                  className="flex flex-col items-center justify-center min-w-0 cursor-pointer"
                >
                  <span className="text-[8px] font-black tracking-wider text-white/90 uppercase leading-none">
                    APOSTA
                  </span>
                  <span className="text-[12px] font-black text-[#ffd43b] tabular-nums mt-0.5 whitespace-nowrap leading-tight">
                    R$ {bet.toFixed(2)}
                  </span>
                </button>

                <button
                  onClick={() => setBet(Math.min(gameConfig?.maxBet || 100, bet + 0.5))}
                  disabled={isSpinning || bet >= (gameConfig?.maxBet || 100)}
                  aria-label="Aumentar aposta"
                  className="w-7 h-7 rounded-full bg-gradient-to-b from-[#fff5b8] to-[#b47408] text-black flex items-center justify-center shrink-0 active:scale-95 disabled:opacity-35 cursor-pointer transition-all shadow-sm"
                >
                  <Plus size={13} strokeWidth={3.2} />
                </button>
              </div>
            </div>

            {/* Capsule 3: GANHO */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#fff5b8] via-[#e2a919] to-[#875804] shadow-[0_2px_8px_rgba(0,0,0,0.85)] min-w-0">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#1a1026] to-[#05030b] px-1.5 py-1 flex flex-col items-center justify-center text-center">
                <span className="text-[8px] font-black tracking-wider text-white/90 uppercase leading-none">
                  GANHO
                </span>
                <span className={`text-[12px] font-black tabular-nums mt-0.5 truncate max-w-full leading-tight ${winAmount > 0 ? 'text-yellow-300' : 'text-white'}`}>
                  R$ {winAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Row 2: 3 Action Buttons (Menu ≡ | GIRAR | AUTO) */}
          <div className="max-w-[300px] w-full mx-auto flex items-center justify-between gap-4 pt-0.5">
            {/* Left: Menu (≡) */}
            <button
              onClick={() => setShowMenuModal(true)}
              aria-label="Menu do jogo"
              className="w-12 h-12 rounded-full border-2 border-[#f5c518] bg-gradient-to-b from-[#231910] to-[#080506] text-[#ffd43b] flex items-center justify-center shadow-[0_2px_12px_rgba(0,0,0,0.9)] hover:brightness-110 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Menu size={20} strokeWidth={2.6} />
            </button>

            {/* Center: Oversized Spin Button */}
            <button
              onClick={spin}
              disabled={isSpinning || freeSpins > 0}
              aria-label="Girar rolos"
              className="relative w-[64px] h-[64px] rounded-full p-[3.5px] bg-gradient-to-b from-[#fff5b8] via-[#eab308] to-[#854d0e] shadow-[0_0_22px_rgba(147,51,234,0.75)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-90 cursor-pointer shrink-0 flex items-center justify-center"
            >
              <div
                className="w-full h-full rounded-full flex items-center justify-center border border-[#fde047]/60"
                style={{
                  background: 'radial-gradient(circle at 50% 35%, #9333EA 0%, #581C87 60%, #1E1B4B 100%)',
                }}
              >
                <RefreshCw className={`text-[#ffd43b] ${isSpinning || freeSpins > 0 ? 'animate-spin' : ''} w-7 h-7 drop-shadow-[0_0_6px_rgba(250,204,21,0.8)]`} />
              </div>
            </button>

            {/* Right: AUTO */}
            <button
              onClick={() => setAutoPlay(!autoPlay)}
              aria-label="Giro Automático"
              className={`w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 ${
                autoPlay
                  ? 'border-cyan-400 bg-gradient-to-b from-purple-900 to-[#0e041f] text-cyan-400 shadow-[0_0_12px_rgba(56,189,248,0.6)]'
                  : 'border-[#f5c518] bg-gradient-to-b from-[#231910] to-[#080506] text-[#ffd43b] shadow-[0_2px_12px_rgba(0,0,0,0.9)] hover:brightness-110'
              }`}
            >
              <RefreshCw size={15} className={autoPlay ? 'animate-spin' : ''} strokeWidth={2.5} />
              <span className="text-[7.5px] font-black tracking-wider uppercase leading-none mt-0.5 text-white">
                {autoPlay ? 'ATIVO' : 'AUTO'}
              </span>
            </button>
          </div>

        </div>

        {/* Menu Modal (≡) */}
        {showMenuModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="w-full max-w-sm rounded-3xl border border-amber-500/30 bg-[#12091f] p-6 shadow-2xl relative overflow-hidden flex flex-col gap-4">
              <header className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-black text-sm tracking-wider uppercase text-amber-400 flex items-center gap-2">
                  <Menu size={18} />
                  Menu Mystic Ink
                </h3>
                <button
                  onClick={() => setShowMenuModal(false)}
                  className="p-1 hover:bg-white/10 rounded-lg text-white/50 hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </header>

              {/* Saldo vs Ganhos Acumulados */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-black/50 border border-white/10 p-3">
                  <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider block">
                    Saldo p/ Jogar
                  </span>
                  <span className="text-sm font-black text-amber-300 tabular-nums">
                    R$ {Number(user?.balance || 0).toFixed(2)}
                  </span>
                </div>
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3">
                  <span className="text-[10px] font-bold text-emerald-300/80 uppercase tracking-wider block">
                    Ganhos Acumulados
                  </span>
                  <span className="text-sm font-black text-emerald-400 tabular-nums">
                    R$ {Number(user?.earnings || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => setIsTurbo(!isTurbo)}
                  className={`w-full py-3 px-4 rounded-xl border font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer ${
                    isTurbo
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Zap size={16} className={isTurbo ? 'text-amber-400 fill-amber-400' : 'text-white/60'} />
                    Modo Turbo ({isTurbo ? 'Ativado' : 'Normal'})
                  </span>
                  <span>{isTurbo ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  onClick={toggleMute}
                  className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {isMuted ? <VolumeX size={16} className="text-red-400" /> : <Volume2 size={16} className="text-emerald-400" />}
                    Áudio do Jogo ({isMuted ? 'Desligado' : 'Ligado'})
                  </span>
                  <span>{isMuted ? 'OFF' : 'ON'}</span>
                </button>

                <button
                  onClick={() => { setShowMenuModal(false); setShowBuyFeatureModal(true); }}
                  className="w-full py-3 px-4 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Star size={16} className="text-purple-400" />
                    Comprar Rodadas Grátis
                  </span>
                  <span>R$ {(bet * 50).toFixed(2)}</span>
                </button>

                <button
                  onClick={() => { setShowMenuModal(false); setShowInfoModal(true); }}
                  className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Info size={16} className="text-cyan-400" />
                    Regras e Tabela de Pagamentos
                  </span>
                  <span>→</span>
                </button>

                <button
                  onClick={() => { setShowMenuModal(false); setShowExitModal(true); }}
                  className="w-full py-3 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <LogOut size={16} />
                    Sair para o Lobby
                  </span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </GameBackgroundStage>
    </>
  );
}
