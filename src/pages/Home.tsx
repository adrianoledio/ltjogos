import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { db, GameConfig } from '../data/db';
import { Play, Trophy, Sparkles, Star, RotateCw, ThumbsUp, Search, X, Flame, HelpCircle } from 'lucide-react';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { CategoryFilter } from '../components/home/CategoryFilter';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { RecentWinsFeed } from '../components/home/RecentWinsFeed';
import { HomeTourModal } from '../components/home/HomeTourModal';
import { requestNotificationPermission, showNotification } from '../lib/notifications';
import { CachedImage } from '../components/common/CachedImage';
import { preloadAssets } from '../lib/assetCache';

const GameCard: React.FC<{
  game: GameConfig;
  aspect?: string;
  compact?: boolean;
  isFeatured?: boolean;
}> = ({ game, aspect = 'aspect-[2/3]', compact = false, isFeatured = false }) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative group">
      <Link
        to={`/app/games/${game.id}`}
        className={`block ${aspect} min-h-[44px] relative overflow-hidden ${
          compact ? 'rounded-xl' : 'rounded-2xl'
        } border transition-all duration-300 shadow-lg z-10 bg-surface-dark ${
          isFeatured
            ? 'border-amber-500/45 group-hover:border-amber-400 group-hover:shadow-[0_0_16px_rgba(245,158,11,0.3)] ring-1 ring-amber-500/20'
            : 'border-white/10 group-hover:border-brand-primary/40'
        }`}
      >
        {/* Cover Image */}
        <div className="absolute inset-0 bg-surface-card flex items-center justify-center">
          {game.thumbnail && !hasError ? (
            <CachedImage
              src={game.thumbnail}
              alt={game.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-2 text-center bg-gradient-to-b from-surface-card to-surface-dark w-full h-full">
              <span className={compact ? 'text-xl mb-0.5' : 'text-3xl mb-1'}>🎮</span>
              <span className="text-[11px] font-bold text-white/90 truncate max-w-[90%]">{game.name}</span>
            </div>
          )}
        </div>

        {/* Play button overlay on hover */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20 backdrop-blur-[2px]">
          <div
            className={`${
              compact ? 'w-8 h-8' : 'w-11 h-11'
            } rounded-full bg-brand-primary text-black flex items-center justify-center font-bold shadow-lg transform group-hover:scale-110 transition-transform`}
          >
            <Play size={compact ? 14 : 18} className="fill-black ml-0.5" />
          </div>
        </div>
      </Link>

      <div className={`${compact ? 'mt-1' : 'mt-1.5'} flex items-center justify-center gap-1 px-0.5 text-center`}>
        {isFeatured && compact && <Flame size={11} className="text-amber-400 fill-amber-400 shrink-0" />}
        <span
          className={`${
            compact ? 'text-[11px] font-bold' : 'text-xs font-extrabold'
          } text-white/90 truncate text-center`}
        >
          {game.name}
        </span>
      </div>
    </div>
  );
};

