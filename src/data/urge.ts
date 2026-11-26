// Options and weekly summary for the Urge screens.
import { colors } from '@/constants/colors';
import type { Entry, Helped, UrgeOutcome } from '@/storage/types';

export const URGE_FEELINGS: { value: string; label: string; hint: string; dot: string }[] = [
  { value: 'stressed', label: 'Stressed', hint: 'pressure, deadlines', dot: colors.terracotta },
  { value: 'bored', label: 'Bored', hint: 'nothing to do', dot: '#E5C96A' },
  { value: 'lonely', label: 'Lonely', hint: 'want connection', dot: colors.lavenderBarActive },
  { value: 'tired', label: 'Tired', hint: 'low energy', dot: colors.green },
  { value: 'anxious', label: 'Anxious', hint: 'worried, restless', dot: colors.terracotta },
  { value: 'sad', label: 'Sad', hint: 'low, heavy', dot: colors.lavenderBarActive },
  { value: 'frustrated', label: 'Frustrated', hint: 'stuck, annoyed', dot: colors.terracotta },
  { value: 'physically_hungry', label: 'Physically hungry', hint: 'body needs fuel', dot: colors.green },
];

export const INTENSITY_LABELS = ['', 'Light', 'Mild', 'Medium', 'Strong', 'Very strong'];

export type HelpOption = 'ride_the_wave' | 'planned_snack' | 'step_outside' | 'text_someone';

export const HELP_OPTIONS: { value: HelpOption; label: string; timerTitle: string; timerText: string }[] = [
  {
    value: 'ride_the_wave',
    label: 'Ride the wave · 10 min',
    timerTitle: 'Ride the wave',
    timerText: 'Urges rise, peak and pass, often within minutes. Breathe with the circle.',
  },
  {
    value: 'planned_snack',
    label: 'Planned snack',
    timerTitle: 'Planned snack',
    timerText: 'A planned snack is a kind choice. Eat it sitting down, then see how you feel.',
  },
  {
    value: 'step_outside',
    label: 'Step outside',
    timerTitle: 'Step outside',
    timerText: 'Fresh air and a change of scene can soften an urge. Come back whenever you like.',
  },
  {
    value: 'text_someone',
    label: 'Text someone',
    timerTitle: 'Text someone',
    timerText: 'Reaching out counts. You don’t have to explain, just say hi.',
  },
];

export const TIMER_MS = 10 * 60 * 1000;

// How an urge went, asked at the end of the timer (and editable later).
export type UrgeResult = 'passed' | 'eased' | 'ate';
export const URGE_RESULTS: { value: UrgeResult; label: string; outcome: UrgeOutcome | null; helped: Helped | null }[] = [
  { value: 'passed', label: 'The urge passed', outcome: 'resisted', helped: 'yes' },
  { value: 'eased', label: 'It eased a little', outcome: null, helped: 'somewhat' },
  { value: 'ate', label: 'I ate, and that’s okay', outcome: 'acted', helped: null },
];

// The saved outcome/helped pair back to one of the three answers (or null if not answered).
export function resultFor(e: Pick<Entry, 'outcome' | 'copingHelped'>): UrgeResult | null {
  if (e.outcome === 'resisted') return 'passed';
  if (e.outcome === 'acted') return 'ate';
  if (e.copingHelped === 'somewhat') return 'eased';
  return null;
}

export function feelingLabel(value: string): string {
  return URGE_FEELINGS.find((f) => f.value === value)?.label ?? value;
}

// Time-of-day buckets used in "This week".
export const BUCKETS = ['Morn', 'Midday', '3 to 5', 'Eve', 'Late'] as const;

function bucketFor(ms: number): number {
  const h = new Date(ms).getHours();
  if (h >= 5 && h < 11) return 0;
  if (h >= 11 && h < 15) return 1;
  if (h >= 15 && h < 17) return 2;
  if (h >= 17 && h < 21) return 3;
  return 4;
}

export interface WeekSummary {
  total: number;
  counts: number[]; // per bucket
  peak: number | null; // index of the busiest bucket
  topFeelings: string[];
}

export function summarizeWeek(urges: Entry[]): WeekSummary {
  const counts = BUCKETS.map(() => 0);
  const feelingCounts = new Map<string, number>();
  for (const u of urges) {
    counts[bucketFor(u.occurredAt)] += 1;
    for (const f of u.emotions) feelingCounts.set(f, (feelingCounts.get(f) ?? 0) + 1);
  }
  const max = Math.max(...counts);
  const topFeelings = [...feelingCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([f]) => f);
  return { total: urges.length, counts, peak: max > 0 ? counts.indexOf(max) : null, topFeelings };
}
