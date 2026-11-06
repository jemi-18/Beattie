import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import {
  Card,
  ChipSelect,
  DarkButton,
  ScaleSelector,
  SmallChip,
  StepHeader,
  toggleIn,
} from '@/components/checkin/CheckInParts';
import { colors } from '@/constants/colors';
import {
  capitalize,
  EATING_STYLES,
  FEELINGS_AFTER,
  findPattern,
  FULLNESS_LABELS,
  moodShift,
} from '@/data/checkin';
import { cancelAfterMealCheckIn } from '@/notifications/nudges';
import { getEntry, listEntries, updateEntry } from '@/storage/db';
import type { EatingStyle, Entry } from '@/storage/types';

// Step 2 of 2: "How do you feel now?"
export default function AfterCheckIn() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [meal, setMeal] = useState<Entry | null>(null);
  const [history, setHistory] = useState<Entry[]>([]);
  const [fullness, setFullness] = useState<number | null>(null);
  const [after, setAfter] = useState<string[]>([]);
  const [styles_, setStyles] = useState<EatingStyle[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getEntry(id).then((m) => {
      setMeal(m);
      if (m) {
        setFullness(m.fullnessAfter);
        setAfter(m.feelingsAfter);
        setStyles(m.eatingStyle);
      }
    });
    listEntries({ type: 'meal', limit: 20 }).then(setHistory).catch(() => setHistory([]));
  }, [id]);

  const before = meal?.emotions ?? [];
  const shift = moodShift(before, after);

  // Include this meal's answers so the pattern reflects what was just picked.
  const pattern = useMemo(() => {
    const others = history.filter((m) => m.id !== id);
    const current = meal ? [{ ...meal, feelingsAfter: after, eatingStyle: styles_ }] : [];
    return findPattern([...current, ...others]);
  }, [history, meal, after, styles_, id]);

  async function save() {
    if (!id || saving) return;
    setSaving(true);
    setError(null);
    try {
      await updateEntry(id, { fullnessAfter: fullness, feelingsAfter: after, eatingStyle: styles_ });
      cancelAfterMealCheckIn(id);
      router.replace('/today');
    } catch {
      setError('Something went wrong while saving. Please try again.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <StepHeader step={2} label="After" onBack={() => router.replace('/today')} />
        <Text style={styles.title} accessibilityRole="header">
          How do you feel now?
        </Text>
        {meal?.note ? <Text style={styles.mealName}>{meal.note}</Text> : null}

        <Card title="Fullness">
          <ScaleSelector
            value={fullness}
            onChange={setFullness}
            labels={FULLNESS_LABELS}
            accessibilityLabel="Fullness, 1 to 5"
          />
        </Card>

        <Card
          title="Mood shift"
          right={shift ? <SmallChip label={shift} tone="green" /> : undefined}
        >
          <View style={styles.shiftRow}>
            <View style={styles.shiftCol}>
              <Text style={styles.eyebrow}>BEFORE</Text>
              <View style={styles.inline}>
                {before.length ? (
                  before.map((f) => <SmallChip key={f} label={capitalize(f)} tone="lavender" />)
                ) : (
                  <Text style={styles.muted}>Not noted</Text>
                )}
              </View>
            </View>
            <Ionicons name="arrow-forward" size={18} color={colors.textMuted} />
            <View style={styles.shiftCol}>
              <Text style={styles.eyebrow}>AFTER</Text>
              <View style={styles.inline}>
                {after.length ? (
                  after.map((f) => <SmallChip key={f} label={capitalize(f)} tone="green" />)
                ) : (
                  <Text style={styles.muted}>Pick below</Text>
                )}
              </View>
            </View>
          </View>
          <ChipSelect
            options={FEELINGS_AFTER.map((f) => ({ value: f, label: capitalize(f) }))}
            selected={after}
            onToggle={(f) => setAfter((list) => toggleIn(list, f))}
          />
        </Card>

        <Card title="How did you eat?">
          <ChipSelect
            options={EATING_STYLES}
            selected={styles_}
            onToggle={(s) => setStyles((list) => toggleIn(list, s))}
          />
        </Card>

        <View style={styles.patternCard}>
          <View style={styles.patternHeader}>
            <Ionicons name="leaf-outline" size={18} color={colors.yellowText} />
            <Text style={styles.patternTitle}>{pattern ? 'Pattern spotted' : 'Patterns, coming soon'}</Text>
          </View>
          <Text style={styles.patternText}>
            {pattern ??
              'After a few more check-ins, BEATTIE will show what tends to help you leave a meal feeling settled.'}
          </Text>
        </View>

        {error ? <NoticeCard message={error} tone="error" /> : null}

        <DarkButton label="Save meal" onPress={save} loading={saving} disabled={!meal} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 14 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: colors.textPrimary, marginTop: 4 },
  mealName: { fontSize: 15, color: colors.textMuted, marginTop: -8 },

  shiftRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  shiftCol: { flex: 1, gap: 6 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: colors.textMuted },
  inline: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  muted: { fontSize: 13, color: colors.textMuted },

  patternCard: { backgroundColor: colors.yellow, borderRadius: 20, padding: 16, gap: 6 },
  patternHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  patternTitle: { fontSize: 15, fontWeight: '700', color: colors.yellowText },
  patternText: { fontSize: 14, lineHeight: 20, color: colors.yellowText },
});
