// Gentle phone nudges (local notifications, scheduled on the phone).
// Local notifications work in Expo Go and development builds; nothing runs on web.
//
// Every notification carries `data.url`, the screen to open when it's tapped
// (handled in src/app/_layout.tsx).
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import { usualUrgeTime } from '@/data/insights';
import { listEntries } from '@/storage/db';
import { getNudgeSettings, isQuietTime } from '@/storage/settings';
import { getWindowTimes } from '@/storage/windows';
import { LONG_GAP_MS, windowsForDay } from '@/utils/rhythm';
import { startOfDay } from '@/utils/time';

const CHANNEL_ID = 'nudges';
const REMINDER_BEFORE_MS = 10 * 60 * 1000;
const AFTER_MEAL_MS = 20 * 60 * 1000;
const URGE_TIMER_MS = 10 * 60 * 1000;

// Identifiers so we only ever cancel our own notifications.
const ID = {
  window: (slot: string, day: string) => `beattie-window-${slot}-${day}`,
  longGap: 'beattie-long-gap',
  afterMeal: (entryId: string) => `beattie-after-${entryId}`,
  urgeTimer: (entryId: string) => `beattie-urge-${entryId}`,
  headsUp: 'beattie-headsup',
  weekly: 'beattie-weekly',
};

const HEADS_UP_BEFORE_MS = 15 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 3600_000;

// Next time a given local hour:minute comes round (today if still ahead, else tomorrow).
function nextAt(hour: number, minute: number, now: number): number {
  const d = new Date(now);
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() <= now + 60_000) d.setDate(d.getDate() + 1);
  return d.getTime();
}

// Next Sunday at 6:30 pm.
function nextSundayEvening(now: number): number {
  const d = new Date(now);
  d.setHours(18, 30, 0, 0);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  if (d.getTime() <= now + 60_000) d.setDate(d.getDate() + 7);
  return d.getTime();
}

const supported = Platform.OS !== 'web';

// Call once at startup.
export function configureNotifications() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Gentle nudges',
      importance: AndroidImportance.DEFAULT,
    }).catch(() => {});
  }
}

// Asks once; returns whether nudges can be shown.
export async function ensureNotificationPermission(): Promise<boolean> {
  if (!supported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// True when window reminders are switched on and the phone allows notifications.
export async function nudgesOn(): Promise<boolean> {
  return (await hasPermission()) && (await getNudgeSettings()).windowReminders;
}

export async function hasPermission(): Promise<boolean> {
  if (!supported) return false;
  try {
    return (await Notifications.getPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

async function schedule(identifier: string, at: number, title: string, body: string, url: string) {
  if (at <= Date.now() + 5000) return; // too soon or in the past
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body, data: { url } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: at,
      channelId: CHANNEL_ID,
    },
  });
}

async function cancel(prefix: string) {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => n.identifier.startsWith(prefix))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

// Rebuilds window reminders and the long-gap alert from today's logs and the
// current settings. Safe to call often (on opening the app, after logging a meal).
export async function rescheduleNudges(): Promise<void> {
  if (!(await hasPermission())) return;
  try {
    const settings = await getNudgeSettings();
    const times = await getWindowTimes();
    await cancel('beattie-window-');
    await cancel(ID.longGap);
    await cancel(ID.headsUp);
    await cancel(ID.weekly);

    const now = Date.now();
    const mealsToday = await listEntries({ type: 'meal', from: startOfDay() });
    const quiet = (at: number) => settings.quietHours && isQuietTime(at);

    if (settings.windowReminders) {
      const day = new Date(now).toDateString();
      for (const w of windowsForDay(mealsToday, now, times)) {
        if (w.status !== 'up_next' && w.status !== 'planned') continue;
        const at = w.start - REMINDER_BEFORE_MS;
        if (quiet(at)) continue;
        await schedule(
          ID.window(w.slot, day),
          at,
          `${w.name} window opens in 10 min`,
          'Steady fuel keeps the afternoon dip quieter. Log it when you’re ready.',
          '/log'
        );
      }
    }

    if (settings.longGapAlert) {
      const last = (await listEntries({ type: 'meal', limit: 1 }))[0];
      if (last) {
        const at = last.occurredAt + LONG_GAP_MS;
        if (!quiet(at)) {
          await schedule(
            ID.longGap,
            at,
            'It’s been 4 hrs since you ate',
            'A small snack counts. Even a handful is a win.',
            '/log'
          );
        }
      }
    }

    // A gentle heads-up 15 minutes before urges usually show up, pointing to the calm plan.
    if (settings.urgeHeadsUp) {
      const urges = await listEntries({ type: 'urge', from: now - THIRTY_DAYS_MS });
      const usual = usualUrgeTime(urges);
      if (usual) {
        const at = nextAt(usual.hour, 0, now) - HEADS_UP_BEFORE_MS;
        if (!quiet(at)) {
          await schedule(
            ID.headsUp,
            at,
            `A heads-up: ${usual.label} can be harder`,
            'Your calm plan is ready if you need it. Noticing is already the win.',
            '/calm-plan'
          );
        }
      }
    }

    // Sunday evening: a short look back at the week.
    if (settings.weeklyReflection) {
      await schedule(
        ID.weekly,
        nextSundayEvening(now),
        'Your week in Beattie',
        'Take a minute to see what you noticed this week. No scores, just patterns.',
        '/insights'
      );
    }
  } catch {
    // Nudges are optional; never break the app over them.
  }
}

// "How did lunch land?" 20 minutes after Start eating.
export async function scheduleAfterMealCheckIn(entryId: string, mealName: string): Promise<void> {
  if (!(await hasPermission())) return;
  try {
    const settings = await getNudgeSettings();
    if (!settings.afterMealCheckIn) return;
    const at = Date.now() + AFTER_MEAL_MS;
    if (settings.quietHours && isQuietTime(at)) return;
    await schedule(
      ID.afterMeal(entryId),
      at,
      `How did ${mealName.toLowerCase()} land?`,
      'Quick after check-in: fullness and mood.',
      `/check-in/after?id=${entryId}`
    );
  } catch {
    // optional
  }
}

export async function cancelAfterMealCheckIn(entryId: string): Promise<void> {
  if (!supported) return;
  await Notifications.cancelScheduledNotificationAsync(ID.afterMeal(entryId)).catch(() => {});
}

// Lets someone know their 10 minutes are up, even if they left the app.
export async function scheduleUrgeTimerDone(entryId: string): Promise<void> {
  if (!(await hasPermission())) return;
  try {
    await schedule(
      ID.urgeTimer(entryId),
      Date.now() + URGE_TIMER_MS,
      'Your 10 minutes are up',
      'How did it go? Noticing the urge was the win.',
      '/urge'
    );
  } catch {
    // optional
  }
}

export async function cancelUrgeTimerDone(entryId: string): Promise<void> {
  if (!supported) return;
  await Notifications.cancelScheduledNotificationAsync(ID.urgeTimer(entryId)).catch(() => {});
}

// Turning every nudge off clears anything already scheduled.
export async function cancelAllNudges(): Promise<void> {
  if (!supported) return;
  await cancel('beattie-').catch(() => {});
}

// Lets someone see what a nudge looks like (arrives in about 10 seconds).
export async function sendTestNudge(): Promise<boolean> {
  if (!(await ensureNotificationPermission())) return false;
  await schedule(
    'beattie-test',
    Date.now() + 10_000,
    'Lunch window opens in 10 min',
    'This is what a BEATTIE nudge looks like. Gentle and always optional.',
    '/rhythm'
  );
  return true;
}
