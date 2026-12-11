// Nudge settings, kept on the phone with expo-sqlite's key-value store, one set per account.
import Storage from 'expo-sqlite/kv-store';

import { scopedKey } from './activeUser';

export interface NudgeSettings {
  windowReminders: boolean; // 10 min before each eating window
  longGapAlert: boolean; // if 4+ hrs pass without eating
  afterMealCheckIn: boolean; // 20 min after "Start eating"
  quietHours: boolean; // no nudges 10 pm to 7 am
  urgeHeadsUp: boolean; // 15 min before urges usually show up
  weeklyReflection: boolean; // Sunday evening: a look back at the week
}

export const DEFAULT_NUDGES: NudgeSettings = {
  windowReminders: true,
  longGapAlert: true,
  afterMealCheckIn: true,
  quietHours: true,
  urgeHeadsUp: true,
  weeklyReflection: true,
};

export const NUDGES_KEY = 'beattie.nudges.v1';

export async function getNudgeSettings(): Promise<NudgeSettings> {
  try {
    const key = await scopedKey(NUDGES_KEY);
    if (!key) return DEFAULT_NUDGES;
    const raw = await Storage.getItem(key);
    return raw ? { ...DEFAULT_NUDGES, ...JSON.parse(raw) } : DEFAULT_NUDGES;
  } catch {
    return DEFAULT_NUDGES;
  }
}

export async function saveNudgeSettings(settings: NudgeSettings): Promise<void> {
  const key = await scopedKey(NUDGES_KEY);
  if (!key) throw new Error('Please log in first.');
  await Storage.setItem(key, JSON.stringify(settings));
}

// Quiet hours: 10 pm to 7 am.
export function isQuietTime(ms: number): boolean {
  const h = new Date(ms).getHours();
  return h >= 22 || h < 7;
}
