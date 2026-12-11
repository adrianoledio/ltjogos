import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, Flame } from 'lucide-react';
import { GameConfig } from '../../data/db';
import { CachedImage } from '../common/CachedImage';

interface Bet7kGameRowProps {
  title: string;
  icon: React.ReactNode;
  games: GameConfig[];
  onViewMore?: () => void;
  viewMoreText?: string;
  aspect?: string;
}

export function Bet7kGameRow({
  title,
  icon,
  games,
  onViewMore,
  viewMoreText = 'Ver mais',
  aspect = 'aspect-[3/4]',
}: Bet7kGameRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (!games || games.length === 0) return null;

  return (
    <div className="space-y-3">
      {/* Header da linha: Ícone + Título + Controles < > + Link "Ver mais" em Verde-Limão Bet7k */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="text-amber-400 flex items-center justify-center">{icon}</span>
          <h3 className="text-sm sm:text-base font-black text-white tracking-wide uppercase">
            {title}
          </h3>
          <div className="hidden sm:flex items-center gap-1 ml-2 text-slate-500">
            <button
              onClick={() => scroll('left')}
              className="p-1 rounded-md hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label="Rolar para esquerda"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-1 rounded-md hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label="Rolar para direita"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {onViewMore && (
          <button
            onClick={onViewMore}
            className="text-xs font-bold text-[#d2ff00] hover:text-[#e4ff4d] hover:underline transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>{viewMoreText}</span>
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      {/* Linha horizontal de cards (5 visíveis no desktop, scroll suave no mobile) */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2 pt-0.5 scrollbar-hide snap-x"
      >
        {games.map((game) => (
          <div
            key={game.id}
            className="w-[140px] sm:w-[170px] lg:w-[calc(20%-0.6rem)] shrink-0 snap-start"
          >
            <div className="relative group">
              <Link
                to={`/app/games/${game.id}`}
                className={`block ${aspect} relative overflow-hidden rounded-2xl border border-white/10 group-hover:border-amber-400/60 transition-all duration-300 shadow-[0_8px_20px_rgba(0,0,0,0.6)] bg-[#0d1222]`}
              >
                {/* Imagem de Capa */}
                {game.thumbnail ? (
                  <CachedImage
                    src={game.thumbnail}
                    alt={game.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-b from-[#161d36] to-[#0a0d18]">
                    <span className="text-3xl mb-1">🎰</span>
                    <span className="text-xs font-black text-white/90 truncate max-w-[90%]">
                      {game.name}
                    </span>
                  </div>
                )}

                {/* Overlay de hover com botão de Play estilo Cassino */}
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                  <div className="w-12 h-12 rounded-full bg-[#d2ff00] text-black flex items-center justify-center shadow-lg shadow-[#d2ff00]/30 transform group-hover:scale-110 transition-transform">
                    <Play size={20} className="fill-black ml-0.5" />
                  </div>
                </div>

                {/* Badge Destaque ou Categoria */}
                {game.featured && (
                  <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-amber-400/30 flex items-center gap-1">
                    <Flame size={10} className="text-amber-400 fill-amber-400" />
                    <span className="text-[8px] font-black uppercase tracking-wider text-amber-300">
                      TOP
                    </span>
                  </div>
                )}
              </Link>

              {/* Título do Jogo */}
              <div className="mt-1.5 flex items-center justify-between px-1">
                <span className="text-xs font-bold text-white/90 truncate group-hover:text-amber-300 transition-colors">
                  {game.name}
                </span>
                <span className="text-[10px] text-slate-500 uppercase font-mono shrink-0">
                  R$ {game.minBet.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
