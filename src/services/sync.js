import { TODAY_STR, TODAY_WEEK_IDX } from '../data/constants.js';

const BRIEF_HABIT_REGEX = /\b(read|news|brief|briefs)\b/i;

function parseBriefTarget(habit) {
  const fromName = habit.name?.match(/(\d+)/);
  const fromTarget = habit.target?.match(/(\d+)/);
  return Number(fromTarget?.[1] || fromName?.[1] || 3);
}

/**
 * Ensures day-based counters roll over cleanly when the calendar date changes.
 */
export function normalizeDailyState(state) {
  if (!state) return state;
  const readDate = state.readBriefsToday?.date;
  if (readDate === TODAY_STR) return state;

  const prevHabits = state.habits || [];
  const prevTodos = state.todos || [];
  const habitsCompleted = prevHabits.filter((h) => h.completedToday).map((h) => h.name);
  const habitsMissed = prevHabits.filter((h) => !h.completedToday).map((h) => h.name);
  const todosPending = prevTodos.filter((t) => !t.done).map((t) => t.title);
  const spentAmount = (state.transactions || [])
    .filter((t) => t.type === 'expense' && t.date === readDate)
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  return {
    ...state,
    yesterdaySnapshot: {
      date: readDate || TODAY_STR,
      habitsDone: habitsCompleted.length,
      habitsTotal: prevHabits.length,
      habitsCompleted,
      habitsMissed,
      todosDone: prevTodos.filter((t) => t.done).length,
      todosTotal: prevTodos.length,
      todosPending,
      briefsRead: state.readBriefsToday?.ids?.length || 0,
      spentAmount,
    },
    readBriefsToday: { date: TODAY_STR, ids: [] },
    habits: prevHabits.map((h) => ({
      ...h,
      completedToday: false,
      weekHistory: h.weekHistory ? [...h.weekHistory] : [false, false, false, false, false, false, false],
    })),
    lastSyncedAt: new Date().toISOString(),
  };
}

/**
 * Auto-sync Briefs read count -> matching "Read N Briefs" habit.
 * Returns { state, autoEvents }.
 */
export function syncBriefsToHabits(prevState, nextReadIds) {
  const count = nextReadIds.length;
  const autoEvents = [];

  const nextHabits = prevState.habits.map((h) => {
    if (!BRIEF_HABIT_REGEX.test(h.name || '')) return h;
    const goal = parseBriefTarget(h);
    const shouldBeDone = count >= goal;

    if (shouldBeDone && !h.completedToday) {
      const weekHistory = [...(h.weekHistory || [false, false, false, false, false, false, false])];
      weekHistory[TODAY_WEEK_IDX] = true;
      autoEvents.push(`Habit completed: ${h.name}`);
      return {
        ...h,
        completedToday: true,
        streak: h.streak + 1,
        weekHistory,
        autoSyncedFrom: 'briefs',
      };
    }

    if (!shouldBeDone && h.completedToday && h.autoSyncedFrom === 'briefs') {
      const weekHistory = [...(h.weekHistory || [false, false, false, false, false, false, false])];
      weekHistory[TODAY_WEEK_IDX] = false;
      return {
        ...h,
        completedToday: false,
        streak: Math.max(0, h.streak - 1),
        weekHistory,
        autoSyncedFrom: null,
      };
    }

    return h;
  });

  return {
    state: {
      ...prevState,
      readBriefsToday: { date: TODAY_STR, ids: nextReadIds },
      habits: nextHabits,
      lastSyncedAt: new Date().toISOString(),
    },
    autoEvents,
  };
}

/**
 * Compute Vision status from a savings pot total & target.
 */
export function potStatusFromTotals(total, target) {
  if (total <= 0) return 'Dreaming';
  if (target > 0 && total >= target) return 'Manifested ✨';
  return 'In Progress';
}

/**
 * Update any Vision card linked to an Event Pot to match the pot's funding percentage.
 */
export function syncPotToVisions(visions, evId, total, target, evName) {
  const status = potStatusFromTotals(total, target);
  let manifestedNow = false;
  let changed = false;

  const nextVisions = visions.map((v) => {
    const isLinked =
      (v.linkedSource?.kind === 'event' && v.linkedSource.id === evId) ||
      (!v.linkedSource && evName && v.title.toLowerCase() === evName.toLowerCase());
    if (!isLinked) return v;
    if (v.status !== status) {
      changed = true;
      if (status === 'Manifested ✨') manifestedNow = true;
      return { ...v, status };
    }
    return v;
  });

  return { visions: nextVisions, status, manifestedNow, changed };
}

/**
 * Sync Trip packing list completion -> linked "Pack & prep" To-Do item.
 */
export function syncPackingToTodos(todos, trip) {
  if (!trip) return { todos, completedNow: false };
  const allPacked = trip.packing.length > 0 && trip.packing.every((p) => p.done);
  let completedNow = false;

  const nextTodos = todos.map((t) => {
    const isLinked = t.linkedSource?.kind === 'tripPacking' && t.linkedSource.tripId === trip.id;
    if (!isLinked) return t;
    if (allPacked && !t.done) {
      completedNow = true;
      return { ...t, done: true };
    }
    if (!allPacked && t.done && trip.packing.length > 0) {
      return { ...t, done: false };
    }
    return t;
  });

  return { todos: nextTodos, completedNow };
}

/**
 * Stamp a clean sync timestamp and optionally add pet heart rewards.
 */
export function withSyncMeta(nextState, heartBonus = 0) {
  return {
    ...nextState,
    pet: heartBonus
      ? { ...nextState.pet, hearts: (nextState.pet.hearts || 5) + heartBonus }
      : nextState.pet,
    lastSyncedAt: new Date().toISOString(),
  };
}
