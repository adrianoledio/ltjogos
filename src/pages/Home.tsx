import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useSearchParams } from 'react-router-dom';
import { db, GameConfig } from '../data/db';
import { Play, Sparkles, Star, RotateCw, Search, X, Flame, HelpCircle, Dice5, Crown } from 'lucide-react';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { CategoryFilter } from '../components/home/CategoryFilter';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { RecentWinsFeed } from '../components/home/RecentWinsFeed';
import { HomeTourModal } from '../components/home/HomeTourModal';
import { Bet7kGameRow } from '../components/home/Bet7kGameRow';
import { Bet7kAppBanner } from '../components/home/Bet7kAppBanner';
import { requestNotificationPermission, showNotification } from '../lib/notifications';
import { CachedImage } from '../components/common/CachedImage';
import { preloadAssets } from '../lib/assetCache';

export const GameCard: React.FC<{
  game: GameConfig;
  aspect?: string;
  compact?: boolean;
  isFeatured?: boolean;
}> = ({ game, aspect = 'aspect-[3/4]', compact = false, isFeatured = false }) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative group">
      <Link
        to={`/app/games/${game.id}`}
        className={`block ${aspect} min-h-[44px] relative overflow-hidden ${
          compact ? 'rounded-xl' : 'rounded-2xl'
        } border transition-all duration-300 shadow-lg z-10 bg-[#0d1222] ${
          isFeatured
            ? 'border-amber-500/45 group-hover:border-amber-400 group-hover:shadow-[0_0_16px_rgba(245,158,11,0.3)] ring-1 ring-amber-500/20'
            : 'border-white/10 group-hover:border-amber-400/50'
        }`}
      >
        {/* Cover Image */}
        <div className="absolute inset-0 bg-[#0c101d] flex items-center justify-center">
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
            <div className="flex flex-col items-center justify-center p-2 text-center bg-gradient-to-b from-[#161d36] to-[#0a0d18] w-full h-full">
              <span className={compact ? 'text-xl mb-0.5' : 'text-3xl mb-1'}>🎮</span>
              <span className="text-[11px] font-bold text-white/90 truncate max-w-[90%]">{game.name}</span>
            </div>
          )}
        </div>

        {/* Play button overlay on hover (Bet7k lime button) */}
        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20 backdrop-blur-[2px]">
          <div
            className={`${
              compact ? 'w-8 h-8' : 'w-12 h-12'
            } rounded-full bg-[#d2ff00] text-black flex items-center justify-center font-bold shadow-lg shadow-[#d2ff00]/25 transform group-hover:scale-110 transition-transform`}
          >
            <Play size={compact ? 14 : 20} className="fill-black ml-0.5" />
          </div>
        </div>

        {/* Top Tag */}
        {game.featured && (
          <div className="absolute top-2 left-2 z-20 px-1.5 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-amber-400/30 flex items-center gap-1">
            <Flame size={10} className="text-amber-400 fill-amber-400" />
            <span className="text-[8px] font-black uppercase tracking-wider text-amber-300">
              TOP
            </span>
          </div>
        )}
      </Link>

      <div className={`${compact ? 'mt-1' : 'mt-1.5'} flex items-center justify-between px-1 text-center`}>
        <span
          className={`${
            compact ? 'text-[11px] font-bold' : 'text-xs font-extrabold'
          } text-white/90 truncate group-hover:text-amber-300 transition-colors`}
        >
          {game.name}
        </span>
        <span className="text-[10px] text-slate-500 font-mono shrink-0 ml-1">
          R$ {game.minBet.toFixed(2)}
        </span>
      </div>
    </div>
  );
};

