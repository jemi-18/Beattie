// Beattie color tokens. Import from here instead of hard-coding hex values.
export const colors = {
  background: '#F6F1E7',
  surface: '#FFFFFF',
  border: '#E6DECF',
  divider: '#EEE7D8',
  borderControl: '#D9CFBD',

  textPrimary: '#2B2830',
  textMuted: '#655F6B',
  textOnPeach: '#5A5360',

  green: '#3F5B3A',
  greenTint: '#DDE6D8',
  greenTrack: '#E3EADF',
  greenDark: '#2D4529',

  terracotta: '#B0553A',
  terracottaDark: '#8A3E27',

  peach: '#F5DCD0',
  peachMid: '#EDC4B2',
  peachSoft: '#F0CFC0',

  lavender: '#EBE5F4',
  lavenderText: '#4D4270',
  lavenderBar: '#E4DCF0',
  lavenderBarActive: '#B9A9DA',

  yellow: '#F9EFD0',
  yellowText: '#5A4A12',

  danger: '#8A2A22',
  toggleOff: '#CFC6B4',
  segmentBg: '#F3EDE0',
} as const;

export type ColorToken = keyof typeof colors;