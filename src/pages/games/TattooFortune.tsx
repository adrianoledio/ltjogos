import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAudio } from '../../context/AudioContext';
import { db, GameConfig } from '../../data/db';
import {
  ArrowLeft, Info, Zap, Minus, Plus,
  RefreshCw, Volume2, VolumeX, X, Trophy,
  Flame, Menu, LogOut
} from 'lucide-react';
import { ConfirmExitModal } from '../../components/ConfirmExitModal';
import { GameAlertModal } from '../../components/GameAlertModal';
import { GameBackgroundStage } from '../../components/GameBackgroundStage';
import { triggerWinConfetti, triggerBigWinConfetti } from '../../lib/confetti';
import {
  TATTOO_FORTUNE_STUDIO_HERO,
  LTJogosBrushLogo,
  TattooFortuneTitle,
  PurpleBorderRose,
  SpinWingFiligree,
  TattooFortuneSymbol,
} from '../../components/games/TattooFortuneArtwork';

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
    shadow: 'shadow-[0_0_20px_rgba(245,197,24,0.6)]',
  },
  CALAVERA: {
    id: 'CALAVERA',
    name: 'Calavera Rosa',
    description: 'Caveira estilizada com rosa tradicional',
    multiplier: [4, 10, 30],
    color: '#00F5FF',
    shadow: 'shadow-[0_0_20px_rgba(0,245,255,0.6)]',
  },
  ROSE: {
    id: 'ROSE',
    name: 'Rosa Tradicional',
    description: 'Rosa tradicional de tattoo',
    multiplier: [3, 8, 20],
    color: '#FF00A8',
    shadow: 'shadow-[0_0_20px_rgba(255,0,168,0.6)]',
  },
  TIGER: {
    id: 'TIGER',
    name: 'Tigre Tradicional',
    description: 'Cabeça de tigre em estilo tattoo tradicional',
    multiplier: [2.5, 6, 15],
    color: '#FF7A00',
    shadow: 'shadow-[0_0_20px_rgba(255,122,0,0.6)]',
  },
  TATTOO_HEART: {
    id: 'TATTOO_HEART',
    name: 'Coração LT',
    description: 'Coração tradicional tatuado',
    multiplier: [2, 5, 12],
    color: '#EF4444',
    shadow: 'shadow-[0_0_20px_rgba(239,68,68,0.6)]',
  },
  ANCHOR: {
    id: 'ANCHOR',
    name: 'Âncora Oldschool',
    description: 'Âncora tradicional',
    multiplier: [1.5, 3.5, 8],
    color: '#3B82F6',
    shadow: 'shadow-[0_0_15px_rgba(59,130,246,0.5)]',
  },
  BUTTERFLY: {
    id: 'BUTTERFLY',
    name: 'Borboleta Neon',
    description: 'Borboleta estilizada',
    multiplier: [1.2, 2.5, 6],
    color: '#A855F7',
    shadow: 'shadow-[0_0_15px_rgba(168,85,247,0.5)]',
  },
  SKULL_FLAME: {
    id: 'SKULL_FLAME',
    name: 'Caveira Flame',
    description: 'Caveira com chamas neon',
    multiplier: [1, 2, 5],
    color: '#F97316',
    shadow: 'shadow-[0_0_15px_rgba(249,115,22,0.5)]',
  },
  INK_BOTTLE: {
    id: 'INK_BOTTLE',
    name: 'Vidro de Tinta',
    description: 'Frasco de tinta para tatuagem',
    multiplier: [0.8, 1.5, 4],
    color: '#10B981',
    shadow: 'shadow-[0_0_15px_rgba(16,185,129,0.5)]',
  },
  WILD: {
    id: 'WILD',
    name: 'Tattoo Wild',
    description: 'Coringa - máquina cercada por tinta neon',
    multiplier: [0, 0, 0],
    color: '#00D9FF',
    shadow: 'shadow-[0_0_25px_rgba(0,217,255,0.8)]',
  },
  BONUS: {
    id: 'BONUS',
    name: 'Tattoo Bonus',
    description: 'Ativa rodadas de Tattoo Bonus',
    multiplier: [0, 0, 0],
    color: '#7A00FF',
    shadow: 'shadow-[0_0_25px_rgba(122,0,255,0.8)]',
  },
  A: { id: 'A', name: 'A', description: 'Gothic A', multiplier: [0.4, 0.8, 2], color: '#FFFFFF', shadow: 'shadow-none' },
  K: { id: 'K', name: 'K', description: 'Gothic K', multiplier: [0.3, 0.6, 1.5], color: '#FFFFFF', shadow: 'shadow-none' },
  Q: { id: 'Q', name: 'Q', description: 'Gothic Q', multiplier: [0.2, 0.4, 1.2], color: '#FFFFFF', shadow: 'shadow-none' },
  J: { id: 'J', name: 'J', description: 'Gothic J', multiplier: [0.15, 0.3, 1], color: '#FFFFFF', shadow: 'shadow-none' },
  10: { id: '10', name: '10', description: 'Gothic 10', multiplier: [0.1, 0.2, 0.8], color: '#FFFFFF', shadow: 'shadow-none' },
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
  ...Array(18).fill('10'),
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
  [3, 1, 1, 1, 3],
];

