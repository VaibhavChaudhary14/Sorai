import { useCallback, useEffect, useState } from 'react';
import Modal from '../components/common/Modal';
import PinnedCard, { LogoSticksCluster } from '../components/common/PinnedCard';
import { ProgressRing } from '../components/common/ScrapbookDoodles';
import { useApp } from '../context/AppContext';
import { TODAY_STR, TODAY_WEEK_IDX, WEEK_DAYS } from '../data/constants';
import { spawnConfetti } from '../services/helpers';
import { buildWellbeingInsight, formatDurationMs } from '../services/usageReconstructor';
import {
  getAndroidUsageSummary,
  hasUsagePermission,
  isNativeUsageSupported,
  openUsageAccessSettings,
} from '../services/usageStats';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildNumericOptions(answer) {
  const set = new Set([answer]);
  while (set.size < 4) {
    const delta = randInt(-9, 9) || 2;
    const candidate = answer + delta;
    if (candidate >= 0) set.add(candidate);
  }
  return shuffleArr([...set]).map(String);
}

function generateQuestion(category = 'mixed') {
  const types = category === 'aptitude' ? [0, 1, 2] : category === 'reasoning' ? [3, 4, 5] : [0, 1, 2, 3, 4, 5];
  const pick = types[randInt(0, types.length - 1)];

  if (pick === 0) {
    // Arithmetic / growing-diff sequence
    const start = randInt(2, 12);
    const step = randInt(3, 9);
    const seq = [start, start + step, start + 2 * step, start + 3 * step];
    const ans = start + 4 * step;
    return {
      tag: 'Number Series',
      prompt: `Find the next number: ${seq.join(', ')}, ?`,
      options: buildNumericOptions(ans),
      answer: String(ans),
    };
  }
  if (pick === 1) {
    // Growing difference series (+2, +4, +6, +8...)
    const base = randInt(1, 9);
    const mult = randInt(1, 3);
    const s0 = base;
    const s1 = s0 + 1 * mult;
    const s2 = s1 + 2 * mult;
    const s3 = s2 + 3 * mult;
    const ans = s3 + 4 * mult;
    return {
      tag: 'Pattern Aptitude',
      prompt: `Complete the series: ${s0}, ${s1}, ${s2}, ${s3}, ?`,
      options: buildNumericOptions(ans),
      answer: String(ans),
    };
  }
  if (pick === 2) {
    // Quick percentage / ratio aptitude
    const pct = [10, 20, 25, 50][randInt(0, 3)];
    const base = randInt(2, 12) * 20;
    const ans = (pct * base) / 100;
    return {
      tag: 'Quick Aptitude',
      prompt: `What is ${pct}% of ${base}?`,
      options: buildNumericOptions(ans),
      answer: String(ans),
    };
  }
  if (pick === 3) {
    // Letter shift reasoning
    const shift = randInt(1, 3);
    const idx = randInt(0, 18);
    const ch = (i) => String.fromCharCode(65 + i);
    const seq = [ch(idx), ch(idx + shift), ch(idx + 2 * shift), ch(idx + 3 * shift)];
    const ans = ch(idx + 4 * shift);
    const opts = new Set([ans]);
    while (opts.size < 4) opts.add(ch(randInt(0, 25)));
    return {
      tag: 'Letter Logic',
      prompt: `Next letter in pattern: ${seq.join(', ')}, ?`,
      options: shuffleArr([...opts]),
      answer: ans,
    };
  }
  if (pick === 4) {
    // Odd one out
    const bank = [
      { prompt: 'Pick the odd one out:', options: ['Triangle', 'Square', 'Circle', 'Cube'], answer: 'Cube' },
      { prompt: 'Pick the odd one out:', options: ['2', '3', '5', '9'], answer: '9' },
      { prompt: 'Pick the odd one out:', options: ['Mercury', 'Mars', 'Moon', 'Venus'], answer: 'Moon' },
      { prompt: 'Pick the odd one out:', options: ['16', '25', '36', '45'], answer: '45' },
    ];
    const q = bank[randInt(0, bank.length - 1)];
    return { tag: 'Odd One Out', prompt: q.prompt, options: shuffleArr(q.options), answer: q.answer };
  }
  // Direction / Syllogism reasoning
  const logicBank = [
    {
      prompt: 'Ravi walks 5m North, turns right 5m, then turns right 5m. Which direction is he facing?',
      options: ['North', 'South', 'East', 'West'],
      answer: 'South',
    },
    {
      prompt: 'All pens are books. Some books are blue. Which MUST be true?',
      options: ['Some pens are blue', 'All books are pens', 'Some books are pens', 'No pen is blue'],
      answer: 'Some books are pens',
    },
    {
      prompt: 'If A > B, B > C, and D < C, who is the greatest?',
      options: ['A', 'B', 'C', 'D'],
      answer: 'A',
    },
  ];
  const lq = logicBank[randInt(0, logicBank.length - 1)];
  return { tag: 'Reasoning', prompt: lq.prompt, options: shuffleArr(lq.options), answer: lq.answer };
}

