import React, { useState } from 'react';
import topHeroImg from '../../assets/images/calavera_ink_top_hero_1796944347904.jpg';
import wildImg from '../../assets/images/calavera_sym_wild_1796944348779.jpg';
import scatterImg from '../../assets/images/calavera_sym_scatter_1796944348956.jpg';
import sugarSkullImg from '../../assets/images/calavera_sym_sugar_skull_1796944349047.jpg';
import inkBottleImg from '../../assets/images/calavera_sym_ink_bottle_1796944348546.jpg';
import purpleMachineImg from '../../assets/images/calavera_sym_purple_machine_1796944348737.jpg';

export const CALAVERA_TOP_HERO = topHeroImg;

const GENERATED_CALAVERA_ASSETS: Record<string, { src: string; alt: string; scaleClass?: string }> = {
  WILD: { src: wildImg, alt: 'Coringa Calavera Wild', scaleClass: 'scale-[1.08]' },
  SCATTER: { src: scatterImg, alt: 'Scatter Rosa Roxa', scaleClass: 'scale-[1.08]' },
  SKULL: { src: sugarSkullImg, alt: 'Caveira Mexicana', scaleClass: 'scale-[1.05]' },
  TEQUILA: { src: inkBottleImg, alt: 'Frasco de Tinta INK', scaleClass: 'scale-[1.08]' },
  GUN: { src: purpleMachineImg, alt: 'Máquina Roxa', scaleClass: 'scale-[1.06]' },
};

