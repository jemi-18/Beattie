// Insights: patterns from a person's own logs, described kindly and never as a score.
// Everything here is plain calculation on entries already on the phone.
import type { Entry } from '@/storage/types';
import { moodShift } from './checkin';
import { feelingLabel, HELP_OPTIONS, resultFor, summarizeWeek, type HelpOption } from './urge';

export type Period = 'week' | 'month';

export const PERIODS: { value: Period; label: string; days: number }[] = [
  { value: 'week', label: 'Last 7 days', days: 7 },
  { value: 'month', label: 'Last 30 days', days: 30 },
];

export function periodStart(period: Period, now = Date.now()): number {
  const days = PERIODS.find((p) => p.value === period)!.days;
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime() - (days - 1) * 24 * 3600_000;
}

// ---------- What helps (used by Insights and the urge screen) ----------

export interface CopingStat {
  option: HelpOption;
  label: string;
  tried: number;
  helped: number; // the urge passed or eased
}

function helpedFor(e: Entry): boolean {
  const r = resultFor(e);
  return r === 'passed' || r === 'eased';
}

export function copingStats(urges: Entry[]): CopingStat[] {
  return HELP_OPTIONS.map((h) => {
    const tried = urges.filter((u) => u.copingUsed === h.value);
    return {
      option: h.value,
      label: h.label.replace(/ · .*/, ''),
      tried: tried.length,
      helped: tried.filter(helpedFor).length,
    };
  })
    .filter((s) => s.tried > 0)
    .sort((a, b) => b.helped / b.tried - a.helped / a.tried || b.tried - a.tried);
}

// The option that has helped this person most, once there's enough to say so honestly
// (tried at least twice, and it helped at least half the time).
export function bestCoping(urges: Entry[]): CopingStat | null {
  const best = copingStats(urges).find((s) => s.tried >= 2 && s.helped / s.tried >= 0.5);
  return best ?? null;
}

// ---------- Urges ----------

export interface UrgeInsights {
  total: number;
  counts: number[];
  peak: number | null;
  topFeelings: { value: string; label: string; count: number }[];
  outcomes: { passed: number; eased: number; ate: number; open: number };
  busiestDay: string | null;
}

const DAY_NAMES = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

export function urgeInsights(urges: Entry[]): UrgeInsights {
  const week = summarizeWeek(urges);
  const feelingCounts = new Map<string, number>();
  for (const u of urges) for (const f of u.emotions) feelingCounts.set(f, (feelingCounts.get(f) ?? 0) + 1);
  const topFeelings = [...feelingCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([value, count]) => ({ value, label: feelingLabel(value), count }));

  const outcomes = { passed: 0, eased: 0, ate: 0, open: 0 };
  for (const u of urges) {
    const r = resultFor(u);
    if (r) outcomes[r] += 1;
    else outcomes.open += 1;
  }

  const days = [0, 0, 0, 0, 0, 0, 0];
  for (const u of urges) days[new Date(u.occurredAt).getDay()] += 1;
  const maxDay = Math.max(...days);
  // Only name a weekday once urges have been logged on a few different days.
  const distinctDays = new Set(urges.map((u) => new Date(u.occurredAt).toDateString())).size;
  const busiestDay =
    distinctDays >= 3 && maxDay >= 2 && days.filter((d) => d === maxDay).length === 1
      ? DAY_NAMES[days.indexOf(maxDay)]
      : null;

  return { total: urges.length, counts: week.counts, peak: week.peak, topFeelings, outcomes, busiestDay };
}

// ---------- Meals ----------

export interface MealInsights {
  total: number;
  checkedIn: number; // meals with both a before and an after check-in
  shifts: { Lifted: number; Steady: number; Shifted: number };
  topBefore: string | null;
  topAfter: string | null;
  sources: { body: number; mind: number; both: number };
}

