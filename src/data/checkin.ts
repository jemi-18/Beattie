// Options and gentle pattern-finding for the before/after meal check-ins.
import type { EatingStyle, Entry, HungerSource } from '@/storage/types';

// Hunger and fullness use a 1-5 scale (team decision).
export const HUNGER_LABELS = { low: 'Empty', mid: 'Ready', high: 'Very full' };
export const FULLNESS_LABELS = { low: 'Still hungry', mid: 'Satisfied', high: 'Very full' };

export const FEELINGS_BEFORE = ['calm', 'stressed', 'rushed', 'tired', 'bored', 'happy', 'lonely', 'anxious'];
export const FEELINGS_AFTER = ['calm', 'content', 'happy', 'energised', 'tired', 'stressed', 'guilty', 'anxious'];

// Feelings that usually mean someone feels better. Used only to describe a shift,
// never to judge a meal.
const SETTLED = new Set(['calm', 'content', 'happy', 'energised']);

export const HUNGER_SOURCES: { value: HungerSource; label: string; hint: string }[] = [
  { value: 'body', label: 'Body', hint: 'stomach, energy' },
  { value: 'mind', label: 'Mind', hint: 'craving, mood' },
  { value: 'both', label: 'Both', hint: 'not sure' },
];

export const EATING_STYLES: { value: EatingStyle; label: string }[] = [
  { value: 'slowly', label: 'Slowly' },
  { value: 'fast', label: 'Fast' },
  { value: 'distracted', label: 'Distracted' },
  { value: 'mindfully', label: 'Mindfully' },
  { value: 'with_others', label: 'With others' },
];

export function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function settledShare(feelings: string[]): number {
  if (!feelings.length) return 0;
  return feelings.filter((f) => SETTLED.has(f)).length / feelings.length;
}

// "Lifted", "Steady" or "Shifted": a description, not a score.
export function moodShift(before: string[], after: string[]): 'Lifted' | 'Steady' | 'Shifted' | null {
  if (!before.length || !after.length) return null;
  const diff = settledShare(after) - settledShare(before);
  if (diff > 0.15) return 'Lifted';
  if (diff < -0.15) return 'Shifted';
  return 'Steady';
}

function styleLabel(style: EatingStyle): string {
  return EATING_STYLES.find((s) => s.value === style)?.label.toLowerCase() ?? style;
}

// Looks across recent completed check-ins for one kind, encouraging pattern:
// "When you arrive stressed and eat slowly, you leave calmer. 4 of your last 5 meals."
// Returns null until there's enough to say something honest.
export function findPattern(meals: Entry[]): string | null {
  const done = meals.filter((m) => m.emotions.length && m.feelingsAfter.length && m.eatingStyle.length).slice(0, 10);
  if (done.length < 3) return null;

  let best: { text: string; ratio: number; n: number } | null = null;
  const unsettledBefore = new Set(done.flatMap((m) => m.emotions.filter((f) => !SETTLED.has(f))));
  const styles = new Set(done.flatMap((m) => m.eatingStyle));

  for (const feeling of unsettledBefore) {
    for (const style of styles) {
      const matches = done.filter((m) => m.emotions.includes(feeling) && m.eatingStyle.includes(style));
      if (matches.length < 3) continue;
      const calmer = matches.filter((m) => settledShare(m.feelingsAfter) > settledShare(m.emotions)).length;
      const ratio = calmer / matches.length;
      if (ratio >= 0.6 && (!best || ratio > best.ratio || (ratio === best.ratio && matches.length > best.n))) {
        best = {
          ratio,
          n: matches.length,
          text: `When you arrive ${feeling} and eat ${styleLabel(style)}, you often leave calmer. ${calmer} of ${matches.length} meals like this.`,
        };
      }
    }
  }
  return best?.text ?? null;
}
