import React, { useState, useEffect } from 'react';
import { ArrowLeft, Volume2, VolumeX, Info } from 'lucide-react';

interface StandardGameHeaderProps {
  onExit: () => void;
  onInfo: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  currentTime?: string;
  gameTitle?: string;
  className?: string;
}

export function StandardGameHeader({
  onExit,
  onInfo,
  isMuted,
  onToggleMute,
  currentTime: customTime,
  gameTitle,
  className = '',
}: StandardGameHeaderProps) {
  const [internalTime, setInternalTime] = useState('');

  useEffect(() => {
    if (customTime) return;
    const updateTime = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      setInternalTime(`${hrs}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [customTime]);

  const displayTime = customTime || internalTime;

  return (
    <header className={`relative z-40 flex items-center justify-between px-3 pt-3 pb-1 w-full shrink-0 select-none ${className}`}>
      {/* Zona Esquerda: Seta Voltar + Logo LT JOGOS */}
      <div className="flex items-center gap-2">
        <button
          onClick={onExit}
          type="button"
          aria-label="Voltar para o lobby"
          className="w-8 h-8 rounded-full bg-black/70 hover:bg-black/90 active:scale-95 border border-white/20 text-white/90 hover:text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
        >
          <ArrowLeft size={16} strokeWidth={2.5} />
        </button>

        {/* Logo Oficial LT JOGOS */}
        <div className="flex items-center gap-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          <div className="flex flex-col leading-none">
            <span className="text-[10px] font-black italic tracking-tighter text-red-600 bg-black/70 px-1 py-0.5 rounded-sm border border-red-600/30">
              LT
            </span>
            <span className="text-[7.5px] font-black uppercase tracking-widest text-white">
              JOGOS
            </span>
          </div>
        </div>

        {gameTitle && (
          <span className="text-[10px] font-bold text-amber-200/60 uppercase tracking-widest ml-1 hidden sm:inline-block">
            {gameTitle}
          </span>
        )}
      </div>

      {/* Zona Direita: Relógio Digital + Botão Info Dourado + Botão Áudio Dourado */}
      <div className="flex items-center gap-2">
        {displayTime && (
          <span className="text-[11px] font-mono font-bold text-white/70 tracking-wider drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] tabular-nums mr-0.5">
            {displayTime}
          </span>
        )}

        {/* Botão Info Dourado: Círculo preto com anel dourado e letra "i" dourada */}
        <button
          onClick={onInfo}
          type="button"
          aria-label="Regras e Informações do jogo"
          className="w-8 h-8 rounded-full bg-gradient-to-b from-[#1b1408] to-[#0a0703] border-2 border-[#d4af37] text-[#ffd43b] hover:text-[#fff2a3] hover:border-[#ffd43b] active:scale-95 flex items-center justify-center transition-all cursor-pointer backdrop-blur-md shadow-[0_0_10px_rgba(212,175,55,0.35)]"
        >
          <span className="font-serif font-black text-sm leading-none italic">
            i
          </span>
        </button>

        {/* Botão Áudio Dourado: Círculo preto com anel dourado e ícone de som dourado */}
        <button
          onClick={onToggleMute}
          type="button"
          aria-label={isMuted ? "Ativar som" : "Desativar som"}
          className="w-8 h-8 rounded-full bg-gradient-to-b from-[#1b1408] to-[#0a0703] border-2 border-[#d4af37] text-[#ffd43b] hover:text-[#fff2a3] hover:border-[#ffd43b] active:scale-95 flex items-center justify-center transition-all cursor-pointer backdrop-blur-md shadow-[0_0_10px_rgba(212,175,55,0.35)]"
        >
          {isMuted ? (
            <VolumeX size={15} strokeWidth={2.5} className="text-red-400" />
          ) : (
            <Volume2 size={15} strokeWidth={2.5} className="text-[#ffd43b]" />
          )}
        </button>
      </div>
    </header>
  );
}
