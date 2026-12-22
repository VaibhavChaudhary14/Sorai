import { describe, it, expect } from 'vitest';
import {
  USAGE_EVENT,
  reconstructUsage,
  buildWellbeingInsight,
  formatDurationMs,
} from '../services/usageReconstructor';

const MIN = 60 * 1000;

describe('usageReconstructor', () => {
  const base = new Date(2026, 11, 22, 10, 0, 0, 0).getTime();
  const end = base + 4 * 60 * MIN;

  it('calculates session duration and handles app switching without double counting', () => {
    const events = [
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base },
      { packageName: 'com.app.b', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base + 10 * MIN },
      { packageName: 'com.app.b', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 25 * MIN },
    ];
    const res = reconstructUsage({
      events,
      apps: { 'com.app.a': 'App A', 'com.app.b': 'App B' },
      startTime: base,
      endTime: end,
    });

    expect(res.totalScreenTimeMs).toBe(25 * MIN);
    expect(res.totalLaunches).toBe(2);
    expect(res.mostUsedApp.packageName).toBe('com.app.b');
    expect(res.mostUsedApp.percentage).toBe(60);
  });

  it('closes active session on screen lock and counts pickups on screen unlock', () => {
    const events = [
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base },
      { packageName: 'android', eventType: USAGE_EVENT.SCREEN_NON_INTERACTIVE, timeStamp: base + 5 * MIN },
      { packageName: 'android', eventType: USAGE_EVENT.SCREEN_INTERACTIVE, timeStamp: base + 20 * MIN },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base + 20 * MIN },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 30 * MIN },
    ];
    const res = reconstructUsage({ events, startTime: base, endTime: end });

    expect(res.totalScreenTimeMs).toBe(15 * MIN);
    expect(res.pickups).toBe(1);
    expect(res.sessions.length).toBe(2);
  });

  it('ignores duplicate ACTIVITY_RESUMED events for multiple activities in the same app', () => {
    const events = [
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base + 3 * MIN },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 10 * MIN },
    ];
    const res = reconstructUsage({ events, startTime: base, endTime: end });

    expect(res.totalScreenTimeMs).toBe(10 * MIN);
    expect(res.totalLaunches).toBe(1);
  });

  it('handles device shutdown and missing background events safely', () => {
    const events = [
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base },
      { packageName: 'android', eventType: USAGE_EVENT.DEVICE_SHUTDOWN, timeStamp: base + 8 * MIN },
      { packageName: 'android', eventType: USAGE_EVENT.DEVICE_STARTUP, timeStamp: base + 29 * MIN },
      { packageName: 'com.app.b', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base + 30 * MIN },
      // missing PAUSED for com.app.b; window ends at +4h, capped at 2h
    ];
    const res = reconstructUsage({ events, startTime: base, endTime: end });

    const appA = res.apps.find((a) => a.packageName === 'com.app.a');
    const appB = res.apps.find((a) => a.packageName === 'com.app.b');
    expect(appA.totalMs).toBe(8 * MIN);
    expect(appB.totalMs).toBe(120 * MIN);
  });

  it('splits sessions across midnight/hourly boundaries accurately', () => {
    const preMidnight = new Date(2026, 11, 22, 23, 45, 0, 0).getTime();
    const postMidnight = new Date(2026, 11, 23, 0, 15, 0, 0).getTime();
    const events = [
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: preMidnight },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: postMidnight },
    ];
    const res = reconstructUsage({ events, startTime: preMidnight, endTime: postMidnight });

    expect(res.hourly[23].totalMs).toBe(15 * MIN);
    expect(res.hourly[0].totalMs).toBe(15 * MIN);
  });

  it('reconciles with aggregated UsageStats when events are missing without double counting', () => {
    const res = reconstructUsage({
      events: [],
      stats: [{ packageName: 'com.app.c', totalTimeInForeground: 12 * MIN, lastTimeUsed: base + 12 * MIN }],
      apps: { 'com.app.c': 'App C' },
      startTime: base,
      endTime: end,
    });
    expect(res.totalScreenTimeMs).toBe(12 * MIN);
    expect(res.apps[0].appName).toBe('App C');
  });

  it('builds data-driven wellbeing insight and formats durations', () => {
    expect(formatDurationMs(95 * MIN)).toBe('1h 35m');
    expect(formatDurationMs(12 * MIN)).toBe('12m');
    const insight = buildWellbeingInsight(
      {
        totalScreenTimeMs: 60 * MIN,
        mostUsedApp: { appName: 'YouTube', percentage: 50 },
        hourly: [{ hour: 21, totalMs: 40 * MIN }],
      },
      40 * MIN
    );
    expect(insight).toContain('YouTube accounted for 50%');
    expect(insight).toContain('21:00');
    expect(insight).toContain('up 20m vs yesterday');
  });

  it('captures midnight-crossing sessions via pre-window lookback without counting yesterday minutes', () => {
    const dayStart = new Date(2026, 11, 23, 0, 0, 0, 0).getTime();
    const dayEnd = new Date(2026, 11, 24, 0, 0, 0, 0).getTime();
    const preMidnightResume = dayStart - 10 * MIN;
    const postMidnightPause = dayStart + 15 * MIN;
    const events = [
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: preMidnightResume },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: postMidnightPause },
    ];
    const res = reconstructUsage({ events, startTime: dayStart, endTime: dayEnd });

    expect(res.totalScreenTimeMs).toBe(15 * MIN);
    expect(res.hourly[0].totalMs).toBe(15 * MIN);
  });

  it('counts pickups on KEYGUARD_HIDDEN when screen was non-interactive and ignores stale UsageStats buckets', () => {
    const events = [
      { packageName: 'android', eventType: USAGE_EVENT.SCREEN_NON_INTERACTIVE, timeStamp: base - 5 * MIN },
      { packageName: 'android', eventType: USAGE_EVENT.KEYGUARD_HIDDEN, timeStamp: base + 2 * MIN },
    ];
    const res = reconstructUsage({
      events,
      stats: [
        { packageName: 'com.stale.app', totalTimeInForeground: 30 * MIN, lastTimeUsed: base - 10 * MIN },
      ],
      startTime: base,
      endTime: end,
    });

    expect(res.pickups).toBe(1);
    expect(res.totalScreenTimeMs).toBe(0);
    expect(res.apps.length).toBe(0);
  });

  it('clamps partially overlapping UsageStats daily buckets so yesterday usage does not leak into today', () => {
    const dayStart = new Date(2026, 11, 23, 0, 0, 0, 0).getTime();
    const dayEnd = new Date(2026, 11, 24, 0, 0, 0, 0).getTime();
    const res = reconstructUsage({
      events: [],
      stats: [
        {
          packageName: 'com.overlap.app',
          totalTimeInForeground: 180 * MIN,
          firstTimeStamp: dayStart - 12 * 60 * MIN,
          lastTimeStamp: dayStart + 10 * MIN,
          lastTimeUsed: dayStart + 10 * MIN,
        },
      ],
      startTime: dayStart,
      endTime: dayEnd,
    });

    expect(res.totalScreenTimeMs).toBe(10 * MIN);
    expect(res.apps[0].totalMs).toBe(10 * MIN);
  });

  it('excludes pre-clear usage when clearedAt is set and prevents refresh from restoring cleared history', () => {
    const clearedAt = base + 20 * MIN;
    const events = [
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 15 * MIN },
      { packageName: 'com.app.b', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base + 25 * MIN },
      { packageName: 'com.app.b', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 35 * MIN },
    ];
    const stats = [
      { packageName: 'com.app.a', totalTimeInForeground: 15 * MIN, lastTimeUsed: base + 15 * MIN },
    ];

    const afterClear = reconstructUsage({ events, stats, startTime: base, endTime: end, clearedAt });
    expect(afterClear.totalScreenTimeMs).toBe(10 * MIN);
    expect(afterClear.apps.length).toBe(1);
    expect(afterClear.apps[0].packageName).toBe('com.app.b');

    const fullDayCleared = reconstructUsage({ events, stats, startTime: base, endTime: end, clearedAt: end });
    expect(fullDayCleared.totalScreenTimeMs).toBe(0);
    expect(fullDayCleared.apps.length).toBe(0);
  });

  it('ignores ACTIVITY_RESUMED while screen is non-interactive (prevents overnight Clock ghost sessions)', () => {
    const events = [
      { packageName: 'android', eventType: USAGE_EVENT.SCREEN_NON_INTERACTIVE, timeStamp: base },
      { packageName: 'com.android.deskclock', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base + 10 * MIN },
      { packageName: 'android', eventType: USAGE_EVENT.SCREEN_INTERACTIVE, timeStamp: base + 180 * MIN },
    ];
    const res = reconstructUsage({ events, startTime: base, endTime: end });
    expect(res.totalScreenTimeMs).toBe(0);
    expect(res.apps.length).toBe(0);
  });

  it('keeps multi-activity app session open when an older activity pauses after a newer activity resumes', () => {
    const events = [
      { packageName: 'com.instagram.android', className: 'MainActivity', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base },
      { packageName: 'com.instagram.android', className: 'ModalActivity', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base + 1 * MIN },
      { packageName: 'com.instagram.android', className: 'MainActivity', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 1 * MIN + 1000 },
      { packageName: 'com.instagram.android', className: 'ModalActivity', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 20 * MIN },
    ];
    const res = reconstructUsage({ events, startTime: base, endTime: end });
    expect(res.totalScreenTimeMs).toBe(20 * MIN);
    expect(res.totalLaunches).toBe(1);
  });

  it('excludes the device home launcher package from usage totals', () => {
    const events = [
      { packageName: 'com.bbk.launcher2', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base + 5 * MIN },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 15 * MIN },
    ];
    const res = reconstructUsage({
      events,
      launcherPackage: 'com.bbk.launcher2',
      startTime: base,
      endTime: end,
    });
    expect(res.totalScreenTimeMs).toBe(10 * MIN);
    expect(res.apps.length).toBe(1);
    expect(res.apps[0].packageName).toBe('com.app.a');
  });

  it('does not inject foreground-service UsageStats ghosts (e.g. Clock AlarmService) when UsageEvents are present', () => {
    const events = [
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_RESUMED, timeStamp: base },
      { packageName: 'com.app.a', eventType: USAGE_EVENT.ACTIVITY_PAUSED, timeStamp: base + 10 * MIN },
      { packageName: 'com.android.deskclock', eventType: 19, timeStamp: base + 12 * MIN },
      { packageName: 'com.android.deskclock', eventType: 20, timeStamp: base + 12 * MIN + 100 },
    ];
    const stats = [
      {
        packageName: 'com.android.deskclock',
        totalTimeInForeground: 7 * 60 * MIN,
        firstTimeStamp: base - 12 * 60 * MIN,
        lastTimeStamp: base + 30 * MIN,
        lastTimeUsed: base + 30 * MIN,
      },
    ];
    const res = reconstructUsage({ events, stats, startTime: base, endTime: end });
    expect(res.totalScreenTimeMs).toBe(10 * MIN);
    expect(res.apps.find((a) => a.packageName === 'com.android.deskclock')).toBeUndefined();
  });
});
