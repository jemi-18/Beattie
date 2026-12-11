// Saving the app theme and restarting so it takes effect (colours are read at start-up).
import Storage from 'expo-sqlite/kv-store';
import { DevSettings, Platform } from 'react-native';

import { THEME_KEY, type ThemeId } from '@/constants/themes';

// Returns true if the app is restarting now; false if the person needs to reopen it.
export function applyTheme(id: ThemeId): boolean {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(THEME_KEY, id);
    else Storage.setItemSync(THEME_KEY, id);
  } catch {
    return false;
  }
  if (Platform.OS === 'web') {
    window.location.reload();
    return true;
  }
  if (__DEV__) {
    DevSettings.reload();
    return true;
  }
  return false; // a release build without a reload helper: reopen to apply
}

// Back to the original look next time the app opens (used on log out).
export function resetTheme(): void {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.removeItem(THEME_KEY);
    else Storage.removeItemSync(THEME_KEY);
  } catch {
    // best-effort
  }
}
