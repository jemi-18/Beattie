// Nudge settings, kept on the phone with expo-sqlite's key-value store.
import Storage from 'expo-sqlite/kv-store';

export interface NudgeSettings {
  windowReminders: boolean; // 10 min before each eating window
  longGapAlert: boolean; // if 4+ hrs pass without eating
  afterMealCheckIn: boolean; // 20 min after "Start eating"
  quietHours: boolean; // no nudges 10 pm to 7 am
}

export const DEFAULT_NUDGES: NudgeSettings = {
  windowReminders: true,
  longGapAlert: true,
  afterMealCheckIn: true,
  quietHours: true,
};

export const NUDGES_KEY = 'beattie.nudges.v1';

export async function getNudgeSettings(): Promise<NudgeSettings> {
  try {
    const raw = await Storage.getItem(NUDGES_KEY);
    return raw ? { ...DEFAULT_NUDGES, ...JSON.parse(raw) } : DEFAULT_NUDGES;
  } catch {
    return DEFAULT_NUDGES;
  }
}

export async function saveNudgeSettings(settings: NudgeSettings): Promise<void> {
  await Storage.setItem(NUDGES_KEY, JSON.stringify(settings));
}

// Quiet hours: 10 pm to 7 am.
export function isQuietTime(ms: number): boolean {
  const h = new Date(ms).getHours();
  return h >= 22 || h < 7;
}
