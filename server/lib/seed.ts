import { db } from "./firebase-admin";

const DEFAULT_ADMIN_USER: any = {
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

const DEFAULT_SETTINGS: any = {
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

const DEFAULT_GAMES = [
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
    thumbnail: '/assets/aistudio/calavera-ink_b562260c.jpg',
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
    bgContainer: 'rgba(0,0,0,0.8)',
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

const OLD_PLACEHOLDER_PATTERNS = [
  'images.unsplash.com',
  '/images/calavera_ink_cover_1784495373476.jpg',
  '/file_00000000d26c820e81ee5d37374ccc1e.png',
];

export async function seedDatabase() {
  console.log("Checking if database seeding is required...");
  try {
    // 1. Seed Admin User
    const adminRef = db.collection("users").doc(DEFAULT_ADMIN_USER.id);
    const adminSnap = await adminRef.get();
    if (!adminSnap.exists) {
      console.log("Seeding default admin user...");
      await adminRef.set(DEFAULT_ADMIN_USER);
    }

    // 2. Seed Global Settings
    const settingsRef = db.collection("settings").doc("global");
    const settingsSnap = await settingsRef.get();
    if (!settingsSnap.exists) {
      console.log("Seeding default global settings...");
      await settingsRef.set({
        id: 'global',
        data: DEFAULT_SETTINGS
      });
    }

    // 3. Seed Games & upgrade any default placeholder covers to uploaded local covers
    const gamesSnapshot = await db.collection("games").get();
    if (gamesSnapshot.empty) {
      console.log("Seeding default games...");
      const batch = db.batch();
      DEFAULT_GAMES.forEach(game => {
        const gameRef = db.collection("games").doc(game.id);
        batch.set(gameRef, game);
      });
      await batch.commit();
    } else {
      const existingById = new Map(gamesSnapshot.docs.map(d => [d.id, d]));
      const batch = db.batch();
      let hasUpdates = false;
      for (const game of DEFAULT_GAMES) {
        const existingDoc = existingById.get(game.id);
        if (!existingDoc) {
          batch.set(db.collection("games").doc(game.id), game);
          hasUpdates = true;
        } else {
          const data = existingDoc.data() || {};
          const currentThumb = String(data.thumbnail || '');
          const isPlaceholderThumb =
            !currentThumb ||
            OLD_PLACEHOLDER_PATTERNS.some(p => currentThumb.includes(p)) ||
            (game.id === 'mystic-ink' && currentThumb === '/assets/aistudio/mystik-ink_eeb7e131.jpg');
          const currentBgPage = String(data.bgPage || '');
          const isPlaceholderBgPage =
            OLD_PLACEHOLDER_PATTERNS.some(p => currentBgPage.includes(p)) ||
            (game.id === 'tattoo-fortune' &&
              (!currentBgPage || currentBgPage === '/assets/aistudio/file_00000000618c820ebc9dc343f6bd10d6_68818ba1.png')) ||
            (game.id === 'calavera-ink' && !currentBgPage) ||
            (game.id === 'mystic-ink' && (!currentBgPage || currentBgPage === '/assets/aistudio/mystik-ink_eeb7e131.jpg'));
          if (isPlaceholderThumb || (game.bgPage && isPlaceholderBgPage)) {
            const updates: Record<string, any> = {};
            if (isPlaceholderThumb) updates.thumbnail = game.thumbnail;
            if (game.bgPage && isPlaceholderBgPage) updates.bgPage = game.bgPage;
            batch.update(existingDoc.ref, updates);
            hasUpdates = true;
          }
        }
      }
      if (hasUpdates) {
        console.log("Updating default game covers in Firestore...");
        await batch.commit();
      }
    }

    console.log("Database seeding check completed.");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
