import { StyleSheet, Text } from 'react-native';

import { colors } from '@/constants/colors';
import { TAG_LABELS } from '@/data/foods';
import type { NutritionTag } from '@/storage/types';

const TAG_COLORS: Record<NutritionTag, { bg: string; text: string }> = {
  protein: { bg: colors.greenTint, text: colors.greenDark },
  veg: { bg: colors.greenTint, text: colors.greenDark },
  fibre: { bg: colors.yellow, text: colors.yellowText },
  healthy_fat: { bg: colors.yellow, text: colors.yellowText },
  slow_energy: { bg: colors.lavender, text: colors.lavenderText },
  calcium: { bg: colors.lavender, text: colors.lavenderText },
  fruit: { bg: colors.peach, text: colors.textOnPeach },
  iron: { bg: colors.peach, text: colors.textOnPeach },
};

export function TagChip({ tag }: { tag: NutritionTag }) {
  const c = TAG_COLORS[tag];
  return <Text style={[styles.chip, { backgroundColor: c.bg, color: c.text }]}>{TAG_LABELS[tag]}</Text>;
}

const styles = StyleSheet.create({
  chip: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
});
