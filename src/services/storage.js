import { TODAY_STR } from '../data/constants';

export const ACCOUNTS_KEY = 'doodledaily_v3_accounts';
export const SESSION_KEY = 'doodledaily_v3_active_email';

export function createDefaultAccountData(profile = {}) {
  const petName = profile.petName || 'Pip';
  const userName = profile.name || 'Friend';
  return {
    email: profile.email || 'demo@doodledaily.app',
    pin: profile.pin || '1234',
    onboarded: !!profile.onboarded,
    profile: {
      name: userName,
      role: profile.role || 'Builder / Maker',
      rhythm: profile.rhythm || 'Early Bird 🌅',
      focus: profile.focus || 'Shipping Projects',
      mantra: profile.mantra || 'Small joyful steps build big magic ✨',
    },
    pet: {
      species: profile.petSpecies || 'pip',
      name: petName,
      accessory: profile.petAccessory || 'crown',
      personality: profile.petPersonality || 'hype',
      hearts: 5,
    },
    theme: profile.theme || 'cream',
    modules: profile.modules || [
      'Short News Briefs',
      'Habit Tracker',
      'To-Do List',
      'Money & Budgets',
      'Trip Planner',
      'Vision Board',
      'Daily AI Pet Notes',
    ],
    activeTab: 'today',
    doSubTab: 'habits',
    moneySubTab: 'wallet',
    planSubTab: 'trips',
    selectedTripId: 'trip1',
    tripDetailSubTab: 'itinerary',
    visionScope: 'month',
    currency: profile.currency || '₹',
    monthlyBudget: Number(profile.monthlyBudget) || 35000,

    newsLength: profile.newsLength || '30',
    newsCategory: 'All',
    newsSearch: '',
    myFields: profile.myFields || ['AI & Tech', 'Design', 'Finance', 'Productivity'],
    savedBriefs: ['n2', 'n3'],
    readBriefsToday: { date: TODAY_STR, ids: ['n2'] },

    yesterdayCheckin: {
      mood: 'Fired Up',
      moodEmoji: '🔥',
      energy: 4,
      win: 'Set up my personalized DoodleDaily world!',
      note: 'Ready for a creative, focused day.',
    },
    dailyNotes: [
      {
        id: 'dn1',
        date: TODAY_STR,
        moodEmoji: '🔥',
        text: `Hey ${userName}! 🌼 ${petName} here—so hyped for today! You're in your "${profile.focus || 'Shipping Projects'}" era, so let's knock out one tiny habit, read a 30-word brief, and keep those big dreams glowing! ✨`,
      },
    ],
    showPastNotes: false,

    habits: profile.starterHabits || [
      { id: 'h1', name: 'Read 3 News Briefs', target: '3 briefs / day', emoji: '📰', acc: 't-a4', streak: 6, completedToday: false, weekHistory: [true, true, true, true, true, true, false] },
      { id: 'h2', name: 'Drink 2L Water', target: '8 glasses', emoji: '💧', acc: 't-a3', streak: 4, completedToday: true, weekHistory: [false, true, true, true, true, false, true] },
      { id: 'h3', name: '20m Creative Walk', target: '20m outdoors', emoji: '🌿', acc: 't-a2', streak: 3, completedToday: false, weekHistory: [true, false, true, true, true, false, false] },
    ],

    todoFilter: 'all',
    todos: [
      { id: 't1', title: 'Ship one meaningful milestone today', priority: 'high', category: 'Work', done: false },
      { id: 't2', title: 'Review my monthly budget & savings pots', priority: 'medium', category: 'Money', done: false },
      { id: 't3', title: 'Pin a new photo to my Vision Board', priority: 'low', category: 'Personal', done: true },
    ],

    walletFilter: 'All',
    transactions: [
      { id: 'tx1', type: 'income', title: 'Monthly Freelance / Salary', amount: 42000, category: 'Income', date: TODAY_STR },
      { id: 'tx2', type: 'expense', title: 'Matcha & Sourdough Toast', amount: 420, category: 'Food', date: TODAY_STR },
      { id: 'tx3', type: 'expense', title: 'Metro & City Commute', amount: 180, category: 'Transport', date: TODAY_STR },
      { id: 'tx4', type: 'expense', title: 'Trip Flight Deposit', amount: 6500, category: 'Travel', date: '2026-12-19' },
    ],

    eventGoals: [
      {
        id: 'ev1',
        name: 'Noise-Canceling Headphones',
        type: 'Buy an Item',
        emoji: '🎧',
        acc: 't-a4',
        target: 18000,
        entries: [{ id: 'ee1', title: 'Initial Savings Transfer', amount: 9500, date: '2026-12-14' }],
      },
      {
        id: 'ev2',
        name: 'Bestie Birthday Dinner',
        type: 'Event',
        emoji: '🎂',
        acc: 't-a1',
        target: 6000,
        entries: [{ id: 'ee2', title: 'Custom Cake Advance', amount: 1500, date: '2026-12-18' }],
      },
    ],

    trips: [
      {
        id: 'trip1',
        name: 'Goa Coastal Escape',
        destination: 'North & South Goa',
        startDate: '2027-01-14',
        emoji: '🌴',
        acc: 't-a3',
        budget: 24000,
        itinerary: [
          { id: 'it1', day: 'Day 1', time: '11:00 AM', activity: 'Check-in at Fontainhas Boutique Villa' },
          { id: 'it2', day: 'Day 1', time: '05:30 PM', activity: 'Sunset coffee & walk at Chapora Fort' },
          { id: 'it3', day: 'Day 2', time: '09:30 AM', activity: 'Kayaking in Sal backwaters' },
        ],
        expenses: [
          { id: 'te1', title: 'Round-Trip Flights', category: 'Flights', amount: 8200, date: '2026-12-18' },
          { id: 'te2', title: 'Boutique Villa (3 Nights)', category: 'Stay', amount: 7500, date: '2026-12-19' },
        ],
        packing: [
          { id: 'pk1', item: 'Sunscreen SPF 50 + Lip Balm', done: true },
          { id: 'pk2', item: 'Film Camera & Extra Roll', done: false },
          { id: 'pk3', item: 'Linen Shirts & Sunglasses', done: false },
        ],
      },
    ],

    visions: [
      {
        id: 'v1', scope: 'month', title: 'Launch My Dream Project',
        affirmation: 'Done is better than perfect—ship with joy!',
        category: 'Career', mediaType: 'art', artId: 'rocket_launch',
        stickerId: 'sparkle', imageData: '', washiColor: '#FFD84D', acc: 't-a2', status: 'In Progress',
      },
      {
        id: 'v2', scope: 'month', title: 'Cozy Cafe Mornings',
        affirmation: 'Slow sips & calm focus every single week.',
        category: 'Lifestyle', mediaType: 'art', artId: 'tokyo_cafe',
        stickerId: 'coffee', imageData: '', washiColor: '#5CE1B8', acc: 't-a3', status: 'Manifested ✨',
      },
      {
        id: 'v3', scope: 'year', title: 'Kyoto Blossom Adventure',
        affirmation: 'Walking under pink petals with my camera.',
        category: 'Travel', mediaType: 'art', artId: 'window_seat',
        stickerId: 'sakura', imageData: '', washiColor: '#FF6B5B', acc: 't-a1', status: 'Dreaming',
      },
      {
        id: 'v4', scope: 'year', title: '6-Month Peace Fund',
        affirmation: 'Financial calm gives me total creative freedom.',
        category: 'Money', mediaType: 'art', artId: 'savings_jar',
        stickerId: 'crown', imageData: '', washiColor: '#C9A7FF', acc: 't-a5', status: 'In Progress',
      },
    ],
  };
}

export function loadAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveAccounts(accs, onError) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accs));
  } catch {
    if (onError) onError('Storage nearly full — try a smaller photo!');
  }
}

export function getActiveEmail() {
  try {
    return localStorage.getItem(SESSION_KEY) || null;
  } catch {
    return null;
  }
}

export function setActiveEmail(email) {
  try {
    if (email) localStorage.setItem(SESSION_KEY, email);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

// Client-side image resize/compression for Vision Board uploads
export function compressUploadedImage(file, callback) {
  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      const maxDim = 500;
      let w = img.width;
      let h = img.height;
      if (w > h && w > maxDim) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else if (h >= w && h > maxDim) {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
      callback(dataUrl);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
