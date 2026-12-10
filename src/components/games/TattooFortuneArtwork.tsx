import React, { useState } from 'react';
import studioHeroImg from '../../assets/images/tattoo_fortune_studio_hero_1796941962668.jpg';
import wildImg from '../../assets/images/tattoo_sym_wild_1796941964293.jpg';
import tigerImg from '../../assets/images/tattoo_sym_tiger_1796941963177.jpg';
import calaveraImg from '../../assets/images/tattoo_sym_calavera_1796941962938.jpg';
import machineImg from '../../assets/images/tattoo_sym_machine_1796941964152.jpg';
import skullFlameImg from '../../assets/images/tattoo_sym_skull_flame_1796941964678.jpg';

export const TATTOO_FORTUNE_STUDIO_HERO = studioHeroImg;

const GENERATED_SYMBOL_ASSETS: Record<string, { src: string; alt: string; scaleClass?: string }> = {
  WILD: { src: wildImg, alt: 'Tattoo Wild', scaleClass: 'scale-[1.12]' },
  TIGER: { src: tigerImg, alt: 'Tigre Tradicional', scaleClass: 'scale-[1.06]' },
  CALAVERA: { src: calaveraImg, alt: 'Calavera com Rosa', scaleClass: 'scale-[1.08]' },
  TATTOO_MACHINE: { src: machineImg, alt: 'Máquina de Tatuagem Dourada', scaleClass: 'scale-[1.08]' },
  SKULL_FLAME: { src: skullFlameImg, alt: 'Caveira em Chamas', scaleClass: 'scale-[1.08]' },
};