const INITIAL_GRID: string[][] = [
  ['A', 'INK_BOTTLE', 'CALAVERA', 'TIGER', 'ROSE'],
  ['TATTOO_MACHINE', 'WILD', 'ANCHOR', 'TATTOO_HEART', 'BUTTERFLY'],
  ['TIGER', 'Q', 'SKULL_FLAME', 'J', 'TATTOO_MACHINE'],
  ['ROSE', '10', 'BUTTERFLY', 'K', 'A'],
];

const SPIN_STRIP = ['TATTOO_MACHINE', 'CALAVERA', 'ROSE', 'WILD', 'A', 'K', 'Q', '10', 'TIGER', 'BONUS'];

export function TattooFortune() {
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
  const [grid, setGrid] = useState<string[][]>(INITIAL_GRID);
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

  const autoPlayRef = useRef(autoPlay);
  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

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
        type: 'insufficient_balance',
      });
      return;
    }

    setWinAmount(0);
    setWinningPaylines([]);
    setWinningCells([]);
    setIsSpinning(true);

    setSpinningReels([true, true, true, true, true]);
    playLocalSfx('spin');

    const realCost = isBonusMode ? 0 : -bet;
    if (realCost < 0) {
      try {
        await updateBalance(realCost, 'bet', 'tattoo-fortune', { bet });
      } catch (err) {
        console.error('Failed to update balance for bet:', err);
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
          setGrid(currentGrid =>
            currentGrid.map((row, rIdx) => {
              const newRow = [...row];
              newRow[idx] = newGrid[rIdx][idx];
              return newRow;
            })
          );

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
    }

    if (triggerBonusRound) {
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
              message: `BÔNUS CONCLUÍDO! Você acumulou R$ ${(totalBonusWins + payoutTotal).toFixed(2)} em Ganhos para resgatar sua tatuagem com Lédio Tattoo!`,
              type: 'info',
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
      fallbackSalonBg="/assets/aistudio/tattoo_fortune_bg_a1169856.jfif"
      salonScrimClass="bg-black/25"
      machineBg={gameConfig?.bgContainer}
      machineBaseClass="bg-[#06030e]"
      machineScrimClass="bg-black/70"
      maxWidthClass="max-w-[440px]"
      overlays={
        <>
          {/* 1. Menu Modal (≡): Resumo Saldo/Ganhos, Regras, Áudio e Sair */}
          {showMenuModal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
              <div className="w-full max-w-sm rounded-3xl border border-amber-500/25 bg-neutral-900 p-6 shadow-2xl relative overflow-hidden flex flex-col gap-4">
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

                {/* Resumo de Saldo para Jogar vs Ganhos Acumulados */}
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
                    <span>→</span>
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
                  Você ganhou <span className="text-white font-bold">5 GIROS GRÁTIS</span> especiais na máquina de Tattoo Fortune! Todos os ganhos acumulam para resgate em tatuagem com Lédio Tattoo.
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

                <div className="text-4xl font-black text-amber-300 mb-6 drop-shadow-[0_2px_10px_rgba(245,197,24,0.5)] animate-bounce tabular-nums">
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
                    <p>Configure sua aposta na barra inferior (de R$ 0.50 a R$ 100.00) e clique no botão central para girar. O jogo possui 50 linhas ativas.</p>
                  </div>

                  <div>
                    <h4 className="font-black text-white uppercase tracking-wider mb-1 text-[10px]">PRÊMIOS EM TATUAGEM</h4>
                    <p className="text-amber-300 font-semibold bg-amber-500/5 border border-amber-500/20 rounded-lg p-2">
                      Todos os prêmios conquistados são acumulados em Ganhos e convertidos em tatuagem com Lédio Tattoo. "DEIXE SUA MARCA!"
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
            onConfirm={() => { window.location.href = '/app'; }}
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
      <div className="relative flex flex-col justify-between h-full w-full bg-[#06030e] overflow-hidden select-none">

        {/* 1. TOP STUDIO HERO & FLOATING HEADER CONTROLS */}
        <section className="relative h-[26%] min-h-[168px] max-h-[225px] shrink-0 overflow-hidden">
          <img
            src={TATTOO_FORTUNE_STUDIO_HERO}
            alt="Estúdio Neon Tattoo Fortune"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[center_16%] brightness-105 contrast-105 pointer-events-none"
          />

          {/* Smooth atmospheric edge & bottom melt */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#06030e] pointer-events-none" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 12% 45%, rgba(217, 70, 239, 0.18), transparent 45%), radial-gradient(circle at 88% 35%, rgba(0, 245, 255, 0.18), transparent 45%)',
            }}
          />

          {/* Top-Left: Discreet Back Arrow + Brush LT JOGOS Logo */}
          <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1">
            <button
              onClick={() => setShowExitModal(true)}
              aria-label="Voltar para o lobby"
              className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/85 border border-white/15 text-white/85 hover:text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer backdrop-blur-sm"
            >
              <ArrowLeft size={16} />
            </button>
            <LTJogosBrushLogo />
          </div>

          {/* Top-Right: Gold Circular Info (i) & Speaker Buttons */}
          <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-2">
            <button
              onClick={() => { playLocalSfx('click'); setShowInfo(true); }}
              aria-label="Informações e regras"
              className="w-9 h-9 rounded-full border-2 border-[#f5c518] bg-gradient-to-b from-[#2b200d] to-[#0a070d] text-[#ffd43b] font-serif font-black text-base flex items-center justify-center shadow-[0_0_14px_rgba(245,197,24,0.45)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              i
            </button>
            <button
              onClick={toggleMute}
              aria-label={isMuted ? 'Ativar áudio' : 'Silenciar áudio'}
              className="w-9 h-9 rounded-full border-2 border-[#f5c518] bg-gradient-to-b from-[#2b200d] to-[#0a070d] text-[#ffd43b] flex items-center justify-center shadow-[0_0_14px_rgba(245,197,24,0.45)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              {isMuted ? <VolumeX size={17} className="text-red-400" /> : <Volume2 size={17} />}
            </button>
          </div>
        </section>

        {/* 2. OVERLAPPING TATTOO FORTUNE TITLE */}
        <div className="relative z-30 -mt-12 -mb-4 px-4 pointer-events-none shrink-0 flex flex-col items-center">
          <TattooFortuneTitle />

          {isBonusMode && (
            <div className="-mt-1 mb-1 px-3 py-0.5 rounded-full bg-gradient-to-r from-purple-900/95 via-fuchsia-800/95 to-purple-900/95 border border-fuchsia-400/70 shadow-[0_0_14px_rgba(217,70,239,0.6)] flex items-center gap-2">
              <span className="text-[9px] font-black tracking-widest text-white uppercase">
                BÔNUS: {freeSpinsLeft} GIROS
              </span>
              <span className="text-[10px] font-black text-amber-300">x{currentBonusMultiplier}</span>
            </div>
          )}
        </div>

        {/* 3. CENTER 5x4 ORNATE GOLD SLOT GRID */}
        <main className="relative z-20 flex-1 min-h-0 px-3 pt-1 flex items-center justify-center">
          <div className="relative w-full h-full max-h-[415px] flex items-center justify-center">
            {/* Ambient Cyan / Purple Frame Glow */}
            <div
              className="absolute -inset-2 rounded-3xl blur-lg opacity-75 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 10% 15%, rgba(0,245,255,0.42), transparent 40%), radial-gradient(circle at 90% 15%, rgba(0,245,255,0.42), transparent 40%), radial-gradient(circle at 0% 60%, rgba(192,38,211,0.5), transparent 45%), radial-gradient(circle at 100% 60%, rgba(192,38,211,0.5), transparent 45%)',
              }}
            />

            {/* Flanking Purple Roses on Left & Right Outer Borders */}
            <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-5 pointer-events-none">
              <PurpleBorderRose side="left" variant="purple" />
              <PurpleBorderRose side="left" variant="purple" />
              <PurpleBorderRose side="left" variant="purple" />
            </div>
            <div className="absolute -right-3.5 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-5 pointer-events-none">
              <PurpleBorderRose side="right" variant="purple" />
              <PurpleBorderRose side="right" variant="purple" />
              <PurpleBorderRose side="right" variant="purple" />
            </div>

            {/* Ornate Metallic Gold Outer Bezel */}
            <div className="relative w-full h-full p-[4px] rounded-2xl bg-gradient-to-b from-[#fff5b8] via-[#e2a919] to-[#875804] shadow-[0_0_25px_rgba(245,197,24,0.28)]">
              <div className="w-full h-full p-[2px] rounded-[13px] bg-gradient-to-b from-[#5e3b03] via-[#f5c518]/50 to-[#3d2501]">
                {/* Inner Dark 5-Column Reel Cavity */}
                <div className="relative w-full h-full rounded-[11px] bg-[#04050a] grid grid-cols-5 overflow-hidden">
                  {[0, 1, 2, 3, 4].map((colIdx) => {
                    const isReelSpinning = spinningReels[colIdx];
                    return (
                      <div
                        key={colIdx}
                        className="relative h-full bg-gradient-to-b from-[#0b0d18] via-[#04050a] to-[#0a0612] border-r border-[#d49e1c]/45 last:border-r-0 overflow-hidden"
                      >
                        {isReelSpinning ? (
                          <div className="absolute inset-0 flex flex-col items-center justify-around h-[260%] animate-spin-reels opacity-60 blur-[1px]">
                            {SPIN_STRIP.map((sym, symIdx) => (
                              <div key={symIdx} className="w-full h-[10%] flex items-center justify-center p-1">
                                <TattooFortuneSymbol id={sym} />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="grid grid-rows-4 h-full w-full">
                            {[0, 1, 2, 3].map((rowIdx) => {
                              const symbolId = grid[rowIdx][colIdx];
                              const isWinner = winningCells.some(cell => cell.r === rowIdx && cell.c === colIdx);

                              return (
                                <div
                                  key={rowIdx}
                                  className={`relative w-full h-full flex items-center justify-center p-1 transition-all duration-150 ${
                                    isWinner
                                      ? 'bg-gradient-to-b from-amber-400/25 via-fuchsia-500/20 to-amber-400/25 scale-[1.04] z-20 shadow-[inset_0_0_16px_rgba(245,197,24,0.55)] ring-1 ring-amber-400/80 rounded-sm'
                                      : ''
                                  }`}
                                >
                                  <TattooFortuneSymbol id={symbolId} />
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* 4. HUD BAR: 3 GOLD-BORDERED CAPSULES (SALDO | APOSTA [-/+] | ÚLTIMO GANHO) */}
        <section className="relative z-20 shrink-0 px-3 pt-2 pb-1">
          <div className="grid grid-cols-[1fr_1.22fr_1fr] gap-2 items-stretch">
            {/* Capsule 1: SALDO */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#ffe985] via-[#d99d14] to-[#7a5003] shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#17121e] to-[#050408] px-1.5 py-1.5 flex flex-col items-center justify-center text-center">
                <span className="text-[8.5px] font-black tracking-wider text-white/90 uppercase leading-none">
                  SALDO
                </span>
                <span className="text-[12.5px] font-black text-white tabular-nums mt-0.5 truncate max-w-full leading-tight">
                  R$ {Number(user?.balance || 0).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Capsule 2: APOSTA with [-] and [+] */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#ffe985] via-[#d99d14] to-[#7a5003] shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#17121e] to-[#050408] px-1.5 py-1 flex items-center justify-between gap-1">
                <button
                  onClick={() => handleBetChange('down')}
                  disabled={isSpinning || isBonusMode}
                  aria-label="Diminuir aposta"
                  className="w-7 h-7 rounded-md bg-gradient-to-b from-[#35323e] to-[#17141d] border border-white/20 hover:brightness-110 active:scale-95 disabled:opacity-35 text-white flex items-center justify-center shrink-0 cursor-pointer transition-all"
                >
                  <Minus size={14} strokeWidth={3} />
                </button>
                <div className="flex flex-col items-center justify-center min-w-0">
                  <span className="text-[8.5px] font-black tracking-wider text-white/90 uppercase leading-none">
                    APOSTA
                  </span>
                  <span className="text-[12.5px] font-black text-[#ffd43b] tabular-nums mt-0.5 whitespace-nowrap leading-tight">
                    R$ {bet.toFixed(2)}
                  </span>
                </div>
                <button
                  onClick={() => handleBetChange('up')}
                  disabled={isSpinning || isBonusMode}
                  aria-label="Aumentar aposta"
                  className="w-7 h-7 rounded-md bg-gradient-to-b from-[#35323e] to-[#17141d] border border-white/20 hover:brightness-110 active:scale-95 disabled:opacity-35 text-white flex items-center justify-center shrink-0 cursor-pointer transition-all"
                >
                  <Plus size={14} strokeWidth={3} />
                </button>
              </div>
            </div>

            {/* Capsule 3: ÚLTIMO GANHO */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#ffe985] via-[#d99d14] to-[#7a5003] shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#17121e] to-[#050408] px-1.5 py-1.5 flex flex-col items-center justify-center text-center">
                <span className="text-[8px] font-black tracking-wide text-white/90 uppercase leading-none whitespace-nowrap">
                  ÚLTIMO GANHO
                </span>
                <span
                  className={`text-[12.5px] font-black tabular-nums mt-0.5 truncate max-w-full leading-tight ${
                    winAmount > 0 ? 'text-[#ffd43b]' : 'text-white'
                  }`}
                >
                  R$ {winAmount > 0 ? winAmount.toFixed(2) : '0.00'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. ORNATE PURPLE-ROSE & GOLD BOTTOM CONTROL DOCK */}
        <footer className="relative z-20 shrink-0 px-3 pt-2 pb-3 bg-gradient-to-t from-[#19042a] via-[#10031c]/95 to-transparent overflow-visible">
          {/* Bottom Corner Decorative Crimson Roses & Purple Glow */}
          <div
            className="absolute inset-x-0 bottom-0 h-16 pointer-events-none opacity-80"
            style={{
              background:
                'radial-gradient(circle at 50% 80%, rgba(168, 85, 247, 0.35), transparent 60%), radial-gradient(circle at 10% 100%, rgba(225, 29, 72, 0.3), transparent 35%), radial-gradient(circle at 90% 100%, rgba(225, 29, 72, 0.3), transparent 35%)',
            }}
          />
          <div className="absolute -left-2 -bottom-2 pointer-events-none opacity-90">
            <PurpleBorderRose side="left" variant="crimson" />
          </div>
          <div className="absolute -right-2 -bottom-2 pointer-events-none opacity-90">
            <PurpleBorderRose side="right" variant="crimson" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-1.5">
            {/* 1. TURBO */}
            <button
              onClick={() => { playLocalSfx('click'); setIsTurbo(prev => !prev); }}
              aria-label="Modo Turbo"
              className={`w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 ${
                isTurbo
                  ? 'border-[#fff2a3] bg-gradient-to-b from-amber-500/35 to-[#160624] text-[#ffd43b] shadow-[0_0_16px_rgba(245,197,24,0.65)]'
                  : 'border-[#e8b923] bg-gradient-to-b from-[#1f1329] to-[#08040e] text-[#f5c518] shadow-[0_0_10px_rgba(0,0,0,0.8)] hover:brightness-110'
              }`}
            >
              <Zap size={17} className={isTurbo ? 'fill-[#ffd43b]' : 'fill-[#f5c518]/80'} />
              <span className="text-[7.5px] font-black tracking-wider uppercase leading-none mt-0.5 text-white">
                TURBO
              </span>
            </button>

            {/* 2. AUTO */}
            <button
              onClick={() => { playLocalSfx('click'); setAutoPlay(prev => !prev); }}
              aria-label="Giro Automático"
              className={`w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 ${
                autoPlay
                  ? 'border-[#00F5FF] bg-gradient-to-b from-cyan-500/30 to-[#0e0720] text-[#00F5FF] shadow-[0_0_16px_rgba(0,245,255,0.65)]'
                  : 'border-[#e8b923] bg-gradient-to-b from-[#1f1329] to-[#08040e] text-[#f5c518] shadow-[0_0_10px_rgba(0,0,0,0.8)] hover:brightness-110'
              }`}
            >
              <RefreshCw size={16} className={autoPlay ? 'animate-spin' : ''} strokeWidth={2.5} />
              <span className="text-[7.5px] font-black tracking-wider uppercase leading-none mt-0.5 text-white">
                AUTO
              </span>
            </button>

            {/* 3. CENTER OVERSIZED WINGED SPIN ORB */}
            <div className="relative flex items-center justify-center flex-1 max-w-[144px] h-[74px]">
              <SpinWingFiligree />
              <button
                onClick={triggerSpin}
                disabled={isSpinning}
                aria-label="Girar rolos"
                className="relative z-10 w-[72px] h-[72px] rounded-full p-[3.5px] bg-gradient-to-b from-[#00F5FF] via-[#A855F7] to-[#FF00A8] shadow-[0_0_24px_rgba(168,85,247,0.85)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-90 cursor-pointer flex items-center justify-center"
              >
                <div
                  className="w-full h-full rounded-full flex items-center justify-center border-2 border-[#f5c518]/80 relative overflow-hidden"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 40%, #9333EA 0%, #4C1D95 58%, #1E073B 100%)',
                  }}
                >
                  <svg
                    viewBox="0 0 48 48"
                    className={`w-10 h-10 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] ${
                      isSpinning ? 'animate-spin' : ''
                    }`}
                  >
                    <path
                      d="M 12 20 A 13 13 0 0 1 35 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <polygon points="37,9 39,20 28,18" fill="currentColor" />
                    <path
                      d="M 36 28 A 13 13 0 0 1 13 32"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <polygon points="11,39 9,28 20,30" fill="currentColor" />
                  </svg>
                </div>
              </button>
            </div>

            {/* 4. AUDIO MUTE/UNMUTE */}
            <button
              onClick={toggleMute}
              aria-label={isMuted ? 'Ativar áudio' : 'Silenciar áudio'}
              className="w-12 h-12 rounded-full border-2 border-[#e8b923] bg-gradient-to-b from-[#1f1329] to-[#08040e] text-[#ffd43b] flex items-center justify-center shadow-[0_0_10px_rgba(0,0,0,0.8)] hover:brightness-110 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              {isMuted ? <VolumeX size={19} className="text-red-400" /> : <Volume2 size={19} />}
            </button>

            {/* 5. MENU (≡) */}
            <button
              onClick={() => { playLocalSfx('click'); setShowMenuModal(true); }}
              aria-label="Menu do jogo"
              className="w-12 h-12 rounded-full border-2 border-[#e8b923] bg-gradient-to-b from-[#1f1329] to-[#08040e] text-[#ffd43b] flex items-center justify-center shadow-[0_0_10px_rgba(0,0,0,0.8)] hover:brightness-110 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Menu size={20} strokeWidth={2.6} />
            </button>
          </div>
        </footer>
      </div>
    </GameBackgroundStage>
  );
}
