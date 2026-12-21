import { PET_PERSONALITIES } from '../assets/pets';
import { TODAY_STR } from '../data/constants';
import { isSupabaseConfigured, supabase } from './supabase';

function buildSnapshot(state) {
  const ck = state.yesterdayCheckin || {};
  const habits = state.habits || [];
  const todos = state.todos || [];
  const ySnap = state.yesterdaySnapshot || null;

  const habitsCompleted = ySnap
    ? ySnap.habitsCompleted || []
    : habits.filter((h) => h.completedToday).map((h) => h.name);
  const habitsMissed = ySnap
    ? ySnap.habitsMissed || []
    : habits.filter((h) => !h.completedToday).map((h) => h.name);
  const todosPending = ySnap
    ? ySnap.todosPending || []
    : todos.filter((t) => !t.done).map((t) => t.title);

  const spentAmount = ySnap
    ? Number(ySnap.spentAmount || 0)
    : (state.transactions || [])
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + Number(t.amount || 0), 0);

  return {
    userName: state.profile?.name || 'Friend',
    role: state.profile?.role || 'Builder',
    focus: state.profile?.focus || 'Shipping Projects',
    morningTime: state.profile?.morningTime || '08:00',
    petName: state.pet?.name || 'Pip',
    petSpecies: state.pet?.species || 'pip',
    petPersonality: state.pet?.personality || 'hype',
    habitsDone: ySnap ? ySnap.habitsDone : habitsCompleted.length,
    habitsTotal: ySnap ? ySnap.habitsTotal : habits.length,
    habitsCompleted,
    habitsMissed,
    todosDone: ySnap ? ySnap.todosDone : todos.filter((t) => t.done).length,
    todosTotal: ySnap ? ySnap.todosTotal : todos.length,
    todosPending,
    spentAmount,
    mood: ck.mood || 'Fired Up',
    moodEmoji: ck.moodEmoji || '🔥',
    energy: ck.energy || 4,
    win: ck.win || '',
    note: ck.note || '',
  };
}

function buildOfflineReflection(state, snapshot) {
  const petName = snapshot.petName;
  const userName = snapshot.userName;
  const pObj = PET_PERSONALITIES.find((p) => p.id === snapshot.petPersonality) || PET_PERSONALITIES[0];
  const activeVision = state.visions?.find((v) => v.status !== 'Manifested ✨')?.title || 'your big dreams';

  const summary = `Yesterday you finished ${snapshot.habitsDone}/${snapshot.habitsTotal} habits and ${snapshot.todosDone}/${snapshot.todosTotal} tasks with ${snapshot.mood.toLowerCase()} energy (${snapshot.energy}/5).`;
  const keep = snapshot.habitsCompleted.length
    ? [`Keep doing ${snapshot.habitsCompleted[0]}. It's working well for you.`]
    : [`Keep showing up for your daily check-in.`];
  const improve = snapshot.habitsMissed.length
    ? [`Try pairing "${snapshot.habitsMissed[0]}" with your morning routine.`]
    : [`Pick your top priority before checking messages.`];
  const drop = snapshot.todosPending.length > 2
    ? [`Drop or defer "${snapshot.todosPending[snapshot.todosPending.length - 1]}" so your list stays light.`]
    : [`Drop perfectionism. Small steps toward "${activeVision}" still count.`];

  const toneLine =
    pObj.id === 'zen'
      ? `Deep breath, ${userName}.`
      : pObj.id === 'gremlin'
        ? `Rise and shine, ${userName}!`
        : pObj.id === 'witty'
          ? `Morning check-in ready, ${userName}.`
          : `So proud of you, ${userName}!`;

  const fullNote = `${petName} here! ${toneLine} ${
    snapshot.win ? `Loved your win: "${snapshot.win}". ` : ''
  }Keep what worked yesterday, adjust one small thing, and have a good day ✨🐾`;

  return {
    date: TODAY_STR,
    moodEmoji: snapshot.moodEmoji,
    summary,
    keep,
    improve,
    drop,
    fullNote,
  };
}

/**
 * Generates the pet's structured morning reflection via the authenticated Supabase Edge Function.
 * Never exposes any Gemini API key in client code.
 */
export async function generatePetReflection(state) {
  const snapshot = buildSnapshot(state);

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session?.access_token) {
        const { data, error } = await supabase.functions.invoke('pet-reflection', {
          body: { snapshot },
        });
        if (!error && data?.reflection?.fullNote) {
          return data.reflection;
        }
      }
    } catch {
      // Fall back to deterministic offline reflection
    }
  }

  return buildOfflineReflection(state, snapshot);
}