export const LTJogosBrushLogo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex flex-col items-center leading-none select-none ${className}`}>
    <div className="relative flex items-center justify-center px-1.5">
      <svg viewBox="0 0 90 30" className="w-16 h-6 overflow-visible drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
        <path
          d="M 4 25 Q 42 17, 86 21 Q 50 24, 6 28 Z"
          fill="#E11D48"
          opacity="0.92"
        />
        <text
          x="45"
          y="21"
          textAnchor="middle"
          fill="#FF1E2D"
          stroke="#1A0505"
          strokeWidth="2.5"
          paintOrder="stroke"
          fontSize="24"
          fontWeight="900"
          fontStyle="italic"
          fontFamily="Outfit, Impact, sans-serif"
          letterSpacing="1"
        >
          LT
        </text>
      </svg>
    </div>
    <span
      className="text-[11px] font-black tracking-[0.2em] text-white uppercase -mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]"
      style={{ fontStyle: 'italic' }}
    >
      JOGOS
    </span>
  </div>
);

export const TattooFortuneTitle: React.FC = () => (
  <div className="relative flex flex-col items-center justify-center select-none pointer-events-none w-full max-w-[360px] mx-auto">
    {/* Purple / Cyan Splatter Glow Behind Logo */}
    <div
      className="absolute inset-x-8 top-2 bottom-0 rounded-full blur-xl opacity-70"
      style={{
        background:
          'radial-gradient(circle at 30% 55%, rgba(217, 70, 239, 0.75), transparent 55%), radial-gradient(circle at 72% 60%, rgba(0, 245, 255, 0.65), transparent 55%)',
      }}
    />

    {/* Golden Filigree Wings Flanking the Title */}
    <svg
      viewBox="0 0 380 112"
      className="relative z-10 w-full h-auto drop-shadow-[0_5px_12px_rgba(0,0,0,0.95)] overflow-visible"
    >
      <defs>
        <linearGradient id="tfGoldScroll" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF5B8" />
          <stop offset="40%" stopColor="#F5C518" />
          <stop offset="80%" stopColor="#B87A04" />
          <stop offset="100%" stopColor="#FFE17D" />
        </linearGradient>
        <linearGradient id="tfSilverText" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#71717A" />
        </linearGradient>
        <linearGradient id="tfFortuneGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF2DF7" />
          <stop offset="48%" stopColor="#D946EF" />
          <stop offset="68%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#00F5FF" />
        </linearGradient>
      </defs>

      {/* Left Golden Scrollwork */}
      <g fill="url(#tfGoldScroll)" stroke="#231202" strokeWidth="1.8">
        <path d="M 65 70 C 42 74, 24 66, 20 50 C 18 39, 28 31, 36 37 C 41 41, 38 49, 31 48 C 28 56, 38 62, 54 58 C 40 50, 38 35, 48 25 C 52 21, 56 26, 52 33 C 47 42, 55 54, 72 56 Z" />
        <path d="M 55 77 C 32 84, 10 74, 12 58 C 14 50, 21 53, 20 61 C 22 69, 38 71, 60 66 Z" />
      </g>

      {/* Right Golden Scrollwork */}
      <g fill="url(#tfGoldScroll)" stroke="#231202" strokeWidth="1.8" transform="translate(380,0) scale(-1,1)">
        <path d="M 65 70 C 42 74, 24 66, 20 50 C 18 39, 28 31, 36 37 C 41 41, 38 49, 31 48 C 28 56, 38 62, 54 58 C 40 50, 38 35, 48 25 C 52 21, 56 26, 52 33 C 47 42, 55 54, 72 56 Z" />
        <path d="M 55 77 C 32 84, 10 74, 12 58 C 14 50, 21 53, 20 61 C 22 69, 38 71, 60 66 Z" />
      </g>

      {/* Small Golden Crown Above Skull */}
      <g transform="translate(170, 2)">
        <path
          d="M 4 22 L 0 7 L 11 14 L 20 2 L 29 14 L 40 7 L 36 22 Z"
          fill="url(#tfGoldScroll)"
          stroke="#1C0E00"
          strokeWidth="2"
        />
        <circle cx="20" cy="2" r="2.2" fill="#FFF7CC" />
        <circle cx="0" cy="7" r="2" fill="#FFF7CC" />
        <circle cx="40" cy="7" r="2" fill="#FFF7CC" />
      </g>

      {/* TAT (Left) + O (Right) */}
      <text
        x="118"
        y="62"
        textAnchor="middle"
        fill="url(#tfSilverText)"
        stroke="#090312"
        strokeWidth="7"
        paintOrder="stroke"
        fontFamily="Outfit, Impact, sans-serif"
        fontWeight="900"
        fontSize="45"
        fontStyle="italic"
        letterSpacing="-1"
      >
        TATT
      </text>
      <text
        x="269"
        y="62"
        textAnchor="middle"
        fill="url(#tfSilverText)"
        stroke="#090312"
        strokeWidth="7"
        paintOrder="stroke"
        fontFamily="Outfit, Impact, sans-serif"
        fontWeight="900"
        fontSize="45"
        fontStyle="italic"
      >
        O
      </text>

      {/* Skull Replacing Middle 'O' */}
      <g transform="translate(201, 21)">
        <path
          d="M 18 2 C 6 2, 2 11, 2 20 C 2 27, 6 31, 9 34 L 9 41 C 9 43, 27 43, 27 41 L 27 34 C 30 31, 34 27, 34 20 C 34 11, 30 2, 18 2 Z"
          fill="url(#tfSilverText)"
          stroke="#090312"
          strokeWidth="3"
        />
        <ellipse cx="12" cy="20" rx="4.5" ry="5" fill="#090312" />
        <ellipse cx="24" cy="20" rx="4.5" ry="5" fill="#090312" />
        <path d="M 18 24 L 15.5 29 L 20.5 29 Z" fill="#090312" />
        <line x1="13" y1="35" x2="13" y2="41" stroke="#090312" strokeWidth="1.8" />
        <line x1="18" y1="35" x2="18" y2="41" stroke="#090312" strokeWidth="1.8" />
        <line x1="23" y1="35" x2="23" y2="41" stroke="#090312" strokeWidth="1.8" />
      </g>

      {/* FORTUNE Neon Brush Wordmark */}
      <text
        x="190"
        y="99"
        textAnchor="middle"
        fill="url(#tfFortuneGrad)"
        stroke="#090214"
        strokeWidth="7"
        paintOrder="stroke"
        fontFamily="Outfit, Impact, sans-serif"
        fontWeight="900"
        fontSize="36"
        fontStyle="italic"
        letterSpacing="1.5"
      >
        FORTUNE
      </text>
    </svg>
  </div>
);

export const PurpleBorderRose: React.FC<{ side: 'left' | 'right'; variant?: 'purple' | 'crimson' }> = ({
  side,
  variant = 'purple',
}) => {
  const isPurple = variant === 'purple';
  return (
    <svg
      viewBox="0 0 60 70"
      className={`w-10 h-12 pointer-events-none select-none drop-shadow-[0_0_8px_rgba(192,38,211,0.75)] ${
        side === 'right' ? '-scale-x-100' : ''
      }`}
    >
      <defs>
        <radialGradient id={`rose-${variant}-${side}`} cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor={isPurple ? '#F472B6' : '#FB7185'} />
          <stop offset="55%" stopColor={isPurple ? '#C026D3' : '#E11D48'} />
          <stop offset="100%" stopColor={isPurple ? '#4C056B' : '#4C0519'} />
        </radialGradient>
      </defs>
      {/* Leaves */}
      <path d="M 10 22 Q 2 10, 22 14 Z" fill={isPurple ? '#7E22CE' : '#15803D'} stroke="#090312" strokeWidth="1.5" />
      <path d="M 16 52 Q 4 64, 28 58 Z" fill={isPurple ? '#6B21A8' : '#166534'} stroke="#090312" strokeWidth="1.5" />
      <path d="M 42 18 Q 56 10, 48 28 Z" fill={isPurple ? '#9333EA' : '#15803D'} stroke="#090312" strokeWidth="1.5" />
      {/* Rose Petals */}
      <circle cx="30" cy="36" r="20" fill={`url(#rose-${variant}-${side})`} stroke="#090312" strokeWidth="2" />
      <path
        d="M 16 34 C 16 20, 44 20, 44 34 C 44 48, 16 48, 16 34 Z"
        fill={isPurple ? '#D946EF' : '#F43F5E'}
        stroke="#1A0520"
        strokeWidth="1.5"
      />
      <path
        d="M 22 35 C 22 26, 38 26, 38 35 C 38 43, 22 43, 22 35 Z"
        fill={isPurple ? '#A21CAF' : '#BE123C'}
        stroke="#1A0520"
        strokeWidth="1.4"
      />
      <path d="M 27 35 Q 30 30, 33 35 Q 30 39, 27 35 Z" fill="#FDF2F8" opacity="0.65" />
    </svg>
  );
};

