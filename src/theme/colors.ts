// Beattie color tokens. Import from here instead of hard-coding hex values.
// Values match the design palette used on the Home page (src/theme.ts on
// feature/home-page) so both screens look the same once merged.
export const colors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  border: '#E8EAE8',
  divider: '#E8EAE8',
  borderControl: '#D3D7D4',

  textPrimary: '#26332C',
  textMuted: '#737A75',
  textOnPeach: '#875A49',

  green: '#456B5B',
  greenTint: '#E8F0EB',
  greenTrack: '#EEF3F0',
  greenDark: '#345246',

  terracotta: '#B86F55',
  terracottaDark: '#9A5841',

  peach: '#F9EAE2',
  peachMid: '#F2D6C8',
  peachSoft: '#F5E0D5',
  peachText: '#875A49',

  lavender: '#F0ECF8',
  lavenderText: '#665583',
  lavenderBar: '#E7E1F3',
  lavenderBarActive: '#B9A9DA',

  yellow: '#F8F1D9',
  yellowText: '#7A6428',

  danger: '#8A2A22',
  toggleOff: '#CFD3D0',
  segmentBg: '#F3F5F3',
} as const;

export type ColorToken = keyof typeof colors;