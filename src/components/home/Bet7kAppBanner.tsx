import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { toast } from 'sonner';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function Bet7kAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if dismissed in session
    const dismissed = sessionStorage.getItem('lt_app_banner_dismissed');
    if (dismissed) setIsDismissed(true);

    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }

    const handlePrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handlePrompt);
    return () => window.removeEventListener('beforeinstallprompt', handlePrompt);
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem('lt_app_banner_dismissed', 'true');
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        handleDismiss();
      }
      setDeferredPrompt(null);
    } else {
      toast.info('Para instalar o app: clique no menu do navegador (⋮ ou compartilhar no Safari) e selecione "Adicionar à Tela de Início".');
    }
  };

  if (isDismissed || isInstalled) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 hidden md:flex items-center gap-3 bg-[#11162a]/95 border border-white/10 backdrop-blur-xl px-4 py-3 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.7)] max-w-sm transition-all animate-fade-in">
      {/* Botão de Download Verde Vibrante */}
      <button
        onClick={handleInstall}
        className="w-10 h-10 rounded-xl bg-[#d2ff00] text-black hover:bg-[#c2ee00] flex items-center justify-center shrink-0 shadow-md shadow-[#d2ff00]/25 transition-transform active:scale-95 cursor-pointer"
        aria-label="Instalar aplicativo"
      >
        <Download size={20} strokeWidth={2.5} />
      </button>

      {/* Textos Informativos */}
      <div className="flex-1 text-left cursor-pointer" onClick={handleInstall}>
        <h4 className="text-xs font-black text-white leading-tight">
          Instale o APP da LT Jogos
        </h4>
        <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
          Tenha o LT Jogos na palma da sua mão
        </p>
      </div>

      {/* Botão Fechar */}
      <button
        onClick={handleDismiss}
        className="text-slate-500 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        aria-label="Fechar banner"
      >
        <X size={16} />
      </button>
    </div>
  );
}
