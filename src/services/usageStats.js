import { Capacitor, registerPlugin } from '@capacitor/core';
import { reconstructUsage } from './usageReconstructor';

const UsageStatsNative = registerPlugin('UsageStats');

export function isNativeUsageSupported() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function hasUsagePermission() {
  if (!isNativeUsageSupported()) return false;
  try {
    const res = await UsageStatsNative.hasUsagePermission();
    return Boolean(res?.granted);
  } catch {
    return false;
  }
}

export async function openUsageAccessSettings() {
  if (!isNativeUsageSupported()) return;
  await UsageStatsNative.openUsageAccessSettings();
}

export function getLocalDayRange(daysAgo = 0) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, 0, 0, 0, 0).getTime();
  const end =
    daysAgo === 0
      ? now.getTime()
      : new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, 23, 59, 59, 999).getTime();
  return { startTime: start, endTime: end };
}

export async function openExternalUrl(url) {
  if (!Capacitor.isNativePlatform()) return;
  await UsageStatsNative.openExternalUrl({ url });
}

export async function signInWithGoogleNative(webClientId) {
  if (!Capacitor.isNativePlatform()) return null;
  const res = await UsageStatsNative.signInWithGoogleNative({ webClientId });
  return res?.idToken || null;
}

export async function getAndroidUsageSummary(daysAgo = 0, { clearedAt = 0 } = {}) {
  if (!isNativeUsageSupported()) return { granted: false, summary: null };
  const { startTime, endTime } = getLocalDayRange(daysAgo);
  if (clearedAt >= endTime) {
    const granted = await hasUsagePermission();
    return {
      granted,
      summary: granted ? reconstructUsage({ events: [], stats: [], apps: {}, startTime, endTime, clearedAt }) : null,
    };
  }
  const raw = await UsageStatsNative.getUsageData({ startTime, endTime });
  if (!raw?.granted) {
    return { granted: false, summary: null };
  }
  const summary = reconstructUsage({
    events: raw.events || [],
    stats: raw.stats || [],
    apps: raw.apps || {},
    startTime,
    endTime,
    clearedAt,
    launcherPackage: raw.launcherPackage || '',
  });
  return { granted: true, summary };
}
