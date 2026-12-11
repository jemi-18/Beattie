import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { Card, ChipSelect, DarkButton, ScaleSelector, toggleIn } from '@/components/checkin/CheckInParts';
import { NoteField } from '@/components/checkin/NoteField';
import { colors } from '@/constants/colors';
import {
  capitalize,
  EATING_STYLES,
  FEELINGS_AFTER,
  FEELINGS_BEFORE,
  FULLNESS_LABELS,
  HUNGER_LABELS,
  HUNGER_SOURCES,
} from '@/data/checkin';
import { searchFoods, SLOT_LABELS } from '@/data/foods';
import { HELP_OPTIONS, resultFor, URGE_FEELINGS, URGE_RESULTS, type HelpOption, type UrgeResult } from '@/data/urge';
import { cancelAfterMealCheckIn, cancelUrgeTimerDone, rescheduleNudges } from '@/notifications/nudges';
import { deleteEntry, getEntry, updateEntry } from '@/storage/db';
import type { EatingStyle, Entry, HungerSource, MealFood, MealSlot } from '@/storage/types';
import { dayLabel, formatTime } from '@/utils/time';

const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'snack', 'dinner'];
const STEP_MS = 15 * 60_000;
const INTENSITY_SCALE = { low: 'Light', mid: 'Medium', high: 'Very strong' };

