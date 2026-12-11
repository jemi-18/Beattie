// Wins: points, streak, levels and badges, all worked out from what's logged.
//
// Design rule: rewards are for showing up and noticing, never for eating less.
// Every meal earns the same points, an urge earns the same points whatever its
// outcome, and nothing rewards skipping meals or resisting more than acting.
import type { Entry } from '@/storage/types';
import { windowsForDay } from '@/utils/rhythm';

export const POINTS = {
  meal: 10,
  beforeCheckIn: 5,
  afterCheckIn: 10,
  urge: 15,
  urgeNamed: 5,
  urgeCoping: 10,
};

export const LEVELS = [
  { level: 1, name: 'Seedling', min: 0 },
  { level: 2, name: 'Sprout', min: 150 },
  { level: 3, name: 'Steady', min: 400 },
  { level: 4, name: 'Rooted', min: 900 },
  { level: 5, name: 'Flourishing', min: 1600 },
];

const DAY_MS = 24 * 60 * 60 * 1000;

const hasBefore = (m: Entry) => m.hungerBefore !== null || m.emotions.length > 0 || m.hungerSource !== null;
const hasAfter = (m: Entry) => m.fullnessAfter !== null || m.feelingsAfter.length > 0 || m.eatingStyle.length > 0;

export function pointsFor(entries: Entry[]): number {
  let total = 0;
  for (const e of entries) {
    if (e.type === 'meal') {
      total += POINTS.meal;
      if (hasBefore(e)) total += POINTS.beforeCheckIn;
      if (hasAfter(e)) total += POINTS.afterCheckIn;
    } else if (e.type === 'urge') {
      total += POINTS.urge;
      if (e.emotions.length) total += POINTS.urgeNamed;
      if (e.copingUsed) total += POINTS.urgeCoping;
    }
  }
  return total;
}

function dayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

// Days with a log, counting back from today. Kind by design: one missed day in a row
// is a rest day and doesn't break the streak; only two missed days in a row do.
// Rest days aren't counted, and today doesn't count against you before its first log.
export const REST_DAYS_ALLOWED = 1;

export function streakDays(entries: Entry[], now = Date.now()): number {
  const days = new Set(entries.map((e) => dayKey(e.occurredAt)));
  let cursor = days.has(dayKey(now)) ? now : now - DAY_MS;
  let count = 0;
  let missedInARow = 0;
  // Look back at most a year, which is plenty for a streak.
  for (let i = 0; i < 366; i++) {
    if (days.has(dayKey(cursor))) {
      count += 1;
      missedInARow = 0;
    } else {
      missedInARow += 1;
      if (missedInARow > REST_DAYS_ALLOWED) break;
    }
    cursor -= DAY_MS;
  }
  return count;
}

// Monday-to-Sunday of the current week: which days have a log.
export function weekDots(entries: Entry[], now = Date.now()): { label: string; logged: boolean; future: boolean }[] {
  const days = new Set(entries.map((e) => dayKey(e.occurredAt)));
  const today = new Date(now);
  const mondayOffset = (today.getDay() + 6) % 7;
  const monday = new Date(today);
  monday.setHours(12, 0, 0, 0);
  monday.setDate(today.getDate() - mondayOffset);
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { label, logged: days.has(dayKey(d.getTime())), future: i > mondayOffset };
  });
}

export function levelFor(points: number) {
  const current = [...LEVELS].reverse().find((l) => points >= l.min) ?? LEVELS[0];
  const next = LEVELS.find((l) => l.min > points) ?? null;
  const progress = next ? (points - current.min) / (next.min - current.min) : 1;
  return { current, next, toNext: next ? next.min - points : 0, progress };
}

export interface Badge {
  id: string;
  title: string;
  detail: string;
  icon: string; // Ionicons name
  tint: string; // circle background
  earned: boolean;
}

