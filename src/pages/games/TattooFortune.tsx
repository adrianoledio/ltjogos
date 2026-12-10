import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAudio } from '../../context/AudioContext';
import { db, GameConfig } from '../../data/db';
import { 
  ArrowLeft, Info, HelpCircle, Coins, Zap, Minus, Plus, 
  RefreshCw, Volume2, VolumeX, X, Star, Sparkles, Trophy, 
  Flame, ZapOff, Menu, LogOut, CheckCircle2 
} from 'lucide-react';
import { ConfirmExitModal } from '../../components/ConfirmExitModal';
import { GameAlertModal } from '../../components/GameAlertModal';
import { GameBackgroundStage } from '../../components/GameBackgroundStage';
import { triggerWinConfetti, triggerBigWinConfetti } from '../../lib/confetti';

// 5x4 Grid definition
const ROWS = 4;
const COLS = 5;

// Symbol values and multipliers
interface GameSymbol {
  id: string;
  name: string;
  description: string;
  multiplier: number[]; // Index 0=3 matches, 1=4 matches, 2=5 matches
  color: string;
  shadow: string;
}

const SYMBOLS: Record<string, GameSymbol> = {
  TATTOO_MACHINE: {
    id: 'TATTOO_MACHINE',
    name: 'Máquina Pró',
    description: 'Máquina de tatuagem premium preta e dourada',
    multiplier: [5, 15, 50],
    color: '#F5C518',
    shadow: 'shadow-[0_0_20px_rgba(245,197,24,0.6)]'
  },
  CALAVERA: {
    id: 'CALAVERA',
    name: 'Calavera Neon',
    description: 'Caveira estilizada em arte de tatuagem neon',
    multiplier: [4, 10, 30],
    color: '#00F5FF',
    shadow: 'shadow-[0_0_20px_rgba(0,245,255,0.6)]'
  },
  ROSE: {
    id: 'ROSE',
    name: 'Rosa Tradicional',
    description: 'Rosa tradicional de tattoo',
    multiplier: [3, 8, 20],
    color: '#FF00A8',
    shadow: 'shadow-[0_0_20px_rgba(255,0,168,0.6)]'
  },
  TIGER: {
    id: 'TIGER',
    name: 'Tigre Tradicional',
    description: 'Cabeça de tigre em estilo tattoo tradicional',
    multiplier: [2.5, 6, 15],
    color: '#FF7A00',
    shadow: 'shadow-[0_0_20px_rgba(255,122,0,0.6)]'
  },
  TATTOO_HEART: {
    id: 'TATTOO_HEART',
    name: 'Coração LT',
    description: 'Coração tradicional tatuado',
    multiplier: [2, 5, 12],
    color: '#EF4444',
    shadow: 'shadow-[0_0_20px_rgba(239,68,68,0.6)]'
  },
  ANCHOR: {
    id: 'ANCHOR',
    name: 'Âncora Oldschool',
    description: 'Âncora tradicional',
    multiplier: [1.5, 3.5, 8],
    color: '#3B82F6',
    shadow: 'shadow-[0_0_15px_rgba(59,130,246,0.5)]'
  },
  BUTTERFLY: {
    id: 'BUTTERFLY',
    name: 'Borboleta Neon',
    description: 'Borboleta estilizada',
    multiplier: [1.2, 2.5, 6],
    color: '#A855F7',
    shadow: 'shadow-[0_0_15px_rgba(168,85,247,0.5)]'
  },
  SKULL_FLAME: {
    id: 'SKULL_FLAME',
    name: 'Caveira Flame',
    description: 'Caveira com chamas neon',
    multiplier: [1, 2, 5],
    color: '#F97316',
    shadow: 'shadow-[0_0_15px_rgba(249,115,22,0.5)]'
  },
  INK_BOTTLE: {
    id: 'INK_BOTTLE',
    name: 'Vidro de Tinta',
    description: 'Frasco de tinta para tatuagem',
    multiplier: [0.8, 1.5, 4],
    color: '#10B981',
    shadow: 'shadow-[0_0_15px_rgba(16,185,129,0.5)]'
  },
  WILD: {
    id: 'WILD',
    name: 'Tattoo Wild',
    description: 'Coringa - máquina cercada por tinta neon',
    multiplier: [0, 0, 0],
    color: '#00D9FF',
    shadow: 'shadow-[0_0_25px_rgba(0,217,255,0.8)]'
  },
  BONUS: {
    id: 'BONUS',
    name: 'Tattoo Bonus',
    description: 'Ativa rodadas de Tattoo Bonus',
    multiplier: [0, 0, 0],
    color: '#7A00FF',
    shadow: 'shadow-[0_0_25px_rgba(122,0,255,0.8)]'
  },
  A: { id: 'A', name: 'A', description: 'Gothic A', multiplier: [0.4, 0.8, 2], color: '#FFFFFF', shadow: 'shadow-none' },
  K: { id: 'K', name: 'K', description: 'Gothic K', multiplier: [0.3, 0.6, 1.5], color: '#FFFFFF', shadow: 'shadow-none' },
  Q: { id: 'Q', name: 'Q', description: 'Gothic Q', multiplier: [0.2, 0.4, 1.2], color: '#FFFFFF', shadow: 'shadow-none' },
  J: { id: 'J', name: 'J', description: 'Gothic J', multiplier: [0.15, 0.3, 1], color: '#FFFFFF', shadow: 'shadow-none' },
  10: { id: '10', name: '10', description: 'Gothic 10', multiplier: [0.1, 0.2, 0.8], color: '#FFFFFF', shadow: 'shadow-none' }
};

// Weighted symbols array for standard generation
const SYMBOL_POOL = [
  ...Array(4).fill('TATTOO_MACHINE'),
  ...Array(5).fill('CALAVERA'),
  ...Array(6).fill('ROSE'),
  ...Array(7).fill('TIGER'),
  ...Array(8).fill('TATTOO_HEART'),
  ...Array(9).fill('ANCHOR'),
  ...Array(10).fill('BUTTERFLY'),
  ...Array(11).fill('SKULL_FLAME'),
  ...Array(12).fill('INK_BOTTLE'),
  ...Array(4).fill('WILD'),
  ...Array(3).fill('BONUS'),
  ...Array(14).fill('A'),
  ...Array(15).fill('K'),
  ...Array(16).fill('Q'),
  ...Array(17).fill('J'),
  ...Array(18).fill('10')
];

