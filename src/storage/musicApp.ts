// Which music app "Your music" opens (Spotify or YouTube Music), remembered on this phone.
import Storage from 'expo-sqlite/kv-store';

import type { MusicApp } from '@/data/music';

const KEY = 'beattie.musicApp.v1';

export async function getMusicApp(): Promise<MusicApp> {
  try {
    return (await Storage.getItem(KEY)) === 'youtube' ? 'youtube' : 'spotify';
  } catch {
    return 'spotify';
  }
}

export async function saveMusicApp(app: MusicApp): Promise<void> {
  try {
    await Storage.setItem(KEY, app);
  } catch {
    // a convenience only
  }
}
