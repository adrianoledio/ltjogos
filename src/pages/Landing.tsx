import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ShieldAlert, Gift, Star, TrendingUp, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function Landing() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <LoadingSpinner size="lg" text="CARREGANDO..." />
    </div>
  );
  if (user) return <Navigate to="/app" replace />;

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#FFCC00]/30 flex justify-center">
      <div className="w-full max-w-md bg-[#05020a] min-h-screen relative shadow-2xl flex flex-col overflow-x-hidden">
        
        {/* Hero Section */}
        <div className="relative pt-12 pb-6 px-6 flex flex-col items-center text-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-surface-dark via-surface-dark to-black z-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent z-10" />
          
          <div className="relative z-20 flex flex-col items-center w-full mt-2">
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-black tracking-tighter leading-[1] mb-3 text-white drop-shadow-2xl"
            >
              SUA TATUAGEM <br />
              <span className="text-brand-primary">ESTÁ EM JOGO</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-white/80 text-xs mb-6 max-w-[300px] font-bold leading-relaxed uppercase tracking-wider"
            >
              Todo o valor dos seus ganhos nos jogos é convertido em tatuagem com{' '}
              <span className="text-brand-primary font-black">Lédio Tattoo</span>.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="w-full space-y-3"
            >
              <Link
                to="/register"
                className="block w-full bg-brand-primary text-surface-dark font-display font-black py-4 rounded-2xl text-lg uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(255,204,0,0.3)] hover:shadow-[0_0_40px_rgba(255,204,0,0.5)] transition-all"
              >
                CADASTRAR E GANHAR <ArrowRight size={20} className="ml-2 inline" />
              </Link>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                Já tem conta? <Link to="/login" className="text-brand-primary hover:underline font-bold">Entrar</Link>
              </p>
            </motion.div>
          </div>
        </div>

        {/* Info Section */}
        <div className="flex-1 px-5 relative z-20 flex flex-col gap-6 pb-16">
          
          {/* Studio Conversion Notice - Visible right below CTA */}
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400">
              <CheckCircle2 size={18} />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-black text-emerald-400 uppercase tracking-wider">
                Ganhos Convertidos em Tatuagem
              </h3>
              <p className="text-xs text-white/85 leading-relaxed">
                Cada prêmio conquistado nos jogos acumula em <strong className="text-white">Ganhos</strong> e é convertido em tatuagem diretamente com <strong className="text-brand-primary">Lédio Tattoo</strong>.
              </p>
            </div>
          </div>

          {/* Deposit Bonus Trigger - Enhanced */}
          <div className="bg-gradient-to-br from-purple-900/40 to-black/40 border border-brand-primary/30 rounded-2xl p-5 flex flex-col gap-3 shadow-[0_4px_25px_rgba(255,204,0,0.1)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-primary/20 flex items-center justify-center animate-pulse">
                <Gift className="text-brand-primary" size={20} />
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-widest">Bônus de +50% a +75%</h3>
            </div>
            <p className="text-xs text-white/70 leading-relaxed font-medium">
              Deposite a partir de <strong className="text-white">R$ 10</strong> e receba bônus instantâneo! Depósitos acima de <strong className="text-white">R$ 200</strong> ganham <strong className="text-brand-primary font-black">+75%</strong> extras para jogar!
            </p>
            <div className="text-[10px] font-black text-emerald-400 bg-emerald-400/10 w-max px-3 py-1 rounded-lg uppercase tracking-widest">
              ATIVO AGORA
            </div>
          </div>

          {/* How it Works - New Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-white/50 uppercase tracking-[0.2em] text-center">Como funciona?</h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: Star, title: "CADASTRE" },
                { icon: TrendingUp, title: "DEPOSITE" },
                { icon: CheckCircle2, title: "TATUE NO LÉDIO" }
              ].map((item, i) => (
                <div key={i} className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex flex-col items-center gap-2 text-center">
                  <item.icon className="text-brand-primary" size={20} />
                  <span className="text-[9px] font-black text-white/60 uppercase tracking-widest">{item.title}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Social Proof - Fake Winners Feed */}
          <div className="glass-panel p-5 rounded-3xl">
            <h3 className="text-[10px] font-black flex items-center gap-3 mb-5 text-white/40 uppercase tracking-[0.2em]">
              <TrendingUp className="text-emerald-500" size={16} />
              Ganhadores Recentes
            </h3>
            <div className="space-y-3 relative overflow-hidden h-[140px]">
              <motion.div
                animate={{ y: [0, -200] }}
                transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                className="space-y-3"
              >
                {[
                  { n: 'Lucas M.', v: '850,00', t: 'Há 2 min' },
                  { n: 'Pedro H.', v: '1.200,00', t: 'Há 5 min' },
                  { n: 'Ana C.', v: '450,00', t: 'Há 12 min' },
                  { n: 'Rafael T.', v: '2.100,00', t: 'Há 15 min' },
                  { n: 'Marcos S.', v: '600,00', t: 'Há 22 min' },
                  { n: 'Julia R.', v: '950,00', t: 'Há 28 min' },
                ].map((w, i) => (
                  <div key={i} className="flex items-center justify-between bg-white/[0.03] p-3 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-[10px] font-black text-white shadow-lg">
                        {w.n[0]}
                      </div>
                      <span className="text-xs font-bold text-white/80">{w.n}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-display font-black text-emerald-400">+ R$ {w.v}</p>
                      <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest">{w.t}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
              {/* Fade masks */}
              <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-surface-dark to-transparent z-10" />
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-surface-dark to-transparent z-10" />
            </div>
          </div>

          {/* Social Proof - Testimonials */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-center text-white/50 uppercase tracking-widest mt-2">Quem joga, tatua</h3>
            
            <div className="bg-[#151020] border border-white/5 p-4 rounded-2xl relative">
              <div className="flex text-yellow-500 mb-2">
                <Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" />
              </div>
              <p className="text-xs text-white/80 italic mb-2">"Coloquei R$ 30 de bobeira no Mystic Ink e tirei R$ 800 em créditos. Já marquei minha sessão pra fechar a perna! 💉"</p>
              <p className="text-[10px] font-bold text-[#FFCC00]">@pedro_alves</p>
            </div>

            <div className="bg-[#151020] border border-white/5 p-4 rounded-2xl relative">
              <div className="flex text-yellow-500 mb-2">
                <Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" />
              </div>
              <p className="text-xs text-white/80 italic mb-2">"Melhor que plataforma de jogos normal porque o prêmio é real e fica pra sempre na pele. O bônus de depósito me salvou! 🚀"</p>
              <p className="text-[10px] font-bold text-[#FFCC00]">@lucas.ink</p>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mt-4 bg-black/50 border border-white/5 p-4 rounded-2xl text-center">
            <ShieldAlert className="text-white/30 mx-auto mb-2" size={20} />
            <h4 className="font-bold text-xs text-white/60 mb-1">Conversão Exclusiva em Tatuagem</h4>
            <p className="text-[10px] text-white/45 leading-relaxed">
              A LT JOGOS é uma plataforma exclusiva de entretenimento. Todo o valor acumulado em ganhos é convertido 100% em tatuagens com <strong className="text-white/70">Lédio Tattoo</strong>. Não realizamos pagamentos em dinheiro real.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