export const SpinWingFiligree: React.FC = () => (
  <svg
    viewBox="0 0 180 96"
    className="absolute inset-0 m-auto w-[142px] h-[82px] pointer-events-none select-none drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)]"
  >
    <defs>
      <linearGradient id="wingGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF7C2" />
        <stop offset="45%" stopColor="#F5C518" />
        <stop offset="100%" stopColor="#8A5A03" />
      </linearGradient>
    </defs>
    {/* Left Wing Scroll */}
    <g fill="url(#wingGold)" stroke="#1E1002" strokeWidth="1.8">
      <path d="M 48 56 C 24 62, 6 44, 8 24 C 12 18, 22 24, 18 35 C 22 42, 34 40, 44 32 C 32 22, 30 8, 42 4 C 48 10, 40 22, 52 28 Z" />
      <path d="M 52 68 C 28 80, 12 72, 16 58 C 20 55, 25 60, 24 64 C 30 68, 42 62, 56 58 Z" />
      <path d="M 60 80 C 42 90, 28 86, 32 75 C 36 74, 42 78, 58 72 Z" />
    </g>
    {/* Right Wing Scroll */}
    <g fill="url(#wingGold)" stroke="#1E1002" strokeWidth="1.8" transform="translate(180,0) scale(-1,1)">
      <path d="M 48 56 C 24 62, 6 44, 8 24 C 12 18, 22 24, 18 35 C 22 42, 34 40, 44 32 C 32 22, 30 8, 42 4 C 48 10, 40 22, 52 28 Z" />
      <path d="M 52 68 C 28 80, 12 72, 16 58 C 20 55, 25 60, 24 64 C 30 68, 42 62, 56 58 Z" />
      <path d="M 60 80 C 42 90, 28 86, 32 75 C 36 74, 42 78, 58 72 Z" />
    </g>
  </svg>
);

