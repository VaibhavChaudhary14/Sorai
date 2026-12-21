import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { TODAY_STR } from '../data/constants';

const MORNING_NOTIFICATION_ID = 1001;

export function parseTimeHHMM(timeStr = '08:00') {
  const [hRaw, mRaw] = String(timeStr).split(':');
  const hour = Math.min(23, Math.max(0, Number(hRaw) || 8));
  const minute = Math.min(59, Math.max(0, Number(mRaw) || 0));
  return { hour, minute };
}

/**
 * Checks whether the user's selected morning briefing time has passed today
 * and today's pet reflection hasn't been delivered yet.
 */
export function isMorningReflectionDue(state) {
  if (!state || !state.onboarded) return false;
  const lastDate = state.lastReflectionDate || state.dailyNotes?.[0]?.date;
  if (lastDate === TODAY_STR) return false;

  const { hour, minute } = parseTimeHHMM(state.profile?.morningTime || '08:00');
  const now = new Date();
  const scheduledToday = new Date(now);
  scheduledToday.setHours(hour, minute, 0, 0);
  return now >= scheduledToday;
}

/**
 * Schedules a daily repeating local notification on Android/iOS at the user's chosen time.
 * Safe no-op on web browsers where Capacitor native notifications aren't available.
 */
export async function scheduleMorningPetNotification({ petName = 'Pip', morningTime = '08:00' }) {
  if (!Capacitor.isNativePlatform()) return { scheduled: false, reason: 'web' };

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== 'granted') {
        return { scheduled: false, reason: 'denied' };
      }
    }

    const { hour, minute } = parseTimeHHMM(morningTime);

    await LocalNotifications.cancel({ notifications: [{ id: MORNING_NOTIFICATION_ID }] }).catch(() => {});

    await LocalNotifications.schedule({
      notifications: [
        {
          id: MORNING_NOTIFICATION_ID,
          title: `🐾 ${petName}'s Morning Reflection`,
          body: 'Tap to see how yesterday went and what to keep, improve, or drop today.',
          schedule: {
            on: { hour, minute },
            repeats: true,
            allowWhileIdle: true,
          },
          smallIcon: 'ic_stat_icon_config_sample',
        },
      ],
    });

    return { scheduled: true, hour, minute };
  } catch {
    return { scheduled: false, reason: 'error' };
  }
}
