import { TODAY_STR } from '../data/constants.js';

/**
 * Ensures day-based counters roll over cleanly when the calendar date changes.
 */
export function normalizeDailyState(state) {
  if (!state) return state;
  const prevDate = state.lastActiveDate || state.readBriefsToday?.date;
  if (prevDate === TODAY_STR) return state;

  const prevHabits = state.habits || [];
  const prevTodos = state.todos || [];
  const habitsCompleted = prevHabits.filter((h) => h.completedToday).map((h) => h.name);
  const habitsMissed = prevHabits.filter((h) => !h.completedToday).map((h) => h.name);
  const todosPending = prevTodos.filter((t) => !t.done).map((t) => t.title);
  const spentAmount = (state.transactions || [])
    .filter((t) => t.type === 'expense' && t.date === prevDate)
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  return {
    ...state,
    lastActiveDate: TODAY_STR,
    yesterdaySnapshot: {
      date: prevDate || TODAY_STR,
      habitsDone: habitsCompleted.length,
      habitsTotal: prevHabits.length,
      habitsCompleted,
      habitsMissed,
      todosDone: prevTodos.filter((t) => t.done).length,
      todosTotal: prevTodos.length,
      todosPending,
      spentAmount,
    },
    habits: prevHabits.map((h) => ({
      ...h,
      completedToday: false,
      weekHistory: h.weekHistory ? [...h.weekHistory] : [false, false, false, false, false, false, false],
    })),
    screenTime: state.screenTime
      ? {
          ...state.screenTime,
          date: TODAY_STR,
          seconds: state.screenTime.date === TODAY_STR ? state.screenTime.seconds : 0,
          breaksTaken: state.screenTime.date === TODAY_STR ? state.screenTime.breaksTaken : 0,
        }
      : { date: TODAY_STR, seconds: 0, goalMinutes: 30, breaksTaken: 0, weekMinutes: [0, 0, 0, 0, 0, 0, 0] },
    lastSyncedAt: new Date().toISOString(),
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