// Definition of 50 paylines
const PAYLINES = [
  [0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1],
  [2, 2, 2, 2, 2],
  [3, 3, 3, 3, 3],
  [0, 1, 2, 1, 0],
  [3, 2, 1, 2, 3],
  [1, 2, 3, 2, 1],
  [2, 1, 0, 1, 2],
  [0, 2, 0, 2, 0],
  [3, 1, 3, 1, 3],
  [1, 3, 1, 3, 1],
  [2, 0, 2, 0, 2],
  [0, 1, 0, 1, 0],
  [1, 2, 1, 2, 1],
  [2, 3, 2, 3, 2],
  [3, 2, 3, 2, 3],
  [2, 1, 2, 1, 2],
  [1, 0, 1, 0, 1],
  [0, 1, 2, 3, 2],
  [3, 2, 1, 0, 1],
  [1, 2, 3, 2, 3],
  [2, 1, 0, 1, 0],
  [0, 3, 0, 3, 0],
  [3, 0, 3, 0, 3],
  [1, 0, 3, 0, 1],
  [2, 3, 0, 3, 2],
  [0, 0, 1, 2, 2],
  [3, 3, 2, 1, 1],
  [1, 1, 2, 3, 3],
  [2, 2, 1, 0, 0],
  [0, 2, 3, 2, 0],
  [3, 1, 0, 1, 3],
  [0, 1, 3, 1, 0],
  [3, 2, 0, 2, 3],
  [1, 0, 1, 2, 3],
  [2, 3, 2, 1, 0],
  [0, 0, 2, 2, 0],
  [1, 1, 3, 3, 1],
  [2, 2, 0, 0, 2],
  [3, 3, 1, 1, 3],
  [0, 3, 3, 3, 0],
  [3, 0, 0, 0, 3],
  [1, 2, 2, 2, 1],
  [2, 1, 1, 1, 2],
  [0, 1, 1, 1, 0],
  [3, 2, 2, 2, 3],
  [1, 0, 0, 0, 1],
  [2, 3, 3, 3, 2],
  [0, 2, 2, 2, 0],
  [3, 1, 1, 1, 3]
];

