import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { normalizeDailyState } from '../src/services/sync.js';

test('normalizeDailyState rolls over previous day into yesterdaySnapshot', () => {
  const prev = {
    lastActiveDate: '2020-01-01',
    habits: [
      { id: 'h1', name: 'Drink Water', completedToday: true, weekHistory: [true] },
      { id: 'h2', name: 'Walk', completedToday: false, weekHistory: [false] },
    ],
    todos: [
      { id: 't1', title: 'Done task', done: true },
      { id: 't2', title: 'Pending task', done: false },
    ],
    transactions: [
      { id: 'tx1', type: 'expense', amount: 250, date: '2020-01-01' },
    ],
  };

  const next = normalizeDailyState(prev);
  assert.equal(next.yesterdaySnapshot.habitsDone, 1);
  assert.equal(next.yesterdaySnapshot.habitsTotal, 2);
  assert.deepEqual(next.yesterdaySnapshot.habitsCompleted, ['Drink Water']);
  assert.deepEqual(next.yesterdaySnapshot.habitsMissed, ['Walk']);
  assert.equal(next.yesterdaySnapshot.todosDone, 1);
  assert.deepEqual(next.yesterdaySnapshot.todosPending, ['Pending task']);
  assert.equal(next.yesterdaySnapshot.spentAmount, 250);
  assert.equal(next.habits[0].completedToday, false);
});

test('Edge Functions do not allow wildcard CORS or leak raw error details', () => {
  const fns = [
    'supabase/functions/pet-reflection/index.ts',
    'supabase/functions/send-email/index.ts',
    'supabase/functions/delete-account/index.ts',
  ];
  for (const file of fns) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(src.includes('"Access-Control-Allow-Origin": "*"'), false, `${file} must not use wildcard CORS`);
    assert.equal(src.includes('String(err)'), false, `${file} must not return raw error details`);
  }
});

test('send-email and pet-reflection escape HTML before sending Resend emails', () => {
  const sendEmailSrc = fs.readFileSync('supabase/functions/send-email/index.ts', 'utf8');
  const petSrc = fs.readFileSync('supabase/functions/pet-reflection/index.ts', 'utf8');
  assert.match(sendEmailSrc, /escapeHtml/);
  assert.match(petSrc, /escapeHtml/);
});

test('All AI and email Edge Functions enforce fail-closed rate limiting', () => {
  const sharedSrc = fs.readFileSync('supabase/functions/_shared/security.ts', 'utf8');
  assert.match(sharedSrc, /consumeRateLimit/);
  assert.equal(sharedSrc.includes('catch {\n    return true;'), false, 'Rate limiter must fail closed');
  for (const fn of ['pet-reflection', 'send-email']) {
    const src = fs.readFileSync(`supabase/functions/${fn}/index.ts`, 'utf8');
    assert.match(src, /consumeRateLimit/, `${fn} must enforce consumeRateLimit`);
    assert.match(src, /buildCorsHeaders/, `${fn} must use buildCorsHeaders`);
  }
});

test('Client bundle code contains no hardcoded API keys', () => {
  const geminiSrc = fs.readFileSync('src/services/gemini.js', 'utf8');
  assert.equal(geminiSrc.includes('VITE_GEMINI_API_KEY'), false);
  assert.equal(geminiSrc.includes('generativelanguage.googleapis.com'), false);
});
