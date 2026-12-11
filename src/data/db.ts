import { db as firestoreDb } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

const calaveraInkCover = '/assets/aistudio/calavera-ink_b562260c.jpg';

export type Role = 'user' | 'admin' | 'partner';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: Role;
  balance: number;
  earnings: number;
  createdAt: string;
  dailyPrizeTotal: number;
  lastPrizeDate: string;
  lastLoginBonusDate?: string;
  referrals: number;
  unlockFirstWithdrawal: boolean;
  referralLink: string;
  referralCode?: string;
  withdrawalsCount: number;
  referredBy?: string;
  referralCounted?: boolean;
  level: number;
  betVolume: number;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'deposit' | 'withdraw' | 'bet' | 'win';
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  date: string;
  gameId?: string;
  metadata?: any;
}

export interface GameConfig {
  id: string;
  name: string;
  active: boolean;
  minBet: number;
  maxBet: number;
  rtp: number;
  thumbnail: string;
  bgPage: string;
  bgContainer: string;
  bgMusic: string;
  category: 'slots' | 'mines' | 'crash' | 'memory' | 'roletas';
  featured?: boolean;
}

export interface PrizeTier {
  tipo: string;
  peso: number;
  premioMin: number;
  premioMax: number;
  custoReal: number;
}

export interface GamePrizeConfig {
  gameId: string;
  premios: PrizeTier[];
}

export interface SystemSettings {
  siteName: string;
  logo: string;
  primaryColor: string;
  globalMusic: string;
  minDeposit: number;
  minWithdrawal: number;
  custoRealPorPremio: number;
  valorApareceParaJogador: number;
  limiteUsuarioDiario: number;
  limitePlataformaDiario: number;
  platformDailyPrizeTotal: number;
  lastPlatformPrizeDate: string;
  gamePrizes: GamePrizeConfig[];
  referralsForFirstWithdrawal: number;
  depositMethod?: 'pix_key' | 'pixup';
  pixKey?: string;
  pixMerchantName?: string;
  pixMerchantCity?: string;
  pixupClientId?: string;
  pixupClientSecret?: string;
  pixupPostbackUrl?: string;
  pixupToken?: string;
  mpAccessToken?: string;
  resendApiKey?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  emailFrom?: string;
  minPrize?: number;
  maxPrize?: number;
  prizeTiers?: Array<{ min: number; max: number; weight: number }>;
  adminDepositAlertThreshold?: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  createdAt: string;
  targetUserId?: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  code: string;
  discount: number;
  active: boolean;
  createdAt: string;
}

export interface Banner {
  id: string;
  imageUrl: string;
  link: string;
  active: boolean;
  createdAt: string;
}

