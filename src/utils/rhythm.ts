// Eating rhythm: today's eating windows and the learned gap between meals.
// Shared by Today, Rhythm and the nudge notifications so they always agree.
import type { Entry, MealSlot } from '@/storage/types';
import { currentWindowTimes, SLOT_ORDER, type WindowTimes } from '@/utils/windowTimes';

export const DEFAULT_GAP_MS = 3.5 * 60 * 60 * 1000;
export const WINDOW_LENGTH_MS = 45 * 60 * 1000;
export const LONG_GAP_MS = 4 * 60 * 60 * 1000;

export type MealName = 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';

const SLOT_NAMES: Record<MealSlot, MealName> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snack: 'Snack',
  dinner: 'Dinner',
};

// Each person sets their own window times on the Rhythm screen (src/utils/windowTimes.ts).
function activeWindows(times: WindowTimes) {
  return SLOT_ORDER.filter((slot) => times[slot].on).map((slot) => ({
    slot,
    name: SLOT_NAMES[slot],
    hour: Math.floor(times[slot].minutes / 60),
    minute: times[slot].minutes % 60,
    minutes: times[slot].minutes,
  }));
}

// Which meal a time most likely belongs to: the switch-over is halfway between two windows.
export function slotForTime(ms: number = Date.now(), times: WindowTimes = currentWindowTimes()): MealSlot {
  const d = new Date(ms);
  const minutes = d.getHours() * 60 + d.getMinutes();
  const list = activeWindows(times);
  for (let i = 0; i < list.length - 1; i++) {
    if (minutes < (list[i].minutes + list[i + 1].minutes) / 2) return list[i].slot;
  }
  return list[list.length - 1].slot;
}

export function mealNameForTime(ms: number, times: WindowTimes = currentWindowTimes()): MealName {
  return SLOT_NAMES[slotForTime(ms, times)];
}

export type WindowStatus = 'eaten' | 'open' | 'up_next' | 'planned' | 'passed';

export interface EatWindow {
  slot: MealSlot;
  name: MealName;
  start: number;
  end: number;
  status: WindowStatus;
  eatenAt: number | null;
}

// Today's windows (three or four), marked against the meals logged today.
export function windowsForDay(
  mealsToday: Entry[],
  now = Date.now(),
  times: WindowTimes = currentWindowTimes()
): EatWindow[] {
  const base = new Date(now);
  let nextFound = false;

  return activeWindows(times).map((w) => {
    const startDate = new Date(base);
    startDate.setHours(w.hour, w.minute, 0, 0);
    const start = startDate.getTime();
    const end = start + WINDOW_LENGTH_MS;
    const meal = mealsToday.find((m) => (m.mealSlot ?? '') === w.slot);

    let status: WindowStatus;
    if (meal) status = 'eaten';
    else if (now >= start && now <= end) status = 'open';
    else if (now > end) status = 'passed';
    else if (!nextFound) status = 'up_next';
    else status = 'planned';
    if (status === 'open' || status === 'up_next') nextFound = true;

    return { slot: w.slot, name: w.name, start, end, status, eatenAt: meal?.occurredAt ?? null };
  });
}

// The window someone is heading towards: open now, or the next one coming up.
export function nextWindow(windows: EatWindow[]): EatWindow | null {
  return windows.find((w) => w.status === 'open') ?? windows.find((w) => w.status === 'up_next') ?? null;
}

// Typical gap between meals, learned from the last two weeks of logs.
// Uses the median of gaps between 1.5 and 6 hours on the same day; falls back to 3.5 h.
export function learnedGapMs(recentMeals: Entry[]): number {
  const times = recentMeals.map((m) => m.occurredAt).sort((a, b) => a - b);
  const gaps: number[] = [];
  for (let i = 1; i < times.length; i++) {
    const sameDay = new Date(times[i]).toDateString() === new Date(times[i - 1]).toDateString();
    const gap = times[i] - times[i - 1];
    if (sameDay && gap >= 1.5 * 3600_000 && gap <= 6 * 3600_000) gaps.push(gap);
  }
  if (gaps.length < 3) return DEFAULT_GAP_MS;
  gaps.sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length / 2)];
}

// "3.5 to 4 hrs" for a learned gap.
export function gapRangeLabel(gapMs: number): string {
  const low = Math.round((gapMs / 3600_000) * 2) / 2; // nearest half hour
  const fmt = (h: number) => (Number.isInteger(h) ? `${h}` : h.toFixed(1));
  return `${fmt(low)} to ${fmt(low + 0.5)} hrs`;
}

export type RingStatus = 'none' | 'plenty' | 'getting_close' | 'time_to_eat' | 'long_gap';

export function ringStatus(lastAteAt: number | null, gapMs: number, now = Date.now()): RingStatus {
  if (lastAteAt === null) return 'none';
  const since = now - lastAteAt;
  if (since >= LONG_GAP_MS && since >= gapMs) return 'long_gap';
  if (since >= gapMs) return 'time_to_eat';
  if (since >= gapMs * 0.75) return 'getting_close';
  return 'plenty';
}

export const RING_TITLES: Record<RingStatus, string> = {
  none: 'Start your rhythm',
  plenty: 'Plenty of time',
  getting_close: 'Getting close',
  time_to_eat: 'A good time to eat',
  long_gap: 'It’s been a while',
};
