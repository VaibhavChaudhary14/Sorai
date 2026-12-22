import { describe, it, expect } from 'vitest';
import {
  normalizeDailyState,
  potStatusFromTotals,
  syncPotToVisions,
  syncPackingToTodos,
  withSyncMeta,
} from '../services/sync';
import { TODAY_STR } from '../data/constants';

describe('sync service', () => {
  it('rolls over daily state when lastActiveDate differs from TODAY_STR', () => {
    const prev = {
      lastActiveDate: '2025-01-01',
      habits: [
        { id: 'h1', name: 'Drink Water', completedToday: true, streak: 3, weekHistory: [true, false, false, false, false, false, false] },
        { id: 'h2', name: 'Walk', completedToday: false, streak: 0, weekHistory: [false, false, false, false, false, false, false] },
      ],
      todos: [
        { id: 't1', title: 'Done task', done: true },
        { id: 't2', title: 'Open task', done: false },
      ],
      transactions: [{ id: 'tx1', type: 'expense', amount: 250, date: '2025-01-01' }],
    };

    const next = normalizeDailyState(prev);
    expect(next.lastActiveDate).toBe(TODAY_STR);
    expect(next.habits.every((h) => h.completedToday === false)).toBe(true);
    expect(next.yesterdaySnapshot.habitsDone).toBe(1);
    expect(next.yesterdaySnapshot.habitsMissed).toEqual(['Walk']);
    expect(next.yesterdaySnapshot.todosPending).toEqual(['Open task']);
    expect(next.yesterdaySnapshot.spentAmount).toBe(250);
    expect(next.screenTime.date).toBe(TODAY_STR);
    expect(next.screenTime.seconds).toBe(0);
  });

  it('computes pot status and syncs linked vision cards', () => {
    expect(potStatusFromTotals(0, 1000)).toBe('Dreaming');
    expect(potStatusFromTotals(500, 1000)).toBe('In Progress');
    expect(potStatusFromTotals(1000, 1000)).toBe('Manifested ✨');

    const visions = [{ id: 'v1', title: 'Laptop', status: 'Dreaming', linkedSource: { kind: 'event', id: 'ev1' } }];
    const res = syncPotToVisions(visions, 'ev1', 1000, 1000, 'Laptop');
    expect(res.manifestedNow).toBe(true);
    expect(res.visions[0].status).toBe('Manifested ✨');
  });

  it('syncs trip packing completion to linked packing To-Do', () => {
    const trip = {
      id: 'tr1',
      packing: [
        { id: 'p1', item: 'Passport', done: true },
        { id: 'p2', item: 'Charger', done: true },
      ],
    };
    const todos = [{ id: 't1', title: 'Pack & prep', done: false, linkedSource: { kind: 'tripPacking', tripId: 'tr1' } }];
    const res = syncPackingToTodos(todos, trip);
    expect(res.completedNow).toBe(true);
    expect(res.todos[0].done).toBe(true);
  });

  it('adds pet heart bonus and lastSyncedAt metadata', () => {
    const next = withSyncMeta({ pet: { hearts: 3 } }, 2);
    expect(next.pet.hearts).toBe(5);
    expect(typeof next.lastSyncedAt).toBe('string');
  });
});
