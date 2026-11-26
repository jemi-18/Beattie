// Whether the intro screens have been seen on this phone (shown once, before Welcome).
import Storage from 'expo-sqlite/kv-store';

const KEY = 'beattie.onboarded.v1';

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    return (await Storage.getItem(KEY)) === 'yes';
  } catch {
    return true; // if storage fails, don't trap people in the intro
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    await Storage.setItem(KEY, 'yes');
  } catch {
    // best-effort
  }
}
