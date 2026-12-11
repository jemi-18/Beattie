// Beattie colour tokens (from the team's Hexcodes sheet).
// Use these names in components instead of raw hex values.
import Storage from 'expo-sqlite/kv-store';
import { Platform } from 'react-native';

import { THEME_KEY, themeById } from './themes';

const base = {
  background: '#F6F1E7', // Screen background (cream)
  surface: '#FFFFFF', // Cards, tab bar
  border: '#E6DECF', // Card and tab bar borders
  divider: '#EEE7D8', // Lines inside cards
  borderControl: '#D9CFBD', // Outlined chips and buttons
  textPrimary: '#2B2830', // Headings, body text, dark buttons
  textMuted: '#655F6B', // Subtitles, labels, inactive tabs
  textOnPeach: '#5A5360', // Body text on peach cards
  green: '#3F5B3A', // Primary green: selected chips, buttons, active tab text
  greenTint: '#DDE6D8', // Active tab, unselected scale buttons, "settled" chips
  greenTrack: '#E3EADF', // Progress bar tracks
  greenDark: '#2D4529', // Text on green cards
  terracotta: '#B0553A', // Urge button, strength bars
  terracottaDark: '#8A3E27', // Text and outline on the "Text 988" button
  peach: '#F5DCD0', // Urge card, crisis card
  peachMid: '#EDC4B2', // Middle ring on the Urge screen
  peachSoft: '#F0CFC0', // Empty strength bars
  lavender: '#EBE5F4', // Feeling chips, "What we noticed" card
  lavenderText: '#4D4270', // Text on lavender
  lavenderBar: '#E4DCF0', // Chart bars
  lavenderBarActive: '#B9A9DA', // Highlighted chart bar
  yellow: '#F9EFD0', // "Pattern noticed" card, piano tile
  yellowText: '#5A4A12', // Text on yellow
  danger: '#8A2A22', // Delete button
  toggleOff: '#CFC6B4', // Switch track when off
  segmentBg: '#F3EDE0', // Body, Mind, Both selector background
};

export type ColorToken = keyof typeof base;

// An unlocked theme (chosen on the Wins screen) swaps a few tokens. It's read once at
// start-up, because styles are built when the app loads; choosing a theme restarts the app.
function savedThemeId(): string | null {
  try {
    // The web preview has no synchronous SQLite, so it keeps the choice in localStorage.
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(THEME_KEY) ?? null;
    return Storage.getItemSync(THEME_KEY);
  } catch {
    return null;
  }
}

export const activeThemeId = themeById(savedThemeId()).id;
export const colors: Record<ColorToken, string> = { ...base, ...themeById(activeThemeId).overrides };