function topOf(lists: string[][]): string | null {
  const counts = new Map<string, number>();
  for (const list of lists) for (const f of list) counts.set(f, (counts.get(f) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : null;
}

export function mealInsights(meals: Entry[]): MealInsights {
  const shifts = { Lifted: 0, Steady: 0, Shifted: 0 };
  let checkedIn = 0;
  for (const m of meals) {
    const s = moodShift(m.emotions, m.feelingsAfter);
    if (s) {
      shifts[s] += 1;
      checkedIn += 1;
    }
  }
  const sources = { body: 0, mind: 0, both: 0 };
  for (const m of meals) if (m.hungerSource) sources[m.hungerSource] += 1;
  return {
    total: meals.length,
    checkedIn,
    shifts,
    topBefore: topOf(meals.map((m) => m.emotions)),
    topAfter: topOf(meals.map((m) => m.feelingsAfter)),
    sources,
  };
}

// ---------- Plain-language notes ----------

const BUCKET_WORDS = ['in the morning', 'around midday', 'mid-afternoon', 'in the evening', 'late at night'];

// A few short, kind observations. Only says something when there's enough to go on.
export function insightNotes(urges: Entry[], meals: Entry[]): string[] {
  const notes: string[] = [];
  const u = urgeInsights(urges);
  const m = mealInsights(meals);

  if (u.total >= 3 && u.peak !== null) {
    notes.push(`Urges tend to show up ${BUCKET_WORDS[u.peak]}${u.busiestDay ? `, most often on ${u.busiestDay}` : ''}.`);
  }
  if (u.topFeelings.length && u.topFeelings[0].count >= 2) {
    notes.push(`${u.topFeelings[0].label} was the feeling most often underneath an urge.`);
  }
  const best = bestCoping(urges);
  if (best) {
    notes.push(`${best.label} helped ${best.helped} of the ${best.tried} times you tried it.`);
  }
  const handled = u.outcomes.passed + u.outcomes.eased;
  if (u.total >= 3 && handled > 0) {
    notes.push(`${handled} ${handled === 1 ? 'urge' : 'urges'} passed or eased after you paused. That’s worth noticing.`);
  }
  if (m.checkedIn >= 3 && m.shifts.Lifted >= m.shifts.Shifted && m.shifts.Lifted > 0) {
    notes.push(`After ${m.shifts.Lifted} of ${m.checkedIn} checked-in meals, you felt more settled than before.`);
  }
  if (m.topBefore && m.topAfter && m.topBefore !== m.topAfter && m.checkedIn >= 3) {
    notes.push(`You often arrived at meals ${m.topBefore} and left ${m.topAfter}.`);
  }
  if (m.sources.mind > m.sources.body && m.sources.mind >= 2) {
    notes.push('Hunger came from your mind more often than your body. Noticing that is a real skill.');
  }
  return notes;
}


// ---------- Usual urge time (for the heads-up nudge) ----------

export interface UsualUrgeTime {
  hour: number; // start of the busiest two-hour stretch, 0-23
  label: string; // "evenings"
}

function partOfDay(hour: number): string {
  if (hour >= 5 && hour < 11) return 'mornings';
  if (hour >= 11 && hour < 15) return 'middays';
  if (hour >= 15 && hour < 18) return 'afternoons';
  if (hour >= 18 && hour < 22) return 'evenings';
  return 'late nights';
}

// The two-hour stretch when urges usually show up, once it's a real pattern:
// at least 4 urges on 3+ different days, with 3+ (and 40%+) of them in that stretch.
export function usualUrgeTime(urges: Entry[]): UsualUrgeTime | null {
  if (urges.length < 4) return null;
  if (new Set(urges.map((u) => new Date(u.occurredAt).toDateString())).size < 3) return null;
  const byHour = new Array(24).fill(0);
  for (const u of urges) byHour[new Date(u.occurredAt).getHours()] += 1;
  let best = -1;
  let bestCount = 0;
  for (let h = 0; h < 24; h++) {
    const count = byHour[h] + byHour[(h + 1) % 24];
    if (count > bestCount) {
      best = h;
      bestCount = count;
    }
  }
  if (best < 0 || bestCount < 3 || bestCount / urges.length < 0.4) return null;
  return { hour: best, label: partOfDay(best) };
}
