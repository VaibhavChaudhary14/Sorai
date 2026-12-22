// Android UsageEvents.Event type constants
export const USAGE_EVENT = {
  ACTIVITY_RESUMED: 1, // MOVE_TO_FOREGROUND
  ACTIVITY_PAUSED: 2, // MOVE_TO_BACKGROUND
  SCREEN_INTERACTIVE: 15,
  SCREEN_NON_INTERACTIVE: 16,
  KEYGUARD_SHOWN: 17,
  KEYGUARD_HIDDEN: 18,
  ACTIVITY_STOPPED: 23,
  DEVICE_SHUTDOWN: 26,
  DEVICE_STARTUP: 27,
};

const IGNORED_PACKAGES = new Set(['com.android.systemui']);
const MAX_MISSING_BG_MS = 2 * 60 * 60 * 1000; // Cap an unclosed session without background event at 2h

/**
 * Splits a session [start, end] across local hourly buckets (0..23) within [windowStart, windowEnd].
 */
function distributeToHourlyBuckets(hourlyMs, start, end, windowStart, windowEnd) {
  let cur = Math.max(start, windowStart);
  const stop = Math.min(end, windowEnd);
  while (cur < stop) {
    const d = new Date(cur);
    const hour = d.getHours();
    const nextHour = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour + 1, 0, 0, 0).getTime();
    const sliceEnd = Math.min(stop, nextHour);
    hourlyMs[hour] += Math.max(0, sliceEnd - cur);
    cur = sliceEnd;
  }
}

/**
 * Reconstructs validated app usage sessions, hourly timelines, pickups, and per-app metrics
 * from raw Android UsageEvents + aggregated UsageStats without double counting.
 */
