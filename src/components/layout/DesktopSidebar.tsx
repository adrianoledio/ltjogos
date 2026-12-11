import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Star, 
  Trophy, 
  Target, 
  ShoppingBag, 
  Gamepad2, 
  Dice5, 
  Flame, 
  Crown, 
  ChevronRight, 
  ChevronDown, 
  Sparkles,
  Zap,
  Bomb,
  Cat,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';

interface DesktopSidebarProps {
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
}

export function DesktopSidebar({ activeCategory, onSelectCategory }: DesktopSidebarProps) {
  const location = useLocation();
  const [isCasinoOpen, setIsCasinoOpen] = useState(true);

  const isCurrent = (path: string) => location.pathname === path;

  const handleCategoryClick = (cat: string) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
    }
  };

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-[#0c101d] border-r border-white/5 min-h-[calc(100vh-4rem)] text-slate-300 select-none sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto scrollbar-hide py-4 px-3 gap-5">
      {/* 1. SEÇÃO DE ACESSOS RÁPIDOS (Estilo Bet7k) */}
      <div className="space-y-1.5">
        <Link
          to="/app/referral"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all text-xs font-bold group ${
            isCurrent('/app/referral')
              ? 'bg-[#151c33] border-amber-400/40 text-amber-300 shadow-sm'
              : 'bg-[#121729]/60 hover:bg-[#161d36] border-white/5 hover:border-white/10 text-slate-300 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Star size={16} className="text-amber-400 fill-amber-400/20 group-hover:scale-110 transition-transform" />
            <span>Indique e Ganhe</span>
          </div>
          <ChevronRight size={14} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
        </Link>

        <Link
          to="/app/events"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all text-xs font-bold group ${
            isCurrent('/app/events')
              ? 'bg-[#151c33] border-emerald-400/40 text-emerald-300 shadow-sm'
              : 'bg-[#121729]/60 hover:bg-[#161d36] border-white/5 hover:border-white/10 text-slate-300 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Trophy size={16} className="text-emerald-400 group-hover:scale-110 transition-transform" />
            <span>Torneios</span>
          </div>
          <ChevronRight size={14} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
        </Link>

        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('open-home-tour'));
            toast.info('Missões Diárias: Complete apostas e convites para desbloquear prêmios!');
          }}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border bg-[#121729]/60 hover:bg-[#161d36] border-white/5 hover:border-white/10 text-slate-300 hover:text-white transition-all text-xs font-bold group cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Target size={16} className="text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Missões</span>
          </div>
          <ChevronRight size={14} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
        </button>

        <Link
          to="/app/wallet"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all text-xs font-bold group ${
            isCurrent('/app/wallet')
              ? 'bg-[#151c33] border-purple-400/40 text-purple-300 shadow-sm'
              : 'bg-[#121729]/60 hover:bg-[#161d36] border-white/5 hover:border-white/10 text-slate-300 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={16} className="text-purple-400 group-hover:scale-110 transition-transform" />
            <span>Loja de Tatuagens</span>
          </div>
          <ChevronRight size={14} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
        </Link>
      </div>

      {/* 2. SEÇÃO CASINO / JOGOS */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => setIsCasinoOpen(!isCasinoOpen)}
          className="w-full flex items-center justify-between px-2 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <span>Cassino</span>
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${isCasinoOpen ? 'rotate-0' : '-rotate-90'}`}
          />
        </button>

        {isCasinoOpen && (
          <div className="space-y-1 pt-1">
            <Link
              to="/app"
              onClick={() => handleCategoryClick('all')}
              className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-medium transition-all group ${
                activeCategory === 'all' && location.pathname === '/app'
                  ? 'bg-[#18213d] border-brand-primary/40 text-white font-bold'
                  : 'bg-transparent border-transparent hover:bg-[#141b30] text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Gamepad2 size={16} className="text-brand-primary" />
                <span>Jogos de Cassino</span>
              </div>
              <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </Link>

            <Link
              to="/app"
              onClick={() => handleCategoryClick('roletas')}
              className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-medium transition-all group ${
                activeCategory === 'roletas' && location.pathname === '/app'
                  ? 'bg-[#18213d] border-amber-400/40 text-white font-bold'
                  : 'bg-transparent border-transparent hover:bg-[#141b30] text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Dice5 size={16} className="text-amber-400" />
                <span>Cassino ao Vivo</span>
              </div>
              <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </Link>

            <Link
              to="/app"
              onClick={() => handleCategoryClick('slots')}
              className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-medium transition-all group ${
                activeCategory === 'slots' && location.pathname === '/app'
                  ? 'bg-[#18213d] border-emerald-400/40 text-white font-bold'
                  : 'bg-transparent border-transparent hover:bg-[#141b30] text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Flame size={16} className="text-emerald-400" />
                <span>Jogos Slots</span>
              </div>
              <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </Link>

            <Link
              to="/app"
              onClick={() => handleCategoryClick('featured')}
              className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-medium transition-all group ${
                activeCategory === 'featured' && location.pathname === '/app'
                  ? 'bg-[#18213d] border-purple-400/40 text-white font-bold'
                  : 'bg-transparent border-transparent hover:bg-[#141b30] text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles size={16} className="text-purple-400" />
                <span>Exclusivos LT Jogos</span>
              </div>
              <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </Link>

            <Link
              to="/app/games/rouletta-ink"
              className="flex items-center justify-between px-3 py-2 rounded-xl border border-transparent hover:bg-[#141b30] text-slate-300 hover:text-white text-xs font-medium transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <Zap size={16} className="text-amber-400" />
                <span>Rouletta Ink</span>
              </div>
              <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </Link>

            <Link
              to="/app/games/wild-tattoo"
              className="flex items-center justify-between px-3 py-2 rounded-xl border border-transparent hover:bg-[#141b30] text-slate-300 hover:text-white text-xs font-medium transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <Cat size={16} className="text-rose-400" />
                <span>Wild Tattoo</span>
              </div>
              <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </Link>

            <Link
              to="/app/games/mystic-ink"
              className="flex items-center justify-between px-3 py-2 rounded-xl border border-transparent hover:bg-[#141b30] text-slate-300 hover:text-white text-xs font-medium transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <Crown size={16} className="text-cyan-400" />
                <span>Mystic Ink</span>
              </div>
              <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </Link>
          </div>
        )}
      </div>

      {/* 3. CARD CLUBE VIP & SUPORTE */}
      <div className="mt-auto space-y-2 pt-4 border-t border-white/5">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-600/5 to-transparent border border-amber-500/20">
          <div className="flex items-center gap-2 mb-1.5">
            <Crown size={14} className="text-amber-400 fill-amber-400" />
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">Clube VIP LT</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight mb-2.5">
            Jogue seus créditos de tatuagem e desbloqueie cashback semanal.
          </p>
          <Link
            to="/app/events"
            className="block text-center py-1.5 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-black text-[10px] uppercase tracking-wider transition-all"
          >
            Ver Benefícios
          </Link>
        </div>

        <a
          href="https://wa.me/5521982331392"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-300 text-xs font-bold transition-all"
        >
          <MessageSquare size={14} />
          <span>Suporte WhatsApp</span>
        </a>
      </div>
    </aside>
  );
}
