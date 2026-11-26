// The times of each person's eating windows (minutes after midnight).
// Kept in memory here so the time helpers in rhythm.ts stay simple; loaded from
// storage by src/storage/windows.ts (see useWindowTimes).
import type { MealSlot } from '@/storage/types';

export interface WindowSetting {
  minutes: number; // start time, minutes after midnight
  on: boolean; // only the snack can be turned off
}

export type WindowTimes = Record<MealSlot, WindowSetting>;

export const SLOT_ORDER: MealSlot[] = ['breakfast', 'lunch', 'snack', 'dinner'];

export const DEFAULT_WINDOW_TIMES: WindowTimes = {
  breakfast: { minutes: 8 * 60 + 30, on: true },
  lunch: { minutes: 12 * 60 + 30, on: true },
  snack: { minutes: 15 * 60 + 30, on: true },
  dinner: { minutes: 19 * 60, on: true },
};

export const EARLIEST = 5 * 60; // 5:00 am
export const LATEST = 23 * 60; // 11:00 pm
export const MIN_GAP = 60; // windows at least an hour apart
export const STEP = 15; // the + / - buttons move by 15 minutes

let current: WindowTimes = DEFAULT_WINDOW_TIMES;

export function currentWindowTimes(): WindowTimes {
  return current;
}

export function setCurrentWindowTimes(times: WindowTimes): void {
  current = times;
}

// Fills in anything missing from an older saved version.
export function normalizeWindowTimes(raw: Partial<WindowTimes> | null | undefined): WindowTimes {
  const out = { ...DEFAULT_WINDOW_TIMES };
  for (const slot of SLOT_ORDER) {
    const v = raw?.[slot];
    if (v && typeof v.minutes === 'number') {
      out[slot] = { minutes: v.minutes, on: slot === 'snack' ? v.on !== false : true };
    }
  }
  return out;
}

// A kind message if the times don't make sense, otherwise null.
export function checkWindowTimes(times: WindowTimes): string | null {
  const on = SLOT_ORDER.filter((s) => times[s].on);
  for (const s of on) {
    if (times[s].minutes < EARLIEST || times[s].minutes > LATEST) {
      return 'Windows need to be between 5:00 am and 11:00 pm.';
    }
  }
  for (let i = 1; i < on.length; i++) {
    if (times[on[i]].minutes - times[on[i - 1]].minutes < MIN_GAP) {
      return 'Leave at least an hour between windows, in the order breakfast, lunch, snack, dinner.';
    }
  }
  return null;
}

// "8:30 am"
export function minutesLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h < 12 ? 'am' : 'pm';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}