export function Home() {
  const [games, setGames] = useState<GameConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const prevGamesCount = useRef(0);

  useEffect(() => {
    requestNotificationPermission();

    const fetchGames = async () => {
      const allGames = await db.getGames();
      const activeGames = allGames.filter((g) => g.active);
      
      if (prevGamesCount.current > 0 && activeGames.length > prevGamesCount.current) {
        showNotification("Novos Jogos!", "Confira os novos jogos que adicionamos!");
      }
      prevGamesCount.current = activeGames.length;
      setGames(activeGames);
      setIsLoading(false);

      // Preload game thumbnails into persistent IndexedDB cache
      const thumbnailUrls = activeGames.map(g => g.thumbnail).filter(Boolean);
      preloadAssets(thumbnailUrls, 'image').catch(() => {});
    };
    fetchGames();
    
    // Poll for updates every 5 seconds to ensure changes in DB reflect in UI
    const interval = setInterval(fetchGames, 5000);

    return () => clearInterval(interval);
  }, []);

  const featuredGames = games.filter(g => Boolean(g.featured));

  const categoryFiltered = activeCategory === 'all' 
    ? games 
    : activeCategory === 'featured'
      ? featuredGames
      : activeCategory === 'popular' 
        ? games.slice(0, 6) 
        : games.filter(g => g.category === activeCategory);

  const filteredGames = searchQuery.trim() === ''
    ? categoryFiltered
    : categoryFiltered.filter(g => g.name.toLowerCase().includes(searchQuery.toLowerCase().trim()));

  return (
    <div className="flex flex-col h-full -m-4 overflow-hidden">
      {/* Onboarding Tour and Modal Guide */}
      <HomeTourModal />
      
      {/* Hero Section */}
      <section id="hero-section" className="shrink-0 p-4 pb-0">
        <HeroCarousel />
      </section>

      {/* Categories */}
      <section id="category-filter-section" className="shrink-0 py-4 px-4">
        <CategoryFilter active={activeCategory} onChange={(cat) => {
          setActiveCategory(cat);
          setSearchQuery('');
        }} />
      </section>

      {/* Search Bar & Tour Replay Button */}
      <section id="search-section" className="shrink-0 px-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted/80 w-4 h-4" />
            <input
              type="text"
              placeholder="Pesquisar jogos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-card border border-border-rgba text-text-main placeholder:text-text-muted/50 text-xs font-semibold pl-10 pr-10 py-2.5 rounded-xl focus:border-brand-primary/40 focus:outline-none transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main p-1 rounded-lg hover:bg-surface-dark transition-all animate-fade-in"
                title="Limpar pesquisa"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={() => window.dispatchEvent(new CustomEvent('open-home-tour'))}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-black transition-all active:scale-95 shrink-0 shadow-sm"
            title="Como funciona a carteira e os jogos?"
          >
            <HelpCircle size={14} />
            <span className="hidden sm:inline">Guia</span>
          </button>
        </div>
      </section>

      {/* Game Grid */}
      <section className="flex-1 overflow-y-auto px-4 pt-2 pb-24 scrollbar-hide">

        {/* Compact Featured Strip at the top of the catalog (visible when all category and no search) */}
        {!isLoading && activeCategory === 'all' && searchQuery.trim() === '' && featuredGames.length > 0 && (
          <div className="mb-5">
            <div className="flex items-center gap-2 mb-2.5">
              <Flame size={15} className="text-amber-400 fill-amber-400" />
              <h3 className="text-xs font-black uppercase tracking-widest text-amber-300">
                Jogos em Destaque
              </h3>
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-1.5 pt-0.5 scrollbar-hide snap-x -mx-4 px-4">
              {featuredGames.map((game) => (
                <div key={`top-featured-${game.id}`} className="w-[92px] sm:w-[112px] shrink-0 snap-start">
                  <GameCard
                    game={game}
                    aspect="aspect-square"
                    isFeatured={true}
                    compact={true}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-sm font-black flex items-center gap-2.5 text-white tracking-widest uppercase">
            {activeCategory === 'all' && <Gamepad2 className="text-brand-primary" size={18} />}
            {activeCategory === 'featured' && <Flame className="text-amber-400 fill-amber-400" size={18} />}
            {activeCategory === 'slots' && <Sparkles className="text-brand-secondary" size={18} />}
            {activeCategory === 'roletas' && <RotateCw className="text-[#FFCC00]" size={18} />}
            
            <span className="text-gradient">
              {activeCategory === 'all' ? 'Todos os Jogos' : activeCategory === 'featured' ? 'Jogos em Destaque' : activeCategory === 'slots' ? 'Slots' : 'Roletas'}
            </span>
          </h2>
          <span className="text-[11px] font-bold text-white/45 uppercase tracking-widest">
            {isLoading ? '...' : `${filteredGames.length} ${filteredGames.length === 1 ? 'Jogo' : 'Jogos'}`}
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 flex items-center justify-center">
            <LoadingSpinner size="md" text="CARREGANDO..." />
          </div>
        ) : (
          <motion.div 
            layout
            id="games-section"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5"
          >
            <AnimatePresence mode="popLayout">
              {filteredGames.map((game) => (
                <GameCard 
                  key={game.id} 
                  game={game} 
                  isFeatured={activeCategory === 'featured'}
                  compact={false}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {!isLoading && filteredGames.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-white/30">
            <Gamepad2 size={32} className="mb-2 opacity-50" />
            <p className="text-xs font-medium">Nenhum jogo encontrado.</p>
          </div>
        )}

        {/* Live Winners Feed */}
        <div id="recent-wins-section" className="mt-8 pb-4 px-4">
          <RecentWinsFeed />
        </div>
      </section>
    </div>
  );
}

// Helper for icon
function Gamepad2({ className, size }: { className?: string, size?: number }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <line x1="6" x2="10" y1="12" y2="12" />
      <line x1="8" x2="8" y1="10" y2="14" />
      <line x1="15" x2="15.01" y1="13" y2="13" />
      <line x1="18" x2="18.01" y1="11" y2="11" />
      <rect width="20" height="12" x="2" y="6" rx="2" />
    </svg>
  );
}

