import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { NoteField } from '@/components/checkin/NoteField';
import {
  Card,
  ChipSelect,
  DarkButton,
  ScaleSelector,
  StepHeader,
  toggleIn,
} from '@/components/checkin/CheckInParts';
import { colors } from '@/constants/colors';
import { capitalize, FEELINGS_BEFORE, HUNGER_LABELS, HUNGER_SOURCES } from '@/data/checkin';
import { mealTitle } from '@/data/foods';
import { rescheduleNudges, scheduleAfterMealCheckIn } from '@/notifications/nudges';
import { updateEntry } from '@/storage/db';
import type { HungerSource } from '@/storage/types';

// Step 1 of 2: "How are you arriving to this meal?"
export default function BeforeCheckIn() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [hunger, setHunger] = useState<number | null>(null);
  const [feelings, setFeelings] = useState<string[]>([]);
  const [source, setSource] = useState<HungerSource | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nothingPicked = hunger === null && !feelings.length && !source;

  async function startEating() {
    if (!id || saving) return;
    setSaving(true);
    setError(null);
    try {
      const meal = await updateEntry(id, {
        hungerBefore: hunger,
        emotions: feelings,
        hungerSource: source,
        situation: note.trim() || null,
      });
      scheduleAfterMealCheckIn(id, meal ? mealTitle(meal) : 'your meal');
      rescheduleNudges();
      router.replace('/today');
    } catch {
      setError('Something went wrong while saving. Please try again.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <StepHeader step={1} label="Before" onBack={() => router.replace('/today')} />
        <Text style={styles.title} accessibilityRole="header">
          How are you arriving to this meal?
        </Text>

        <Card title="Hunger right now">
          <ScaleSelector
            value={hunger}
            onChange={setHunger}
            labels={HUNGER_LABELS}
            accessibilityLabel="Hunger right now, 1 to 5"
          />
        </Card>

        <Card title="What are you feeling?">
          <ChipSelect
            options={FEELINGS_BEFORE.map((f) => ({ value: f, label: capitalize(f) }))}
            selected={feelings}
            onToggle={(f) => setFeelings((list) => toggleIn(list, f))}
          />
        </Card>

        <Card title="Where is the hunger coming from?">
          <View style={styles.segment} accessibilityRole="radiogroup">
            {HUNGER_SOURCES.map((s) => {
              const on = source === s.value;
              return (
                <Pressable
                  key={s.value}
                  onPress={() => setSource(on ? null : s.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${s.label}, ${s.hint}`}
                  style={[styles.segmentItem, on && styles.segmentOn]}
                >
                  <Text style={[styles.segmentLabel, on && styles.segmentLabelOn]}>{s.label}</Text>
                  <Text style={styles.segmentHint}>{s.hint}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <NoteField value={note} onChange={setNote} placeholder="e.g. eating at my desk, after a long day" />

        {error ? <NoticeCard message={error} tone="error" /> : null}

        <DarkButton label="Start eating" onPress={startEating} loading={saving} />
        <View style={styles.reminder}>
          <Ionicons name="time-outline" size={16} color={colors.green} />
          <Text style={styles.reminderText}>
            {nothingPicked
              ? 'Skip anything you like. Logging the meal is enough.'
              : 'We’ll check back in 20 min for the after.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 14 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: colors.textPrimary, marginVertical: 4 },

  segment: { flexDirection: 'row', backgroundColor: colors.segmentBg, borderRadius: 14, padding: 4, gap: 4 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 10, gap: 2 },
  segmentOn: { backgroundColor: colors.surface },
  segmentLabel: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
  segmentLabelOn: { color: colors.textPrimary },
  segmentHint: { fontSize: 11, color: colors.textMuted },

  reminder: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  reminderText: { fontSize: 13, color: colors.green },
});