const DEFAULT_GAMES: GameConfig[] = [
  {
    id: 'tattoo-fortune',
    name: 'Tattoo Fortune',
    active: true,
    minBet: 0.5,
    maxBet: 100,
    rtp: 97,
    thumbnail: '/assets/aistudio/file_00000000618c820ebc9dc343f6bd10d6_68818ba1.png',
    bgPage: '/assets/aistudio/tattoo_fortune_bg_a1169856.jfif',
    bgContainer: 'rgba(0,0,0,0.85)',
    bgMusic: '',
    category: 'slots',
    featured: true,
  },
  {
    id: 'wild-tattoo',
    name: 'Wild Tattoo',
    active: true,
    minBet: 0.4,
    maxBet: 100,
    rtp: 96,
    thumbnail: '/assets/aistudio/wild-tattoo_9f45522e.jpg',
    bgPage: '',
    bgContainer: '',
    bgMusic: '',
    category: 'slots',
    featured: true,
  },
  {
    id: 'calavera-ink',
    name: 'Calavera Ink',
    active: true,
    minBet: 0.4,
    maxBet: 100,
    rtp: 98,
    thumbnail: calaveraInkCover,
    bgPage: '/assets/aistudio/Estudio_Calavera_Ink_67d6d0c1.png',
    bgContainer: '',
    bgMusic: '',
    category: 'slots',
    featured: true,
  },
  {
    id: 'mystic-ink',
    name: 'Mystic Ink',
    active: true,
    minBet: 1,
    maxBet: 100,
    rtp: 95,
    thumbnail: '/assets/aistudio/718b8d40-b3e3-4abb-b1bb-183049810182_37ffb868.png',
    bgPage: '/assets/aistudio/718b8d40-b3e3-4abb-b1bb-183049810182_37ffb868.png',
    bgContainer: '/assets/aistudio/mystic_ink_top_hero_sorceress_1796946139768.jpg',
    bgMusic: '',
    category: 'slots',
    featured: true,
  },
  {
    id: 'tattoo-cash',
    name: 'Tattoo Cash',
    active: true,
    minBet: 0.5,
    maxBet: 100,
    rtp: 97,
    thumbnail: '/assets/aistudio/tattoo-cash_4283aedb.jpg',
    bgPage: '',
    bgContainer: '',
    bgMusic: '',
    category: 'slots',
    featured: true,
  },
  {
    id: 'tattoo-slot',
    name: 'Tattoo Slot',
    active: true,
    minBet: 0.5,
    maxBet: 100,
    rtp: 98,
    thumbnail: '/assets/aistudio/tattoo-slot_e8c40853.jpg',
    bgPage: '',
    bgContainer: '',
    bgMusic: '',
    category: 'slots',
  },
  {
    id: 'rouletta-ink',
    name: 'Rouletta Ink',
    active: true,
    minBet: 1,
    maxBet: 100,
    rtp: 97,
    thumbnail: '/assets/aistudio/rouletta-ink_e50f2d75.jpg',
    bgPage: '',
    bgContainer: '',
    bgMusic: '',
    category: 'roletas',
  },
  {
    id: 'ink-reveal',
    name: 'Ink Reveal',
    active: true,
    minBet: 1.00,
    maxBet: 50.00,
    rtp: 96,
    thumbnail: '/assets/aistudio/ink-reveal_ba4135ef.jpg',
    bgPage: '',
    bgContainer: '',
    bgMusic: '',
    category: 'slots',
  },
  {
    id: 'yakuza-ink',
    name: 'Yakuza Ink',
    active: true,
    minBet: 0.10,
    maxBet: 100.00,
    rtp: 98,
    thumbnail: '/assets/aistudio/Yakuza-Ink_6982285e.jpg',
    bgPage: '',
    bgContainer: '',
    bgMusic: '',
    category: 'slots',
  },
];

const DEFAULT_SETTINGS: SystemSettings = {
  siteName: 'LT JOGOS',
  logo: '',
  primaryColor: '#FFCC00',
  globalMusic: '',
  minDeposit: 20,
  minWithdrawal: 60,
  custoRealPorPremio: 50,
  valorApareceParaJogador: 200,
  limiteUsuarioDiario: 100,
  limitePlataformaDiario: 500,
  platformDailyPrizeTotal: 0,
  lastPlatformPrizeDate: new Date().toISOString().split('T')[0],
  depositMethod: 'pix_key',
  pixKey: 'adrianoledio.pix@gmail.com',
  pixMerchantName: 'Adriano Ledio',
  pixMerchantCity: 'Rio de Janeiro',
  pixupClientId: 'adrianoledio_f27410f412960abf',
  pixupClientSecret: '',
  pixupPostbackUrl: 'https://ltjogos.vercel.app/webhook',
  pixupToken: '',
  mpAccessToken: '',
  adminDepositAlertThreshold: 100,
  gamePrizes: [
    {
      gameId: 'slots',
      premios: [
        { tipo: "Comum", peso: 50, premioMin: 50, premioMax: 50, custoReal: 12.5 },
        { tipo: "Médio", peso: 30, premioMin: 100, premioMax: 100, custoReal: 25 },
        { tipo: "Raro", peso: 15, premioMin: 150, premioMax: 180, custoReal: 37.5 },
        { tipo: "Premium", peso: 5, premioMin: 180, premioMax: 200, custoReal: 50 }
      ]
    },
    {
      gameId: 'roletas',
      premios: [
        { tipo: "Comum (R$ 1)", peso: 65, premioMin: 1, premioMax: 1, custoReal: 0.25 },
        { tipo: "Médio (R$ 20)", peso: 20, premioMin: 20, premioMax: 20, custoReal: 5 },
        { tipo: "Raro (R$ 50)", peso: 10, premioMin: 50, premioMax: 50, custoReal: 12.5 },
        { tipo: "Premium (R$ 100+)", peso: 5, premioMin: 100, premioMax: 500, custoReal: 25 }
      ]
    }
  ],
  referralsForFirstWithdrawal: 3
};

