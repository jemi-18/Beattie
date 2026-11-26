// Each person's own eating-window times, kept on the phone (one set per account).
import Storage from 'expo-sqlite/kv-store';

import {
  normalizeWindowTimes,
  setCurrentWindowTimes,
  DEFAULT_WINDOW_TIMES,
  type WindowTimes,
} from '@/utils/windowTimes';
import { scopedKey } from './activeUser';

export const WINDOWS_KEY = 'beattie.windows.v1';

export async function getWindowTimes(): Promise<WindowTimes> {
  let times = DEFAULT_WINDOW_TIMES;
  try {
    const key = await scopedKey(WINDOWS_KEY);
    const raw = key ? await Storage.getItem(key) : null;
    times = normalizeWindowTimes(raw ? JSON.parse(raw) : null);
  } catch {
    times = DEFAULT_WINDOW_TIMES;
  }
  setCurrentWindowTimes(times);
  return times;
}

export async function saveWindowTimes(times: WindowTimes): Promise<void> {
  const key = await scopedKey(WINDOWS_KEY);
  if (!key) throw new Error('Please log in first.');
  await Storage.setItem(key, JSON.stringify(times));
  setCurrentWindowTimes(times);
}
