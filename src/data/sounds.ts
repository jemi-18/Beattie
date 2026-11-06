// Calm sounds. All four tracks were generated for BEATTIE with code
// (see scripts/make_sounds.py), so they're original and free to use.
import gentleRain from '../../assets/sounds/gentle-rain.m4a';
import oceanWaves from '../../assets/sounds/ocean-waves.m4a';
import softPiano from '../../assets/sounds/soft-piano.m4a';
import warmHum from '../../assets/sounds/warm-hum.m4a';

import { colors } from '@/constants/colors';

export interface CalmSound {
  id: string;
  title: string;
  subtitle: string;
  icon: string; // Ionicons name
  tint: string;
  text: string;
  source: number;
}

export const CALM_SOUNDS: CalmSound[] = [
  { id: 'piano', title: 'Soft piano', subtitle: 'slow, gentle chords', icon: 'musical-notes-outline', tint: colors.yellow, text: colors.yellowText, source: softPiano },
  { id: 'rain', title: 'Gentle rain', subtitle: 'steady and soft', icon: 'rainy-outline', tint: colors.lavender, text: colors.lavenderText, source: gentleRain },
  { id: 'ocean', title: 'Ocean waves', subtitle: 'about 8 s per wave', icon: 'water-outline', tint: colors.greenTint, text: colors.greenDark, source: oceanWaves },
  { id: 'hum', title: 'Warm hum', subtitle: 'swells with your breath', icon: 'pulse-outline', tint: colors.peach, text: colors.textOnPeach, source: warmHum },
];
