import React, { createContext, useContext, useEffect, useState } from 'react';
import { db, User } from '../data/db';
import { toast } from 'sonner';
import { DailyBonusModal } from '../components/DailyBonusModal';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (phoneOrEmail: string, pass: string) => Promise<boolean>;
  register: (name: string, email: string, phone: string, pass: string) => Promise<boolean>;
  logout: () => void;
  updateBalance: (amount: number, type: 'deposit' | 'withdraw' | 'bet' | 'win', gameId?: string, metadata?: any) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const userRef = React.useRef<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [dailyBonusPopup, setDailyBonusPopup] = useState<{ isOpen: boolean; amount: number }>({ isOpen: false, amount: 0 });

  React.useEffect(() => {
    userRef.current = user;
  }, [user]);

  const checkDailyLoginBonus = async (u: User) => {
    const today = new Date().toISOString().split('T')[0];
    if (u.lastLoginBonusDate === today) return;

    try {
      const txs = await db.getTransactions();
      const hasDeposited = txs.some(t => t.userId === u.id && t.type === 'deposit' && !t.metadata?.isBonus);

      if (hasDeposited) {
        const randomCents = Math.floor(Math.random() * 91) + 10; // 0.10 to 1.00
        const bonusAmount = randomCents / 100;
        u.balance = Number(u.balance || 0) + bonusAmount;
        u.lastLoginBonusDate = today;
        await db.updateUser(u);

        await db.addTransaction({
          userId: u.id,
          amount: bonusAmount,
          type: 'deposit',
          status: 'completed',
          metadata: { note: 'Bônus de Login Diário', isBonus: true }
        });

        setDailyBonusPopup({ isOpen: true, amount: bonusAmount });
      }
    } catch (e) {
      console.error("Error checking daily login bonus:", e);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      await db.init();
      const storedUserId = localStorage.getItem('lt_active_user');
      if (storedUserId) {
        const found = await db.getUser(storedUserId);
        if (found) {
          let updated = false;
          // Ensure earnings exists for legacy users
          if (found.earnings === undefined) {
            found.earnings = 0;
            updated = true;
          }
          // Ensure referralLink and referralCode exist
          if (!found.referralLink || !found.referralCode) {
            found.referralCode = Math.random().toString(36).substring(2, 10);
            found.referralLink = `${window.location.origin}/?ref=${found.referralCode}`;
            updated = true;
          }
          // Ensure level and betVolume exist
          if (found.level === undefined) {
            found.level = 1;
            updated = true;
          }
          if (found.betVolume === undefined) {
            found.betVolume = 0;
            updated = true;
          }
          if (updated) {
            await db.updateUser(found);
          }
          
          await checkDailyLoginBonus(found);
          userRef.current = found;
          setUser(found);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  // Periodic and on-focus background sync with backend
  useEffect(() => {
    if (!user?.id) return;

    let isMounted = true;
    const syncWithBackend = async () => {
      try {
        const response = await fetch(`/api/users/${user.id}`);
        const fresh = await response.json();
        
        if (fresh && isMounted && !fresh.error) {
          if (
            fresh.balance !== user.balance ||
            fresh.earnings !== user.earnings ||
            fresh.role !== user.role ||
            fresh.referrals !== user.referrals
          ) {
            userRef.current = fresh;
            setUser(fresh);
          }
        }
      } catch (err) {
        // silent background sync failure
      }
    };

    const interval = setInterval(syncWithBackend, 6000);
    const onFocus = () => syncWithBackend();
    window.addEventListener('focus', onFocus);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [user?.id, user?.balance, user?.earnings, user?.role, user?.referrals]);

  const login = async (phoneOrEmail: string, pass: string) => {
    const rawInput = (phoneOrEmail || '').trim();
    const cleanPass = (pass || '').trim();
    const cleanedInput = rawInput.includes('@') ? rawInput.toLowerCase() : rawInput.replace(/\D/g, '');

    if (!cleanedInput || !cleanPass) return false;

    const isMasterAdmin = cleanedInput === 'tatuador.adrianoledio@gmail.com' || cleanedInput === '21982331392';

    const users = await db.getUsers();
    let found = users.find((u) => {
      const uPhoneCleaned = u.phone ? u.phone.replace(/\D/g, '') : '';
      const uEmail = u.email ? u.email.toLowerCase().trim() : '';
      return (uPhoneCleaned === cleanedInput || uEmail === cleanedInput) && u.password === cleanPass;
    });

    if (isMasterAdmin) {
      if (!found) {
        const existingAdmin = users.find((u) => {
          const uPhoneCleaned = u.phone ? u.phone.replace(/\D/g, '') : '';
          const uEmail = u.email ? u.email.toLowerCase().trim() : '';
          return uPhoneCleaned === '21982331392' || uEmail === 'tatuador.adrianoledio@gmail.com';
        });

        if (existingAdmin) {
          existingAdmin.password = cleanPass;
          existingAdmin.role = 'admin';
          existingAdmin.unlockFirstWithdrawal = true;
          found = existingAdmin;
        } else {
          found = {
            id: 'admin-master-adriano',
            name: 'Adriano Ledio',
            email: 'tatuador.adrianoledio@gmail.com',
            phone: '21982331392',
            password: cleanPass,
            role: 'admin',
            balance: 999999,
            earnings: 0,
            createdAt: new Date().toISOString(),
            dailyPrizeTotal: 0,
            lastPrizeDate: new Date().toISOString().split('T')[0],
            referrals: 0,
            unlockFirstWithdrawal: true,
            referralLink: 'https://ltjogos.vercel.app/?ref=admin',
            referralCode: 'admin',
            withdrawalsCount: 0,
            level: 5,
            betVolume: 100000,
          };
        }
      }
    }

    if (found) {
      if (isMasterAdmin) {
        found.role = 'admin';
        found.unlockFirstWithdrawal = true;
        if (found.password !== cleanPass) {
          found.password = cleanPass;
        }
      }

      let updated = false;
      if (!found.referralLink || !found.referralCode) {
        found.referralCode = Math.random().toString(36).substring(2, 10);
        found.referralLink = `https://ltjogos.vercel.app/?ref=${found.referralCode}`;
        updated = true;
      }
      if (isMasterAdmin || updated) {
        try {
          await db.updateUser(found);
        } catch (e) {
          console.warn("Could not sync logged in user link:", e);
        }
      }
      await checkDailyLoginBonus(found);
      userRef.current = found;
      setUser(found);
      localStorage.setItem('lt_active_user', found.id);
      return true;
    }
    return false;
  };

  const register = async (name: string, email: string, phone: string, pass: string) => {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPhone = (phone || '').replace(/\D/g, '');

    if (!cleanName) {
      throw new Error('Por favor, informe seu nome completo.');
    }

    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      throw new Error('Por favor, informe um endereço de e-mail válido.');
    }

    if (!cleanPhone || cleanPhone.length < 10) {
      throw new Error('Por favor, informe um número de WhatsApp válido.');
    }

    if (!pass || pass.length < 4) {
      throw new Error('A senha deve ter pelo menos 4 caracteres.');
    }

    const users = await db.getUsers();
    
    // Check if phone or email already exists
    const duplicate = users.find((u) => {
      const uPhoneCleaned = u.phone ? u.phone.replace(/\D/g, '') : '';
      const uEmail = u.email ? u.email.toLowerCase().trim() : '';
      return (uEmail && uEmail === cleanEmail) || (uPhoneCleaned && uPhoneCleaned === cleanPhone);
    });

    if (duplicate) {
      if (duplicate.email && duplicate.email.toLowerCase().trim() === cleanEmail) {
        throw new Error('Este e-mail já está cadastrado.');
      }
      throw new Error('Este telefone já está cadastrado.');
    }

    const userId = crypto.randomUUID();
    const referralCode = Math.random().toString(36).substring(2, 10);
    const referralLink = `https://ltjogos.vercel.app/?ref=${referralCode}`;
    
    // Check for referral
    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get('ref');
    let referredBy: string | undefined = undefined;

    if (refParam) {
      // Find the user who has this referralCode or userId
      const referrer = users.find(u => u.referralCode === refParam || u.id === refParam);
      if (referrer) {
        referredBy = referrer.id;
      }
    }

    const isEmailAdmin = cleanEmail === 'tatuador.adrianoledio@gmail.com';
    const isPhoneAdmin = cleanPhone === '21982331392';
    const isAdmin = isEmailAdmin || isPhoneAdmin;

    const newUser: User = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password: pass,
      role: isAdmin ? 'admin' : 'user',
      balance: isAdmin ? 999999 : 0,
      earnings: 0,
      createdAt: new Date().toISOString(),
      dailyPrizeTotal: 0,
      lastPrizeDate: new Date().toISOString().split('T')[0],
      referrals: 0,
      unlockFirstWithdrawal: isAdmin,
      referralLink,
      referralCode,
      withdrawalsCount: 0,
      referredBy,
      referralCounted: false,
      level: 1,
      betVolume: 0,
    };

    try {
      await db.updateUser(newUser);
      userRef.current = newUser;
      setUser(newUser);
      localStorage.setItem('lt_active_user', newUser.id);
      return true;
    } catch (err: any) {
      console.error("Database save failed during registration:", err);
      throw new Error(err.message || 'Erro ao registrar no servidor.');
    }
  };

  const logout = () => {
    userRef.current = null;
    setUser(null);
    localStorage.removeItem('lt_active_user');
  };

  const updateBalance = async (amount: number, type: 'deposit' | 'withdraw' | 'bet' | 'win', gameId?: string, metadata?: any) => {
    const currentUser = userRef.current || user;
    if (!currentUser) return;
    
    const updatedUser: User = {
      ...currentUser,
      balance: Number(currentUser.balance || 0),
      earnings: Number(currentUser.earnings || 0),
      betVolume: Number(currentUser.betVolume || 0),
      level: Number(currentUser.level || 1),
    };
    
    if (type === 'deposit') {
      // Deposits & bonuses go strictly to play balance
      updatedUser.balance = Math.max(0, updatedUser.balance + amount);
    } else if (type === 'bet') {
      if (metadata?.deductFrom === 'earnings') {
        // Reversing a round's double-or-nothing prize from cumulative earnings
        updatedUser.earnings = Math.max(0, updatedUser.earnings + amount);
      } else {
        // Bets deduct strictly from play balance
        updatedUser.balance = Math.max(0, updatedUser.balance + amount); // amount is negative
        updatedUser.betVolume += Math.abs(amount);
        
        // Basic Leveling Logic
        const newLevel = updatedUser.betVolume > 10000 ? 5 : updatedUser.betVolume > 5000 ? 4 : updatedUser.betVolume > 2500 ? 3 : updatedUser.betVolume > 1000 ? 2 : 1;
        if (newLevel !== updatedUser.level) {
          updatedUser.level = newLevel;
        }
      }
    } else if (type === 'win') {
      // Game wins accumulate exclusively in earnings for redemption (never play balance)
      updatedUser.earnings = Math.max(0, updatedUser.earnings + amount);
    } else if (type === 'withdraw') {
      // Withdrawals deduct exclusively from cumulative earnings
      updatedUser.earnings = Math.max(0, updatedUser.earnings - Math.abs(amount));
    }
    
    userRef.current = updatedUser;
    setUser(updatedUser);
    await db.updateUser(updatedUser);

    await db.addTransaction({
      userId: currentUser.id,
      amount: Math.abs(amount),
      type,
      status: 'completed',
      gameId,
      metadata,
    });
  };

  const refreshUser = async () => {
    const currentUser = userRef.current || user;
    if (currentUser) {
      const found = await db.getUser(currentUser.id);
      if (found) {
        userRef.current = found;
        setUser(found);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateBalance, refreshUser }}>
      {children}
      <DailyBonusModal
        isOpen={dailyBonusPopup.isOpen}
        amount={dailyBonusPopup.amount}
        onClose={() => setDailyBonusPopup({ isOpen: false, amount: 0 })}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
