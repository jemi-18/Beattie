import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState, type ComponentProps } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { capitalize } from '@/data/checkin';
import { mealTitle } from '@/data/foods';
import { feelingLabel } from '@/data/urge';
import { listEntries } from '@/storage/db';
import type { Entry } from '@/storage/types';
import { dayLabel, formatTime } from '@/utils/time';

type Filter = 'all' | 'meal' | 'urge';
type IconName = ComponentProps<typeof Ionicons>['name'];

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'meal', label: 'Meals' },
  { value: 'urge', label: 'Urges' },
];

// Every meal and urge, newest first. Tap one to edit or delete it.
export default function HistoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string }>();
  const [filter, setFilter] = useState<Filter>(
    params.type === 'meal' || params.type === 'urge' ? params.type : 'all'
  );
  const [entries, setEntries] = useState<Entry[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listEntries()
        .then((rows) => active && setEntries(rows.filter((e) => e.type === 'meal' || e.type === 'urge')))
        .catch(() => active && setEntries([]));
      return () => {
        active = false;
      };
    }, [])
  );

  const shown = (entries ?? []).filter((e) => filter === 'all' || e.type === filter);
  const groups: { label: string; items: Entry[] }[] = [];
  for (const e of shown) {
    const label = dayLabel(e.occurredAt);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(e);
    else groups.push({ label, items: [e] });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/today'))}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={10}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          History
        </Text>
        <Text style={styles.subtitle}>Tap any meal or urge to change it or delete it.</Text>

        <View style={styles.segment} accessibilityRole="tablist">
          {FILTERS.map((f) => {
            const on = filter === f.value;
            return (
              <Pressable
                key={f.value}
                onPress={() => setFilter(f.value)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.segmentItem, on && styles.segmentOn]}
              >
                <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {entries === null ? (
          <ActivityIndicator color={colors.green} style={{ marginTop: 24 }} />
        ) : groups.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {filter === 'urge'
                ? 'No urges logged yet. When one comes, tap “I feel an urge”.'
                : filter === 'meal'
                  ? 'No meals logged yet.'
                  : 'Nothing logged yet. Your meals and urges will show up here.'}
            </Text>
          </View>
        ) : (
          groups.map((g) => (
            <View key={g.label} style={styles.group}>
              <Text style={styles.groupLabel}>{g.label}</Text>
              <View style={styles.card}>
                {g.items.map((e, i) => (
                  <EntryRow
                    key={e.id}
                    entry={e}
                    divider={i > 0}
                    onPress={() => router.push({ pathname: '/entry/[id]', params: { id: e.id } })}
                  />
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function EntryRow({ entry: e, divider, onPress }: { entry: Entry; divider: boolean; onPress: () => void }) {
  const isMeal = e.type === 'meal';
  const icon: IconName = isMeal ? 'restaurant-outline' : 'heart-outline';
  const title = isMeal
    ? mealTitle(e)
    : 'Urge';
  const detail = isMeal
    ? e.foods.map((f) => f.name).join(', ') || 'No foods listed'
    : e.emotions.map(feelingLabel).join(', ') || 'Feeling not named';
  const mood = isMeal && e.emotions.length ? capitalize(e.emotions[0]) : null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title} at ${formatTime(e.occurredAt)}. ${detail}. Edit`}
      style={({ pressed }) => [styles.row, divider && styles.divider, pressed && { opacity: 0.6 }]}
    >
      <View style={[styles.icon, { backgroundColor: isMeal ? colors.greenTint : colors.peach }]}>
        <Ionicons name={icon} size={18} color={isMeal ? colors.greenDark : colors.terracottaDark} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>
          {title} · {formatTime(e.occurredAt)}
        </Text>
        <Text style={styles.rowDetail} numberOfLines={1}>
          {detail}
          {mood ? ` · ${mood}` : ''}
        </Text>
        {e.situation ? (
          <Text style={styles.rowNote} numberOfLines={2}>
            “{e.situation}”
          </Text>
        ) : null}
      </View>
      <Ionicons name="create-outline" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
  back: { alignSelf: 'flex-start', marginTop: 8 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: -6 },

  segment: { flexDirection: 'row', backgroundColor: colors.segmentBg, borderRadius: 999, padding: 4 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 999 },
  segmentOn: { backgroundColor: colors.surface },
  segmentText: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  segmentTextOn: { color: colors.textPrimary },

  group: { gap: 8 },
  groupLabel: { fontSize: 13, fontWeight: '700', color: colors.textMuted, letterSpacing: 0.5 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  rowNote: { fontSize: 13, fontStyle: 'italic', color: colors.textPrimary, marginTop: 3 },
  rowDetail: { fontSize: 13, color: colors.textMuted, marginTop: 2 },

  empty: { backgroundColor: colors.surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: colors.border },
  emptyText: { fontSize: 14, lineHeight: 20, color: colors.textMuted, textAlign: 'center' },
});