export function TattooFortune() {
  const navigate = useNavigate();
  const { user, updateBalance } = useAuth();
  const { playSfx, isMuted, toggleMute, playGameMusic, stopGameMusic } = useAudio();
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);

  useEffect(() => {
    db.getGame('tattoo-fortune').then(cfg => {
      if (cfg) {
        setGameConfig(cfg);
        if (cfg.bgMusic) playGameMusic(cfg.bgMusic);
      }
    }).catch(() => {});
    return () => { stopGameMusic(); };
  }, []);

  // Modals & Navigation
  const [showExitModal, setShowExitModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [alertModal, setAlertModal] = useState<{ isOpen: boolean; message: string; type: 'insufficient_balance' | 'info' | 'error' } | null>(null);

  // Slot States
  const [bet, setBet] = useState(1.00);
  const [grid, setGrid] = useState<string[][]>([
    ['A', 'ROSE', 'ANCHOR', 'SKULL_FLAME', 'K'],
    ['CALAVERA', 'WILD', 'TATTOO_HEART', 'BUTTERFLY', 'Q'],
    ['TIGER', 'INK_BOTTLE', 'BONUS', 'ROSE', 'J'],
    ['10', 'CALAVERA', 'A', 'K', 'TATTOO_MACHINE']
  ]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinningReels, setSpinningReels] = useState<boolean[]>([false, false, false, false, false]);
  const [winAmount, setWinAmount] = useState(0);
  const [winningPaylines, setWinningPaylines] = useState<{ lineIdx: number; count: number; symbol: string; payout: number }[]>([]);
  const [winningCells, setWinningCells] = useState<{ r: number; c: number }[]>([]);

  // Special Feature States
  const [isTurbo, setIsTurbo] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isBonusMode, setIsBonusMode] = useState(false);
  const [freeSpinsLeft, setFreeSpinsLeft] = useState(0);
  const [totalBonusWins, setTotalBonusWins] = useState(0);
  const [currentBonusMultiplier, setCurrentBonusMultiplier] = useState(1);
  const [showBonusCelebration, setShowBonusCelebration] = useState(false);
  const [showBigWinCelebration, setShowBigWinCelebration] = useState(false);
  const [bigWinValue, setBigWinValue] = useState(0);
  const [characterMood, setCharacterMood] = useState<'idle' | 'spinning' | 'winning' | 'bonus'>('idle');

  const autoPlayRef = useRef(autoPlay);
  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  // Symbol SVGs matching user reference mockup
  const renderSymbolSVG = (id: string) => {
    const color = SYMBOLS[id]?.color || '#FFFFFF';
    switch (id) {
      case 'TATTOO_MACHINE':
        return (
          <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
            <defs>
              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF2A3" />
                <stop offset="50%" stopColor="#F5C518" />
                <stop offset="100%" stopColor="#9E7806" />
              </linearGradient>
            </defs>
            <path d="M 25 30 L 75 30 L 75 40 L 60 40 L 60 70 L 40 70 L 40 40 L 25 40 Z" fill="url(#goldGrad)" stroke="#111111" strokeWidth="2" />
            <rect x="35" y="42" width="12" height="18" fill="#111111" rx="2" />
            <rect x="53" y="42" width="12" height="18" fill="#111111" rx="2" />
            <path d="M 33 51 L 67 51" stroke="#EF4444" strokeWidth="2.5" />
            <rect x="32" y="36" width="36" height="5" fill="#4B5563" />
            <path d="M 50 65 L 50 85 L 47 88 L 47 95 L 53 95 L 53 88 Z" fill="#9CA3AF" stroke="#111" strokeWidth="1.5" />
            <circle cx="50" cy="51" r="5" fill="#FFF" className="animate-ping" />
            <circle cx="50" cy="95" r="3" fill={color} />
          </svg>
        );
      case 'CALAVERA':
        return (
          <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
            <defs>
              <radialGradient id="cyanGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF" />
                <stop offset="50%" stopColor="#00F5FF" />
                <stop offset="100%" stopColor="#005577" />
              </radialGradient>
            </defs>
            <path d="M 30 40 C 30 20, 70 20, 70 40 C 70 55, 65 65, 60 70 L 60 82 C 60 85, 40 85, 40 82 L 40 70 C 35 65, 30 55, 30 40 Z" fill="#F3F4F6" stroke="#111111" strokeWidth="2" />
            <line x1="45" y1="76" x2="55" y2="76" stroke="#111111" strokeWidth="2" />
            <line x1="48" y1="72" x2="48" y2="80" stroke="#111111" strokeWidth="1.5" />
            <line x1="52" y1="72" x2="52" y2="80" stroke="#111111" strokeWidth="1.5" />
            <circle cx="42" cy="45" r="8" fill="url(#cyanGlow)" stroke="#111" strokeWidth="1" />
            <circle cx="58" cy="45" r="8" fill="url(#cyanGlow)" stroke="#111" strokeWidth="1" />
            <circle cx="42" cy="45" r="2" fill="#000" />
            <circle cx="58" cy="45" r="2" fill="#000" />
            <path d="M 50 52 L 47 58 L 53 58 Z" fill="#111111" />
            <path d="M 50 22 L 53 28 L 50 34 L 47 28 Z" fill="#FF00A8" />
          </svg>
        );
      case 'ROSE':
        return (
          <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
            <defs>
              <linearGradient id="roseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF66D4" />
                <stop offset="50%" stopColor="#FF00A8" />
                <stop offset="100%" stopColor="#800050" />
              </linearGradient>
            </defs>
            <path d="M 25 35 Q 15 50, 35 45 Z" fill="#059669" stroke="#111" strokeWidth="1.5" />
            <path d="M 75 65 Q 85 50, 65 55 Z" fill="#059669" stroke="#111" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="28" fill="url(#roseGrad)" stroke="#111" strokeWidth="2" />
            <path d="M 32 45 C 32 30, 68 30, 68 45 C 68 60, 32 60, 32 45 Z" fill="#E11D48" stroke="#111" strokeWidth="1.5" />
            <path d="M 40 48 C 40 38, 60 38, 60 48 C 60 58, 40 58, 40 48 Z" fill="#BE123C" stroke="#111" strokeWidth="1.5" />
            <path d="M 47 48 Q 50 43 53 48 Q 50 53 47 48 Z" fill="#9F1239" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'TIGER':
        return (
          <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
            <defs>
              <linearGradient id="tigerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFB057" />
                <stop offset="50%" stopColor="#FF7A00" />
                <stop offset="100%" stopColor="#B34F00" />
              </linearGradient>
            </defs>
            <path d="M 22 40 C 22 15, 78 15, 78 40 C 78 65, 72 75, 50 85 C 28 75, 22 65, 22 40 Z" fill="url(#tigerGrad)" stroke="#111111" strokeWidth="2" />
            <path d="M 25 22 L 15 8 L 32 15 Z" fill="#FF7A00" stroke="#111" strokeWidth="2" />
            <path d="M 75 22 L 85 8 L 68 15 Z" fill="#FF7A00" stroke="#111" strokeWidth="2" />
            <path d="M 40 68 C 40 60, 60 60, 60 68 C 60 76, 40 76, 40 68 Z" fill="#FFF" stroke="#111" strokeWidth="1.5" />
            <polygon points="46,55 54,55 50,61" fill="#EF4444" stroke="#111" strokeWidth="1" />
            <polygon points="32,45 44,45 40,40" fill="#F5C518" stroke="#111" strokeWidth="1.5" />
            <polygon points="68,45 56,45 60,40" fill="#F5C518" stroke="#111" strokeWidth="1.5" />
            <circle cx="38" cy="44" r="1.5" fill="#000" />
            <circle cx="62" cy="44" r="1.5" fill="#000" />
          </svg>
        );
      case 'TATTOO_HEART':
        return (
          <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
            <path d="M 50 35 C 50 15, 15 15, 15 45 C 15 70, 50 90, 50 90 C 50 90, 85 70, 85 45 C 85 15, 50 15, 50 35 Z" fill="#EF4444" stroke="#111" strokeWidth="2.5" />
            <path d="M 10 50 L 90 50 L 85 62 L 15 62 Z" fill="#FFF" stroke="#111" strokeWidth="1.5" />
            <text x="50" y="59" fill="#111" fontSize="9" fontWeight="900" textAnchor="middle" letterSpacing="1">LT JOGOS</text>
            <path d="M 30 28 L 33 33 L 38 33 L 34 37 L 36 42 L 30 39 L 24 42 L 26 37 L 22 33 L 27 33 Z" fill="#F5C518" />
          </svg>
        );
      case 'ANCHOR':
        return (
          <svg viewBox="0 0 100 100" className="w-[80%] h-[80%]">
            <rect x="46" y="20" width="8" height="55" fill="#9CA3AF" stroke="#111" strokeWidth="1.5" />
            <circle cx="50" cy="18" r="8" fill="none" stroke="#9CA3AF" strokeWidth="3" />
            <rect x="30" y="32" width="40" height="6" fill="#6B7280" stroke="#111" strokeWidth="1.5" rx="1" />
            <path d="M 20 50 C 20 80, 80 80, 80 50" fill="none" stroke="#9CA3AF" strokeWidth="8" strokeLinecap="round" />
          </svg>
        );
      case 'BUTTERFLY':
        return (
          <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
            <path d="M 50 50 C 35 15, 10 15, 15 45 C 18 55, 30 60, 50 50 Z" fill="#D946EF" stroke="#111" strokeWidth="1.5" />
            <path d="M 50 50 C 65 15, 90 15, 85 45 C 82 55, 70 60, 50 50 Z" fill="#D946EF" stroke="#111" strokeWidth="1.5" />
            <ellipse cx="50" cy="50" rx="3" ry="25" fill="#111111" />
            <circle cx="30" cy="35" r="4" fill="#00FFFF" />
            <circle cx="70" cy="35" r="4" fill="#00FFFF" />
          </svg>
        );
      case 'SKULL_FLAME':
        return (
          <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
            <defs>
              <linearGradient id="fireGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="50%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#F5C518" />
              </linearGradient>
            </defs>
            <path d="M 15 55 Q 30 10, 35 25 Q 50 2, 60 30 Q 75 10, 85 55 Q 50 98, 15 55 Z" fill="url(#fireGrad)" opacity="0.9" />
            <path d="M 38 52 C 38 40, 62 40, 62 52 C 62 62, 58 68, 55 71 L 55 78 C 55 80, 45 80, 45 78 L 45 71 C 42 68, 38 62, 38 52 Z" fill="#1F2937" stroke="#111" strokeWidth="1.5" />
            <circle cx="45" cy="53" r="3.5" fill="#EF4444" />
            <circle cx="55" cy="53" r="3.5" fill="#EF4444" />
          </svg>
        );
      case 'INK_BOTTLE':
        return (
          <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
            <rect x="36" y="38" width="28" height="46" rx="6" fill="rgba(16,185,129,0.2)" stroke="#111" strokeWidth="2" />
            <rect x="38" y="52" width="24" height="30" rx="3" fill="#10B981" />
            <rect x="44" y="24" width="12" height="14" fill="#374151" stroke="#111" strokeWidth="1.5" />
            <circle cx="50" cy="64" r="5" fill="#FFF" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'WILD':
        return (
          <svg viewBox="0 0 100 100" className="w-[90%] h-[90%]">
            <defs>
              <linearGradient id="wildGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00F5FF" />
                <stop offset="50%" stopColor="#7A00FF" />
                <stop offset="100%" stopColor="#FF00A8" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="42" fill="none" stroke="url(#wildGrad)" strokeWidth="4" strokeDasharray="6 3" className="animate-spin" style={{ animationDuration: '6s' }} />
            <text x="50" y="56" fill="#FFF" fontSize="22" fontWeight="900" textAnchor="middle" stroke="#000" strokeWidth="2" letterSpacing="1" className="animate-pulse">WILD</text>
            <text x="50" y="72" fill="#00FFFF" fontSize="9" fontWeight="800" textAnchor="middle" stroke="#000" strokeWidth="1">CORINGA</text>
          </svg>
        );
      case 'BONUS':
        return (
          <svg viewBox="0 0 100 100" className="w-[90%] h-[90%]">
            <defs>
              <radialGradient id="bonusGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFF00" />
                <stop offset="60%" stopColor="#7A00FF" />
                <stop offset="100%" stopColor="#0F051D" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="40" fill="url(#bonusGlow)" stroke="#FFF" strokeWidth="2" className="animate-pulse" />
            <path d="M 30 65 L 35 40 L 45 52 L 50 35 L 55 52 L 65 40 L 70 65 Z" fill="#F5C518" stroke="#111" strokeWidth="1.5" />
            <text x="50" y="80" fill="#FFFF00" fontSize="15" fontWeight="900" textAnchor="middle" stroke="#111" strokeWidth="1.5" letterSpacing="0.5" className="animate-bounce">BÔNUS</text>
          </svg>
        );
      default:
        return (
          <div className="flex items-center justify-center h-full w-full font-black text-3xl tracking-tighter" style={{ color: color, textShadow: '0 0 10px rgba(255,255,255,0.4)' }}>
            <span className="font-serif italic">{id}</span>
          </div>
        );
    }
  };

  const playLocalSfx = (type: 'spin' | 'click' | 'win' | 'bonus' | 'bigwin') => {
    if (isMuted) return;
    try {
      playSfx(type as any);
    } catch {}
  };

  const handleBetChange = (direction: 'up' | 'down') => {
    playLocalSfx('click');
    const betValues = [0.50, 1.00, 2.00, 4.00, 5.00, 10.00, 20.00, 50.00, 100.00];
    const currentIndex = betValues.indexOf(bet);
    if (direction === 'up' && currentIndex < betValues.length - 1) {
      setBet(betValues[currentIndex + 1]);
    } else if (direction === 'down' && currentIndex > 0) {
      setBet(betValues[currentIndex - 1]);
    }
  };

  const triggerSpin = async () => {
    if (isSpinning) return;
    
    if (!user || user.balance < bet) {
      setAutoPlay(false);
      setAlertModal({
        isOpen: true,
        message: 'Saldo insuficiente para realizar a aposta.',
        type: 'insufficient_balance'
      });
      return;
    }

    setWinAmount(0);
    setWinningPaylines([]);
    setWinningCells([]);
    setIsSpinning(true);
    setCharacterMood('spinning');

    setSpinningReels([true, true, true, true, true]);
    playLocalSfx('spin');

    const realCost = isBonusMode ? 0 : -bet;
    if (realCost < 0) {
      try {
        await updateBalance(realCost, 'bet', 'tattoo-fortune', { bet });
      } catch (err) {
        console.error("Failed to update balance for bet:", err);
      }
    }

    setTimeout(() => {
      const newGrid: string[][] = Array.from({ length: ROWS }, () =>
        Array.from({ length: COLS }, () => {
          if (isBonusMode) {
            if (Math.random() < 0.10) return 'WILD';
            let symbolSelected = 'A';
            do {
              symbolSelected = SYMBOL_POOL[Math.floor(Math.random() * SYMBOL_POOL.length)];
            } while (symbolSelected === 'BONUS');
            return symbolSelected;
          }
          return SYMBOL_POOL[Math.floor(Math.random() * SYMBOL_POOL.length)];
        })
      );

      const forceBonus = !isBonusMode && Math.random() < 0.04;
      if (forceBonus) {
        newGrid[Math.floor(Math.random() * ROWS)][0] = 'BONUS';
        newGrid[Math.floor(Math.random() * ROWS)][2] = 'BONUS';
        newGrid[Math.floor(Math.random() * ROWS)][4] = 'BONUS';
      }

      [0, 1, 2, 3, 4].forEach(idx => {
        setTimeout(() => {
          setGrid(currentGrid => {
            const nextGrid = currentGrid.map((row, rIdx) => {
              const newRow = [...row];
              newRow[idx] = newGrid[rIdx][idx];
              return newRow;
            });
            return nextGrid;
          });

          setSpinningReels(prev => {
            const next = [...prev];
            next[idx] = false;
            return next;
          });
          playLocalSfx('click');

          if (idx === COLS - 1) {
            evaluateResults(newGrid);
          }
        }, idx * (isTurbo ? 50 : 200));
      });

    }, isTurbo ? 300 : 1000);
  };

  const evaluateResults = async (evaluatedGrid: string[][]) => {
    const hits: typeof winningPaylines = [];
    const activeWinningCells: typeof winningCells = [];
    let payoutTotal = 0;
    let bonusSymbolCount = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (evaluatedGrid[r][c] === 'BONUS') {
          bonusSymbolCount++;
        }
      }
    }

    PAYLINES.forEach((line, lineIdx) => {
      const symbolsOnLine = line.map((rowIdx, colIdx) => evaluatedGrid[rowIdx][colIdx]);
      const firstSym = symbolsOnLine[0];
      if (firstSym === 'BONUS') return;

      let matchCount = 1;
      let matchSymbol = firstSym === 'WILD' ? null : firstSym;

      for (let i = 1; i < COLS; i++) {
        const currentSym = symbolsOnLine[i];
        if (currentSym === 'BONUS') break;

        if (currentSym === 'WILD') {
          matchCount++;
        } else if (matchSymbol === null) {
          matchSymbol = currentSym;
          matchCount++;
        } else if (currentSym === matchSymbol) {
          matchCount++;
        } else {
          break;
        }
      }

      if (matchCount >= 3 && matchSymbol) {
        const multiplierArr = SYMBOLS[matchSymbol]?.multiplier;
        if (multiplierArr) {
          const mult = multiplierArr[matchCount - 3];
          const linePayout = bet * mult;
          payoutTotal += linePayout;

          hits.push({ lineIdx, count: matchCount, symbol: matchSymbol, payout: linePayout });

          for (let i = 0; i < matchCount; i++) {
            activeWinningCells.push({ r: line[i], c: i });
          }
        }
      }
    });

    const triggerBonusRound = bonusSymbolCount >= 3;

    if (isBonusMode) {
      payoutTotal = payoutTotal * currentBonusMultiplier;
    }

    setWinningPaylines(hits);
    setWinningCells(activeWinningCells);
    setIsSpinning(false);

    if (payoutTotal > 0) {
      setWinAmount(payoutTotal);
      setCharacterMood('winning');

      await updateBalance(payoutTotal, 'win', 'tattoo-fortune', { bet, win: payoutTotal });

      if (isBonusMode) {
        setTotalBonusWins(prev => prev + payoutTotal);
      }

      if (payoutTotal >= bet * 15) {
        setBigWinValue(payoutTotal);
        setTimeout(() => {
          setShowBigWinCelebration(true);
          playLocalSfx('bigwin');
          triggerBigWinConfetti();
        }, 150);
      } else {
        playLocalSfx('win');
        triggerWinConfetti();
      }
    } else {
      setCharacterMood('idle');
    }

    if (triggerBonusRound) {
      setCharacterMood('bonus');
      playLocalSfx('bonus');
      setTimeout(() => {
        setShowBonusCelebration(true);
        triggerBigWinConfetti();
      }, 500);
    } else if (isBonusMode) {
      setFreeSpinsLeft(prev => {
        const next = prev - 1;
        if (next <= 0) {
          setTimeout(() => {
            setAlertModal({
              isOpen: true,
              message: `BÔNUS CONCLUÍDO! Ative seu prêmio em tatuagem de R$ ${(totalBonusWins + payoutTotal).toFixed(2)} no seu estúdio parceiro de escolha ou continue jogando!`,
              type: 'info'
            });
            setIsBonusMode(false);
            setTotalBonusWins(0);
          }, 1500);
        }
        return next;
      });
    }
  };

  const startFreeSpins = () => {
    setShowBonusCelebration(false);
    setIsBonusMode(true);
    setFreeSpinsLeft(5);
    setTotalBonusWins(0);
    setAutoPlay(true);
    const mults = [2, 3, 5, 10];
    setCurrentBonusMultiplier(mults[Math.floor(Math.random() * mults.length)]);
  };

  useEffect(() => {
    let timer: any = null;
    if (autoPlay && !isSpinning && !showBonusCelebration && !showBigWinCelebration) {
      if (isBonusMode && freeSpinsLeft <= 0) {
        setAutoPlay(false);
      } else {
        timer = setTimeout(() => {
          triggerSpin();
        }, 1200);
      }
    }
    return () => clearTimeout(timer);
  }, [autoPlay, isSpinning, showBonusCelebration, showBigWinCelebration, isBonusMode, freeSpinsLeft]);

  return (
    <GameBackgroundStage
      salonBg={gameConfig?.bgPage}
      fallbackSalonBg="/assets/aistudio/file_00000000618c820ebc9dc343f6bd10d6_68818ba1.png"
      machineBg={gameConfig?.bgContainer}
      machineBaseClass="bg-neutral-950/85"
      maxWidthClass="max-w-[440px]"
      overlays={
        <>
          {/* 1. Menu Modal (≡): Regras, Tabela de Pagamentos e Sair */}
          {showMenuModal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
              <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-neutral-900 p-6 shadow-2xl relative overflow-hidden flex flex-col gap-4">
                <header className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-black text-sm tracking-wider uppercase text-amber-400 flex items-center gap-2">
                    <Menu size={18} />
                    Menu Tattoo Fortune
                  </h3>
                  <button 
                    onClick={() => setShowMenuModal(false)}
                    className="p-1 hover:bg-white/10 rounded-lg text-white/50 hover:text-white cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </header>

                <div className="flex flex-col gap-2.5">
                  <button 
                    onClick={() => { setShowMenuModal(false); setShowInfo(true); }}
                    className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Info size={16} className="text-cyan-400" />
                      Regras e Tabela de Pagamentos
                    </span>
                    <span>→</span>
                  </button>

                  <button 
                    onClick={() => { setShowMenuModal(false); toggleMute(); }}
                    className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      {isMuted ? <VolumeX size={16} className="text-red-400" /> : <Volume2 size={16} className="text-emerald-400" />}
                      Áudio do Jogo ({isMuted ? 'Desligado' : 'Ligado'})
                    </span>
                    <span>{isMuted ? 'OFF' : 'ON'}</span>
                  </button>

                  <button 
                    onClick={() => { setShowMenuModal(false); setShowExitModal(true); }}
                    className="w-full py-3 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <LogOut size={16} />
                      Sair para o Lobby
                    </span>
                    <span>⮡</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. Bonus Celebration Overlay */}
          {showBonusCelebration && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
              <div className="w-full max-w-sm rounded-3xl border border-purple-500/40 bg-gradient-to-b from-[#180a2b] via-[#0b0314] to-[#0f041b] p-6 text-center shadow-[0_0_50px_rgba(122,0,255,0.4)] relative overflow-hidden">
                <div className="w-20 h-20 mx-auto bg-purple-500/20 border border-purple-500/30 rounded-2xl flex items-center justify-center text-purple-400 mb-4 shadow-[0_0_20px_rgba(122,0,255,0.3)] animate-bounce">
                  <Flame size={44} className="fill-purple-400 animate-pulse" />
                </div>

                <span className="text-[10px] font-black tracking-[0.3em] text-fuchsia-400 uppercase block mb-1">LT JOGOS APRESENTA</span>
                <h2 className="text-2xl font-black text-white tracking-wider uppercase mb-1">TATTOO BONUS!</h2>
                <h3 className="text-amber-300 font-extrabold text-sm uppercase tracking-wide mb-4">ATIVE SEU PRÊMIO EM TATUAGEM!</h3>

                <p className="text-xs text-white/80 leading-relaxed mb-6">
                  Você ganhou <span className="text-white font-bold">5 GIROS GRÁTIS</span> especiais na máquina de Tattoo Fortune! Todos os ganhos serão acumulados em vouchers e créditos de tatuagem.
                </p>

                <button 
                  onClick={startFreeSpins}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-fuchsia-600 hover:brightness-110 active:scale-95 transition-all text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-purple-500/20 cursor-pointer"
                >
                  DEIXE SUA MARCA!
                </button>
              </div>
            </div>
          )}

          {/* 3. Big Win Celebration Overlay */}
          {showBigWinCelebration && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
              <div className="w-full max-w-sm rounded-3xl border border-amber-500/40 bg-gradient-to-b from-[#2b1f0c] via-[#0f0a03] to-[#120c04] p-6 text-center shadow-[0_0_50px_rgba(245,197,24,0.4)] relative overflow-hidden">
                <div className="w-20 h-20 mx-auto bg-amber-500/20 border border-amber-500/30 rounded-2xl flex items-center justify-center text-amber-400 mb-4 shadow-[0_0_20px_rgba(245,197,24,0.3)] animate-pulse">
                  <Trophy size={44} className="fill-amber-400" />
                </div>

                <span className="text-[10px] font-black tracking-[0.3em] text-amber-400 uppercase block mb-1">GRANDE PRÊMIO</span>
                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 tracking-wider uppercase mb-1">
                  GRANDE GANHO!
                </h2>
                <h3 className="text-white font-bold text-xs uppercase tracking-wide mb-4">MÁXIMA ARTE NA PELE!</h3>

                <div className="text-4xl font-black text-amber-300 mb-6 drop-shadow-[0_2px_10px_rgba(245,197,24,0.5)] animate-bounce">
                  R$ {bigWinValue.toFixed(2)}
                </div>

                <button 
                  onClick={() => setShowBigWinCelebration(false)}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:brightness-110 active:scale-95 transition-all text-black font-black text-sm uppercase tracking-widest shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  COLETAR E CONTINUAR
                </button>
              </div>
            </div>
          )}

          {/* 4. Game Info / Help Modal */}
          {showInfo && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
              <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-neutral-900 p-6 shadow-2xl relative overflow-hidden max-h-[80vh] flex flex-col">
                <header className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <h3 className="font-black text-sm tracking-wider uppercase text-cyan-400 flex items-center gap-1.5">
                    <Info size={16} />
                    Regras e Pagamentos
                  </h3>
                  <button 
                    onClick={() => setShowInfo(false)}
                    className="p-1 hover:bg-white/10 rounded-lg text-white/50 hover:text-white cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </header>

                <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs text-white/80 leading-relaxed scrollbar-hide">
                  <div>
                    <h4 className="font-black text-white uppercase tracking-wider mb-1 text-[10px]">COMO JOGAR</h4>
                    <p>Configure sua aposta na barra inferior (de R$ 0.5 a R$ 100) e clique no botão central para girar. O jogo possui 50 linhas ativas.</p>
                  </div>

                  <div>
                    <h4 className="font-black text-white uppercase tracking-wider mb-1 text-[10px]">PRÊMIOS EM TATUAGEM</h4>
                    <p className="text-amber-300 font-semibold bg-amber-500/5 border border-amber-500/20 rounded-lg p-2">
                      Os prêmios na LT Jogos concedem créditos e vouchers para resgate em estúdios de tatuagem parceiros. "DEIXE SUA MARCA!"
                    </p>
                  </div>

                  <div>
                    <h4 className="font-black text-white uppercase tracking-wider mb-1.5 text-[10px]">TABELA DE MULTIPLICADORES</h4>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      {Object.entries(SYMBOLS).map(([key, value]) => {
                        if (key === 'WILD' || key === 'BONUS') return null;
                        return (
                          <div key={key} className="flex justify-between items-center bg-black/40 p-1.5 rounded-lg border border-white/5">
                            <span className="font-bold text-white/90">{value.name}</span>
                            <span className="text-amber-400 font-extrabold">x{value.multiplier[2]} (5x)</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <ConfirmExitModal 
            isOpen={showExitModal}
            onConfirm={() => window.location.href = '/app'}
            onCancel={() => setShowExitModal(false)}
          />

          <GameAlertModal 
            isOpen={!!alertModal?.isOpen}
            onClose={() => setAlertModal(null)}
            message={alertModal?.message || ''}
            type={alertModal?.type || 'info'}
          />
        </>
      }
    >
      <div className="flex flex-col justify-between h-full px-4 py-2 overflow-hidden">
        
        {/* Top Header Row with LT JOGOS Brand */}
        <header className="flex items-center justify-between py-1.5 border-b border-white/10">
          <button 
            onClick={() => setShowExitModal(true)} 
            className="p-1.5 hover:bg-white/10 rounded-xl transition-all text-white/80 active:scale-95 cursor-pointer"
          >
            <ArrowLeft size={18} />
          </button>
          
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-black text-amber-400 tracking-[0.25em] uppercase">LT JOGOS</span>
            <span className="text-xs font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-pink-500 uppercase">
              TATTOO FORTUNE
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button 
              onClick={() => setShowInfo(true)} 
              className="p-1.5 hover:bg-white/10 rounded-xl transition-all text-white/80 active:scale-95 cursor-pointer"
              title="Regras"
            >
              <HelpCircle size={18} />
            </button>
            <button 
              onClick={toggleMute} 
              className="p-1.5 hover:bg-white/10 rounded-xl transition-all text-white/80 active:scale-95 cursor-pointer"
              title="Áudio"
            >
              {isMuted ? <VolumeX size={18} className="text-red-500" /> : <Volume2 size={18} />}
            </button>
          </div>
        </header>

        {/* Character Mascot & Studio Top Banner */}
        <section className="flex items-center justify-between px-2 py-1 bg-gradient-to-r from-purple-950/40 via-black/60 to-purple-950/40 rounded-xl border border-white/5 my-1">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-[0_0_12px_rgba(245,197,24,0.4)]">
              <span className="text-lg">☠</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black tracking-wider text-amber-300 uppercase">Estúdio Profissional</span>
              <span className="text-[9px] text-white/70">MÁXIMA ARTE NA PELE</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[9px] font-bold text-emerald-400 tracking-wider">RTP 97%</span>
          </div>
        </section>

        {/* Free Spins Banner if Active */}
        {isBonusMode && (
          <div className="bg-gradient-to-r from-purple-900/90 via-fuchsia-900/90 to-purple-900/90 border border-fuchsia-500/40 rounded-xl py-1 px-3 text-center flex items-center justify-between shadow-lg">
            <span className="text-[9px] font-black tracking-widest text-fuchsia-400 uppercase">BÔNUS ATIVO</span>
            <span className="text-xs font-black text-white">{freeSpinsLeft} GIROS RESTANTES</span>
            <span className="text-[11px] font-bold text-amber-300">MULT: x{currentBonusMultiplier}</span>
          </div>
        )}

        {/* Golden Arched Frame Header */}
        <div className="relative flex flex-col items-center mt-1">
          <div className="w-full py-1.5 bg-[#2C1810]/95 rounded-t-xl border-t-2 border-x-2 border-yellow-500/80 shadow-[0_4px_15px_rgba(234,179,8,0.3)] flex items-center justify-between px-4">
            <span className="text-[9px] font-bold text-amber-300 tracking-wider uppercase">MOLDURA DOURADA</span>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-yellow-400">x1</span>
              <span className="text-[10px] font-black text-white/40">x2</span>
              <span className="text-[10px] font-black text-white/40">x3</span>
              <span className="text-[10px] font-black text-white/40">x5</span>
            </div>
          </div>
        </div>

        {/* Center Grid Area */}
        <main className="flex-1 flex items-center justify-center py-1">
          <div className="relative w-full aspect-[5/4] max-w-sm rounded-b-2xl border-2 border-yellow-500/80 bg-slate-950/95 p-1.5 shadow-[0_0_35px_rgba(245,197,24,0.2)] flex flex-col justify-between overflow-hidden">
            <div className="absolute inset-0 border border-amber-500/20 rounded-b-2xl pointer-events-none z-10" />

            <div className="flex-1 grid grid-cols-5 gap-1.5 relative overflow-hidden">
              {[0, 1, 2, 3, 4].map((colIdx) => {
                const isReelSpinning = spinningReels[colIdx];
                return (
                  <div 
                    key={colIdx} 
                    className={`relative h-full flex flex-col justify-around rounded-lg bg-black/70 border border-white/[0.05] overflow-hidden ${
                      isReelSpinning ? 'animate-pulse' : ''
                    }`}
                  >
                    {isReelSpinning ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-around h-[300%] animate-spin-reels">
                        {['TATTOO_MACHINE', 'CALAVERA', 'ROSE', 'WILD', 'A', 'K', 'Q', '10', 'TATTOO_HEART', 'BONUS'].map((sym, symIdx) => (
                          <div key={symIdx} className="w-full aspect-square flex items-center justify-center opacity-40 blur-[1px]">
                            {renderSymbolSVG(sym)}
                          </div>
                        ))}
                      </div>
                    ) : (
                      [0, 1, 2, 3].map((rowIdx) => {
                        const symbolId = grid[rowIdx][colIdx];
                        const isWinner = winningCells.some(cell => cell.r === rowIdx && cell.c === colIdx);
                        const isWild = symbolId === 'WILD';
                        const isBonus = symbolId === 'BONUS';

                        return (
                          <div 
                            key={rowIdx} 
                            className={`relative flex items-center justify-center aspect-square rounded-md transition-all duration-150 ${
                              isWinner 
                                ? 'bg-gradient-to-b from-amber-500/30 to-pink-500/30 scale-105 border border-amber-400 z-20 shadow-[0_0_15px_rgba(245,197,24,0.6)]' 
                                : isWild 
                                  ? 'border border-cyan-500/20' 
                                  : isBonus 
                                    ? 'border border-purple-500/20' 
                                    : 'border border-transparent'
                            }`}
                          >
                            {renderSymbolSVG(symbolId)}
                            {isWinner && (
                              <div className="absolute inset-0 bg-white/10 rounded-md mix-blend-overlay animate-ping" />
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        {/* Win / Feedback Banner */}
        <section className="h-8 flex items-center justify-center text-center my-1">
          {winAmount > 0 ? (
            <div className="flex items-center gap-2 bg-gradient-to-r from-amber-900/80 to-pink-900/80 border border-amber-500/40 rounded-full py-1 px-5 shadow-[0_0_15px_rgba(245,197,24,0.3)] animate-pulse">
              <Trophy size={14} className="text-amber-400 fill-amber-400" />
              <span className="text-[9px] font-black tracking-widest text-white">GANHO:</span>
              <span className="text-xs font-black text-amber-300">R$ {winAmount.toFixed(2)}</span>
            </div>
          ) : isBonusMode ? (
            <span className="text-[11px] font-bold text-fuchsia-400 tracking-wider animate-pulse uppercase">
              Bônus Acumulado: R$ {totalBonusWins.toFixed(2)}
            </span>
          ) : (
            <span className="text-[10px] font-bold text-white/50 tracking-widest uppercase">
              FAÇA SUA APOSTA E DEIXE SUA MARCA
            </span>
          )}
        </section>

        {/* Balance & Cumulative Earnings HUD */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/60 border border-white/10 rounded-2xl p-2.5 backdrop-blur-md">
          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-white/50 tracking-wider uppercase">SALDO</span>
            <span className="text-[12px] font-extrabold text-cyan-400 font-mono truncate">
              R$ {Number(user?.balance || 0).toFixed(2)}
            </span>
          </div>
          <div className="flex flex-col sm:border-l sm:border-white/10 sm:pl-2">
            <span className="text-[8px] font-bold text-emerald-400/80 tracking-wider uppercase">GANHOS</span>
            <span className="text-[12px] font-extrabold text-emerald-400 font-mono truncate">
              R$ {Number(user?.earnings || 0).toFixed(2)}
            </span>
          </div>
          <div className="flex flex-col sm:border-l sm:border-white/10 sm:pl-2">
            <span className="text-[8px] font-bold text-white/50 tracking-wider uppercase">APOSTA</span>
            <span className="text-[12px] font-extrabold text-amber-400 font-mono">
              R$ {bet.toFixed(2)}
            </span>
          </div>
          <div className="flex flex-col sm:border-l sm:border-white/10 sm:pl-2">
            <span className="text-[8px] font-bold text-white/50 tracking-wider uppercase">PRÊMIO</span>
            <span className="text-[12px] font-extrabold text-yellow-300 font-mono truncate">
              R$ {winAmount > 0 ? winAmount.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>

        {/* Footer Area Controls & Menu */}
        <footer className="flex flex-col gap-2 pt-1">
          {!isBonusMode ? (
            <div className="flex items-center justify-between gap-2">
              {/* Bet Adjusters (- / +) */}
              <div className="flex items-center gap-1 bg-neutral-900 border border-white/10 rounded-2xl p-1">
                <button 
                  onClick={() => handleBetChange('down')}
                  disabled={isSpinning}
                  className="p-2 hover:bg-white/10 rounded-xl transition-all text-white/80 active:scale-95 disabled:opacity-30 cursor-pointer"
                >
                  <Minus size={14} />
                </button>
                <span className="text-[11px] font-black min-w-[42px] text-center text-white font-mono">
                  R$ {bet.toFixed(1)}
                </span>
                <button 
                  onClick={() => handleBetChange('up')}
                  disabled={isSpinning}
                  className="p-2 hover:bg-white/10 rounded-xl transition-all text-white/80 active:scale-95 disabled:opacity-30 cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Middle Main Spin Button */}
              <div className="flex items-center justify-center relative flex-1">
                <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400 rounded-full blur-md opacity-60 animate-pulse pointer-events-none" />
                <button 
                  onClick={triggerSpin}
                  disabled={isSpinning}
                  className="relative w-16 h-16 rounded-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-pink-500 hover:brightness-110 active:scale-95 transition-all text-black flex items-center justify-center shadow-lg disabled:brightness-90 disabled:pointer-events-none cursor-pointer"
                >
                  <RefreshCw size={22} className={`text-black font-bold ${isSpinning ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* Right Utility Controls: Turbo, Auto & Menu (≡) */}
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => setIsTurbo(prev => !prev)}
                  className={`p-2.5 rounded-2xl border transition-all flex items-center justify-center cursor-pointer ${
                    isTurbo 
                      ? 'bg-amber-400 border-amber-400 text-black shadow-[0_0_10px_rgba(245,197,24,0.4)]' 
                      : 'bg-neutral-900 border-white/10 text-white/60 hover:text-white'
                  }`}
                  title="Turbo"
                >
                  {isTurbo ? <Zap size={16} /> : <ZapOff size={16} />}
                </button>
                <button 
                  onClick={() => setAutoPlay(prev => !prev)}
                  className={`px-2.5 py-2.5 rounded-2xl border transition-all text-[10px] font-black uppercase tracking-wider flex items-center justify-center cursor-pointer ${
                    autoPlay 
                      ? 'bg-cyan-500 border-cyan-500 text-black shadow-[0_0_10px_rgba(6,182,212,0.4)]' 
                      : 'bg-neutral-900 border-white/10 text-white/60 hover:text-white'
                  }`}
                  title="Auto"
                >
                  AUTO
                </button>
                <button 
                  onClick={() => setShowMenuModal(true)}
                  className="p-2.5 rounded-2xl border border-white/10 bg-neutral-900 text-white/80 hover:text-white transition-all cursor-pointer flex items-center justify-center"
                  title="Menu"
                >
                  <Menu size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-950/90 via-black to-purple-950/90 border border-fuchsia-500/40 shadow-[0_0_20px_rgba(217,70,239,0.25)] animate-pulse">
              <span className="text-[9px] font-black tracking-widest text-fuchsia-400 uppercase">RODADAS GRÁTIS ATIVAS</span>
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-white">{freeSpinsLeft} RESTANTES</span>
                <span className="text-xs font-extrabold text-amber-300">MULT: x{currentBonusMultiplier}</span>
              </div>
            </div>
          )}
        </footer>

      </div>
    </GameBackgroundStage>
  );
}
