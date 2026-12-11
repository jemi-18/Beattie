// App themes people can unlock with points (see REWARDS in src/data/wins.ts).
// A theme only swaps a few colour tokens; everything else stays the same.
// The chosen theme is read once when the app starts (src/constants/colors.ts).
export type ThemeId = 'beattie' | 'olive' | 'lavender' | 'peach';

export interface AppTheme {
  id: ThemeId;
  name: string;
  rewardId: string | null; // null = free (the original)
  swatch: string;
  overrides: Partial<Record<string, string>>;
}

export const THEME_KEY = 'beattie.theme.v1';

export const THEMES: AppTheme[] = [
  { id: 'beattie', name: 'Beattie (original)', rewardId: null, swatch: '#3F5B3A', overrides: {} },
  {
    id: 'olive',
    name: 'Olive grove',
    rewardId: 'theme_olive',
    swatch: '#556B2F',
    overrides: {
      background: '#F4F2E8',
      green: '#556B2F',
      greenDark: '#3B4A20',
      greenTint: '#E4E8D5',
      greenTrack: '#ECEFE0',
      segmentBg: '#EFEDE0',
    },
  },
  {
    id: 'lavender',
    name: 'Lavender dusk',
    rewardId: 'theme_lavender',
    swatch: '#5B4B8A',
    overrides: {
      background: '#F5F2F8',
      green: '#5B4B8A',
      greenDark: '#3F3366',
      greenTint: '#E6E0F3',
      greenTrack: '#EEEAF7',
      segmentBg: '#EEEAF4',
      border: '#E3DDEC',
      divider: '#ECE7F2',
    },
  },
  {
    id: 'peach',
    name: 'Peach sunrise',
    rewardId: 'theme_peach',
    swatch: '#A4512F',
    overrides: {
      background: '#FBF3EC',
      green: '#A4512F',
      greenDark: '#7A3A20',
      greenTint: '#F6E1D6',
      greenTrack: '#F8EAE2',
      segmentBg: '#F6EADF',
    },
  },
];

export function themeById(id: string | null | undefined): AppTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
