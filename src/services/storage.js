import { TODAY_STR } from '../data/constants';

export const ACCOUNTS_KEY = 'sorai_v3_accounts';
export const SESSION_KEY = 'sorai_v3_active_email';

export function createDefaultAccountData(profile = {}) {
  const petName = profile.petName || 'Pip';
  const userName = profile.name || 'Friend';
  const userTz = profile.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  return {
    email: profile.email || '',
    onboarded: !!profile.onboarded,
    profile: {
      name: userName,
      role: profile.role || 'Builder / Maker',
      rhythm: profile.rhythm || 'Early Bird 🌅',
      focus: profile.focus || 'Shipping Projects',
      mantra: profile.mantra || 'Small joyful steps build big magic ✨',
      morningTime: profile.morningTime || '08:00',
      timezone: userTz,
    },
    pet: {
      species: profile.petSpecies || 'pip',
      name: petName,
      accessory: profile.petAccessory || 'crown',
      personality: profile.petPersonality || 'hype',
      hearts: 0,
    },
    theme: profile.theme || 'cream',
    modules: profile.modules || [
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
    selectedTripId: null,
    tripDetailSubTab: 'itinerary',
    visionScope: 'month',
    currency: profile.currency || '₹',
    monthlyBudget: Number(profile.monthlyBudget) || 0,
    lastActiveDate: TODAY_STR,

    yesterdayCheckin: {
      mood: '',
      moodEmoji: '🌼',
      energy: 3,
      win: '',
      note: '',
    },
    dailyNotes: [],
    lastReflectionDate: null,
    yesterdaySnapshot: null,
    showPastNotes: false,

    habits: profile.starterHabits || [],

    todoFilter: 'all',
    todos: [],

    walletFilter: 'All',
    transactions: [],

    eventGoals: [],

    trips: [],

    visions: [],

    mindSubTab: 'wellbeing',
    screenTime: {
      date: TODAY_STR,
      seconds: 0,
      goalMinutes: 30,
      breaksTaken: 0,
      weekMinutes: [0, 0, 0, 0, 0, 0, 0],
    },
    gameStats: {
      bestScore: 0,
      gamesPlayed: 0,
      twoPlayerWins: { p1: 0, p2: 0 },
    },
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
    if (onError) onError('Storage nearly full. Try a smaller photo!');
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

// Client-side image validation + resize/compression for Vision Board uploads
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function compressUploadedImage(file, callback, onError) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    if (onError) onError('Please choose a JPG, PNG, or WebP image.');
    return;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    if (onError) onError('Image must be under 5 MB.');
    return;
  }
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
