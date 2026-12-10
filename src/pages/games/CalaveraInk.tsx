import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useAudio } from '../../context/AudioContext';
import { db } from '../../data/db';
import { PrizeService } from '../../services/prizeService';
import { SlotService } from '../../services/slotService';
import {
  ArrowLeft, Info, Zap, Minus, Plus,
  RefreshCw, Volume2, VolumeX, Menu, X, Star, LogOut
} from 'lucide-react';
import { ConfirmExitModal } from '../../components/ConfirmExitModal';
import { GameAlertModal } from '../../components/GameAlertModal';
import { GameBackgroundStage } from '../../components/GameBackgroundStage';
import { triggerWinConfetti, triggerBigWinConfetti } from '../../lib/confetti';
import {
  CALAVERA_TOP_HERO,
  CalaveraLTJogosLogo,
  CalaveraInkTitle,
  CalaveraMultiplierPlaque,
  CalaveraSidePlaque,
  CalaveraCandleCluster,
  CalaveraSymbolArt,
} from '../../components/games/CalaveraInkArtwork';

const coverImg = '/assets/aistudio/calavera-ink_b562260c.jpg';

const SYMBOLS_WEIGHTS = {
  '10': 25,
  'J': 20,
  'Q': 20,
  'K': 15,
  'A': 15,
  'TEQUILA': 12,
  'MARACAS': 10,
  'GUITAR': 8,
  'GUN': 6,
  'SKULL': 4,
  'WILD': 3,
  'SCATTER': 2,
};

const WEIGHTED_SYMBOLS: string[] = [];
Object.entries(SYMBOLS_WEIGHTS).forEach(([symbol, weight]) => {
  for (let i = 0; i < weight; i++) {
    WEIGHTED_SYMBOLS.push(symbol);
  }
});

const INITIAL_GRID: string[][] = [
  ['TEQUILA', 'GUN', 'SKULL', 'GUITAR', 'Q'],
  ['Q', 'K', 'WILD', 'J', 'MARACAS'],
  ['J', 'SCATTER', 'K', 'SKULL', 'GUN'],
  ['A', 'TEQUILA', 'Q', 'J', 'A'],
];

const SPIN_STRIP = ['SKULL', 'WILD', 'SCATTER', 'TEQUILA', 'GUN', 'GUITAR', 'MARACAS', 'A', 'K', 'Q'];