export function Home() {
  const [games, setGames] = useState<GameConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCat = searchParams.get('cat');
  const [activeCategory, setActiveCategory] = useState(urlCat || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const prevGamesCount = useRef(0);

  // Sync category with URL search param if changed externally
  useEffect(() => {
    if (urlCat && urlCat !== activeCategory) {
      setActiveCategory(urlCat);
    }
  }, [urlCat]);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setSearchQuery('');
    if (cat === 'all') {
      searchParams.delete('cat');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ cat }, { replace: true });
    }
  };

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
    
    // Poll for updates every 5 seconds
    const interval = setInterval(fetchGames, 5000);
    return () => clearInterval(interval);
  }, []);

  const featuredGames = games.filter(g => Boolean(g.featured));

  // Top Most Played Games for Row 1
  const mostPlayedList = games
    .filter(g => ['tattoo-fortune', 'wild-tattoo', 'mystic-ink', 'calavera-ink', 'tattoo-slot'].includes(g.id))
    .concat(games.filter(g => !['tattoo-fortune', 'wild-tattoo', 'mystic-ink', 'calavera-ink', 'tattoo-slot'].includes(g.id)))
    .slice(0, 5);

  // Live / Roulette Games for Row 2
  const liveGamesList = games
    .filter(g => g.category === 'roletas' || ['rouletta-ink', 'ink-reveal', 'tattoo-cash', 'yakuza-ink'].includes(g.id))
    .slice(0, 5);

  const categoryFiltered = activeCategory === 'all' 
    ? games 
    : activeCategory === 'featured'
      ? featuredGames
      : activeCategory === 'popular' 
        ? mostPlayedList
        : games.filter(g => g.category === activeCategory);

  const filteredGames = searchQuery.trim() === ''
    ? categoryFiltered
    : categoryFiltered.filter(g => g.name.toLowerCase().includes(searchQuery.toLowerCase().trim()));

  const isDefaultOverview = activeCategory === 'all' && searchQuery.trim() === '';

  return (
    <div className="flex flex-col h-full space-y-6 pb-12">
      {/* Onboarding Tour and Modal Guide */}
      <HomeTourModal />
      
      {/* Hero Carousel Section */}
      <section id="hero-section" className="shrink-0">
        <HeroCarousel />
      </section>

      {/* BET7K DESKTOP SECTIONS (Most Played Row & Live Casino Row) */}
      {!isLoading && isDefaultOverview && (
        <div className="space-y-6">
          {/* Linha 1: Jogos mais jogados (Estilo Bet7k) */}
          <section id="most-played-section">
            <Bet7kGameRow
              title="Jogos mais jogados"
              icon={<Star size={18} className="fill-amber-400 text-amber-400" />}
              games={mostPlayedList}
              onViewMore={() => handleCategoryChange('featured')}
              viewMoreText="Ver mais"
              aspect="aspect-[3/4]"
            />
          </section>

          {/* Linha 2: Cassino ao Vivo & Roletas (Estilo Bet7k) */}
          <section id="live-casino-section">
            <Bet7kGameRow
              title="Cassino ao Vivo & Roletas"
              icon={<Dice5 size={18} className="text-amber-400" />}
              games={liveGamesList}
              onViewMore={() => handleCategoryChange('roletas')}
              viewMoreText="Ver mais"
              aspect="aspect-[3/4]"
            />
          </section>
        </div>
      )}

      {/* Categories & Search Section */}
      <section className="space-y-3 pt-2">
        {/* Category Filters */}
        <div id="category-filter-section">
          <CategoryFilter active={activeCategory} onChange={handleCategoryChange} />
        </div>

        {/* Search Bar & Tour Replay Button */}
        <div id="search-section" className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Pesquisar jogos no catálogo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#121729] border border-white/10 text-white placeholder:text-slate-500 text-xs font-semibold pl-10 pr-10 py-2.5 rounded-xl focus:border-amber-400/50 focus:outline-none transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-all cursor-pointer"
                title="Limpar pesquisa"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={() => window.dispatchEvent(new CustomEvent('open-home-tour'))}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-black transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer"
            title="Como funciona a carteira e os jogos?"
          >
            <HelpCircle size={14} />
            <span className="hidden sm:inline">Guia</span>
          </button>
        </div>
      </section>

      {/* All / Filtered Games Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black flex items-center gap-2.5 text-white tracking-widest uppercase">
            {activeCategory === 'all' && <Gamepad2 className="text-brand-primary" size={18} />}
            {activeCategory === 'featured' && <Flame className="text-amber-400 fill-amber-400" size={18} />}
            {activeCategory === 'slots' && <Sparkles className="text-emerald-400" size={18} />}
            {activeCategory === 'roletas' && <RotateCw className="text-amber-400" size={18} />}
            
            <span>
              {activeCategory === 'all'
                ? (isDefaultOverview ? 'Todos os Jogos' : 'Catálogo Completo')
                : activeCategory === 'featured'
                  ? 'Exclusivos & Destaques'
                  : activeCategory === 'slots'
                    ? 'Jogos Slots'
                    : 'Roletas & Ao Vivo'}
            </span>
          </h2>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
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
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredGames.map((game) => (
                <GameCard 
                  key={game.id} 
                  game={game} 
                  isFeatured={activeCategory === 'featured'}
                  compact={false}
                  aspect="aspect-[3/4]"
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {!isLoading && filteredGames.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-white/30">
            <Gamepad2 size={32} className="mb-2 opacity-50" />
            <p className="text-xs font-medium">Nenhum jogo encontrado para esta busca.</p>
          </div>
        )}
      </section>

      {/* Live Winners Feed */}
      <section id="recent-wins-section" className="pt-2">
        <RecentWinsFeed />
      </section>

      {/* Floating Bet7k App Download Banner on Desktop */}
      <Bet7kAppBanner />
    </div>
  );
}

// Helper Gamepad Icon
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
