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
});