// Edit or delete one meal or urge.
export default function EntryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [entry, setEntry] = useState<Entry | null | undefined>(undefined);
  const [draft, setDraft] = useState<Entry | null>(null);
  const [result, setResult] = useState<UrgeResult | null>(null);
  const [query, setQuery] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getEntry(id)
      .then((e) => {
        setEntry(e);
        setDraft(e);
        if (e) setResult(resultFor(e));
      })
      .catch(() => setEntry(null));
  }, [id]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/today'));

  if (entry === undefined || (entry && !draft)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  if (!entry || !draft) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <BackButton onPress={goBack} />
          <Text style={styles.title}>Not found</Text>
          <Text style={styles.subtitle}>This log may have been deleted.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isMeal = draft.type === 'meal';
  const set = (patch: Partial<Entry>) => {
    setError(null);
    setDraft((d) => (d ? { ...d, ...patch } : d));
  };

  function addFood(food: MealFood) {
    if (draft!.foods.some((f) => f.id === food.id)) return;
    set({ foods: [...draft!.foods, food] });
    setQuery('');
  }

  async function save() {
    if (!draft) return;
    if (isMeal && draft.foods.length === 0) {
      setError('Add at least one food, or delete this meal instead.');
      return;
    }
    if (draft.occurredAt > Date.now() + 60_000) {
      setError('The time can’t be in the future.');
      return;
    }
    setBusy('save');
    try {
      const chosen = URGE_RESULTS.find((r) => r.value === result);
      const { id: entryId, createdAt, ...rest } = draft;
      void createdAt;
      await updateEntry(entryId, {
        ...rest,
        situation: draft.situation?.trim() || null,
        // The meal's title on Today is the list of foods, so keep it in step.
        ...(isMeal ? { note: draft.foods.map((f) => f.name).join(', ') } : {}),
        ...(isMeal ? {} : { outcome: chosen?.outcome ?? null, copingHelped: chosen?.helped ?? null }),
      });
      rescheduleNudges();
      goBack();
    } catch {
      setError('Couldn’t save your changes. Please try again.');
      setBusy(null);
    }
  }

  async function remove() {
    setBusy('delete');
    try {
      await deleteEntry(entry!.id);
      cancelAfterMealCheckIn(entry!.id).catch(() => {});
      cancelUrgeTimerDone(entry!.id).catch(() => {});
      rescheduleNudges();
      goBack();
    } catch {
      setError('Couldn’t delete this log. Please try again.');
      setBusy(null);
    }
  }

  const results = query.trim() ? searchFoods(query, draft.mealSlot ?? 'lunch', 5) : [];
  const custom = query.trim();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <BackButton onPress={goBack} />
        <Text style={styles.title} accessibilityRole="header">
          {isMeal ? 'Edit meal' : 'Edit urge'}
        </Text>
        <Text style={styles.subtitle}>Change anything, or delete it. Your points update on their own.</Text>

        {/* When */}
        <Card title="When">
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>
              {dayLabel(draft.occurredAt)} · {formatTime(draft.occurredAt)}
            </Text>
            <View style={styles.stepper}>
              <StepButton
                icon="remove"
                label="15 minutes earlier"
                onPress={() => set({ occurredAt: draft.occurredAt - STEP_MS })}
              />
              <StepButton
                icon="add"
                label="15 minutes later"
                onPress={() => set({ occurredAt: draft.occurredAt + STEP_MS })}
              />
            </View>
          </View>
        </Card>

        {isMeal ? (
          <>
            <Card title="Which meal">
              <ChipSelect
                options={SLOTS.map((s) => ({ value: s, label: SLOT_LABELS[s] }))}
                selected={draft.mealSlot ? [draft.mealSlot] : []}
                onToggle={(s) => set({ mealSlot: s, mealLabel: null })}
              />
            </Card>

            <Card title="What you ate">
              <View style={styles.foodList}>
                {draft.foods.map((f) => (
                  <View key={f.id} style={styles.foodChip}>
                    <Text style={styles.foodText}>{f.name}</Text>
                    <Pressable
                      onPress={() => set({ foods: draft.foods.filter((x) => x.id !== f.id) })}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${f.name}`}
                      hitSlop={8}
                    >
                      <Ionicons name="close" size={16} color={colors.greenDark} />
                    </Pressable>
                  </View>
                ))}
              </View>
              <View style={styles.search}>
                <Ionicons name="search" size={16} color={colors.textMuted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Add a food"
                  placeholderTextColor={colors.textMuted}
                  style={styles.searchInput}
                  accessibilityLabel="Add a food"
                />
              </View>
              {results.map((f) => (
                <Pressable
                  key={f.id}
                  onPress={() => addFood({ id: f.id, name: f.name, tags: f.tags })}
                  accessibilityRole="button"
                  accessibilityLabel={`Add ${f.name}`}
                  style={styles.resultRow}
                >
                  <Text style={styles.resultText}>{f.name}</Text>
                  <Ionicons name="add-circle-outline" size={20} color={colors.green} />
                </Pressable>
              ))}
              {custom && !results.some((f) => f.name.toLowerCase() === custom.toLowerCase()) ? (
                <Pressable
                  onPress={() => addFood({ id: `custom:${custom.toLowerCase()}`, name: custom, tags: [] })}
                  accessibilityRole="button"
                  style={styles.resultRow}
                >
                  <Text style={styles.resultText}>Add “{custom}”</Text>
                  <Ionicons name="add-circle-outline" size={20} color={colors.green} />
                </Pressable>
              ) : null}
            </Card>

            <Card title="Hunger before">
              <ScaleSelector
                value={draft.hungerBefore}
                onChange={(v) => set({ hungerBefore: v })}
                labels={HUNGER_LABELS}
                accessibilityLabel="Hunger before"
              />
            </Card>

            <Card title="Feelings before">
              <ChipSelect
                options={FEELINGS_BEFORE.map((f) => ({ value: f, label: capitalize(f) }))}
                selected={draft.emotions}
                onToggle={(f) => set({ emotions: toggleIn(draft.emotions, f) })}
              />
            </Card>

            <Card title="Where the hunger came from">
              <ChipSelect<HungerSource>
                options={HUNGER_SOURCES.map((s) => ({ value: s.value, label: s.label }))}
                selected={draft.hungerSource ? [draft.hungerSource] : []}
                onToggle={(s) => set({ hungerSource: draft.hungerSource === s ? null : s })}
              />
            </Card>

            <Card title="Fullness after">
              <ScaleSelector
                value={draft.fullnessAfter}
                onChange={(v) => set({ fullnessAfter: v })}
                labels={FULLNESS_LABELS}
                accessibilityLabel="Fullness after"
              />
            </Card>

            <Card title="Feelings after">
              <ChipSelect
                options={FEELINGS_AFTER.map((f) => ({ value: f, label: capitalize(f) }))}
                selected={draft.feelingsAfter}
                onToggle={(f) => set({ feelingsAfter: toggleIn(draft.feelingsAfter, f) })}
              />
            </Card>

            <Card title="How you ate">
              <ChipSelect<EatingStyle>
                options={EATING_STYLES}
                selected={draft.eatingStyle}
                onToggle={(s) => set({ eatingStyle: toggleIn(draft.eatingStyle, s) })}
              />
            </Card>
          </>
        ) : (
          <>
            <Card title="What was underneath">
              <ChipSelect
                options={URGE_FEELINGS.map((f) => ({ value: f.value, label: f.label }))}
                selected={draft.emotions}
                onToggle={(f) => set({ emotions: toggleIn(draft.emotions, f) })}
              />
            </Card>

            <Card title="How strong">
              <ScaleSelector
                value={draft.intensity}
                onChange={(v) => set({ intensity: v })}
                labels={INTENSITY_SCALE}
                accessibilityLabel="How strong"
              />
            </Card>

            <Card title="What you tried">
              <ChipSelect<HelpOption>
                options={HELP_OPTIONS.map((h) => ({ value: h.value, label: h.label }))}
                selected={draft.copingUsed ? [draft.copingUsed as HelpOption] : []}
                onToggle={(h) => set({ copingUsed: draft.copingUsed === h ? null : h })}
              />
            </Card>

            <Card title="How it went">
              <ChipSelect<UrgeResult>
                options={URGE_RESULTS.map((r) => ({ value: r.value, label: r.label }))}
                selected={result ? [result] : []}
                onToggle={(r) => {
                  setError(null);
                  setResult(result === r ? null : r);
                }}
              />
            </Card>
          </>
        )}

        <NoteField value={draft.situation ?? ''} onChange={(t) => set({ situation: t })} />

        {error ? <NoticeCard message={error} tone="error" /> : null}

        <DarkButton label="Save changes" onPress={save} loading={busy === 'save'} disabled={busy !== null} />

        {confirming ? (
          <View style={styles.confirmCard} accessibilityLiveRegion="polite">
            <Text style={styles.confirmTitle}>Delete this {isMeal ? 'meal' : 'urge'}?</Text>
            <Text style={styles.confirmBody}>It will be removed from your history and points. This can’t be undone.</Text>
            <View style={styles.confirmRow}>
              <Pressable onPress={() => setConfirming(false)} accessibilityRole="button" style={styles.keepButton}>
                <Text style={styles.keepText}>Keep it</Text>
              </Pressable>
              <Pressable
                onPress={remove}
                disabled={busy !== null}
                accessibilityRole="button"
                style={styles.deleteButton}
              >
                {busy === 'delete' ? (
                  <ActivityIndicator color={colors.surface} />
                ) : (
                  <Text style={styles.deleteText}>Yes, delete</Text>
                )}
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={() => setConfirming(true)}
            accessibilityRole="button"
            style={styles.deleteLink}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
            <Text style={styles.deleteLinkText}>Delete this {isMeal ? 'meal' : 'urge'}</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} style={styles.back}>
      <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
    </Pressable>
  );
}

function StepButton({
  icon,
  label,
  onPress,
}: {
  icon: 'add' | 'remove';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={styles.stepButton}>
      <Ionicons name={icon} size={18} color={colors.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 40, gap: 14 },
  back: { alignSelf: 'flex-start', marginTop: 8 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted, marginTop: -6 },

  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  timeText: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, flexShrink: 1 },
  stepper: { flexDirection: 'row', gap: 6, backgroundColor: colors.segmentBg, borderRadius: 999, padding: 4 },
  stepButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  foodList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  foodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.greenTint,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  foodText: { fontSize: 14, fontWeight: '600', color: colors.greenDark },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.borderControl,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginTop: 10,
  },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: 10, fontSize: 15, color: colors.textPrimary },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  resultText: { fontSize: 15, color: colors.textPrimary },

  deleteLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 6 },
  deleteLinkText: { fontSize: 15, fontWeight: '600', color: colors.danger },
  confirmCard: {
    backgroundColor: colors.peachSoft,
    borderColor: colors.danger,
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  confirmTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  confirmBody: { fontSize: 14, lineHeight: 20, color: colors.textPrimary },
  confirmRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  keepButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    backgroundColor: colors.surface,
  },
  keepText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  deleteButton: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 999, backgroundColor: colors.danger },
  deleteText: { fontSize: 14, fontWeight: '700', color: colors.surface },
});
