import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db, Transaction } from '../data/db';
import { toast } from 'sonner';
import { 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  History, 
  QrCode,
  ShieldCheck, 
  Zap, 
  Flame, 
  Gift, 
  CheckCircle2, 
  ChevronRight, 
  Sparkles, 
  TrendingUp, 
  HelpCircle,
  Clock,
  ChevronDown,
  Lock,
  MessageCircle
} from 'lucide-react';

import { LoadingSpinner } from '../components/LoadingSpinner';
import { DepositSuccessModal } from '../components/DepositSuccessModal';

export function Wallet() {
  const navigate = useNavigate();
  const { user, updateBalance, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'history'>('deposit');
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [pixKey, setPixKey] = useState('');
  const [showQr, setShowQr] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10 * 60);
  const [bonusesClaimed, setBonusesClaimed] = useState(12);
  const [settings, setSettings] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [tickerIndex, setTickerIndex] = useState(0);

  const [qrCode, setQrCode] = useState('');
  const [qrCodeBase64, setQrCodeBase64] = useState('');
  const [activeMerchantName, setActiveMerchantName] = useState('Adriano Ledio');
  const [activeDepositAmount, setActiveDepositAmount] = useState<number>(0);
  const [activeGateway, setActiveGateway] = useState<'pix_key' | 'pixup'>('pix_key');
  const [isGeneratingPix, setIsGeneratingPix] = useState(false);
  const [activeTxId, setActiveTxId] = useState<string | null>(null);
  const [successModal, setSuccessModal] = useState<{ isOpen: boolean; amount: number }>({ isOpen: false, amount: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % 5);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        const [settingsData, txsData] = await Promise.all([
          db.getSettings(),
          db.getTransactions()
        ]);
        setSettings(settingsData);
        setTransactions(txsData.filter((tx) => tx.userId === user.id));
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const minDeposit = settings?.minDeposit || 20;
  const minWithdrawal = settings?.minWithdrawal || 60;
  const referralsRequired = settings?.referralsForFirstWithdrawal || 3;

  const canWithdraw = (user?.earnings || 0) >= minWithdrawal && (user?.referrals || 0) >= referralsRequired;

  const handleWithdrawClick = () => {
    if (!canWithdraw) {
      setShowModal(true);
    }
  };

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Poll to check if transaction has completed ONLY when QR Code is actively shown
  useEffect(() => {
    if (!showQr || !activeTxId || !user?.id) return;

    let isSubscribed = true;

    const checkPayment = async () => {
      try {
        // 1. Query server status check API (queries gateway directly if pending)
        const statusRes = await fetch(`/api/payments/check-status?userId=${user.id}&txId=${activeTxId}`);
        if (!isSubscribed) return;
        if (statusRes.ok) {
          const statusData = await statusRes.json();
          if (statusData && statusData.approved) {
            toast.success('Depósito via PIX aprovado com sucesso! Saldo creditado.');
            setShowQr(false);
            const confirmedAmount = parseFloat(amount) || 20;
            setActiveTxId(null);
            const updatedTxs = await db.getTransactions().catch(() => []);
            if (isSubscribed) {
              setTransactions(Array.isArray(updatedTxs) ? updatedTxs.filter(t => t.userId === user.id) : []);
            }
            if (refreshUser) {
              await refreshUser();
            }
            if (isSubscribed) {
              setSuccessModal({ isOpen: true, amount: confirmedAmount });
            }
            return;
          }
        }
      } catch (err) {
        console.warn("Status check failed:", err);
      }

      // 2. Fallback check local transactions list
      try {
        const txs = await db.getTransactions().catch(() => []);
        if (!isSubscribed) return;
        const userTxs = Array.isArray(txs) ? txs.filter(t => t.userId === user.id) : [];
        const currentTx = activeTxId ? userTxs.find(t => t.id === activeTxId) : null;
        if (currentTx && currentTx.status === 'completed') {
          toast.success('Depósito via PIX aprovado com sucesso! Saldo creditado.');
          setShowQr(false);
          const confirmedAmount = currentTx.amount || parseFloat(amount) || 20;
          setActiveTxId(null);
          setTransactions(userTxs);
          if (refreshUser) {
            await refreshUser();
          }
          if (isSubscribed) {
            setSuccessModal({ isOpen: true, amount: confirmedAmount });
          }
        }
      } catch (e) {
        console.warn("Local tx search error:", e);
      }
    };

    checkPayment();
    const intervalId = setInterval(checkPayment, 3000); // Check every 3 seconds

    return () => {
      isSubscribed = false;
      clearInterval(intervalId);
    };
  }, [showQr, activeTxId, user?.id]);

  if (!user || loading) return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <LoadingSpinner size="lg" text="CARREGANDO..." />
    </div>
  );

  const calculateBonus = (valStr: string) => {
    const val = parseFloat(valStr);
    if (isNaN(val) || val < minDeposit) return 0;
    if (val >= 200) return val * 0.75;
    return val * 0.5;
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (val >= minDeposit) {
      setIsGeneratingPix(true);
      const bonusVal = calculateBonus(amount);
      try {
        const currentSettings = await db.getSettings().catch(() => ({} as any));
        const depositMethod: 'pix_key' | 'pixup' = currentSettings?.depositMethod || 'pix_key';
        const pixKey = (currentSettings?.pixKey || 'adrianoledio.pix@gmail.com').trim();
        const pixMerchantName = (currentSettings?.pixMerchantName || 'Adriano Ledio').trim();
        const pixMerchantCity = (currentSettings?.pixMerchantCity || 'Rio de Janeiro').trim();
        const pixupClientId = (currentSettings?.pixupClientId || 'adrianoledio_f27410f412960abf').trim();
        const pixupClientSecret = (currentSettings?.pixupClientSecret || '').trim();
        const pixupPostbackUrl = (currentSettings?.pixupPostbackUrl || 'https://ltjogos.vercel.app/webhook').trim();
        const pixupToken = (currentSettings?.pixupToken || '').trim();

        if (depositMethod === 'pixup' && !pixupClientSecret && !pixupToken) {
          toast.error('Client Secret da PixUP não configurado. Acesse o Painel Admin > Gateway para salvar suas credenciais.');
          setIsGeneratingPix(false);
          return;
        }

        try {
          const response = await fetch('/api/payments/pix', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: val,
              bonus: bonusVal,
              userId: user.id,
              name: user.name || 'Jogador LT Jogos',
              email: user.email || `${user.phone || 'usuario'}@ltjogos.com`,
              depositMethod,
              pixKey,
              pixMerchantName,
              pixMerchantCity,
              pixupClientId,
              pixupClientSecret,
              token: pixupToken,
              postbackUrl: pixupPostbackUrl
            })
          });

          const data = await response.json().catch(() => null);

          if (response.ok && data?.success && data.qrCode) {
            const usedGateway: 'pix_key' | 'pixup' = data.gateway === 'pixup' ? 'pixup' : 'pix_key';
            setQrCode(data.qrCode);
            setQrCodeBase64(data.qrCodeBase64 || '');
            setActiveTxId(data.transactionId);
            setActiveMerchantName(data.merchantName || pixMerchantName);
            setActiveDepositAmount(val);
            setActiveGateway(usedGateway);
            setShowQr(true);
            setTransactions((await db.getTransactions()).filter((tx) => tx.userId === user.id));
            toast.success(
              usedGateway === 'pix_key'
                ? 'QR Code e PIX Copia e Cola gerados! Efetue o pagamento e aguarde a aprovação.'
                : 'PIX gerado com sucesso via PixUP! Escaneie ou copie o código.'
            );
          } else {
            let errMsg = 'Falha ao gerar PIX.';
            if (typeof data?.error === 'string') {
              errMsg = data.error;
            } else if (data?.error?.message && typeof data.error.message === 'string') {
              errMsg = data.error.message;
            } else if (typeof data?.message === 'string') {
              errMsg = data.message;
            } else if (response.status) {
              errMsg = `Erro ${response.status} ao gerar o pagamento PIX.`;
            }
            console.error("PIX server response:", errMsg, data);
            toast.error(errMsg);
          }
        } catch (apiErr: any) {
          console.error("API /api/payments/pix request error:", apiErr);
          const errStr = typeof apiErr?.message === 'string' ? apiErr.message : "Erro de conexão com o servidor.";
          toast.error(errStr);
        }

      } catch (error: any) {
        console.error("Erro no depósito PIX:", error);
        const errStr = typeof error?.message === 'string' ? error.message : 'Erro de conexão ao solicitar o PIX.';
        toast.error(errStr);
      } finally {
        setIsGeneratingPix(false);
      }
    } else {
      toast.warning(`O valor mínimo para depósito é R$ ${minDeposit.toFixed(2)}`);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    const currentEarnings = Number(user?.earnings || 0);
    
    if (isNaN(val) || val < minWithdrawal) {
      toast.warning(`O valor mínimo para resgate é R$ ${minWithdrawal.toFixed(2)}.`);
      return;
    }
    
    if (val > currentEarnings) {
      toast.error('Ganhos acumulados insuficientes para este resgate.');
      return;
    }

    // Check referral requirement
    if ((user?.referrals || 0) < referralsRequired) {
      toast.error(`Você precisa indicar pelo menos ${referralsRequired} amigos para realizar um resgate!`);
      return;
    }

    // Process withdrawal exclusively from cumulative earnings
    const updatedUser = { 
      ...user, 
      earnings: Math.max(0, currentEarnings - val),
      withdrawalsCount: (user.withdrawalsCount || 0) + 1,
    };
    
    await db.updateUser(updatedUser);
    
    await db.addTransaction({
      userId: user.id,
      amount: val,
      type: 'withdraw',
      status: 'pending',
      metadata: { contact: pixKey.trim(), source: 'earnings' },
    });
    
    if (refreshUser) {
      await refreshUser();
    }
    
    const allTxs = await db.getTransactions();
    setTransactions(allTxs.filter((tx) => tx.userId === user.id));
    setAmount('');
    setPixKey('');
    toast.success(`Solicitação de resgate de R$ ${val.toFixed(2)} enviada! Aguarde a aprovação do administrador.`);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-4 sm:p-5 flex flex-col items-center text-center gap-1.5 relative overflow-hidden group w-full">
          <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary/10 blur-2xl rounded-full -mr-8 -mt-8 transition-all group-hover:bg-brand-primary/20" />
          <p className="text-[10px] text-white/55 font-black uppercase tracking-widest relative z-10">Saldo para Jogar</p>
          <p className="text-xl sm:text-2xl font-display font-black text-brand-primary tabular-nums relative z-10">
            R$ {typeof user?.balance === 'number' ? user.balance.toFixed(2) : Number(user?.balance || 0).toFixed(2)}
          </p>
          <p className="text-[10px] text-white/40 relative z-10">Depósitos e bônus</p>
        </div>

        <div className="glass-card p-4 sm:p-5 flex flex-col items-center text-center gap-1.5 relative overflow-hidden group w-full border-emerald-500/20">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/10 blur-2xl rounded-full -mr-8 -mt-8 transition-all group-hover:bg-emerald-500/20" />
          <p className="text-[10px] text-emerald-400/90 font-black uppercase tracking-widest relative z-10">Ganhos Acumulados</p>
          <p className="text-xl sm:text-2xl font-display font-black text-emerald-400 tabular-nums relative z-10">
            R$ {typeof user?.earnings === 'number' ? user.earnings.toFixed(2) : Number(user?.earnings || 0).toFixed(2)}
          </p>
          <p className="text-[10px] text-emerald-400/60 relative z-10">Disponível para resgate</p>
        </div>
      </div>

      <div className="flex gap-2 glass-panel p-1.5 rounded-2xl">
        <button
          onClick={() => setActiveTab('deposit')}
          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
            activeTab === 'deposit' ? 'bg-brand-primary text-surface-dark shadow-lg shadow-brand-primary/20' : 'text-white/40 hover:text-white hover:bg-white/5'
          }`}
        >
          <ArrowDownToLine size={14} /> Depósito
        </button>
        <button
          onClick={() => setActiveTab('withdraw')}
          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
            activeTab === 'withdraw' ? 'bg-brand-secondary text-white shadow-lg shadow-brand-secondary/20' : 'text-white/40 hover:text-white hover:bg-white/5'
          }`}
        >
          <ArrowUpFromLine size={14} /> Resgatar
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
            activeTab === 'history' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white hover:bg-white/5'
          }`}
        >
          <History size={14} /> Histórico
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#151020] border border-white/10 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-bold text-white text-center">Requisitos para Resgate</h3>
            <div className="space-y-3">
              <div className={`flex items-center gap-3 p-3 rounded-xl border ${(user.earnings || 0) >= minWithdrawal ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                <span className="text-2xl">{(user.earnings || 0) >= minWithdrawal ? '✅' : '❌'}</span>
                <p className="text-xs text-white">Acumular pelo menos R$ {minWithdrawal.toFixed(2)} em Ganhos nos jogos (Atual: R$ {(user.earnings || 0).toFixed(2)})</p>
              </div>
              <div className={`flex items-center gap-3 p-3 rounded-xl border ${user.referrals >= referralsRequired ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                <span className="text-2xl">{user.referrals >= referralsRequired ? '✅' : '❌'}</span>
                <p className="text-xs text-white">Indicar pelo menos {referralsRequired} amigos (Atual: {user.referrals})</p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(false)}
              className="w-full bg-white/10 text-white font-bold py-3 rounded-xl text-sm hover:bg-white/20"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      <div className="bg-[#151020] rounded-2xl p-4 border border-white/5">
        {activeTab === 'deposit' && (() => {
          const currentAmountFloat = parseFloat(amount) || 0;
          const calculatedBonusValue = calculateBonus(amount);
          const totalPlayableBalance = currentAmountFloat + calculatedBonusValue;
          
          const depositPacks = [
            { amt: 20, bonus: 10, title: 'Pacote Bronze', badge: 'Popular', icon: Zap, bg: 'from-blue-600/10 to-transparent' },
            { amt: 50, bonus: 25, title: 'Pacote Prata', badge: 'Mais Comprado 🔥', icon: Flame, bg: 'from-amber-600/10 to-transparent', premium: true },
            { amt: 100, bonus: 50, title: 'Pacote Ouro', badge: 'Melhor Oferta ✨', icon: Sparkles, bg: 'from-emerald-600/10 to-transparent' },
            { amt: 200, bonus: 150, title: 'Pacote Lendário', badge: '+75% Extra VIP', icon: Gift, bg: 'from-purple-600/15 to-transparent', vvip: true }
          ];

          const tickerEvents = [
            { text: "👤 Matheus S. depositou R$ 50 e faturou R$ 350 no Yakuza Ink!", time: "Agora mesmo" },
            { text: "👤 Karina R. depositou R$ 20 e já resgatou Voucher de R$ 120!", time: "Há 1 min" },
            { text: "👤 Felipe G. depositou R$ 100 e recebeu R$ 50 de bônus!", time: "Há 3 min" },
            { text: "👤 Bruna L. depositou R$ 200 e garantiu R$ 350 de saldo!", time: "Há 5 min" },
            { text: "👤 Thiago M. acabou de faturar R$ 800 de prêmio no Tattoo Cash!", time: "Há 10 min" }
          ];

          const faqs = [
            {
              q: "Como funciona o bônus de depósito?",
              a: "Ao depositar qualquer valor a partir de R$ 10, você recebe automaticamente +50% de bônus na hora! Em depósitos de R$ 200 ou mais, seu bônus é turbinado para +75%!"
            },
            {
              q: "O saldo de bônus é liberado imediatamente?",
              a: "Sim! Assim que o seu pagamento via PIX for confirmado, tanto o valor depositado quanto o bônus são creditados no seu Saldo para Jogar, enquanto seus prêmios nos jogos acumulam separadamente em Ganhos para resgate."
            },
            {
              q: "Como resgatar meus ganhos acumulados?",
              a: "Todos os prêmios obtidos nos jogos ficam protegidos e acumulados em Ganhos. Quando atingir o valor mínimo, acesse a aba 'Resgatar' para solicitar seu saque ou voucher de tatuagem."
            },
            {
              q: "É seguro depositar?",
              a: "Sim, 100% seguro! Nossos pagamentos via PIX são totalmente processados através do Banco Central e criptografados de ponta a ponta, oferecendo máxima segurança ao jogador."
            }
          ];

          return (
            <div className="animate-in fade-in space-y-6">
              {/* Urgency & Promotion Banner */}
              <div className="relative overflow-hidden bg-gradient-to-r from-purple-900/60 via-indigo-900/40 to-black/60 border border-brand-primary/30 rounded-2xl p-5 shadow-[0_4px_25px_rgba(255,204,0,0.15)]">
                <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-brand-primary/10 blur-3xl rounded-full" />
                <div className="flex flex-col gap-3 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-primary/20 border border-brand-primary/30 text-[9px] font-black uppercase tracking-widest text-brand-primary animate-pulse">
                      <Flame size={10} className="text-brand-primary" /> Bônus de Depósito Ativo
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-white/70 bg-black/40 px-2 py-0.5 rounded-lg border border-white/5">
                      <Clock size={11} className="text-brand-primary animate-spin" /> {formatTime(timeLeft)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-display font-black text-white leading-tight uppercase tracking-wide">
                      Multiplique sua banca em até <span className="text-brand-primary font-black">+75% EXTRA</span>!
                    </h3>
                    <p className="text-[10px] text-white/60 mt-1">
                      Deposite agora para turbinar suas chances nos jogos e garantir seu voucher de tatuagem muito mais rápido!
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[9px] text-white/40">
                    <span>Apenas <strong className="text-brand-primary font-bold">{bonusesClaimed} pacotes promocionais</strong> restantes hoje</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                </div>
              </div>

              {/* Social Proof Live Ticker */}
              <div className="bg-black/30 border border-white/5 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 overflow-hidden">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary"></span>
                  </span>
                  <span className="text-[9px] font-black uppercase tracking-widest text-text-muted/60">Atividade Recente:</span>
                </div>
                <div className="flex-1 overflow-hidden min-w-0">
                  <p className="text-[10px] text-brand-primary font-semibold truncate animate-pulse">
                    {tickerEvents[tickerIndex].text}
                  </p>
                </div>
                <span className="text-[8px] font-mono text-white/30 shrink-0">
                  {tickerEvents[tickerIndex].time}
                </span>
              </div>

              {/* Deposit Recommendation Notice */}
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-start gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-xl text-emerald-400 shrink-0">
                  <Sparkles size={18} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wide">💡 Qual o valor ideal para começar?</h4>
                  <p className="text-[10px] text-white/80 leading-relaxed">
                    Recomendamos um depósito inicial de <strong className="text-emerald-400 font-black">R$ 10,00 a R$ 20,00</strong>. É o valor perfeito para novos jogadores: garante bônus de até +50%, baixo risco e total liberdade para testar todos os jogos em destaque e buscar grandes prêmios!
                  </p>
                </div>
              </div>

              {!showQr ? (
                <form onSubmit={handleDeposit} className="space-y-6">
                  {/* Package Cards Selector */}
                  <div className="space-y-2">
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-text-muted/70">Escolha um Pacote Recomendado para Iniciar</p>
                    <div className="grid grid-cols-2 gap-3">
                      {depositPacks.map((pack) => {
                        const isSelected = currentAmountFloat === pack.amt;
                        const PackIcon = pack.icon;
                        return (
                          <button
                            key={pack.amt}
                            type="button"
                            onClick={() => setAmount(pack.amt.toString())}
                            className={`relative text-left p-4 rounded-2xl border bg-gradient-to-br ${pack.bg} transition-all duration-300 overflow-hidden flex flex-col justify-between h-[100px] group ${
                              isSelected
                                ? 'border-brand-primary shadow-[0_0_15px_rgba(255,204,0,0.15)] bg-brand-primary/[0.04]'
                                : pack.premium
                                ? 'border-amber-500/20 hover:border-amber-500/50 hover:bg-amber-500/[0.02]'
                                : pack.vvip
                                ? 'border-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/[0.02]'
                                : 'border-white/5 hover:border-white/20 hover:bg-white/[0.01]'
                            }`}
                          >
                            <div className="absolute right-2 top-2 opacity-10 group-hover:opacity-30 transition-opacity">
                              <PackIcon size={36} className={isSelected ? "text-brand-primary" : "text-white"} />
                            </div>
                            
                            <div className="flex items-center justify-between w-full relative z-10">
                              <span className="text-[8px] font-black uppercase tracking-widest text-white/40">{pack.title}</span>
                              <span className={`text-[7px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full ${
                                pack.vvip ? 'bg-purple-500/20 text-purple-400' : pack.premium ? 'bg-amber-500/20 text-amber-400' : 'bg-brand-primary/20 text-brand-primary'
                              }`}>
                                {pack.badge}
                              </span>
                            </div>

                            <div className="mt-auto relative z-10">
                              <p className="text-xl font-display font-black text-white">R$ {pack.amt}</p>
                              <p className={`text-[9px] font-bold ${isSelected ? "text-brand-primary" : "text-emerald-400"}`}>
                                + R$ {pack.bonus} de bônus (Jogue com R$ {pack.amt + pack.bonus})
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Manual Input Container */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-text-muted/70">Ou Insira outro valor para depositar</p>
                      <span className="text-[8px] font-bold text-white/30">Mínimo R$ {minDeposit.toFixed(2)}</span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 font-black text-xl">R$</span>
                      <input
                        type="number"
                        min={minDeposit}
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-white/[0.02] border border-white/10 rounded-3xl pl-16 pr-6 py-5 text-3xl font-display font-black text-center text-white focus:outline-none focus:border-brand-primary/50 transition-all placeholder:text-white/5"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  {/* Interactive Multiplier Simulator */}
                  {currentAmountFloat >= minDeposit && (
                    <div className="bg-black/40 border border-white/5 rounded-2xl p-4 space-y-3 animate-in slide-in-from-bottom duration-300">
                      <div className="flex justify-between items-center pb-2 border-b border-white/5">
                        <span className="text-[10px] text-white/60 font-bold uppercase tracking-widest flex items-center gap-1.5">
                          <TrendingUp size={12} className="text-brand-primary animate-pulse" /> Simulador de Banca
                        </span>
                        <span className="text-[9px] text-emerald-400 font-bold bg-emerald-400/10 px-2 py-0.5 rounded-full uppercase">
                          {currentAmountFloat >= 200 ? 'Bônus VIP 75% Ativo!' : 'Bônus 50% Ativo!'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded-xl bg-white/[0.01] border border-white/5">
                          <p className="text-[8px] text-white/40 uppercase font-black">Depósito</p>
                          <p className="text-sm font-black text-white mt-1">R$ {currentAmountFloat.toFixed(2)}</p>
                        </div>
                        <div className="p-2 rounded-xl bg-white/[0.01] border border-white/5">
                          <p className="text-[8px] text-white/40 uppercase font-black">Bônus Creditado</p>
                          <p className="text-sm font-black text-brand-primary mt-1">+ R$ {calculatedBonusValue.toFixed(2)}</p>
                        </div>
                        <div className="p-2 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                          <p className="text-[8px] text-emerald-400 uppercase font-black">Saldo Total</p>
                          <p className="text-sm font-black text-emerald-400 mt-1">R$ {totalPlayableBalance.toFixed(2)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-2 bg-brand-primary/5 border border-brand-primary/10 rounded-xl">
                        <Gift size={14} className="text-brand-primary shrink-0 animate-bounce" />
                        <p className="text-[9px] text-white/80 leading-snug">
                          Incrível! Você receberá um saldo extra de <strong className="text-brand-primary">R$ {calculatedBonusValue.toFixed(2)}</strong> gratuito! Sua banca terá <strong className="text-emerald-400">R$ {totalPlayableBalance.toFixed(2)}</strong> para multiplicar nos jogos!
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Submission Button */}
                  <button
                    type="submit"
                    disabled={isGeneratingPix}
                    className="w-full bg-brand-primary text-surface-dark hover:bg-brand-primary-hover font-display font-black py-4 rounded-2xl text-xs uppercase tracking-[0.25em] transition-all duration-300 shadow-[0_4px_25px_rgba(255,204,0,0.2)] hover:shadow-[0_4px_35px_rgba(255,204,0,0.35)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isGeneratingPix ? (
                      <>
                        <div className="w-4 h-4 border-2 border-surface-dark border-t-transparent rounded-full animate-spin" />
                        Gerando PIX...
                      </>
                    ) : (
                      <>
                        <Zap size={14} /> Ativar Bônus e Depositar via PIX
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="text-center space-y-5 py-4 animate-in fade-in">
                  <div className="space-y-1">
                    <p className="text-2xl font-display font-black text-brand-primary tabular-nums">
                      R$ {(activeDepositAmount || parseFloat(amount) || 0).toFixed(2)}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-white/60">
                      <span>{activeMerchantName}</span>
                      {activeTxId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-white/50">{activeTxId}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-3xl inline-block shadow-2xl shadow-emerald-500/20">
                    {qrCodeBase64 ? (
                      <img 
                        src={qrCodeBase64.startsWith('data:') ? qrCodeBase64 : `data:image/png;base64,${qrCodeBase64}`} 
                        alt="QR Code PIX" 
                        className="w-48 h-48 rounded-xl object-contain mx-auto" 
                      />
                    ) : (
                      <QrCode size={150} className="text-black" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-white/80 font-bold uppercase tracking-widest">Escaneie o QR Code</p>
                    <p className="text-xs text-white/50">ou utilize o PIX Copia e Cola abaixo</p>
                  </div>
                  
                  {qrCode && (
                    <div className="bg-black/40 border border-white/10 rounded-2xl p-3 flex items-center gap-3 text-left">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-white/40 mb-0.5">PIX Copia e Cola</p>
                        <p className="text-xs font-mono text-white/75 truncate">{qrCode}</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(qrCode);
                          toast.success('Código PIX Copia e Cola copiado!');
                        }}
                        className="min-h-[44px] px-4 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl hover:bg-emerald-500/30 transition-all shrink-0 whitespace-nowrap"
                      >
                        Copiar Código
                      </button>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-center gap-3 text-emerald-400 pt-1">
                    <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span className="text-xs font-semibold">
                      {activeGateway === 'pix_key'
                        ? 'Aguardando confirmação do pagamento pelo administrador...'
                        : 'Aguardando pagamento...'}
                    </span>
                  </div>

                  {(() => {
                    const depositVal = activeDepositAmount || parseFloat(amount) || 0;
                    const whatsappMessage = [
                      'Olá! Já paguei o PIX do meu depósito na LT Jogos.',
                      '',
                      `Nome: ${user.name || 'Não informado'}`,
                      `E-mail: ${user.email || 'Não informado'}`,
                      `WhatsApp/Telefone: ${user.phone || 'Não informado'}`,
                      `Valor do depósito: R$ ${depositVal.toFixed(2)}`,
                      ...(activeTxId ? [`ID da transação: ${activeTxId}`] : []),
                    ].join('\n');
                    const whatsappUrl = `https://wa.me/5521982331392?text=${encodeURIComponent(whatsappMessage)}`;

                    return (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => toast.success('Abrindo WhatsApp para confirmar seu PIX!')}
                        className="w-full min-h-[48px] px-5 py-3 bg-[#25D366] hover:bg-[#22c35e] text-black font-display font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-[#25D366]/20 flex items-center justify-center gap-2"
                      >
                        <MessageCircle size={16} />
                        Já Paguei o Pix
                      </a>
                    );
                  })()}
                  
                  <button 
                    type="button"
                    onClick={() => setShowQr(false)}
                    className="min-h-[44px] px-6 text-xs text-white/50 hover:text-white uppercase tracking-widest font-bold"
                  >
                    Voltar
                  </button>
                </div>
              )}

              {/* Trust & Guarantee Badges Grid */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
                <div className="flex gap-2.5 p-3 rounded-xl bg-white/[0.01] border border-white/5">
                  <ShieldCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[10px] font-bold text-white uppercase tracking-wide">PIX Verificado</h4>
                    <p className="text-[9px] text-white/55 leading-snug mt-0.5">Pagamento direto via PIX com liberação rápida após conferência na sua conta.</p>
                  </div>
                </div>
                <div className="flex gap-2.5 p-3 rounded-xl bg-white/[0.01] border border-white/5">
                  <Lock size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[10px] font-bold text-white uppercase tracking-wide">Ambiente Seguro</h4>
                    <p className="text-[9px] text-white/55 leading-snug mt-0.5">Criptografia SSL de nível bancário assegurada pelo Banco Central do Brasil.</p>
                  </div>
                </div>
                <div className="flex gap-2.5 p-3 rounded-xl bg-white/[0.01] border border-white/5">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[10px] font-bold text-white uppercase tracking-wide">Vouchers Garantidos</h4>
                    <p className="text-[9px] text-white/55 leading-snug mt-0.5">Todos os seus lucros acumulados se transformam em cupons reais de tatuagem.</p>
                  </div>
                </div>
                <a 
                  href="https://wa.me/5521982331392" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex gap-2.5 p-3 rounded-xl bg-white/[0.01] border border-white/5 hover:border-emerald-500/50 transition-all"
                >
                  <MessageCircle size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[10px] font-bold text-white uppercase tracking-wide">Suporte WhatsApp</h4>
                    <p className="text-[9px] text-white/55 leading-snug mt-0.5">+55 21 98233-1392</p>
                  </div>
                </a>
                <a 
                  href="https://whatsapp.com/channel/0029Vb8bwdNChq6OZUleSz2T" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex gap-2.5 p-3 rounded-xl bg-white/[0.01] border border-white/5 hover:border-emerald-500/50 transition-all"
                >
                  <MessageCircle size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[10px] font-bold text-white uppercase tracking-wide">Nosso Canal</h4>
                    <p className="text-[9px] text-white/55 leading-snug mt-0.5">Fique por dentro de todas as novidades.</p>
                  </div>
                </a>
              </div>

              {/* Persuasive FAQ Accordion */}
              <div className="space-y-2 pt-4 border-t border-white/5">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted/70 flex items-center gap-1">
                  <HelpCircle size={11} className="text-brand-primary" /> Dúvidas Frequentes
                </h4>
                <div className="space-y-2">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx} className="bg-white/[0.01] border border-white/5 rounded-xl overflow-hidden transition-all">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between p-3.5 text-left text-[11px] font-bold text-white hover:bg-white/[0.01] transition-all"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown size={14} className={`text-text-muted/60 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && (
                          <div className="px-3.5 pb-3.5 text-[10px] text-white/60 leading-relaxed border-t border-white/5 pt-2 bg-black/20 animate-in fade-in duration-300">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {activeTab === 'withdraw' && (
          <div className="animate-in fade-in">
            <h2 className="text-lg font-bold mb-1.5 text-center">Resgatar Ganhos</h2>
            <p className="text-xs text-white/55 text-center mb-3 px-4">
              Seus ganhos acumulados nos jogos ficam salvos para resgate sem se misturar ao saldo de aposta.
            </p>
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-300">Ganhos disponíveis para resgate</span>
              <span className="text-sm font-black font-mono text-emerald-400">R$ {(user?.earnings || 0).toFixed(2)}</span>
            </div>
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <input
                  type="number"
                  min={minWithdrawal}
                  max={user?.earnings || 0}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-xl font-mono text-center text-white focus:outline-none focus:border-[#FF007F]"
                  placeholder="Valor do Resgate"
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF007F]"
                  placeholder="Sua chave PIX, WhatsApp ou Instagram"
                  required
                />
              </div>
              <button
                type="submit"
                onClick={(e) => {
                  if (!canWithdraw) {
                    e.preventDefault();
                    handleWithdrawClick();
                  }
                }}
                className={`w-full text-white font-bold py-3.5 rounded-xl text-sm ${(user.earnings || 0) < minWithdrawal ? 'bg-gray-500' : 'bg-[#FF007F]'}`}
              >
                {(user.earnings || 0) < minWithdrawal ? `Mínimo R$ ${minWithdrawal.toFixed(2)} em Ganhos` : 'Solicitar Resgate'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="animate-in fade-in">
            <h2 className="text-lg font-bold mb-4">Histórico</h2>
            {transactions.length === 0 ? (
              <p className="text-center text-xs text-white/50 py-4">Nenhuma transação.</p>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 bg-black/30 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        tx.type === 'deposit' || tx.type === 'win' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'
                      }`}>
                        {tx.type === 'deposit' || tx.type === 'win' ? <ArrowDownToLine size={14} /> : <ArrowUpFromLine size={14} />}
                      </div>
                      <div>
                        <p className="text-xs font-medium capitalize">
                          {tx.metadata?.isBonus
                            ? 'Bônus Diário (Saldo)'
                            : tx.type === 'win'
                              ? 'Ganho de Jogo (Resgate)'
                              : tx.type === 'bet'
                                ? 'Aposta'
                                : tx.type === 'deposit'
                                  ? 'Depósito (Saldo)'
                                  : 'Resgate (Ganhos)'}
                        </p>
                        <p className="text-[10px] text-white/50">{new Date(tx.date || Date.now()).toLocaleDateString()} {new Date(tx.date || Date.now()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className={`font-numeric font-bold text-sm ${
                        tx.type === 'deposit' || tx.type === 'win' ? 'text-emerald-400' : 'text-white'
                      }`}>
                        {tx.type === 'deposit' || tx.type === 'win' ? '+' : '-'} R$ {typeof tx.amount === 'number' ? tx.amount.toFixed(2) : Number(tx.amount || 0).toFixed(2)}
                      </div>
                      <span className={`text-[8px] uppercase font-black tracking-widest px-1.5 py-0.5 rounded-full ${
                        tx.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                        tx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' :
                        'bg-red-500/10 text-red-500'
                      }`}>
                        {tx.status === 'pending' ? 'Pendente' : tx.status === 'completed' ? 'Concluído' : 'Rejeitado'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <DepositSuccessModal
        isOpen={successModal.isOpen}
        amount={successModal.amount}
        onClose={async () => {
          setSuccessModal({ isOpen: false, amount: 0 });
          if (refreshUser) {
            await refreshUser();
          }
          window.location.href = '/app';
        }}
      />
    </div>
  );
}
