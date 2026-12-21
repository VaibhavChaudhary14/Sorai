export const CURRENCIES = ['₹', '$', '€', '£'];
export const TODAY_STR = new Date().toISOString().slice(0, 10);
export const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const jsDay = new Date().getDay();
export const TODAY_WEEK_IDX = jsDay === 0 ? 6 : jsDay - 1;

export const ROLES = ['Student 🎓', 'Builder / Maker 🛠️', 'Creative 🎨', 'Founder 🚀', 'Explorer 🌍', 'Working Pro 💼'];
export const RHYTHMS = ['Early Bird 🌅', 'Midday Flow ☀️', 'Night Owl 🌙'];
export const FOCUSES = ['Leveling Up Skills', 'Acing Studies', 'Saving & Investing', 'Shipping Projects', 'Wellness & Calm', 'Travel Era'];
export const MANTRAS = [
  'Small joyful steps build big magic ✨',
  'Stay curious, stay kind, ship bold 🚀',
  'Calm mind, full wallet, stamped passport ✈️',
  'Progress over perfection every day 🌱',
];

export const ALL_MODULES = [
  'Short News Briefs',
  'Habit Tracker',
  'To-Do List',
  'Money & Budgets',
  'Trip Planner',
  'Vision Board',
  'Daily AI Pet Notes',
];

export const HABIT_PRESETS = ['Drink 2L Water', 'Read 3 Briefs', '20m Walk', 'Deep Work 1h', 'Journal 5m', 'No Doomscroll'];
export const DREAM_PRESETS = ['Visit Kyoto 🌸', 'Launch Side Project 🚀', 'Save Peace Fund 🏦', 'Run a 10K 🏃'];
export const MOODS = [
  ['Fired Up', '🔥'],
  ['Chill', '😌'],
  ['Meh', '😐'],
  ['Tired', '😴'],
  ['Grateful', '🥹'],
];
export const VISION_CATEGORIES = ['Career', 'Travel', 'Money', 'Health', 'Creativity', 'Lifestyle'];
export const ACCENT_CLASSES = ['t-a2', 't-a3', 't-a4', 't-a5', 't-a1'];
