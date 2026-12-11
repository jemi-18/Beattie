import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { NoteField } from '@/components/checkin/NoteField';
import { ChipSelect, DarkButton, toggleIn } from '@/components/checkin/CheckInParts';
import { colors } from '@/constants/colors';
import { bestCoping, type CopingStat } from '@/data/insights';
import { HELP_OPTIONS, INTENSITY_LABELS, URGE_FEELINGS, type HelpOption } from '@/data/urge';
import { getEntry, listEntries, updateEntry } from '@/storage/db';
import { formatTime } from '@/utils/time';

// "What's underneath?": name the feeling, how strong, what would help.
export default function UrgeUnderneath() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loggedAt, setLoggedAt] = useState<number | null>(null);
  const [feelings, setFeelings] = useState<string[]>([]);
  const [intensity, setIntensity] = useState<number | null>(null);
  const [help, setHelp] = useState<HelpOption | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [works, setWorks] = useState<CopingStat | null>(null);

  useEffect(() => {
    if (id) getEntry(id).then((e) => setLoggedAt(e?.occurredAt ?? null));
  }, [id]);

  // What has helped this person before (last 60 days), to suggest it now.
  useEffect(() => {
    listEntries({ type: 'urge', from: Date.now() - 60 * 24 * 3600_000 })
      .then((urges) => setWorks(bestCoping(urges.filter((u) => u.id !== id))))
      .catch(() => {});
  }, [id]);

  async function save() {
    if (!id || saving) return;
    setSaving(true);
    setError(null);
    try {
      await updateEntry(id, { emotions: feelings, intensity, copingUsed: help, situation: note.trim() || null });
      if (help) router.replace({ pathname: '/urge-check/wave', params: { id, help } });
      else router.replace('/urge');
    } catch {
      setError('Something went wrong while saving. Please try again.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <Pressable
            onPress={() => router.replace('/urge')}
            accessibilityRole="button"
            accessibilityLabel="Close. The urge is already logged."
            hitSlop={10}
          >
            <Ionicons name="close" size={26} color={colors.textPrimary} />
          </Pressable>
          <Text style={styles.loggedPill}>
            Urge logged{loggedAt ? ` · ${formatTime(loggedAt)}` : ''}
          </Text>
        </View>

        <Text style={styles.title} accessibilityRole="header">
          What’s underneath?
        </Text>
        <Text style={styles.subtitle}>Pick any that fit. There’s no wrong answer.</Text>

        <View style={styles.grid}>
          {URGE_FEELINGS.map((f) => {
            const on = feelings.includes(f.value);
            return (
              <Pressable
                key={f.value}
                onPress={() => setFeelings((list) => toggleIn(list, f.value))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${f.label}, ${f.hint}`}
                style={[styles.feeling, on && styles.feelingOn]}
              >
                <View style={[styles.dot, { backgroundColor: f.dot }]} />
                <View style={styles.feelingText}>
                  <Text style={styles.feelingLabel}>{f.label}</Text>
                  <Text style={styles.feelingHint}>{f.hint}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {feelings.includes('physically_hungry') ? (
          <NoticeCard message="If your body needs fuel, a planned snack is a kind choice, not a slip." />
        ) : null}

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle}>How strong?</Text>
            {intensity ? <Text style={styles.intensityLabel}>{INTENSITY_LABELS[intensity]}</Text> : null}
          </View>
          <View style={styles.bars} accessibilityRole="radiogroup" accessibilityLabel="How strong, 1 to 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable
                key={n}
                onPress={() => setIntensity(n)}
                accessibilityRole="radio"
                accessibilityState={{ selected: intensity === n }}
                accessibilityLabel={INTENSITY_LABELS[n]}
                hitSlop={{ top: 12, bottom: 12 }}
                style={[styles.bar, intensity !== null && n <= intensity && styles.barOn]}
              />
            ))}
          </View>
        </View>

        <Text style={styles.sectionTitle}>What would help right now?</Text>
        {works ? (
          <View style={styles.worksCard}>
            <Ionicons name="sparkles-outline" size={18} color={colors.greenDark} />
            <View style={{ flex: 1 }}>
              <Text style={styles.worksTitle}>What’s worked for you</Text>
              <Text style={styles.worksText}>
                {works.label} helped {works.helped} of the {works.tried} times you tried it.
              </Text>
            </View>
            {help !== works.option ? (
              <Pressable
                onPress={() => setHelp(works.option)}
                accessibilityRole="button"
                accessibilityLabel={`Choose ${works.label}`}
                style={styles.worksButton}
              >
                <Text style={styles.worksButtonText}>Try it</Text>
              </Pressable>
            ) : (
              <Ionicons name="checkmark-circle" size={22} color={colors.green} />
            )}
          </View>
        ) : null}
        <ChipSelect
          options={HELP_OPTIONS.map((h) => ({ value: h.value, label: h.label }))}
          selected={help ? [help] : []}
          onToggle={(v) => setHelp((cur) => (cur === v ? null : v))}
        />

        <NoteField value={note} onChange={setNote} placeholder="e.g. after a stressful call" />

        {error ? <NoticeCard message={error} tone="error" /> : null}

        <DarkButton label={help ? 'Save and start timer' : 'Save'} onPress={save} loading={saving} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 14 },
  worksCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.greenTint,
    borderRadius: 16,
    padding: 12,
    marginTop: -4,
  },
  worksTitle: { fontSize: 14, fontWeight: '700', color: colors.greenDark },
  worksText: { fontSize: 13, lineHeight: 18, color: colors.greenDark },
  worksButton: { backgroundColor: colors.green, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  worksButtonText: { fontSize: 13, fontWeight: '700', color: colors.surface },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  loggedPill: {
    backgroundColor: colors.greenTint,
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  title: { fontSize: 28, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: -8 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  feeling: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 12,
  },
  feelingOn: { backgroundColor: colors.lavender, borderColor: colors.green },
  dot: { width: 10, height: 10, borderRadius: 5 },
  feelingText: { flex: 1, gap: 2 },
  feelingLabel: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  feelingHint: { fontSize: 12, color: colors.textMuted },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  intensityLabel: { fontSize: 14, fontWeight: '700', color: colors.terracotta },
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 12, borderRadius: 999, backgroundColor: colors.peachSoft },
  barOn: { backgroundColor: colors.terracotta },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginTop: 4 },
});
