// Shared pieces for the before/after meal check-in screens.
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';

export function StepHeader({ step, label, onBack }: { step: 1 | 2; label: string; onBack: () => void }) {
  return (
    <View style={styles.stepWrap}>
      <View style={styles.stepRow}>
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.stepPill}>
          {step} of 2 · {label}
        </Text>
      </View>
      <View style={styles.progressRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.progressBar, styles.progressOn]} />
        <View style={[styles.progressBar, step === 2 ? styles.progressOn : null]} />
      </View>
    </View>
  );
}

export function Card({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle}>{title}</Text>
        {right}
      </View>
      {children}
    </View>
  );
}

// 1-5 scale with labels under the low, middle and high ends.
export function ScaleSelector({
  value,
  onChange,
  labels,
  accessibilityLabel,
}: {
  value: number | null;
  onChange: (v: number) => void;
  labels: { low: string; mid: string; high: string };
  accessibilityLabel: string;
}) {
  return (
    <View style={styles.scaleWrap}>
      <View style={styles.scaleRow} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
        {[1, 2, 3, 4, 5].map((n) => {
          const on = value === n;
          const filled = value !== null && n < value;
          return (
            <Pressable
              key={n}
              onPress={() => onChange(n)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${n} of 5`}
              style={[styles.scaleDot, filled && styles.scaleFilled, on && styles.scaleOn]}
            >
              <Text style={[styles.scaleText, on && styles.scaleTextOn]}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.scaleLabels}>
        <Text style={styles.scaleLabel}>{labels.low}</Text>
        <Text style={styles.scaleLabel}>{labels.mid}</Text>
        <Text style={styles.scaleLabel}>{labels.high}</Text>
      </View>
    </View>
  );
}

// Multi-select chips (feelings, how did you eat).
export function ChipSelect<T extends string>({
  options,
  selected,
  onToggle,
}: {
  options: { value: T; label: string }[];
  selected: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <View style={styles.chipRow}>
      {options.map((o) => {
        const on = selected.includes(o.value);
        return (
          <Pressable
            key={o.value}
            onPress={() => onToggle(o.value)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            style={[styles.chip, on && styles.chipOn]}
          >
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SmallChip({ label, tone }: { label: string; tone: 'lavender' | 'green' }) {
  return (
    <Text style={[styles.smallChip, tone === 'green' ? styles.smallGreen : styles.smallLavender]}>{label}</Text>
  );
}

export function DarkButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off }}
      style={({ pressed }) => [styles.darkButton, off && styles.disabled, pressed && styles.pressed]}
    >
      {loading ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.darkText}>{label}</Text>}
    </Pressable>
  );
}

export function toggleIn<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

const styles = StyleSheet.create({
  stepWrap: { gap: 12, marginTop: 8 },
  stepRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepPill: {
    backgroundColor: colors.greenTint,
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressRow: { flexDirection: 'row', gap: 6 },
  progressBar: { flex: 1, height: 4, borderRadius: 999, backgroundColor: colors.greenTrack },
  progressOn: { backgroundColor: colors.green },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },

  scaleWrap: { gap: 8 },
  scaleRow: { flexDirection: 'row', justifyContent: 'space-between' },
  scaleDot: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleFilled: { backgroundColor: colors.greenTrack },
  scaleOn: { backgroundColor: colors.green },
  scaleText: { fontSize: 16, fontWeight: '700', color: colors.greenDark },
  scaleTextOn: { color: colors.surface },
  scaleLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  scaleLabel: { fontSize: 12, color: colors.textMuted },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.green, borderColor: colors.green },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  chipTextOn: { color: colors.surface },

  smallChip: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  smallLavender: { backgroundColor: colors.lavender, color: colors.lavenderText },
  smallGreen: { backgroundColor: colors.greenTint, color: colors.greenDark },

  darkButton: {
    minHeight: 54,
    borderRadius: 999,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkText: { color: colors.surface, fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
});