// Big win celebration screen overlay
const BigWinScreen = ({ amount, onClose }: { amount: number; onClose: () => void }) => {
  const [displayAmount, setDisplayAmount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const intervalTime = 30;
    const step = (amount / duration) * intervalTime;

    const timer = setInterval(() => {
      start += step;
      if (start >= amount) {
        setDisplayAmount(amount);
        clearInterval(timer);
      } else {
        setDisplayAmount(start);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [amount]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/90 z-[65] flex flex-col items-center justify-center p-4 cursor-pointer overflow-hidden"
    >
      <div className="text-center relative z-10 max-w-sm">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="flex flex-col items-center"
        >
          <div className="w-16 h-16 rounded-full bg-[#EAB308]/20 flex items-center justify-center mb-4 border border-[#EAB308]/40 shadow-[0_0_20px_rgba(234,179,8,0.4)]">
            <Star className="text-yellow-400 fill-yellow-400" size={32} />
          </div>

          <h2 className="text-4xl sm:text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-yellow-600 drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] uppercase animate-pulse">
            BIG WIN!
          </h2>
          <p className="text-fuchsia-400 font-bold uppercase tracking-widest text-xs mt-1">CALAVERA INK</p>
        </motion.div>

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 bg-neutral-900/90 border border-amber-400/30 px-6 py-4 rounded-2xl shadow-[0_0_20px_rgba(251,191,36,0.15)]"
        >
          <p className="text-[10px] text-amber-400/80 uppercase font-mono tracking-widest mb-1">Prêmio Total</p>
          <p className="text-3xl sm:text-4xl font-black text-white font-mono tabular-nums">
            R$ {displayAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </motion.div>

        <p className="text-white/40 text-[9px] mt-6 uppercase tracking-wider">Clique para continuar</p>
      </div>
    </motion.div>
  );
};

// Small win fly-out indicator
const WinCelebrationIndicator = ({ amount }: { amount: number }) => (
  <motion.div
    initial={{ scale: 0.8, opacity: 0, y: 10 }}
    animate={{ scale: 1.15, opacity: 1, y: -55 }}
    exit={{ scale: 1.35, opacity: 0, y: -105 }}
    transition={{ duration: 1.0, ease: 'easeOut' }}
    className="fixed z-[65] pointer-events-none bg-neutral-900/95 border border-emerald-500/40 px-5 py-1.5 rounded-full shadow-[0_0_15px_rgba(34,197,94,0.35)] flex flex-col items-center justify-center left-1/2 -translate-x-1/2 bottom-[38%]"
  >
    <span className="text-xl sm:text-2xl font-black font-mono text-emerald-400 tracking-tight tabular-nums">
      +R$ {amount.toFixed(2)}
    </span>
    <span className="text-[8px] uppercase tracking-widest text-white/60 font-bold">Incrível!</span>
  </motion.div>
);

export function CalaveraInk() {
  const { user, updateBalance } = useAuth();
  const { playSfx, isMuted, toggleMute, playGameMusic, stopGameMusic } = useAudio();

  const [gameConfig, setGameConfig] = useState<any>(null);

  // Bets configuration
  const [baseBet, setBaseBet] = useState(1.0);
  const activeBet = baseBet;

  const ROWS = 4;
  const COLS = 5;

  const [grid, setGrid] = useState<string[][]>(INITIAL_GRID);
  const [goldenFrames, setGoldenFrames] = useState<string[]>(['1_1', '2_2', '1_3']);

  // Multiplier & Spin state
  const [multiplier, setMultiplier] = useState(1);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinningCols, setSpinningCols] = useState<boolean[]>([false, false, false, false, false]);

  // Wins tracking
  const [winningPositions, setWinningPositions] = useState<{ r: number; c: number }[]>([]);
  const [winAmount, setWinAmount] = useState(0);
  const [showWinCelebration, setShowWinCelebration] = useState(false);
  const [showBigWin, setShowBigWin] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  // AutoPlay & Turbo settings
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoSpinsLeft, setAutoSpinsLeft] = useState(0);
  const [isTurbo, setIsTurbo] = useState<'none' | 'turbo'>('none');

  // Free Spins State
  const [freeSpins, setFreeSpins] = useState(0);
  const [freeSpinsMultiplier, setFreeSpinsMultiplier] = useState(1);
  const [totalFreeSpinWin, setTotalFreeSpinWin] = useState(0);
  const [freeSpinsActive, setFreeSpinsActive] = useState(false);

  // Modals
  const [showExitModal, setShowExitModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showBetSelectionModal, setShowBetSelectionModal] = useState(false);
  const [alertModal, setAlertModal] = useState<{ isOpen: boolean; message: string; type: 'insufficient_balance' | 'info' | 'error' } | null>(null);

  // Initialize game config
  useEffect(() => {
    const initGame = async () => {
      let config = await db.getGame('calavera-ink');
      if (!config) {
        config = {
          id: 'calavera-ink',
          name: 'Calavera Ink',
          active: true,
          minBet: 0.4,
          maxBet: 100,
          rtp: 98,
          thumbnail: coverImg,
          bgPage: '',
          bgContainer: '',
          bgMusic: '',
          category: 'slots',
        };
      }
      setGameConfig(config);
      setBaseBet(1.0);
    };
    initGame();
  }, []);

  useEffect(() => {
    if (gameConfig && gameConfig.bgMusic) {
      playGameMusic(gameConfig.bgMusic);
    }
    return () => {
      stopGameMusic();
    };
  }, [gameConfig]);

  // Handle auto-spins
  useEffect(() => {
    if (autoPlay && autoSpinsLeft > 0 && !isSpinning && !freeSpinsActive) {
      const timer = setTimeout(() => {
        spin();
      }, isTurbo === 'turbo' ? 300 : 700);
      return () => clearTimeout(timer);
    } else if (autoPlay && autoSpinsLeft === 0) {
      setAutoPlay(false);
    }
  }, [autoPlay, autoSpinsLeft, isSpinning, freeSpinsActive, isTurbo]);

  // Handle Free Spins Autoplay loop
  useEffect(() => {
    if (freeSpinsActive && freeSpins > 0 && !isSpinning) {
      const timer = setTimeout(() => {
        spin();
      }, isTurbo === 'turbo' ? 350 : 800);
      return () => clearTimeout(timer);
    } else if (freeSpinsActive && freeSpins === 0 && !isSpinning) {
      setFreeSpinsActive(false);
      if (totalFreeSpinWin > 0) {
        setShowBigWin(true);
        triggerBigWinConfetti();
      }
    }
  }, [freeSpinsActive, freeSpins, isSpinning, totalFreeSpinWin]);

  const playSafeSfx = (type: 'spin' | 'click' | 'win') => {
    if (isMuted) return;
    try {
      playSfx(type);
    } catch {}
  };

  // Perform cascading slide-down and populate new symbols
  const processCascade = async (currentGrid: string[][], previousWins: { r: number; c: number }[], currentAccumulatedWin = 0) => {
    playSafeSfx('click');

    const afterExplosion = currentGrid.map((row, r) =>
      row.map((sym, c) => {
        const isWin = previousWins.some(p => p.r === r && p.c === c);
        if (isWin) {
          const frameKey = `${r}_${c}`;
          if (goldenFrames.includes(frameKey)) {
            return 'WILD';
          }
          return null;
        }
        return sym;
      })
    );

    const cascadedGrid: (string | null)[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    for (let c = 0; c < COLS; c++) {
      const colSymbols: (string | null)[] = [];
      for (let r = 0; r < ROWS; r++) {
        if (afterExplosion[r][c] !== null) {
          colSymbols.push(afterExplosion[r][c]);
        }
      }

      const nullCount = ROWS - colSymbols.length;
      const finalCol = [...Array(nullCount).fill(null), ...colSymbols];

      for (let r = 0; r < ROWS; r++) {
        cascadedGrid[r][c] = finalCol[r];
      }
    }

    const finalNewGrid = cascadedGrid.map(row =>
      row.map(sym => {
        if (sym === null) {
          return WEIGHTED_SYMBOLS[Math.floor(Math.random() * WEIGHTED_SYMBOLS.length)];
        }
        return sym;
      })
    );

    const newGoldenFrames: string[] = [];
    for (let c = 1; c <= 3; c++) {
      if (Math.random() < 0.4) {
        const r = Math.floor(Math.random() * ROWS);
        newGoldenFrames.push(`${r}_${c}`);
      }
    }

    setGoldenFrames(newGoldenFrames);
    setGrid(finalNewGrid);

    setTimeout(() => {
      evaluateCascadeWins(finalNewGrid, currentAccumulatedWin);
    }, isTurbo === 'turbo' ? 240 : 400);
  };

  // Spin core function
  const spin = async () => {
    if (isSpinning) return;

    const cost = freeSpinsActive ? 0 : activeBet;
    if (!freeSpinsActive && (!user || user.balance < cost)) {
      setAutoPlay(false);
      setAlertModal({
        isOpen: true,
        message: 'Saldo insuficiente para realizar a aposta.',
        type: 'insufficient_balance',
      });
      return;
    }

    if (freeSpinsActive) {
      setFreeSpins(prev => Math.max(0, prev - 1));
    }

    setIsSpinning(true);
    setWinAmount(0);
    setShowWinCelebration(false);
    setShowBigWin(false);
    setWinningPositions([]);
    setIsShaking(false);
    setMultiplier(1);
    playSafeSfx('spin');
    setSpinningCols([true, true, true, true, true]);

    const balancePromise = !freeSpinsActive
      ? updateBalance(-cost, 'bet', 'calavera-ink', { bet: cost })
      : Promise.resolve();

    const spinOutcomePromise = SlotService.requestSpin({
      userId: user?.id,
      gameId: 'calavera-ink',
      activeBet,
      freeSpinsActive,
      freeSpinsMultiplier,
    });

    const [outcome] = await Promise.all([spinOutcomePromise, balancePromise]);

    const finalGrid = outcome.finalGrid;
    const newGoldenFrames = outcome.goldenFrames || [];
    setGoldenFrames(newGoldenFrames);
    setGrid(finalGrid);

    const stagger = isTurbo === 'turbo' ? [40, 70, 100, 130, 160] : [70, 120, 170, 220, 270];

    for (let idx = 0; idx < COLS; idx++) {
      await new Promise(r => setTimeout(r, stagger[idx] - (idx > 0 ? stagger[idx - 1] : 0)));
      setSpinningCols(prev => {
        const next = [...prev];
        next[idx] = false;
        return next;
      });
      playSafeSfx('click');
    }

    evaluateCascadeWins(finalGrid, 0, outcome.targetPrize || 999999);
  };

  // Evaluate wins inside cascade
  const evaluateCascadeWins = async (currentGrid: string[][], currentAccumulatedWin = 0, targetCap = 999999) => {
    const PAYTABLE: Record<string, number[]> = {
      'SKULL': [0, 0, 0, 3.0, 6.0, 15.0],
      'GUN': [0, 0, 0, 2.5, 5.0, 10.0],
      'GUITAR': [0, 0, 0, 2.0, 4.0, 8.0],
      'MARACAS': [0, 0, 0, 1.5, 3.0, 6.0],
      'TEQUILA': [0, 0, 0, 1.0, 2.0, 4.0],
      'A': [0, 0, 0, 0.6, 1.2, 2.5],
      'K': [0, 0, 0, 0.5, 1.0, 2.0],
      'Q': [0, 0, 0, 0.4, 0.8, 1.6],
      'J': [0, 0, 0, 0.3, 0.6, 1.2],
      '10': [0, 0, 0, 0.2, 0.4, 0.8],
    };

    let totalSpinWin = 0;
    const newWinningPositions: { r: number; c: number }[] = [];

    let scatterCount = 0;
    currentGrid.forEach(row => {
      row.forEach(sym => {
        if (sym === 'SCATTER') scatterCount++;
      });
    });

    const scatterTriggered = scatterCount >= 3;

    Object.keys(PAYTABLE).forEach(symbol => {
      let ways = 1;
      let matchCount = 0;
      const tempPositions: { r: number; c: number }[] = [];

      for (let c = 0; c < COLS; c++) {
        let countInCol = 0;
        const colPositions: { r: number; c: number }[] = [];

        for (let r = 0; r < ROWS; r++) {
          if (currentGrid[r][c] === symbol || currentGrid[r][c] === 'WILD') {
            countInCol++;
            colPositions.push({ r, c });
          }
        }

        if (countInCol > 0) {
          ways *= countInCol;
          matchCount++;
          tempPositions.push(...colPositions);
        } else {
          break;
        }
      }

      if (matchCount >= 3) {
        const payoutVal = PAYTABLE[symbol][matchCount];
        if (payoutVal > 0) {
          let cashWin = baseBet * payoutVal * ways * (freeSpinsActive ? freeSpinsMultiplier : multiplier);

          if (targetCap > 0) {
            const remainingCap = targetCap - currentAccumulatedWin - totalSpinWin;
            if (cashWin > remainingCap) {
              cashWin = Math.max(0, remainingCap);
            }
          }

          totalSpinWin += cashWin;

          tempPositions.forEach(pos => {
            if (pos.c < matchCount && !newWinningPositions.some(p => p.r === pos.r && p.c === pos.c)) {
              newWinningPositions.push(pos);
            }
          });
        }
      }
    });

    if (totalSpinWin > 0) {
      const newAccumulated = currentAccumulatedWin + totalSpinWin;
      setWinningPositions(newWinningPositions);
      setWinAmount(newAccumulated);

      if (user) {
        await updateBalance(totalSpinWin, 'win', 'calavera-ink', { winningPositions: newWinningPositions });
        await PrizeService.commitPrize(user.id, totalSpinWin);
      }
      playSafeSfx('win');

      if (freeSpinsActive) {
        setTotalFreeSpinWin(prev => prev + totalSpinWin);
      }

      setTimeout(() => {
        setMultiplier(prev => {
          if (prev === 1) return 2;
          if (prev === 2) return 3;
          return prev + 2;
        });

        processCascade(currentGrid, newWinningPositions, newAccumulated);
      }, isTurbo === 'turbo' ? 280 : 450);
    } else {
      setWinningPositions([]);
      setIsSpinning(false);

      if (scatterTriggered) {
        playSafeSfx('win');
        setFreeSpins(12);
        setTotalFreeSpinWin(0);
        setFreeSpinsMultiplier(2);
        setFreeSpinsActive(true);
        setAutoPlay(false);
      }

      if (currentAccumulatedWin > 0) {
        if (currentAccumulatedWin >= baseBet * 20) {
          setShowBigWin(true);
          setIsShaking(true);
          triggerBigWinConfetti();
        } else if (currentAccumulatedWin > baseBet) {
          setShowWinCelebration(true);
          triggerWinConfetti(currentAccumulatedWin, baseBet);
        }
      }

      if (autoPlay && autoSpinsLeft > 0) {
        setAutoSpinsLeft(prev => prev - 1);
      }
    }
  };

  return (
    <GameBackgroundStage
      salonBg={gameConfig?.bgPage}
      fallbackSalonBg="/assets/aistudio/Estudio_Calavera_Ink_67d6d0c1.png"
      salonScrimClass="bg-black/25"
      machineBg={gameConfig?.bgContainer}
      machineBaseClass="bg-[#05030b]"
      machineScrimClass="bg-black/70"
      maxWidthClass="max-w-[440px]"
      overlays={
        <>
          {/* 1. Menu Modal (≡): Resumo Saldo/Ganhos, Turbo, Áudio, Regras e Sair */}
          {showMenuModal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
              <div className="w-full max-w-sm rounded-3xl border border-amber-500/30 bg-neutral-900 p-6 shadow-2xl relative overflow-hidden flex flex-col gap-4">
                <header className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-black text-sm tracking-wider uppercase text-amber-400 flex items-center gap-2">
                    <Menu size={18} />
                    Menu Calavera Ink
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
                    onClick={() => {
                      playSafeSfx('click');
                      setIsTurbo(prev => (prev === 'none' ? 'turbo' : 'none'));
                    }}
                    className={`w-full py-3 px-4 rounded-xl border font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer ${
                      isTurbo === 'turbo'
                        ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Zap size={16} className={isTurbo === 'turbo' ? 'text-amber-400 fill-amber-400' : 'text-white/60'} />
                      Modo Turbo ({isTurbo === 'turbo' ? 'Ativado' : 'Normal'})
                    </span>
                    <span>{isTurbo === 'turbo' ? 'ON' : 'OFF'}</span>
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
                    onClick={() => { setShowMenuModal(false); setShowInfoModal(true); }}
                    className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Info size={16} className="text-fuchsia-400" />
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

          {/* 2. Info / Rules Modal */}
          <AnimatePresence>
            {showInfoModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                  className="bg-neutral-900 border border-yellow-500/30 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative"
                >
                  <button
                    onClick={() => setShowInfoModal(false)}
                    className="absolute top-4 right-4 text-white/50 hover:text-white cursor-pointer"
                  >
                    <X size={20} />
                  </button>

                  <h3 className="text-lg font-black text-yellow-400 mb-3 tracking-wider">REGRAS DO JOGO</h3>
                  <div className="space-y-3 text-xs text-white/80 overflow-y-auto max-h-[320px] pr-1">
                    <p><strong>Calavera Ink</strong> é um slot de 5 colunas e 4 linhas com <strong>243 linhas</strong>, cascatas ativas e multiplicadores crescentes.</p>
                    <p><strong>Multiplicadores:</strong> Toda vitória em cascata eleva o multiplicador da rodada (<strong>x1 → x2 → x3 → x5</strong>).</p>
                    <p><strong>Moldura Dourada:</strong> Símbolos marcados com moldura dourada nas colunas centrais viram <strong>WILD</strong> quando participam de uma vitória.</p>
                    <p><strong>Rodadas Grátis:</strong> 3 ou mais símbolos <strong>SCATTER</strong> ativam 12 Rodadas Grátis com multiplicadores dobrados.</p>
                    <p className="text-amber-300 font-semibold bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                      Todos os ganhos conquistados são acumulados para resgate em tatuagem com Lédio Tattoo.
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3. Bet Selection Modal */}
          <AnimatePresence>
            {showBetSelectionModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                  className="bg-neutral-900 border border-yellow-500/30 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative"
                >
                  <button
                    onClick={() => setShowBetSelectionModal(false)}
                    className="absolute top-4 right-4 text-white/50 hover:text-white cursor-pointer"
                  >
                    <X size={20} />
                  </button>

                  <h3 className="text-base font-black text-yellow-400 mb-4 tracking-wider uppercase text-center">Selecionar Aposta</h3>

                  <div className="grid grid-cols-3 gap-2">
                    {[0.4, 0.8, 1.0, 2.0, 4.0, 10.0, 20.0, 50.0, 100.0].map(val => (
                      <button
                        key={val}
                        onClick={() => {
                          playSafeSfx('click');
                          setBaseBet(val);
                          setShowBetSelectionModal(false);
                        }}
                        className={`py-3 rounded-xl border text-xs font-bold font-mono transition-all cursor-pointer ${
                          baseBet === val
                            ? 'bg-yellow-500 text-black border-yellow-400'
                            : 'bg-slate-950 border-white/10 text-white/70 hover:bg-white/5'
                        }`}
                      >
                        R$ {val.toFixed(2)}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showWinCelebration && <WinCelebrationIndicator amount={winAmount} />}
            {showBigWin && (
              <BigWinScreen
                amount={!freeSpinsActive && totalFreeSpinWin > 0 && winAmount === 0 ? totalFreeSpinWin : winAmount}
                onClose={() => { setShowBigWin(false); setIsShaking(false); }}
              />
            )}
          </AnimatePresence>

          <ConfirmExitModal
            isOpen={showExitModal}
            isSpinning={isSpinning || freeSpinsActive}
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
      <div className="relative flex flex-col justify-between h-full w-full bg-[#05030b] overflow-hidden select-none">

        {/* 1. TOP GOTHIC SKULL SCENE & FLOATING BACK / LT JOGOS LOGO */}
        <section className="relative h-[25%] min-h-[155px] max-h-[212px] shrink-0 overflow-hidden">
          <img
            src={CALAVERA_TOP_HERO}
            alt="Caveira Dourada Calavera Ink"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[center_24%] brightness-105 contrast-110 pointer-events-none"
          />

          {/* Atmospheric dark violet & obsidian melt */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-[#05030b] pointer-events-none" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 12% 40%, rgba(168, 85, 247, 0.22), transparent 45%), radial-gradient(circle at 88% 40%, rgba(168, 85, 247, 0.22), transparent 45%)',
            }}
          />

          {/* Top-Left: Discreet Back Arrow + Brush LT JOGOS Logo */}
          <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1">
            <button
              onClick={() => setShowExitModal(true)}
              aria-label="Voltar para o lobby"
              className="w-7 h-7 rounded-full bg-black/55 hover:bg-black/85 border border-white/15 text-white/85 hover:text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer backdrop-blur-sm"
            >
              <ArrowLeft size={14} />
            </button>
            <CalaveraLTJogosLogo />
          </div>
        </section>

        {/* 2. OVERLAPPING CALAVERA INK TITLE + MOLDURA DOURADA MULTIPLIER PLAQUE */}
        <div className="relative z-30 -mt-14 -mb-3 px-2.5 flex items-end justify-between gap-1 shrink-0">
          <div className="flex-1 flex justify-center sm:pl-6">
            <CalaveraInkTitle />
          </div>
          <div className="mb-2.5">
            <CalaveraMultiplierPlaque multiplier={freeSpinsActive ? freeSpinsMultiplier : multiplier} />
          </div>
        </div>

        {/* 3. CENTER 5x4 GOLD SLOT FRAME WITH 243 LINHAS PLAQUES & CANDLES */}
        <main className="relative z-20 flex-1 min-h-0 px-2 pt-1 flex items-center justify-center">
          <div className={`relative w-full h-full max-h-[410px] flex items-center justify-center ${isShaking ? 'animate-bounce' : ''}`}>
            {/* Ambient purple/gold aura */}
            <div
              className="absolute -inset-2 rounded-3xl blur-lg opacity-70 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 0% 50%, rgba(168,85,247,0.42), transparent 45%), radial-gradient(circle at 100% 50%, rgba(168,85,247,0.42), transparent 45%), radial-gradient(circle at 50% 0%, rgba(245,197,24,0.22), transparent 45%)',
              }}
            />

            {/* Left Vertical 243 LINHAS Plaque */}
            <CalaveraSidePlaque side="left" />

            {/* Ornate Metallic Gold Frame */}
            <div className="relative flex-1 h-full p-[3.5px] rounded-2xl bg-gradient-to-b from-[#fff5b8] via-[#e2a919] to-[#875804] shadow-[0_0_26px_rgba(245,197,24,0.26)]">
              <div className="w-full h-full p-[2px] rounded-[13px] bg-gradient-to-b from-[#5e3b03] via-[#f5c518]/45 to-[#3d2501]">
                {/* Inner Dark 5-Column Reel Grid */}
                <div className="relative w-full h-full rounded-[11px] bg-[#040409] grid grid-cols-5 overflow-hidden">
                  {Array.from({ length: COLS }).map((_, cIndex) => {
                    const isColSpinning = spinningCols[cIndex];
                    return (
                      <div
                        key={cIndex}
                        className="relative h-full bg-gradient-to-b from-[#0b0812] via-[#040409] to-[#0a0612] border-r border-[#d49e1c]/40 last:border-r-0 overflow-hidden"
                      >
                        {isColSpinning ? (
                          <div className="absolute inset-0 flex flex-col items-center justify-around h-[260%] animate-spin-reels opacity-60 blur-[1px]">
                            {SPIN_STRIP.map((sym, idx) => (
                              <div key={idx} className="w-full h-[10%] flex items-center justify-center p-1">
                                <CalaveraSymbolArt symbol={sym} />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="grid grid-rows-4 h-full w-full">
                            {grid.map((row, rIndex) => {
                              const sym = row[cIndex];
                              const frameKey = `${rIndex}_${cIndex}`;
                              const isWinning = winningPositions.some(p => p.r === rIndex && p.c === cIndex);
                              const hasGoldenFrame = goldenFrames.includes(frameKey);

                              return (
                                <div
                                  key={rIndex}
                                  className={`relative w-full h-full flex items-center justify-center p-0.5 transition-all duration-150 ${
                                    isWinning
                                      ? 'bg-gradient-to-b from-amber-500/25 via-fuchsia-500/20 to-amber-500/25 z-20 ring-1 ring-amber-400/80 rounded-sm'
                                      : ''
                                  }`}
                                >
                                  <CalaveraSymbolArt
                                    symbol={sym}
                                    isWinning={isWinning}
                                    hasGoldenFrame={hasGoldenFrame}
                                  />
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

              {/* Bottom-Left & Bottom-Right Flickering Candles on Gold Frame */}
              <div className="absolute -bottom-1.5 -left-2 z-30">
                <CalaveraCandleCluster align="left" />
              </div>
              <div className="absolute -bottom-1.5 -right-2 z-30">
                <CalaveraCandleCluster align="right" />
              </div>
            </div>

            {/* Right Vertical 243 LINHAS Plaque */}
            <CalaveraSidePlaque side="right" />
          </div>
        </main>

        {/* 4. ROW 1: FULL-WIDTH 3 GOLD CAPSULES (SALDO | APOSTA [-/+] | GANHO) */}
        <section className="relative z-20 shrink-0 px-3 pt-2 pb-1">
          <div className="grid grid-cols-[1fr_1.28fr_1fr] gap-2 items-stretch">
            {/* Capsule 1: SALDO */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#ffe985] via-[#d99d14] to-[#7a5003] shadow-[0_2px_8px_rgba(0,0,0,0.85)] min-w-0">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#1d1514] to-[#070506] px-1.5 py-1 flex flex-col items-center justify-center text-center">
                <span className="text-[8px] font-black tracking-wider text-white/90 uppercase leading-none">
                  SALDO
                </span>
                <span className="text-[12.5px] font-black text-white tabular-nums mt-0.5 truncate max-w-full leading-tight">
                  R$ {Number(user?.balance || 0).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Capsule 2: APOSTA with (-) and (+) */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#ffe985] via-[#d99d14] to-[#7a5003] shadow-[0_2px_8px_rgba(0,0,0,0.85)] min-w-0">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#1d1514] to-[#070506] px-1.5 py-1 flex items-center justify-between gap-1">
                <button
                  onClick={() => {
                    playSafeSfx('click');
                    setBaseBet(prev => Math.max(0.4, Math.round((prev - 0.2) * 100) / 100));
                  }}
                  disabled={isSpinning || baseBet <= 0.4 || freeSpinsActive}
                  aria-label="Diminuir aposta"
                  className="w-7 h-7 rounded-full bg-gradient-to-b from-[#ffe985] to-[#b47408] text-[#140a02] flex items-center justify-center shrink-0 active:scale-95 disabled:opacity-35 cursor-pointer transition-all shadow-sm"
                >
                  <Minus size={13} strokeWidth={3.2} />
                </button>

                <button
                  onClick={() => !isSpinning && !freeSpinsActive && setShowBetSelectionModal(true)}
                  disabled={isSpinning || freeSpinsActive}
                  className="flex flex-col items-center justify-center min-w-0 cursor-pointer"
                >
                  <span className="text-[8px] font-black tracking-wider text-white/90 uppercase leading-none">
                    APOSTA
                  </span>
                  <span className="text-[12px] font-black text-[#ffd43b] tabular-nums mt-0.5 whitespace-nowrap leading-tight">
                    R$ {activeBet.toFixed(2)}
                  </span>
                </button>

                <button
                  onClick={() => {
                    playSafeSfx('click');
                    setBaseBet(prev => Math.min(100, Math.round((prev + 0.2) * 100) / 100));
                  }}
                  disabled={isSpinning || baseBet >= 100 || freeSpinsActive}
                  aria-label="Aumentar aposta"
                  className="w-7 h-7 rounded-full bg-gradient-to-b from-[#ffe985] to-[#b47408] text-[#140a02] flex items-center justify-center shrink-0 active:scale-95 disabled:opacity-35 cursor-pointer transition-all shadow-sm"
                >
                  <Plus size={13} strokeWidth={3.2} />
                </button>
              </div>
            </div>

            {/* Capsule 3: GANHO */}
            <div className="p-[1.5px] rounded-xl bg-gradient-to-b from-[#ffe985] via-[#d99d14] to-[#7a5003] shadow-[0_2px_8px_rgba(0,0,0,0.85)] min-w-0">
              <div className="h-full rounded-[10.5px] bg-gradient-to-b from-[#1d1514] to-[#070506] px-1.5 py-1 flex flex-col items-center justify-center text-center">
                <span className="text-[8px] font-black tracking-wider text-white/90 uppercase leading-none">
                  GANHO
                </span>
                <span
                  className={`text-[12.5px] font-black tabular-nums mt-0.5 truncate max-w-full leading-tight ${
                    winAmount > 0 ? 'text-[#ffd43b]' : 'text-white'
                  }`}
                >
                  R$ {winAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. ROW 2: 3 ACTION BUTTONS (MENU | GIRAR | AUTO) + SLOGAN FOOTER */}
        <footer className="relative z-20 shrink-0 px-4 pt-1 pb-2 flex flex-col items-center gap-1 overflow-hidden">
          {/* Bottom Corner Candles */}
          <div className="absolute left-2 -bottom-0.5 z-10 opacity-90 pointer-events-none">
            <CalaveraCandleCluster align="left" />
          </div>
          <div className="absolute right-2 -bottom-0.5 z-10 opacity-90 pointer-events-none">
            <CalaveraCandleCluster align="right" />
          </div>

          <div className="relative z-20 w-full max-w-[300px] flex items-center justify-between gap-4">
            {/* Left: Menu (≡) */}
            <button
              onClick={() => { playSafeSfx('click'); setShowMenuModal(true); }}
              aria-label="Menu do jogo"
              className="w-12 h-12 rounded-full border-2 border-[#f5c518] bg-gradient-to-b from-[#231910] to-[#080506] text-[#ffd43b] flex items-center justify-center shadow-[0_2px_12px_rgba(0,0,0,0.9)] hover:brightness-110 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Menu size={20} strokeWidth={2.6} />
            </button>

            {/* Center: Oversized Spin Button */}
            <button
              onClick={spin}
              disabled={isSpinning || (freeSpinsActive && freeSpins > 0)}
              aria-label="Girar rolos"
              className="relative w-[64px] h-[64px] rounded-full p-[3.5px] bg-gradient-to-b from-[#fff5b8] via-[#eab308] to-[#854d0e] shadow-[0_0_22px_rgba(168,85,247,0.75)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-90 cursor-pointer shrink-0 flex items-center justify-center"
            >
              <div
                className="w-full h-full rounded-full flex items-center justify-center border border-[#fde047]/60"
                style={{
                  background: 'radial-gradient(circle at 50% 35%, #7E22CE 0%, #3B0764 60%, #140326 100%)',
                }}
              >
                <svg
                  viewBox="0 0 48 48"
                  className={`w-9 h-9 text-[#ffd43b] drop-shadow-[0_0_6px_rgba(250,204,21,0.75)] ${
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

            {/* Right: AUTO */}
            <button
              onClick={() => {
                playSafeSfx('click');
                if (autoPlay) {
                  setAutoPlay(false);
                  setAutoSpinsLeft(0);
                } else {
                  setAutoPlay(true);
                  setAutoSpinsLeft(10);
                }
              }}
              aria-label="Giro Automático"
              className={`w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 ${
                autoPlay
                  ? 'border-[#00F5FF] bg-gradient-to-b from-purple-900 to-[#0e041f] text-[#00F5FF] shadow-[0_0_12px_rgba(0,245,255,0.6)]'
                  : 'border-[#f5c518] bg-gradient-to-b from-[#231910] to-[#080506] text-[#ffd43b] shadow-[0_2px_12px_rgba(0,0,0,0.9)] hover:brightness-110'
              }`}
            >
              <RefreshCw size={15} className={autoPlay ? 'animate-spin' : ''} strokeWidth={2.5} />
              <span className="text-[7.5px] font-black tracking-wider uppercase leading-none mt-0.5 text-white">
                {autoPlay ? `${autoSpinsLeft}` : 'AUTO'}
              </span>
            </button>
          </div>

          {freeSpinsActive && (
            <div
              className="relative z-20 px-6 py-0.5 flex flex-col items-center justify-center text-center"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(147, 51, 234, 0.55) 0%, rgba(88, 28, 135, 0.25) 55%, transparent 78%)',
              }}
            >
              <span className="text-[10.5px] font-black italic tracking-wider text-amber-300 uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] animate-pulse">
                RODADAS GRÁTIS: {freeSpins} RESTANTES · x{freeSpinsMultiplier}
              </span>
            </div>
          )}
        </footer>
      </div>
    </GameBackgroundStage>
  );
}