export function reconstructUsage({
  events = [],
  stats = [],
  apps = {},
  startTime,
  endTime,
  clearedAt = 0,
  launcherPackage = '',
  ignoredPackages = IGNORED_PACKAGES,
}) {
  const ignored = new Set(ignoredPackages);
  if (launcherPackage) ignored.add(launcherPackage);

  const effectiveStart = clearedAt > 0 ? Math.max(startTime, clearedAt) : startTime;
  const sorted = effectiveStart >= endTime
    ? []
    : [...events]
        .filter((e) => e && typeof e.timeStamp === 'number' && e.timeStamp <= endTime)
        .sort((a, b) => a.timeStamp - b.timeStamp);

  const sessions = [];
  const hourlyAppMs = Array.from({ length: 24 }, () => ({}));
  const hourlyTotalMs = Array(24).fill(0);

  let activePkg = null;
  let activeClass = '';
  let activeStart = 0;
  let screenInteractive = true;
  let pickups = 0;

  const closeActive = (closeTs) => {
    if (!activePkg) return;
    const clampedStart = Math.max(effectiveStart, activeStart);
    const clampedEnd = Math.min(endTime, Math.max(clampedStart, closeTs));
    const duration = clampedEnd - clampedStart;
    if (duration > 0 && duration <= 24 * 60 * 60 * 1000) {
      sessions.push({
        packageName: activePkg,
        startTime: clampedStart,
        endTime: clampedEnd,
        durationMs: duration,
      });

      let cur = clampedStart;
      while (cur < clampedEnd) {
        const d = new Date(cur);
        const h = d.getHours();
        const nextH = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h + 1, 0, 0, 0).getTime();
        const sliceEnd = Math.min(clampedEnd, nextH);
        const slice = Math.max(0, sliceEnd - cur);
        hourlyTotalMs[h] += slice;
        hourlyAppMs[h][activePkg] = (hourlyAppMs[h][activePkg] || 0) + slice;
        cur = sliceEnd;
      }
    }
    activePkg = null;
    activeClass = '';
    activeStart = 0;
  };

  for (const ev of sorted) {
    const { eventType, packageName, timeStamp, className = '' } = ev;
    const inWindow = timeStamp >= effectiveStart;

    if (eventType === USAGE_EVENT.SCREEN_INTERACTIVE || eventType === USAGE_EVENT.KEYGUARD_HIDDEN) {
      if (inWindow && !screenInteractive) {
        pickups += 1;
      }
      screenInteractive = true;
      continue;
    }

    if (
      eventType === USAGE_EVENT.SCREEN_NON_INTERACTIVE ||
      eventType === USAGE_EVENT.KEYGUARD_SHOWN ||
      eventType === USAGE_EVENT.DEVICE_SHUTDOWN
    ) {
      closeActive(timeStamp);
      screenInteractive = false;
      continue;
    }

    if (eventType === USAGE_EVENT.DEVICE_STARTUP) {
      closeActive(timeStamp);
      screenInteractive = true;
      continue;
    }

    if (!packageName || ignored.has(packageName)) continue;

    if (eventType === USAGE_EVENT.ACTIVITY_RESUMED) {
      // Do not count lockscreen/alarm/background ACTIVITY_RESUMED while screen is non-interactive
      if (!screenInteractive) continue;
      if (activePkg === packageName) {
        // Sub-activity transition inside the same app: update activeClass and keep session open
        if (className) activeClass = className;
        continue;
      }
      if (activePkg) {
        closeActive(timeStamp);
      }
      activePkg = packageName;
      activeClass = className;
      activeStart = timeStamp;
      continue;
    }

    if (eventType === USAGE_EVENT.ACTIVITY_PAUSED || eventType === USAGE_EVENT.ACTIVITY_STOPPED) {
      if (activePkg === packageName && (!className || !activeClass || className === activeClass)) {
        closeActive(timeStamp);
      }
    }
  }

  // Handle missing background event at the end of the window safely
  if (activePkg && effectiveStart < endTime) {
    const cappedEnd = Math.min(endTime, Math.max(effectiveStart, activeStart) + MAX_MISSING_BG_MS);
    closeActive(cappedEnd);
  }

  // Aggregate per-app metrics from reconstructed sessions
  const appMap = new Map();
  const ensureApp = (pkg) => {
    if (!appMap.has(pkg)) {
      appMap.set(pkg, {
        packageName: pkg,
        appName: apps[pkg] || pkg,
        totalMs: 0,
        launchCount: 0,
        longestSessionMs: 0,
        lastTimeUsed: 0,
        hourlyMs: Array(24).fill(0),
      });
    }
    return appMap.get(pkg);
  };

  for (const s of sessions) {
    const rec = ensureApp(s.packageName);
    rec.totalMs += s.durationMs;
    rec.launchCount += 1;
    rec.longestSessionMs = Math.max(rec.longestSessionMs, s.durationMs);
    rec.lastTimeUsed = Math.max(rec.lastTimeUsed, s.endTime);
    distributeToHourlyBuckets(rec.hourlyMs, s.startTime, s.endTime, effectiveStart, endTime);
  }

  // Fall back to aggregated UsageStats ONLY when raw UsageEvents are unavailable (sorted.length === 0),
  // preventing foreground-service / overlapping UsageStats buckets (e.g. AlarmService) from inflating screen time.
  if (effectiveStart < endTime && sorted.length === 0) {
    for (const st of stats) {
      if (!st?.packageName || ignored.has(st.packageName)) continue;
      const fgMs = Number(st.totalTimeInForeground || 0);
      if (fgMs <= 0) continue;
      const lastUsed = Number(st.lastTimeUsed || 0);
      if (lastUsed > 0 && (lastUsed <= effectiveStart || lastUsed > endTime)) continue;
      const bucketEnd = Number(st.lastTimeStamp || 0);
      if (bucketEnd > 0 && bucketEnd <= effectiveStart) continue;

      const bucketStart = Number(st.firstTimeStamp || 0);
      const overlapUpper = Math.min(endTime, lastUsed > 0 ? lastUsed : bucketEnd || endTime);
      const maxWindowMs =
        bucketStart > 0 && bucketStart < effectiveStart
          ? Math.max(0, overlapUpper - effectiveStart)
          : Math.max(0, endTime - effectiveStart);
      if (maxWindowMs <= 0) continue;

      const rec = ensureApp(st.packageName);
      if (rec.totalMs === 0) {
        rec.totalMs = Math.min(fgMs, maxWindowMs);
        rec.launchCount = Math.max(1, rec.launchCount);
      }
      rec.lastTimeUsed = Math.max(rec.lastTimeUsed, lastUsed);
    }
  }

  const appList = [...appMap.values()]
    .filter((a) => a.totalMs > 0)
    .map((a) => ({
      ...a,
      avgSessionMs: a.launchCount > 0 ? Math.round(a.totalMs / a.launchCount) : a.totalMs,
    }))
    .sort((a, b) => b.totalMs - a.totalMs);

  const totalScreenTimeMs = appList.reduce((s, a) => s + a.totalMs, 0);
  const totalLaunches = appList.reduce((s, a) => s + a.launchCount, 0);

  const appListWithPct = appList.map((a) => ({
    ...a,
    percentage: totalScreenTimeMs > 0 ? Math.round((a.totalMs / totalScreenTimeMs) * 100) : 0,
  }));

  const hourly = hourlyTotalMs.map((ms, hour) => {
    const topApps = Object.entries(hourlyAppMs[hour])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([pkg, appMs]) => ({
        packageName: pkg,
        appName: apps[pkg] || pkg,
        durationMs: appMs,
      }));
    return { hour, totalMs: ms, topApps };
  });

  return {
    totalScreenTimeMs,
    totalLaunches,
    pickups,
    mostUsedApp: appListWithPct[0] || null,
    apps: appListWithPct,
    sessions,
    hourly,
  };
}

/**
 * Generates a data-driven "Where did my day actually go?" insight from reconstructed usage.
 */
export function buildWellbeingInsight(summary, yesterdayMs = 0) {
  if (!summary || summary.totalScreenTimeMs <= 0) {
    return 'No phone usage recorded for this period yet.';
  }
  const top = summary.mostUsedApp;
  const totalMins = Math.round(summary.totalScreenTimeMs / 60000);
  const peakHourObj = [...(summary.hourly || [])].sort((a, b) => b.totalMs - a.totalMs)[0];
  const peakLabel = peakHourObj && peakHourObj.totalMs > 0
    ? `${String(peakHourObj.hour).padStart(2, '0')}:00`
    : null;

  const parts = [];
  if (top) {
    parts.push(`${top.appName} accounted for ${top.percentage}% of your ${totalMins}m screen time`);
  }
  if (peakLabel) {
    parts.push(`your peak screen hour was around ${peakLabel}`);
  }
  if (yesterdayMs > 0) {
    const diffMins = Math.round((summary.totalScreenTimeMs - yesterdayMs) / 60000);
    if (diffMins > 5) parts.push(`up ${diffMins}m vs yesterday`);
    else if (diffMins < -5) parts.push(`down ${Math.abs(diffMins)}m vs yesterday`);
    else parts.push('roughly level with yesterday');
  }
  return parts.join(' — ') + '.';
}

export function formatDurationMs(ms = 0) {
  const totalSecs = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m`;
  return `${totalSecs}s`;
}