export const TattooFortuneSymbol: React.FC<{ id: string }> = ({ id }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const generated = GENERATED_SYMBOL_ASSETS[id];

  if (generated && !imgFailed) {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-md">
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

  // Fallback / Precision Neo-Traditional Vector Symbols & Gothic Letters
  switch (id) {
    case 'ROSE':
      return (
        <svg viewBox="0 0 100 100" className="w-[88%] h-[88%] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
          <defs>
            <radialGradient id="tfRoseOuter" cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FF4D6D" />
              <stop offset="60%" stopColor="#D90429" />
              <stop offset="100%" stopColor="#590D22" />
            </radialGradient>
          </defs>
          <path d="M 24 22 C 12 24, 12 42, 28 42 Z" fill="#16A34A" stroke="#070709" strokeWidth="2.5" />
          <path d="M 76 22 C 88 24, 88 42, 72 42 Z" fill="#16A34A" stroke="#070709" strokeWidth="2.5" />
          <path d="M 22 72 C 14 82, 28 88, 38 74 Z" fill="#15803D" stroke="#070709" strokeWidth="2.5" />
          <path d="M 78 72 C 86 82, 72 88, 62 74 Z" fill="#15803D" stroke="#070709" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="30" fill="url(#tfRoseOuter)" stroke="#070709" strokeWidth="3" />
          <path d="M 26 48 C 24 26, 76 26, 74 48 C 74 68, 26 68, 26 48 Z" fill="#EF233C" stroke="#070709" strokeWidth="2.4" />
          <path d="M 35 49 C 35 35, 65 35, 65 49 C 65 62, 35 62, 35 49 Z" fill="#B91C1C" stroke="#070709" strokeWidth="2" />
          <path d="M 43 49 Q 50 41, 57 49 Q 50 57, 43 49 Z" fill="#7F1D1D" stroke="#070709" strokeWidth="1.6" />
          <path d="M 38 35 Q 48 30, 56 36" fill="none" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'INK_BOTTLE':
      return (
        <svg viewBox="0 0 100 100" className="w-[86%] h-[86%] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          <defs>
            <linearGradient id="tfInkGlass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="50%" stopColor="#7E22CE" />
              <stop offset="100%" stopColor="#1E0638" />
            </linearGradient>
          </defs>
          {/* Cap & Nozzle */}
          <path d="M 42 16 L 58 16 L 56 28 L 44 28 Z" fill="#3F3F46" stroke="#070709" strokeWidth="2.5" />
          <rect x="38" y="27" width="24" height="10" rx="2" fill="#27272A" stroke="#070709" strokeWidth="2.5" />
          {/* Glass Body */}
          <path
            d="M 30 40 Q 30 35, 38 35 L 62 35 Q 70 35, 70 40 L 74 52 L 74 78 Q 74 86, 64 86 L 36 86 Q 26 86, 26 78 L 26 52 Z"
            fill="#181226"
            stroke="#070709"
            strokeWidth="3"
          />
          {/* Glowing Purple Ink */}
          <path
            d="M 29 52 L 71 52 L 71 77 Q 71 83, 63 83 L 37 83 Q 29 83, 29 77 Z"
            fill="url(#tfInkGlass)"
          />
          <ellipse cx="50" cy="51" rx="20" ry="5" fill="#E879F9" opacity="0.75" />
          {/* Specular Highlights */}
          <line x1="34" y1="45" x2="34" y2="76" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <line x1="65" y1="56" x2="65" y2="73" stroke="#E9D5FF" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
        </svg>
      );

    case 'ANCHOR':
      return (
        <svg viewBox="0 0 100 100" className="w-[86%] h-[86%] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          <defs>
            <linearGradient id="tfSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F4F4F5" />
              <stop offset="50%" stopColor="#9CA3AF" />
              <stop offset="100%" stopColor="#374151" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="18" r="8" fill="none" stroke="url(#tfSteel)" strokeWidth="5" />
          <circle cx="50" cy="18" r="8" fill="none" stroke="#070709" strokeWidth="1.5" />
          <rect x="45.5" y="25" width="9" height="52" rx="2" fill="url(#tfSteel)" stroke="#070709" strokeWidth="2.4" />
          <rect x="30" y="34" width="40" height="7" rx="3" fill="url(#tfSteel)" stroke="#070709" strokeWidth="2.2" />
          <path
            d="M 21 56 C 21 84, 79 84, 79 56"
            fill="none"
            stroke="#070709"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 21 56 C 21 84, 79 84, 79 56"
            fill="none"
            stroke="url(#tfSteel)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Arrow Tips */}
          <polygon points="15,58 23,46 29,59" fill="url(#tfSteel)" stroke="#070709" strokeWidth="2" />
          <polygon points="85,58 77,46 71,59" fill="url(#tfSteel)" stroke="#070709" strokeWidth="2" />
          {/* Golden Rope Wrap */}
          <path d="M 43 44 Q 52 48, 57 42" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <path d="M 43 52 Q 52 56, 57 50" fill="none" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
          <path d="M 44 60 Q 52 64, 56 58" fill="none" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'TATTOO_HEART':
      return (
        <svg viewBox="0 0 100 100" className="w-[88%] h-[88%] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          <defs>
            <linearGradient id="tfHeartRed" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF4D4D" />
              <stop offset="60%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          {/* Green Leaves Behind Heart */}
          <path d="M 16 32 Q 6 24, 24 22 Z" fill="#16A34A" stroke="#070709" strokeWidth="2" />
          <path d="M 84 32 Q 94 24, 76 22 Z" fill="#16A34A" stroke="#070709" strokeWidth="2" />
          <path d="M 18 70 Q 10 82, 32 76 Z" fill="#15803D" stroke="#070709" strokeWidth="2" />
          <path d="M 82 70 Q 90 82, 68 76 Z" fill="#15803D" stroke="#070709" strokeWidth="2" />
          {/* Golden Crown on Top */}
          <path d="M 35 28 L 32 14 L 42 21 L 50 11 L 58 21 L 68 14 L 65 28 Z" fill="#FACC15" stroke="#070709" strokeWidth="2" />
          {/* Heart */}
          <path
            d="M 50 36 C 48 22, 18 22, 18 46 C 18 68, 50 86, 50 86 C 50 86, 82 68, 82 46 C 82 22, 52 22, 50 36 Z"
            fill="url(#tfHeartRed)"
            stroke="#070709"
            strokeWidth="3"
          />
          {/* Gloss Highlight */}
          <path d="M 27 40 Q 32 32, 41 35" fill="none" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
          {/* Banner */}
          <path d="M 10 50 Q 50 44, 90 50 L 86 64 Q 50 58, 14 64 Z" fill="#FEF3C7" stroke="#070709" strokeWidth="2.4" />
          <text x="50" y="57.5" fill="#18181B" fontSize="9.5" fontWeight="900" textAnchor="middle" letterSpacing="0.5">
            LT JOGOS
          </text>
        </svg>
      );

    case 'BUTTERFLY':
      return (
        <svg viewBox="0 0 100 100" className="w-[88%] h-[88%] drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]">
          <defs>
            <linearGradient id="tfWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          {/* Upper Wings */}
          <path d="M 50 48 C 32 14, 6 14, 12 44 C 15 56, 32 58, 50 50 Z" fill="url(#tfWingGrad)" stroke="#070709" strokeWidth="2.6" />
          <path d="M 50 48 C 68 14, 94 14, 88 44 C 85 56, 68 58, 50 50 Z" fill="url(#tfWingGrad)" stroke="#070709" strokeWidth="2.6" />
          {/* Lower Wings */}
          <path d="M 50 52 C 34 56, 18 66, 24 80 C 30 90, 44 76, 50 58 Z" fill="#2563EB" stroke="#070709" strokeWidth="2.5" />
          <path d="M 50 52 C 66 56, 82 66, 76 80 C 70 90, 56 76, 50 58 Z" fill="#2563EB" stroke="#070709" strokeWidth="2.5" />
          {/* Wing Neon Accents */}
          <circle cx="28" cy="36" r="5" fill="#00F5FF" opacity="0.85" />
          <circle cx="72" cy="36" r="5" fill="#00F5FF" opacity="0.85" />
          <circle cx="33" cy="69" r="3.5" fill="#F0ABFC" opacity="0.9" />
          <circle cx="67" cy="69" r="3.5" fill="#F0ABFC" opacity="0.9" />
          {/* Body */}
          <ellipse cx="50" cy="52" rx="3.5" ry="18" fill="#18181B" stroke="#00F5FF" strokeWidth="1" />
          <path d="M 48 34 Q 42 20, 36 22" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 52 34 Q 58 20, 64 22" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'BONUS':
      return (
        <svg viewBox="0 0 100 100" className="w-[90%] h-[90%] drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]">
          <defs>
            <radialGradient id="tfBonusOrb" cx="50%" cy="45%" r="50%">
              <stop offset="0%" stopColor="#FFF7AE" />
              <stop offset="45%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#2E1065" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="48" r="34" fill="url(#tfBonusOrb)" stroke="#F5C518" strokeWidth="3" />
          <path d="M 28 54 L 32 30 L 44 42 L 50 24 L 56 42 L 68 30 L 72 54 Z" fill="#FACC15" stroke="#180A00" strokeWidth="2.4" />
          <rect x="16" y="60" width="68" height="20" rx="6" fill="#7E22CE" stroke="#F5C518" strokeWidth="2.4" />
          <text x="50" y="74" fill="#FFF" fontSize="13" fontWeight="900" textAnchor="middle" letterSpacing="1">
            BÔNUS
          </text>
        </svg>
      );

    case 'A':
      return (
        <svg viewBox="0 0 100 100" className="w-[84%] h-[84%] drop-shadow-[0_3px_5px_rgba(0,0,0,0.95)]">
          <defs>
            <linearGradient id="tfLetterA" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFDF5" />
              <stop offset="55%" stopColor="#EADBC8" />
              <stop offset="100%" stopColor="#B89F80" />
            </linearGradient>
          </defs>
          <circle cx="64" cy="70" r="14" fill="#C026D3" opacity="0.28" />
          <text
            x="50"
            y="76"
            textAnchor="middle"
            fill="url(#tfLetterA)"
            stroke="#3B240E"
            strokeWidth="5"
            paintOrder="stroke"
            fontFamily="Georgia, serif"
            fontWeight="900"
            fontSize="74"
          >
            A
          </text>
        </svg>
      );

    case 'K':
      return (
        <svg viewBox="0 0 100 100" className="w-[84%] h-[84%] drop-shadow-[0_3px_5px_rgba(0,0,0,0.95)]">
          <defs>
            <linearGradient id="tfLetterK" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF5252" />
              <stop offset="55%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          <text
            x="50"
            y="76"
            textAnchor="middle"
            fill="url(#tfLetterK)"
            stroke="#F5C518"
            strokeWidth="4.5"
            paintOrder="stroke"
            fontFamily="Georgia, serif"
            fontWeight="900"
            fontSize="74"
          >
            K
          </text>
        </svg>
      );

    case 'Q':
      return (
        <svg viewBox="0 0 100 100" className="w-[84%] h-[84%] drop-shadow-[0_3px_5px_rgba(0,0,0,0.95)]">
          <defs>
            <linearGradient id="tfLetterQ" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="55%" stopColor="#C026D3" />
              <stop offset="100%" stopColor="#6B21A8" />
            </linearGradient>
          </defs>
          <text
            x="50"
            y="72"
            textAnchor="middle"
            fill="url(#tfLetterQ)"
            stroke="#E9D5FF"
            strokeWidth="4"
            paintOrder="stroke"
            fontFamily="Georgia, serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="72"
          >
            Q
          </text>
        </svg>
      );

    case 'J':
      return (
        <svg viewBox="0 0 100 100" className="w-[84%] h-[84%] drop-shadow-[0_3px_5px_rgba(0,0,0,0.95)]">
          <defs>
            <linearGradient id="tfLetterJ" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <text
            x="50"
            y="74"
            textAnchor="middle"
            fill="url(#tfLetterJ)"
            stroke="#E0F2FE"
            strokeWidth="4"
            paintOrder="stroke"
            fontFamily="Georgia, serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="72"
          >
            J
          </text>
        </svg>
      );

    case '10':
      return (
        <svg viewBox="0 0 100 100" className="w-[88%] h-[88%] drop-shadow-[0_3px_5px_rgba(0,0,0,0.95)]">
          <defs>
            <linearGradient id="tfLetter10" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          <text
            x="49"
            y="71"
            textAnchor="middle"
            fill="url(#tfLetter10)"
            stroke="#2D1602"
            strokeWidth="5"
            paintOrder="stroke"
            fontFamily="Georgia, serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="58"
            letterSpacing="-3"
          >
            10
          </text>
        </svg>
      );

    default:
      // Fallback for generated assets if any fail to load
      return (
        <div className="flex flex-col items-center justify-center w-full h-full rounded-md bg-gradient-to-b from-purple-950/60 to-black border border-amber-500/30 p-1 text-center">
          <span className="text-xs font-black text-amber-300 uppercase tracking-tight leading-tight">
            {generated?.alt || id}
          </span>
        </div>
      );
  }
};
