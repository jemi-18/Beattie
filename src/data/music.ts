// "Your music": calm searches that open in the person's own music app.
// We open a search rather than one fixed playlist, so a deleted or renamed playlist
// can never break a button. No login, no keys: free Spotify accounts work too.
import { Linking, Platform } from 'react-native';

import { colors } from '@/constants/colors';

export type MusicApp = 'spotify' | 'youtube';

export const MUSIC_APPS: { value: MusicApp; label: string }[] = [
  { value: 'spotify', label: 'Spotify' },
  { value: 'youtube', label: 'YouTube Music' },
];

export interface MusicMood {
  id: string;
  title: string;
  subtitle: string;
  search: string;
  icon: string;
  tint: string;
  text: string;
}

export const MUSIC_MOODS: MusicMood[] = [
  {
    id: 'piano',
    title: 'Peaceful piano',
    subtitle: 'soft, slow keys',
    search: 'peaceful piano',
    icon: 'musical-notes-outline',
    tint: colors.yellow,
    text: colors.yellowText,
  },
  {
    id: 'nature',
    title: 'Rain & nature',
    subtitle: 'real outdoor sounds',
    search: 'rain and nature sounds',
    icon: 'rainy-outline',
    tint: colors.lavender,
    text: colors.lavenderText,
  },
  {
    id: 'lofi',
    title: 'Lo-fi chill',
    subtitle: 'gentle beats',
    search: 'lofi chill',
    icon: 'headset-outline',
    tint: colors.greenTint,
    text: colors.greenDark,
  },
  {
    id: 'breathe',
    title: 'Meditation',
    subtitle: 'guided breathing',
    search: 'guided breathing meditation',
    icon: 'leaf-outline',
    tint: colors.peach,
    text: colors.terracottaDark,
  },
];

function webUrl(app: MusicApp, search: string): string {
  const q = encodeURIComponent(search);
  return app === 'spotify'
    ? `https://open.spotify.com/search/${q}/playlists`
    : `https://music.youtube.com/search?q=${q}`;
}

// Opens the search in the app if it's installed, otherwise in the browser.
export async function openMusic(app: MusicApp, mood: MusicMood): Promise<void> {
  if (app === 'spotify' && Platform.OS !== 'web') {
    try {
      await Linking.openURL(`spotify:search:${encodeURIComponent(mood.search)}`);
      return;
    } catch {
      // Spotify app not installed: fall back to the web player below.
    }
  }
  await Linking.openURL(webUrl(app, mood.search));
}