// Days on which at least one meal was logged inside an eating window.
function daysOnRhythm(meals: Entry[]): number {
  const byDay = new Map<string, Entry[]>();
  for (const m of meals) {
    const key = dayKey(m.occurredAt);
    byDay.set(key, [...(byDay.get(key) ?? []), m]);
  }
  let count = 0;
  for (const dayMeals of byDay.values()) {
    const windows = windowsForDay([], dayMeals[0].occurredAt);
    const inWindow = dayMeals.some((m) =>
      windows.some((w) => m.occurredAt >= w.start - 15 * 60_000 && m.occurredAt <= w.end + 15 * 60_000)
    );
    if (inWindow) count += 1;
  }
  return count;
}

export function badgesFor(entries: Entry[], streak: number, palette: Record<string, string>): Badge[] {
  const meals = entries.filter((e) => e.type === 'meal');
  const urges = entries.filter((e) => e.type === 'urge');
  const checkIns = meals.filter(hasBefore).length + meals.filter(hasAfter).length;
  const unhurried = meals.filter((m) => m.eatingStyle.includes('slowly') || m.eatingStyle.includes('mindfully')).length;
  const evening = meals.filter((m) => hasAfter(m) && new Date(m.occurredAt).getHours() >= 18).length;
  const complete = meals.filter((m) => hasBefore(m) && hasAfter(m)).length;

  const list: (Omit<Badge, 'tint'> & { tintKey: string })[] = [
    { id: 'first_meal', title: 'First plate', detail: 'first meal logged', icon: 'restaurant-outline', tintKey: 'greenTint', earned: meals.length >= 1 },
    { id: 'urge_spotter', title: 'Urge spotter', detail: 'first urge named', icon: 'heart-outline', tintKey: 'peach', earned: urges.some((u) => u.emotions.length > 0) },
    { id: 'wave_rider', title: 'Wave rider', detail: '5 urges ridden', icon: 'water-outline', tintKey: 'lavender', earned: urges.filter((u) => u.copingUsed).length >= 5 },
    { id: 'on_rhythm', title: 'On rhythm', detail: '7 days in window', icon: 'time-outline', tintKey: 'greenTint', earned: daysOnRhythm(meals) >= 7 },
    { id: 'mood_mapper', title: 'Mood mapper', detail: '20 check-ins', icon: 'happy-outline', tintKey: 'yellow', earned: checkIns >= 20 },
    { id: 'present_plate', title: 'Present plate', detail: '10 unhurried meals', icon: 'leaf-outline', tintKey: 'greenTint', earned: unhurried >= 10 },
    { id: 'night_owl', title: 'Night owl', detail: '10 evening check-ins', icon: 'moon-outline', tintKey: 'lavender', earned: evening >= 10 },
    { id: 'steady_week', title: 'Steady week', detail: '7-day streak', icon: 'calendar-outline', tintKey: 'yellow', earned: streak >= 7 },
    { id: 'fortnight', title: 'Full fortnight', detail: '14-day streak', icon: 'ribbon-outline', tintKey: 'peach', earned: streak >= 14 },
    { id: 'pattern_finder', title: 'Pattern finder', detail: '3 full check-ins', icon: 'sparkles-outline', tintKey: 'yellow', earned: complete >= 3 },
    { id: 'honest_moment', title: 'Honest moment', detail: '5 urge outcomes noted', icon: 'chatbubble-ellipses-outline', tintKey: 'lavender', earned: urges.filter((u) => u.outcome || u.copingHelped).length >= 5 },
    { id: 'snack_friend', title: 'Snack friend', detail: '5 snacks logged', icon: 'cafe-outline', tintKey: 'peach', earned: meals.filter((m) => m.mealSlot === 'snack').length >= 5 },
  ];

  return list.map(({ tintKey, ...b }) => ({ ...b, tint: palette[tintKey] }));
}

// Things to spend points on.
export const REWARDS = [
  { id: 'theme_olive', title: 'Olive grove app theme', cost: 300 },
  { id: 'theme_lavender', title: 'Lavender dusk app theme', cost: 500 },
  { id: 'theme_peach', title: 'Peach sunrise app theme', cost: 800 },
];