export const DEFAULT_ADMIN_USER: User = {
  id: 'admin-master-adriano',
  name: 'Adriano Ledio',
  email: 'tatuador.adrianoledio@gmail.com',
  phone: '21982331392',
  password: 'admin',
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

class LocalDB {
  private memoryStorage: Record<string, any> = {};

  private getStorageItem<T>(key: string, defaultValue: T): T {
    if (this.memoryStorage[key] !== undefined) {
      return this.memoryStorage[key] as T;
    }
    return defaultValue;
  }

  private setStorageItem<T>(key: string, value: T): void {
    this.memoryStorage[key] = value;
  }

  // Users
  async getUsers(): Promise<User[]> {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const cached = this.getStorageItem<User[]>('lt_users', []);
          const cachedMap = new Map(cached.map(cu => [cu.id, cu]));
          const formatted = data.map((u: any) => {
            const localUser = cachedMap.get(u.id);
            return {
              ...u,
              balance: Number(u.balance ?? localUser?.balance ?? 0),
              earnings: Number(u.earnings ?? localUser?.earnings ?? 0),
              unlockFirstWithdrawal: !!u.unlockFirstWithdrawal,
              referralCounted: !!u.referralCounted,
              lastLoginBonusDate: u.lastLoginBonusDate || localUser?.lastLoginBonusDate
            };
          });
          this.setStorageItem('lt_users', formatted);
          return formatted;
        }
      }
    } catch (e) {
      console.warn("Could not fetch users from API, trying Firestore directly:", e);
    }

    try {
      const usersCol = collection(firestoreDb, 'users');
      const snapshot = await getDocs(usersCol);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      
      if (data.length > 0) {
        const cached = this.getStorageItem<User[]>('lt_users', []);
        const cachedMap = new Map(cached.map(cu => [cu.id, cu]));
        const formatted = data.map((u: any) => {
          const localUser = cachedMap.get(u.id);
          return {
            ...u,
            balance: Number(u.balance ?? localUser?.balance ?? 0),
            earnings: Number(u.earnings ?? localUser?.earnings ?? 0),
            unlockFirstWithdrawal: !!u.unlockFirstWithdrawal,
            referralCounted: !!u.referralCounted,
            lastLoginBonusDate: u.lastLoginBonusDate || localUser?.lastLoginBonusDate
          };
        });
        this.setStorageItem('lt_users', formatted);
        return formatted;
      }
    } catch (e) {
      console.warn("Could not fetch users from Firestore, using cache:", e);
    }

    const current = this.getStorageItem<User[]>('lt_users', []);
    const hasAdmin = current.some(u => 
      u.email?.trim().toLowerCase() === 'tatuador.adrianoledio@gmail.com' || 
      (u.phone && u.phone.replace(/\D/g, '') === '21982331392')
    );
    if (!hasAdmin) {
      current.unshift(DEFAULT_ADMIN_USER);
      this.setStorageItem('lt_users', current);
    }
    return current;
  }

  async getUser(id: string): Promise<User | undefined> {
    const users = await this.getUsers();
    return users.find(u => u.id === id);
  }

  async updateUser(updatedUser: User) {
    const users = this.getStorageItem<User[]>('lt_users', []);
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
    } else {
      users.push(updatedUser);
    }
    this.setStorageItem('lt_users', users);

    try {
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
      });
    } catch (e: any) {
      console.warn("Could not sync user update to API:", e);
    }
  }

  async deleteUser(userId: string) {
    const users = this.getStorageItem<User[]>('lt_users', []);
    const filtered = users.filter(u => u.id !== userId);
    this.setStorageItem('lt_users', filtered);

    try {
      await fetch(`/api/users/${userId}`, { method: 'DELETE' });
    } catch (e) {
      console.error("API delete failed:", e);
    }
  }

  // Transactions
  async getTransactions(): Promise<Transaction[]> {
    try {
      const res = await fetch('/api/transactions');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          this.setStorageItem('lt_transactions', data);
          return data;
        }
      }
    } catch (e) {
      console.warn("Could not fetch transactions from API, using cache:", e);
    }

    return this.getStorageItem<Transaction[]>('lt_transactions', []);
  }

  async addTransaction(tx: Omit<Transaction, 'id' | 'date'>) {
    const newTx = {
      ...tx,
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toISOString(),
    };

    const transactions = this.getStorageItem<Transaction[]>('lt_transactions', []);
    transactions.push(newTx);
    this.setStorageItem('lt_transactions', transactions);

    try {
      await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTx)
      });
    } catch (e) {
      console.warn("Could not sync new transaction to API:", e);
    }

    return newTx;
  }

  async updateTransaction(tx: Transaction) {
    const transactions = this.getStorageItem<Transaction[]>('lt_transactions', []);
    const index = transactions.findIndex(t => t.id === tx.id);
    if (index !== -1) {
      transactions[index] = tx;
      this.setStorageItem('lt_transactions', transactions);
    }

    try {
      await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tx)
      });
    } catch (e) {
      console.warn("Could not sync transaction update to API:", e);
    }
  }

  // Games
  async getGames(): Promise<GameConfig[]> {
    try {
      const res = await fetch('/api/games');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const filtered = data;
          this.setStorageItem('lt_games', filtered);
          return filtered;
        }
      }
    } catch (e) {
    }
    const cached = this.getStorageItem<GameConfig[]>('lt_games', []);
    const initialList = cached.length > 0 ? cached : DEFAULT_GAMES;
    return initialList;
  }

  async getGame(id: string): Promise<GameConfig | undefined> {
    const games = await this.getGames();
    return games.find(g => g.id === id);
  }

  async updateGame(updatedGame: GameConfig) {
    const games = this.getStorageItem<GameConfig[]>('lt_games', []);
    const index = games.findIndex(g => g.id === updatedGame.id);
    if (index !== -1) {
      games[index] = { ...games[index], ...updatedGame };
    } else {
      games.push(updatedGame);
    }
    this.setStorageItem('lt_games', games);

    try {
      await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedGame)
      });
    } catch (e) {
      console.warn("Could not sync game update to API:", e);
    }
  }

  async addGame(game: GameConfig) {
    await this.updateGame(game);
  }

  // Settings
  async getSettings(): Promise<SystemSettings> {
    let settingsData: SystemSettings | null = null;

    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          settingsData = data;
          this.setStorageItem('lt_settings', data);
        }
      }
    } catch (e) {
    }

    if (!settingsData) {
      settingsData = this.getStorageItem<SystemSettings | null>('lt_settings', null);
    }

    const base = settingsData || DEFAULT_SETTINGS;
    const merged = { ...DEFAULT_SETTINGS, ...base };
    if (!merged.gamePrizes || !Array.isArray(merged.gamePrizes) || merged.gamePrizes.length === 0) {
      merged.gamePrizes = DEFAULT_SETTINGS.gamePrizes;
    } else {
      const mergedPrizes = [...DEFAULT_SETTINGS.gamePrizes];
      if (Array.isArray(base.gamePrizes)) {
        base.gamePrizes.forEach((p: any) => {
          const idx = mergedPrizes.findIndex(mp => mp.gameId === p.gameId);
          if (idx !== -1) {
            mergedPrizes[idx] = p;
          } else {
            mergedPrizes.push(p);
          }
        });
      }
      merged.gamePrizes = mergedPrizes;
    }
    return merged;
  }

  async saveSettings(settings: SystemSettings) {
    settings.limiteUsuarioDiario = Math.min(settings.limiteUsuarioDiario || 1000, 1000);
    if (settings.gamePrizes) {
      settings.gamePrizes = settings.gamePrizes.map(gp => ({
        ...gp,
        premios: gp.premios.map(p => ({
          ...p,
          premioMax: Math.min(p.premioMax, 1000),
          premioMin: Math.min(p.premioMin, 1000)
        }))
      }));
    }
    this.setStorageItem('lt_settings', settings);

    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
    } catch (e) {
      console.warn("Could not sync settings to API:", e);
    }
  }

  // Notifications
  async getNotifications(): Promise<Notification[]> {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          this.setStorageItem('lt_notifications', data);
          return data;
        }
      }
    } catch (e) {
      console.warn("Could not fetch notifications from API, using localStorage cache:", e);
    }
    return this.getStorageItem<Notification[]>('lt_notifications', []);
  }

  async addNotification(notification: Omit<Notification, 'id' | 'createdAt'>) {
    const newNotification = {
      ...notification,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };

    const notifications = this.getStorageItem<Notification[]>('lt_notifications', []);
    notifications.push(newNotification);
    this.setStorageItem('lt_notifications', notifications);

    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNotification)
      });
    } catch (e) {
      console.warn("Could not sync notification to API:", e);
    }

    return newNotification;
  }

  async deleteNotification(id: string) {
    const notifications = this.getStorageItem<Notification[]>('lt_notifications', []);
    const filtered = notifications.filter(n => n.id !== id);
    this.setStorageItem('lt_notifications', filtered);

    try {
      await fetch(`/api/notifications/${id}`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.warn("Could not sync notification deletion to API:", e);
    }
  }

  // Promotions
  async getPromotions(): Promise<Promotion[]> {
    try {
      const res = await fetch('/api/promotions');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          this.setStorageItem('lt_promotions', data);
          return data;
        }
      }
    } catch (e) {
      console.warn("Could not fetch promotions from API, using localStorage cache:", e);
    }
    return this.getStorageItem<Promotion[]>('lt_promotions', []);
  }

  async addPromotion(promotion: Omit<Promotion, 'id' | 'createdAt'>) {
    const newPromotion = {
      ...promotion,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };

    const promotions = this.getStorageItem<Promotion[]>('lt_promotions', []);
    promotions.push(newPromotion);
    this.setStorageItem('lt_promotions', promotions);

    try {
      await fetch('/api/promotions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPromotion)
      });
    } catch (e) {
      console.warn("Could not sync promotion to API:", e);
    }

    return newPromotion;
  }

  async deletePromotion(id: string) {
    const promotions = this.getStorageItem<Promotion[]>('lt_promotions', []);
    const filtered = promotions.filter(p => p.id !== id);
    this.setStorageItem('lt_promotions', filtered);

    try {
      await fetch(`/api/promotions/${id}`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.warn("Could not sync promotion deletion to API:", e);
    }
  }

  // Banners
  async getBanners(): Promise<Banner[]> {
    try {
      const res = await fetch('/api/banners');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          this.setStorageItem('lt_banners', data);
          return data;
        }
      }
    } catch (e) {
      console.warn("Could not fetch banners from API, using localStorage cache:", e);
    }
    return this.getStorageItem<Banner[]>('lt_banners', []);
  }

  async addBanner(banner: Omit<Banner, 'id' | 'createdAt'>) {
    const newBanner = {
      ...banner,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };

    const banners = this.getStorageItem<Banner[]>('lt_banners', []);
    banners.push(newBanner);
    this.setStorageItem('lt_banners', banners);

    try {
      await fetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBanner)
      });
    } catch (e) {
      console.warn("Could not sync banner to API:", e);
    }

    return newBanner;
  }

  async deleteBanner(id: string) {
    const banners = this.getStorageItem<Banner[]>('lt_banners', []);
    const filtered = banners.filter(b => b.id !== id);
    this.setStorageItem('lt_banners', filtered);

    try {
      await fetch(`/api/banners/${id}`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.warn("Could not sync banner deletion to API:", e);
    }
  }

  // Init Admin & Defaults
  async init() {
    const currentUsers = this.getStorageItem<User[]>('lt_users', []);
    const hasAdmin = currentUsers.some(u => 
      u.email?.trim().toLowerCase() === 'tatuador.adrianoledio@gmail.com' || 
      (u.phone && u.phone.replace(/\D/g, '') === '21982331392')
    );
    if (!hasAdmin) {
      currentUsers.unshift(DEFAULT_ADMIN_USER);
      this.setStorageItem('lt_users', currentUsers);
    }

    const currentGames = this.getStorageItem<GameConfig[]>('lt_games', []);
    const mergedGames = [...DEFAULT_GAMES];
    currentGames.forEach(cg => {
      const idx = mergedGames.findIndex(g => g.id === cg.id);
      if (idx !== -1) {
        const migrated =
          cg.id === 'tattoo-fortune' &&
          (!cg.bgPage || cg.bgPage === '/assets/aistudio/file_00000000618c820ebc9dc343f6bd10d6_68818ba1.png')
            ? { ...cg, bgPage: '/assets/aistudio/tattoo_fortune_bg_a1169856.jfif' }
            : cg.id === 'calavera-ink' && !cg.bgPage
              ? { ...cg, bgPage: '/assets/aistudio/Estudio_Calavera_Ink_67d6d0c1.png' }
              : cg;
        mergedGames[idx] = migrated;
      } else {
        mergedGames.push(cg);
      }
    });
    const onlyAllowed = mergedGames;
    this.setStorageItem('lt_games', onlyAllowed);

    const settings = this.getStorageItem<SystemSettings | null>('lt_settings', null);
    if (!settings) {
      this.setStorageItem('lt_settings', DEFAULT_SETTINGS);
    } else {
      if (!settings.gamePrizes) {
        settings.gamePrizes = [...DEFAULT_SETTINGS.gamePrizes];
      }
      const hasRoletas = settings.gamePrizes.some(gp => gp?.gameId === 'roletas');
      if (!hasRoletas) {
        const roletasDefault = DEFAULT_SETTINGS.gamePrizes.find(gp => gp.gameId === 'roletas');
        if (roletasDefault) {
          settings.gamePrizes.push(roletasDefault);
        }
      }
      this.setStorageItem('lt_settings', settings);
    }
  }

  async resetFinancialData(): Promise<void> {
    this.setStorageItem('lt_transactions', []);

    const currentUsers = this.getStorageItem<User[]>('lt_users', []);
    const updatedUsers = currentUsers.map(u => ({
      ...u,
      balance: 0,
      earnings: 0,
      dailyPrizeTotal: 0,
      withdrawalsCount: 0,
      betVolume: 0
    }));
    this.setStorageItem('lt_users', updatedUsers);

    const settings = this.getStorageItem<SystemSettings | null>('lt_settings', null);
    if (settings) {
      settings.platformDailyPrizeTotal = 0;
      this.setStorageItem('lt_settings', settings);
    }

    try {
      await fetch('/api/admin/reset-financial-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (e) {
      console.warn("API reset-financial-data error:", e);
    }
  }
}

export const db = new LocalDB();