export const CalaveraLTJogosLogo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex flex-col items-center leading-none select-none ${className}`}>
    <svg viewBox="0 0 88 28" className="w-14 h-5 overflow-visible drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
      <path d="M 4 23 Q 42 15, 84 19 Q 48 22, 6 26 Z" fill="#E11D48" opacity="0.92" />
      <text
        x="44"
        y="20"
        textAnchor="middle"
        fill="#FF1E2D"
        stroke="#160205"
        strokeWidth="2.4"
        paintOrder="stroke"
        fontSize="23"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="Outfit, Impact, sans-serif"
      >
        LT
      </text>
    </svg>
    <span
      className="text-[10px] font-black tracking-[0.2em] text-white uppercase -mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]"
      style={{ fontStyle: 'italic' }}
    >
      JOGOS
    </span>
  </div>
);

export const CalaveraInkTitle: React.FC = () => (
  <div className="relative flex flex-col items-center justify-center pointer-events-none select-none w-full max-w-[270px]">
    <div
      className="absolute inset-x-4 top-2 bottom-0 rounded-full blur-lg opacity-65"
      style={{
        background:
          'radial-gradient(circle at 50% 65%, rgba(168, 85, 247, 0.75), transparent 65%), radial-gradient(circle at 50% 35%, rgba(245, 197, 24, 0.5), transparent 60%)',
      }}
    />
    <svg viewBox="0 0 320 105" className="relative z-10 w-full h-auto overflow-visible drop-shadow-[0_4px_10px_rgba(0,0,0,0.98)]">
      <defs>
        <linearGradient id="calGoldTitle" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF6B3" />
          <stop offset="42%" stopColor="#F5B71A" />
          <stop offset="85%" stopColor="#B86B05" />
          <stop offset="100%" stopColor="#FFE17D" />
        </linearGradient>
        <linearGradient id="calInkTitle" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="50%" stopColor="#E879F9" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>
        <path id="calaveraCurve" d="M 18 58 Q 160 22, 302 58" />
      </defs>

      {/* Arched Distressed Gold CALAVERA */}
      <text
        fill="url(#calGoldTitle)"
        stroke="#130802"
        strokeWidth="8"
        paintOrder="stroke"
        fontFamily="Outfit, Impact, sans-serif"
        fontWeight="900"
        fontSize="50"
        fontStyle="italic"
        letterSpacing="1"
      >
        <textPath href="#calaveraCurve" startOffset="50%" textAnchor="middle">
          CALAVERA
        </textPath>
      </text>

      {/* Purple Brush Ink Splatter Behind INK */}
      <path
        d="M 88 78 Q 160 66, 234 75 Q 204 94, 160 92 Q 112 95, 88 78 Z"
        fill="#581C87"
        opacity="0.7"
      />

      {/* Slanted Neon Purple INK */}
      <text
        x="160"
        y="94"
        textAnchor="middle"
        fill="url(#calInkTitle)"
        stroke="#10031C"
        strokeWidth="6.5"
        paintOrder="stroke"
        fontFamily="Outfit, Impact, sans-serif"
        fontWeight="900"
        fontSize="40"
        fontStyle="italic"
        letterSpacing="3"
      >
        INK
      </text>
    </svg>
  </div>
);

export const CalaveraMultiplierPlaque: React.FC<{ multiplier: number }> = ({ multiplier }) => (
  <div className="shrink-0 p-[1.5px] rounded-lg bg-gradient-to-b from-[#fff2a6] via-[#d99d14] to-[#6e4702] shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
    <div className="rounded-[6.5px] bg-gradient-to-b from-[#231910] to-[#0a0705] px-2 py-1 flex flex-col items-center">
      <span className="text-[7.5px] font-black tracking-wider text-[#fcd34d] uppercase leading-none whitespace-nowrap">
        MOLDURA DOURADA!
      </span>
      <div className="flex items-center gap-1.5 mt-0.5 leading-none">
        {[1, 2, 3, 5].map((val) => {
          const isActive = val === 5 ? multiplier >= 5 : multiplier === val;
          return (
            <span
              key={val}
              className={`font-black tabular-nums transition-all duration-200 ${
                isActive
                  ? 'text-[14px] text-[#ffd43b] scale-110 drop-shadow-[0_0_8px_rgba(250,204,21,0.9)]'
                  : 'text-[11px] text-white/45'
              }`}
            >
              x{val === 5 && multiplier > 5 ? multiplier : val}
            </span>
          );
        })}
      </div>
    </div>
  </div>
);

export const CalaveraSidePlaque: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <div
    className={`w-[18px] py-3 rounded-md border border-[#eab308]/85 bg-gradient-to-b from-[#291b07] via-[#130c03] to-[#291b07] flex items-center justify-center shadow-[0_0_10px_rgba(0,0,0,0.9)] shrink-0 z-30 ${
      side === 'left' ? '-mr-1.5' : '-ml-1.5'
    }`}
  >
    <span
      className="text-[7.5px] font-black tracking-[0.18em] text-[#fcd34d] uppercase whitespace-nowrap select-none"
      style={{ writingMode: 'vertical-rl', textOrientation: 'upright' }}
    >
      243 LINHAS
    </span>
  </div>
);

export const CalaveraCandleCluster: React.FC<{ align: 'left' | 'right' }> = ({ align }) => (
  <div className={`flex items-end gap-0.5 pointer-events-none select-none ${align === 'right' ? 'flex-row-reverse' : ''}`}>
    <div className="flex flex-col items-center">
      <div className="w-1.5 h-2.5 rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-white animate-pulse shadow-[0_0_8px_#f59e0b]" />
      <div className="w-2.5 h-6 rounded-t-sm bg-gradient-to-b from-[#fef3c7] to-[#b45309] border border-black/50" />
    </div>
    <div className="flex flex-col items-center">
      <div className="w-1.5 h-2 rounded-full bg-gradient-to-t from-orange-600 via-yellow-300 to-white animate-pulse shadow-[0_0_6px_#f59e0b]" />
      <div className="w-2 h-4 rounded-t-sm bg-gradient-to-b from-[#fde68a] to-[#92400e] border border-black/50" />
    </div>
  </div>
);

export const CalaveraSymbolArt: React.FC<{
  symbol: string;
  isWinning?: boolean;
  hasGoldenFrame?: boolean;
}> = ({ symbol, isWinning = false, hasGoldenFrame = false }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const generated = GENERATED_CALAVERA_ASSETS[symbol];

  const glowClass = isWinning
    ? 'drop-shadow-[0_0_14px_rgba(250,204,21,0.95)] scale-[1.06] brightness-110 z-10'
    : 'drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]';

  const frameClass = `relative flex items-center justify-center w-full h-full p-0.5 transition-all duration-200 ${
    hasGoldenFrame
      ? 'border-2 border-amber-400 rounded-lg bg-gradient-to-b from-amber-500/20 to-amber-900/25 shadow-[inset_0_0_10px_rgba(251,191,36,0.45)]'
      : ''
  }`;

  if (generated && !imgFailed) {
    return (
      <div className={`${frameClass} ${glowClass}`}>
        <img
          src={generated.src}
          alt={generated.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-[92%] h-[92%] object-contain mix-blend-lighten select-none pointer-events-none ${generated.scaleClass || ''}`}
        />
      </div>
    );
  }

  switch (symbol) {
    case 'GUITAR': // Mapped visually to the Golden Jeweled Crown from reference
      return (
        <div className={`${frameClass} ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[88%] h-[88%]">
            <defs>
              <linearGradient id="calCrownGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF7BE" />
                <stop offset="45%" stopColor="#F5C518" />
                <stop offset="100%" stopColor="#925E04" />
              </linearGradient>
            </defs>
            <path
              d="M 16 70 L 12 32 L 32 48 L 50 22 L 68 48 L 88 32 L 84 70 Z"
              fill="url(#calCrownGold)"
              stroke="#140A02"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect x="16" y="68" width="68" height="12" rx="4" fill="url(#calCrownGold)" stroke="#140A02" strokeWidth="2.8" />
            {/* Jewels */}
            <circle cx="50" cy="20" r="4.5" fill="#FFF7BE" stroke="#140A02" strokeWidth="1.5" />
            <circle cx="12" cy="30" r="4" fill="#FFF7BE" stroke="#140A02" strokeWidth="1.5" />
            <circle cx="88" cy="30" r="4" fill="#FFF7BE" stroke="#140A02" strokeWidth="1.5" />
            <circle cx="50" cy="74" r="4.5" fill="#EF4444" stroke="#140A02" strokeWidth="1.4" />
            <circle cx="30" cy="74" r="3.5" fill="#3B82F6" stroke="#140A02" strokeWidth="1.4" />
            <circle cx="70" cy="74" r="3.5" fill="#10B981" stroke="#140A02" strokeWidth="1.4" />
            <ellipse cx="50" cy="54" rx="5.5" ry="7" fill="#DC2626" stroke="#140A02" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'MARACAS': // Mapped visually to the Vibrant Crimson Traditional Rose from reference
      return (
        <div className={`${frameClass} ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[88%] h-[88%]">
            <defs>
              <radialGradient id="calRedRose" cx="45%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#FF4D6D" />
                <stop offset="55%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#590D22" />
              </radialGradient>
            </defs>
            <path d="M 18 32 Q 8 24, 28 24 Z" fill="#16A34A" stroke="#070709" strokeWidth="2.4" />
            <path d="M 82 32 Q 92 24, 72 24 Z" fill="#16A34A" stroke="#070709" strokeWidth="2.4" />
            <path d="M 18 70 Q 10 84, 34 74 Z" fill="#15803D" stroke="#070709" strokeWidth="2.4" />
            <path d="M 82 70 Q 90 84, 66 74 Z" fill="#15803D" stroke="#070709" strokeWidth="2.4" />
            <circle cx="50" cy="50" r="30" fill="url(#calRedRose)" stroke="#070709" strokeWidth="3" />
            <path d="M 26 48 C 25 26, 75 26, 74 48 C 74 68, 26 68, 26 48 Z" fill="#EF233C" stroke="#070709" strokeWidth="2.4" />
            <path d="M 35 49 C 35 35, 65 35, 65 49 C 65 62, 35 62, 35 49 Z" fill="#B91C1C" stroke="#070709" strokeWidth="2" />
            <path d="M 43 49 Q 50 41, 57 49 Q 50 57, 43 49 Z" fill="#7F1D1D" stroke="#070709" strokeWidth="1.6" />
          </svg>
        </div>
      );

    case 'A':
      return (
        <div className={`${frameClass} ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[84%] h-[84%]">
            <defs>
              <linearGradient id="calLetA" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FF5252" />
                <stop offset="55%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#7F1D1D" />
              </linearGradient>
            </defs>
            <text
              x="50"
              y="76"
              textAnchor="middle"
              fill="url(#calLetA)"
              stroke="#FCA5A5"
              strokeWidth="4"
              paintOrder="stroke"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="74"
            >
              A
            </text>
          </svg>
        </div>
      );

    case 'K':
      return (
        <div className={`${frameClass} ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[84%] h-[84%]">
            <defs>
              <linearGradient id="calLetK" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
            </defs>
            <text
              x="50"
              y="76"
              textAnchor="middle"
              fill="url(#calLetK)"
              stroke="#2D1602"
              strokeWidth="5"
              paintOrder="stroke"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="74"
            >
              K
            </text>
          </svg>
        </div>
      );

    case 'Q':
      return (
        <div className={`${frameClass} ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[84%] h-[84%]">
            <defs>
              <linearGradient id="calLetQ" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F472B6" />
                <stop offset="55%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#831843" />
              </linearGradient>
            </defs>
            <text
              x="50"
              y="73"
              textAnchor="middle"
              fill="url(#calLetQ)"
              stroke="#FCE7F3"
              strokeWidth="4"
              paintOrder="stroke"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="72"
            >
              Q
            </text>
          </svg>
        </div>
      );

    case 'J':
      return (
        <div className={`${frameClass} ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[84%] h-[84%]">
            <defs>
              <linearGradient id="calLetJ" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="55%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
            </defs>
            <text
              x="50"
              y="74"
              textAnchor="middle"
              fill="url(#calLetJ)"
              stroke="#DBEAFE"
              strokeWidth="4"
              paintOrder="stroke"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="72"
            >
              J
            </text>
          </svg>
        </div>
      );

    case '10':
      return (
        <div className={`${frameClass} ${glowClass}`}>
          <svg viewBox="0 0 100 100" className="w-[88%] h-[88%]">
            <defs>
              <linearGradient id="calLet10" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6EE7B7" />
                <stop offset="55%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#064E3B" />
              </linearGradient>
            </defs>
            <text
              x="49"
              y="71"
              textAnchor="middle"
              fill="url(#calLet10)"
              stroke="#D1FAE5"
              strokeWidth="4"
              paintOrder="stroke"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="58"
              letterSpacing="-3"
            >
              10
            </text>
          </svg>
        </div>
      );

    default:
      return (
        <div className={`${frameClass} ${glowClass}`}>
          <span className="text-xs font-black text-amber-300 uppercase">{generated?.alt || symbol}</span>
        </div>
      );
  }
};
