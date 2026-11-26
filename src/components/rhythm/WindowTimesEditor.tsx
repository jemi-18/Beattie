import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { DarkButton } from '@/components/checkin/CheckInParts';
import { colors } from '@/constants/colors';
import { SLOT_LABELS } from '@/data/foods';
import {
  checkWindowTimes,
  DEFAULT_WINDOW_TIMES,
  EARLIEST,
  LATEST,
  minutesLabel,
  SLOT_ORDER,
  STEP,
  type WindowTimes,
} from '@/utils/windowTimes';

// Set your own breakfast, lunch, snack and dinner times with - / + buttons (15 min steps).
// No native clock picker, so it works in Expo Go and on web too.
export function WindowTimesEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: WindowTimes;
  onSave: (times: WindowTimes) => Promise<void>;
  onCancel: () => void;
}) {
  const [times, setTimes] = useState<WindowTimes>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function shift(slot: keyof WindowTimes, delta: number) {
    setError(null);
    setTimes((t) => {
      const minutes = Math.min(LATEST, Math.max(EARLIEST, t[slot].minutes + delta));
      return { ...t, [slot]: { ...t[slot], minutes } };
    });
  }

  async function save() {
    const problem = checkWindowTimes(times);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      await onSave(times);
    } catch {
      setError('Couldn’t save your times. Please try again.');
      setSaving(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.help}>
        Pick times that fit your day. Each window lasts 45 minutes, and reminders follow these times.
      </Text>

      {SLOT_ORDER.map((slot) => {
        const w = times[slot];
        const label = SLOT_LABELS[slot];
        return (
          <View key={slot} style={styles.row}>
            <View style={styles.nameCol}>
              <Text style={[styles.name, !w.on && styles.muted]}>{label}</Text>
              {slot === 'snack' ? (
                <Switch
                  value={w.on}
                  onValueChange={(on) => {
                    setError(null);
                    setTimes((t) => ({ ...t, snack: { ...t.snack, on } }));
                  }}
                  trackColor={{ false: colors.toggleOff, true: colors.green }}
                  thumbColor={colors.surface}
                  accessibilityLabel="Afternoon snack window"
                />
              ) : null}
            </View>
            <View style={[styles.stepper, !w.on && styles.disabled]}>
              <Pressable
                onPress={() => shift(slot, -STEP)}
                disabled={!w.on}
                accessibilityRole="button"
                accessibilityLabel={`${label} 15 minutes earlier`}
                hitSlop={6}
                style={styles.stepButton}
              >
                <Ionicons name="remove" size={18} color={colors.textPrimary} />
              </Pressable>
              <Text style={styles.time} accessibilityLabel={`${label} at ${minutesLabel(w.minutes)}`}>
                {minutesLabel(w.minutes)}
              </Text>
              <Pressable
                onPress={() => shift(slot, STEP)}
                disabled={!w.on}
                accessibilityRole="button"
                accessibilityLabel={`${label} 15 minutes later`}
                hitSlop={6}
                style={styles.stepButton}
              >
                <Ionicons name="add" size={18} color={colors.textPrimary} />
              </Pressable>
            </View>
          </View>
        );
      })}

      {error ? <NoticeCard message={error} tone="error" /> : null}

      <DarkButton label="Save times" onPress={save} loading={saving} />
      <View style={styles.links}>
        <Pressable onPress={onCancel} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.link}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setError(null);
            setTimes(DEFAULT_WINDOW_TIMES);
          }}
          accessibilityRole="button"
          hitSlop={8}
        >
          <Text style={styles.link}>Reset to suggested times</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  help: { fontSize: 13, lineHeight: 18, color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  nameCol: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  name: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  muted: { color: colors.textMuted },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.segmentBg,
    borderRadius: 999,
    padding: 4,
    gap: 4,
  },
  disabled: { opacity: 0.4 },
  stepButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: { minWidth: 76, textAlign: 'center', fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  links: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { fontSize: 14, fontWeight: '600', color: colors.green, textDecorationLine: 'underline' },
});