export default function MindPage() {
  const { state, updateState, showToast, triggerPetReaction } = useApp();
  const subTab = state.mindSubTab || 'wellbeing';
  const st = state.screenTime || { date: TODAY_STR, seconds: 0, goalMinutes: 30, breaksTaken: 0, weekMinutes: [0, 0, 0, 0, 0, 0, 0] };
  const gs = state.gameStats || { bestScore: 0, gamesPlayed: 0, twoPlayerWins: { p1: 0, p2: 0 } };

  // Native Android UsageStats state (stays strictly local on device)
  const isAndroidNative = isNativeUsageSupported();
  const [usagePerm, setUsagePerm] = useState(false);
  const [usageLoading, setUsageLoading] = useState(false);
  const [todayUsage, setTodayUsage] = useState(null);
  const [yesterdayMs, setYesterdayMs] = useState(0);
  const [appSort, setAppSort] = useState('most'); // 'most' | 'least' | 'launches'
  const [selectedHour, setSelectedHour] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  const loadAndroidUsage = useCallback(async () => {
    if (!isAndroidNative) return;
    setUsageLoading(true);
    try {
      const granted = await hasUsagePermission();
      setUsagePerm(granted);
      if (granted) {
        const clearedAt = st.clearedAt || 0;
        const [todayRes, yestRes] = await Promise.all([
          getAndroidUsageSummary(0, { clearedAt }),
          getAndroidUsageSummary(1, { clearedAt }),
        ]);
        if (todayRes.granted) setTodayUsage(todayRes.summary);
        if (yestRes.granted && yestRes.summary) setYesterdayMs(yestRes.summary.totalScreenTimeMs || 0);
      }
    } catch {
      showToast('Could not read Android usage stats');
    } finally {
      setUsageLoading(false);
    }
  }, [isAndroidNative, showToast, st.clearedAt]);

  useEffect(() => {
    if (subTab === 'wellbeing' && isAndroidNative) {
      loadAndroidUsage();
    }
  }, [subTab, isAndroidNative, loadAndroidUsage]);

  // Mindful break timer
  const [breakLeft, setBreakLeft] = useState(0);
  useEffect(() => {
    if (breakLeft <= 0) return;
    const t = setTimeout(() => {
      if (breakLeft === 1) {
        updateState((prev) => ({
          ...prev,
          pet: { ...prev.pet, hearts: (prev.pet.hearts || 0) + 1 },
          screenTime: {
            ...(prev.screenTime || st),
            breaksTaken: ((prev.screenTime?.breaksTaken) || 0) + 1,
          },
        }));
        triggerPetReaction('zen');
        showToast('Mindful break complete! +1 ❤️');
      }
      setBreakLeft((s) => s - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [breakLeft, showToast, st, triggerPetReaction, updateState]);

  // 1P / 2P Game State
  const [mode, setMode] = useState('1p'); // '1p' | '2p'
  const [category, setCategory] = useState('mixed');
  const [phase, setPhase] = useState('menu'); // 'menu' | 'playing' | 'handoff' | 'result'
  const [activePlayer, setActivePlayer] = useState(1);
  const [roundIdx, setRoundIdx] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [scores, setScores] = useState({ p1: 0, p2: 0 });
  const [feedback, setFeedback] = useState('');

  const TOTAL_ROUNDS = 5;

  const startGame = (selectedMode) => {
    setMode(selectedMode);
    setActivePlayer(1);
    setRoundIdx(0);
    setScores({ p1: 0, p2: 0 });
    setFeedback('');
    setQuestions(Array.from({ length: TOTAL_ROUNDS }, () => generateQuestion(category)));
    setPhase('playing');
  };

  const startPlayerTwo = () => {
    setActivePlayer(2);
    setRoundIdx(0);
    setFeedback('');
    setQuestions(Array.from({ length: TOTAL_ROUNDS }, () => generateQuestion(category)));
    setPhase('playing');
  };

  const handleAnswer = (opt, event) => {
    if (feedback) return;
    const currentQ = questions[roundIdx];
    const correct = opt === currentQ.answer;
    setFeedback(correct ? 'correct' : `wrong:${currentQ.answer}`);

    const nextScores = { ...scores };
    if (correct) {
      if (activePlayer === 1) nextScores.p1 += 1;
      else nextScores.p2 += 1;
      setScores(nextScores);
      spawnConfetti(event);
    }

    setTimeout(() => {
      setFeedback('');
      if (roundIdx + 1 < TOTAL_ROUNDS) {
        setRoundIdx((r) => r + 1);
      } else if (mode === '2p' && activePlayer === 1) {
        setPhase('handoff');
      } else {
        setPhase('result');
        updateState((prev) => {
          const prevStats = prev.gameStats || { bestScore: 0, gamesPlayed: 0, twoPlayerWins: { p1: 0, p2: 0 } };
          const nextWins = { ...(prevStats.twoPlayerWins || { p1: 0, p2: 0 }) };
          if (mode === '2p') {
            if (nextScores.p1 > nextScores.p2) nextWins.p1 += 1;
            else if (nextScores.p2 > nextScores.p1) nextWins.p2 += 1;
          }
          return {
            ...prev,
            pet: { ...prev.pet, hearts: (prev.pet.hearts || 0) + 1 },
            gameStats: {
              bestScore: mode === '1p' ? Math.max(prevStats.bestScore || 0, nextScores.p1) : prevStats.bestScore || 0,
              gamesPlayed: (prevStats.gamesPlayed || 0) + 1,
              twoPlayerWins: nextWins,
            },
          };
        });
      }
    }, 650);
  };

  const minsToday = Math.floor((st.seconds || 0) / 60);
  const secsRem = (st.seconds || 0) % 60;
  const goalMins = st.goalMinutes || 30;
  const usagePct = Math.min(100, Math.round((minsToday / goalMins) * 100));
  const overLimit = minsToday >= goalMins;

  return (
    <div className="space-y-4 animate-pop">
      {/* Folder-tab switcher */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => updateState({ mindSubTab: 'wellbeing' })}
          className={`py-2.5 rounded-t-2xl rounded-b-lg border-[1.5px] t-border font-display font-bold text-xs transition-all ${
            subTab === 'wellbeing' ? 't-a3 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          ⏳ Screen Time
        </button>
        <button
          type="button"
          onClick={() => updateState({ mindSubTab: 'games' })}
          className={`py-2.5 rounded-t-2xl rounded-b-lg border-[1.5px] t-border font-display font-bold text-xs transition-all ${
            subTab === 'games' ? 't-a2 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          🧠 1P / 2P Games
        </button>
      </div>

      {subTab === 'wellbeing' ? (
        <div className="space-y-3.5">
          {isAndroidNative && !usagePerm ? (
            <PinnedCard pin="top" stickColor="coral" className="t-surface p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif font-bold text-xl leading-none">Phone Usage Access</h2>
                <span className="px-2 py-0.5 rounded-full t-a3 border-[1.5px] t-border text-[9px] font-display font-bold uppercase">
                  On-Device Only
                </span>
              </div>
              <p className="text-xs font-medium t-muted leading-relaxed">
                Grant Android Usage Access to see real app screen time, launches, and hourly patterns. Sorai never reads passwords, messages, or screenshots, and keeps phone usage data strictly on your device.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openUsageAccessSettings()}
                  className="py-2 rounded-full t-a2 neo-btn-sm font-display font-bold text-xs"
                >
                  Open Settings →
                </button>
                <button
                  type="button"
                  onClick={loadAndroidUsage}
                  className="py-2 rounded-full t-surface-2 neo-btn-sm font-display font-bold text-xs"
                >
                  {usageLoading ? 'Checking...' : 'I Granted It ✓'}
                </button>
              </div>
            </PinnedCard>
          ) : isAndroidNative && todayUsage ? (
            <>
              <PinnedCard pin="top" stickColor="coral" rimColor="yellow" tilt={-0.4} className="t-surface p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-display font-bold uppercase t-muted">Today&apos;s Phone Screen Time</span>
                    <div className="font-serif font-bold text-3xl leading-none mt-1">
                      {formatDurationMs(todayUsage.totalScreenTimeMs)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={loadAndroidUsage}
                    className="px-3 py-1.5 rounded-full t-surface-2 neo-btn-sm text-[10px] font-display font-bold"
                  >
                    {usageLoading ? '...' : '↻ Refresh'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-2xl t-surface-2 border-[1.5px] t-border">
                    <div className="font-display font-bold text-sm">{todayUsage.totalLaunches}</div>
                    <div className="text-[9px] font-bold t-muted uppercase">Launches</div>
                  </div>
                  <div className="p-2 rounded-2xl t-surface-2 border-[1.5px] t-border">
                    <div className="font-display font-bold text-sm">{todayUsage.pickups}</div>
                    <div className="text-[9px] font-bold t-muted uppercase">Pickups</div>
                  </div>
                  <div className="p-2 rounded-2xl t-surface-2 border-[1.5px] t-border">
                    <div className="font-display font-bold text-xs truncate">{todayUsage.mostUsedApp?.appName || '—'}</div>
                    <div className="text-[9px] font-bold t-muted uppercase">Top App</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-2xl t-a2 border-[1.5px] t-border text-[11px] font-bold leading-snug">
                  💡 {buildWellbeingInsight(todayUsage, yesterdayMs)}
                </div>
              </PinnedCard>

              <PinnedCard small pin="none" className="t-surface p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-display font-bold uppercase t-muted">Hourly Timeline (Tap Bar)</span>
                  {selectedHour !== null && (
                    <span className="text-[10px] font-display font-bold">
                      {String(selectedHour).padStart(2, '0')}:00 — {formatDurationMs(todayUsage.hourly[selectedHour]?.totalMs || 0)}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-12 gap-1 items-end h-16 pt-1">
                  {todayUsage.hourly.filter((_, i) => i % 2 === 0).map((slot) => {
                    const pairMs = slot.totalMs + (todayUsage.hourly[slot.hour + 1]?.totalMs || 0);
                    const pct = Math.min(100, Math.max(8, Math.round((pairMs / (60 * 60 * 1000)) * 100)));
                    return (
                      <button
                        key={slot.hour}
                        type="button"
                        onClick={() => setSelectedHour(slot.hour)}
                        className="flex flex-col items-center gap-0.5 h-full justify-end"
                        title={`${slot.hour}:00`}
                      >
                        <div
                          className={`w-full rounded-t border t-border ${selectedHour === slot.hour ? 't-a1' : 't-a4'}`}
                          style={{ height: `${pct}%` }}
                        />
                        <span className="text-[8px] t-muted font-bold">{slot.hour}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedHour !== null && todayUsage.hourly[selectedHour]?.topApps?.length > 0 && (
                  <div className="text-[10px] font-bold t-muted pt-1 border-t border-dashed t-border">
                    Top in {String(selectedHour).padStart(2, '0')}:00:{' '}
                    {todayUsage.hourly[selectedHour].topApps.map((a) => `${a.appName} (${formatDurationMs(a.durationMs)})`).join(' • ')}
                  </div>
                )}
              </PinnedCard>

              <PinnedCard small pin="left" stickColor="yellow" className="t-surface p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-display font-bold uppercase t-muted">App Breakdown</span>
                  <select
                    value={appSort}
                    onChange={(e) => setAppSort(e.target.value)}
                    className="px-2 py-1 rounded-full neo-input text-[10px] font-display font-bold"
                  >
                    <option value="most">Most Used</option>
                    <option value="least">Least Used</option>
                    <option value="launches">Most Opened</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  {[...todayUsage.apps]
                    .sort((a, b) =>
                      appSort === 'least'
                        ? a.totalMs - b.totalMs
                        : appSort === 'launches'
                          ? b.launchCount - a.launchCount
                          : b.totalMs - a.totalMs
                    )
                    .slice(0, 12)
                    .map((app) => (
                      <button
                        key={app.packageName}
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="w-full p-2.5 rounded-2xl t-surface-2 border-[1.5px] t-border flex items-center justify-between gap-2 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold truncate">{app.appName}</div>
                          <div className="text-[10px] t-muted font-medium">
                            {app.launchCount} sessions • avg {formatDurationMs(app.avgSessionMs)}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-display font-bold text-xs">{formatDurationMs(app.totalMs)}</div>
                          <div className="text-[9.5px] t-muted font-bold">{app.percentage}%</div>
                        </div>
                      </button>
                    ))}
                </div>
              </PinnedCard>
            </>
          ) : null}

          <PinnedCard pin="top" stickColor="coral" rimColor="yellow" tilt={-0.5} className="t-surface p-4 space-y-3">
            <div className="flex items-center gap-3.5">
              <ProgressRing
                percent={usagePct}
                size={68}
                stroke={7}
                color={overLimit ? 'var(--accent-1)' : 'var(--accent-3)'}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-serif font-bold text-xl leading-none">Digital Wellbeing</h2>
                  <LogoSticksCluster className="-mt-1" />
                </div>
                <p className="text-xs font-bold mt-1">
                  {minsToday}m {secsRem}s today <span className="t-muted">/ {goalMins}m goal</span>
                </p>
                <p className={`text-[11px] font-bold mt-1 ${overLimit ? 'text-red-500' : 't-muted'}`}>
                  {overLimit
                    ? 'Time for a mindful screen break 🌿'
                    : `${Math.max(0, goalMins - minsToday)}m left in your daily budget`}
                </p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-dashed t-border flex items-center justify-between gap-2">
              <span className="text-[10px] font-display font-bold uppercase t-muted">Daily Limit</span>
              <div className="flex gap-1.5">
                {[15, 30, 45, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateState({ screenTime: { ...st, goalMinutes: m } })}
                    className={`px-2.5 py-1 rounded-full border-[1.5px] t-border text-[10px] font-display font-bold ${
                      goalMins === m ? 't-a2' : 't-surface-2 t-muted'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>
          </PinnedCard>

          <PinnedCard small pin="none" tilt={0.4} className="t-surface p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-display font-bold uppercase t-muted">This Week (Minutes)</span>
              <span className="text-[10px] font-display font-bold">🌿 {st.breaksTaken || 0} breaks</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 items-end h-20 pt-2">
              {WEEK_DAYS.map((d, idx) => {
                const val = idx === TODAY_WEEK_IDX ? minsToday : (st.weekMinutes?.[idx] || 0);
                const hPct = Math.min(100, Math.max(10, Math.round((val / goalMins) * 100)));
                return (
                  <div key={d} className="flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[9px] font-bold t-muted">{val}m</span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg border-[1.5px] t-border ${
                          idx === TODAY_WEEK_IDX ? 't-a1' : 't-a3'
                        }`}
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="text-[9.5px] font-display font-bold">{d}</span>
                  </div>
                );
              })}
            </div>
          </PinnedCard>

          <PinnedCard small pin="left" stickColor="mint" className="t-surface p-4 text-center space-y-2.5">
            <div className="text-xs font-bold">
              {breakLeft > 0
                ? `Breathe slowly... ${breakLeft}s remaining 🌿`
                : 'Rest your eyes & take a 60-second mindful break'}
            </div>
            <button
              type="button"
              disabled={breakLeft > 0}
              onClick={() => setBreakLeft(60)}
              className="w-full py-2.5 rounded-full t-a3 neo-btn font-display font-bold text-xs disabled:opacity-60"
            >
              {breakLeft > 0 ? `Breathing (${breakLeft}s)...` : 'Start 1-Min Mindful Break (+1 ❤️)'}
            </button>
          </PinnedCard>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => {
                updateState({
                  screenTime: {
                    date: TODAY_STR,
                    seconds: 0,
                    goalMinutes: goalMins,
                    breaksTaken: 0,
                    weekMinutes: [0, 0, 0, 0, 0, 0, 0],
                    clearedAt: Date.now(),
                  },
                });
                setTodayUsage({
                  totalScreenTimeMs: 0,
                  totalLaunches: 0,
                  pickups: 0,
                  mostUsedApp: null,
                  apps: [],
                  hourly: Array.from({ length: 24 }, (_, hour) => ({ hour, totalMs: 0, topApps: [] })),
                  sessions: [],
                });
                setYesterdayMs(0);
                setSelectedHour(null);
                setSelectedApp(null);
                showToast('Local usage history cleared');
              }}
              className="px-3.5 py-1.5 rounded-full t-surface-2 border-[1.5px] t-border text-[10px] font-display font-bold t-muted"
            >
              Clear Local Usage History
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {phase === 'menu' && (
            <>
              <PinnedCard pin="top" stickColor="yellow" className="t-surface p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif font-bold text-xl leading-none">Aptitude &amp; Reasoning</h2>
                    <p className="text-[11px] font-bold t-muted mt-1">Sharpen logic solo or duel a friend</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full t-a2 border-[1.5px] t-border text-[10px] font-display font-bold">
                    Best: {gs.bestScore || 0}/{TOTAL_ROUNDS}
                  </span>
                </div>

                <div>
                  <div className="text-[10px] font-display font-bold uppercase t-muted mb-1.5">Topic Focus</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      ['mixed', '⚡ Mixed'],
                      ['aptitude', '🔢 Aptitude'],
                      ['reasoning', '🧩 Logic'],
                    ].map(([id, lbl]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCategory(id)}
                        className={`py-1.5 rounded-full border-[1.5px] t-border text-[11px] font-display font-bold ${
                          category === id ? 't-a4' : 't-surface-2 t-muted'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => startGame('1p')}
                    className="py-3 rounded-2xl t-a3 neo-btn font-display font-bold text-xs"
                  >
                    👤 1-Player Sprint
                  </button>
                  <button
                    type="button"
                    onClick={() => startGame('2p')}
                    className="py-3 rounded-2xl t-a1 neo-btn font-display font-bold text-xs"
                  >
                    👥 2-Player Duel
                  </button>
                </div>
              </PinnedCard>

              <PinnedCard small pin="none" className="t-surface p-3 flex items-center justify-between text-xs font-bold">
                <span>Games Played: {gs.gamesPlayed || 0}</span>
                <span>2P Wins — P1: {gs.twoPlayerWins?.p1 || 0} • P2: {gs.twoPlayerWins?.p2 || 0}</span>
              </PinnedCard>
            </>
          )}

          {phase === 'playing' && questions[roundIdx] && (
            <PinnedCard pin="top" stickColor="coral" className="t-surface p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full t-a5 border-[1.5px] t-border text-[10px] font-display font-bold">
                  {mode === '2p' ? `Player ${activePlayer}` : 'Solo'} • {questions[roundIdx].tag}
                </span>
                <span className="text-xs font-display font-bold">
                  Q{roundIdx + 1}/{TOTAL_ROUNDS}
                </span>
              </div>

              <h3 className="font-display font-bold text-sm leading-snug">{questions[roundIdx].prompt}</h3>

              <div className="grid grid-cols-2 gap-2">
                {questions[roundIdx].options.map((opt) => {
                  const isCorrectOpt = feedback && opt === questions[roundIdx].answer;
                  const isWrong = feedback && feedback.startsWith('wrong') && !isCorrectOpt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={(e) => handleAnswer(opt, e)}
                      className={`py-2.5 px-3 rounded-2xl border-[1.5px] t-border font-display font-bold text-xs transition-all ${
                        isCorrectOpt ? 't-a3' : isWrong ? 't-surface-2 opacity-60' : 't-surface-2'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div className="text-center text-xs font-display font-bold">
                  {feedback === 'correct' ? 'Spot on! ✨' : `Answer: ${feedback.split(':')[1]}`}
                </div>
              )}
            </PinnedCard>
          )}

          {phase === 'handoff' && (
            <PinnedCard pin="top" stickColor="yellow" className="t-surface p-5 text-center space-y-3">
              <div className="text-2xl">🤝</div>
              <h3 className="font-serif font-bold text-xl">Player 1 scored {scores.p1}/{TOTAL_ROUNDS}!</h3>
              <p className="text-xs font-bold t-muted">Pass the device to Player 2 for their 5 questions.</p>
              <button
                type="button"
                onClick={startPlayerTwo}
                className="w-full py-2.5 rounded-full t-a2 neo-btn font-display font-bold text-xs"
              >
                Start Player 2 Turn →
              </button>
            </PinnedCard>
          )}

          {phase === 'result' && (
            <PinnedCard pin="top" stickColor="mint" className="t-surface p-5 text-center space-y-3">
              <div className="text-3xl">🏆</div>
              {mode === '1p' ? (
                <>
                  <h3 className="font-serif font-bold text-2xl">Score: {scores.p1}/{TOTAL_ROUNDS}</h3>
                  <p className="text-xs font-bold t-muted">Brain boost complete! +1 ❤️ for {state.pet.name}.</p>
                </>
              ) : (
                <>
                  <h3 className="font-serif font-bold text-2xl">
                    {scores.p1 > scores.p2
                      ? 'Player 1 Wins! 🎉'
                      : scores.p2 > scores.p1
                        ? 'Player 2 Wins! 🎉'
                        : "It's a Tie! 🤝"}
                  </h3>
                  <p className="text-xs font-bold t-muted">
                    Player 1: {scores.p1}/{TOTAL_ROUNDS} • Player 2: {scores.p2}/{TOTAL_ROUNDS}
                  </p>
                </>
              )}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => startGame(mode)}
                  className="py-2 rounded-full t-a3 neo-btn-sm font-display font-bold text-xs"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('menu')}
                  className="py-2 rounded-full t-surface-2 neo-btn-sm font-display font-bold text-xs"
                >
                  Game Menu
                </button>
              </div>
            </PinnedCard>
          )}
        </div>
      )}

      {selectedApp && (
        <Modal title={selectedApp.appName} onClose={() => setSelectedApp(null)}>
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-2.5 rounded-2xl t-surface-2 border-[1.5px] t-border">
                <div className="font-serif font-bold text-xl">{formatDurationMs(selectedApp.totalMs)}</div>
                <div className="text-[10px] t-muted font-bold uppercase">Today&apos;s Usage</div>
              </div>
              <div className="p-2.5 rounded-2xl t-surface-2 border-[1.5px] t-border">
                <div className="font-serif font-bold text-xl">{selectedApp.launchCount}</div>
                <div className="text-[10px] t-muted font-bold uppercase">Sessions</div>
              </div>
              <div className="p-2.5 rounded-2xl t-surface-2 border-[1.5px] t-border">
                <div className="font-display font-bold text-sm">{formatDurationMs(selectedApp.avgSessionMs)}</div>
                <div className="text-[10px] t-muted font-bold uppercase">Avg Session</div>
              </div>
              <div className="p-2.5 rounded-2xl t-surface-2 border-[1.5px] t-border">
                <div className="font-display font-bold text-sm">{formatDurationMs(selectedApp.longestSessionMs)}</div>
                <div className="text-[10px] t-muted font-bold uppercase">Longest Session</div>
              </div>
            </div>
            <div className="text-[11px] font-bold t-muted">
              Package: <span className="t-ink">{selectedApp.packageName}</span> • Share of day: {selectedApp.percentage}%
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
