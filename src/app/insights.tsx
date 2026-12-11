import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { capitalize } from '@/data/checkin';
import {
  copingStats,
  insightNotes,
  mealInsights,
  PERIODS,
  periodStart,
  urgeInsights,
  type Period,
} from '@/data/insights';
import { BUCKETS } from '@/data/urge';
import { listEntries } from '@/storage/db';
import type { Entry } from '@/storage/types';

// Patterns from your own logs: when urges show up, what's underneath, what helps,
// and how meals leave you feeling. Descriptions only, never a score.
export default function InsightsScreen() {
  const router = useRouter();
  const [period, setPeriod] = useState<Period>('week');
  const [entries, setEntries] = useState<Entry[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listEntries({ from: periodStart('month') })
        .then((rows) => active && setEntries(rows))
        .catch(() => active && setEntries([]));
      return () => {
        active = false;
      };
    }, [])
  );

  if (!entries) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  const from = periodStart(period);
  const inPeriod = entries.filter((e) => e.occurredAt >= from);
  const urges = inPeriod.filter((e) => e.type === 'urge');
  const meals = inPeriod.filter((e) => e.type === 'meal');
  const u = urgeInsights(urges);
  const m = mealInsights(meals);
  const coping = copingStats(urges);
  const notes = insightNotes(urges, meals);
  const maxBucket = Math.max(1, ...u.counts);
  const handled = u.outcomes.passed + u.outcomes.eased;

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
          Insights
        </Text>
        <Text style={styles.subtitle}>Patterns from your own logs. No scores, just things worth noticing.</Text>

        <View style={styles.segment} accessibilityRole="tablist">
          {PERIODS.map((p) => {
            const on = period === p.value;
            return (
              <Pressable
                key={p.value}
                onPress={() => setPeriod(p.value)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.segmentItem, on && styles.segmentOn]}
              >
                <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{p.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* At a glance */}
        <View style={styles.statRow}>
          <Stat value={meals.length} label={meals.length === 1 ? 'meal logged' : 'meals logged'} />
          <Stat value={urges.length} label={urges.length === 1 ? 'urge noticed' : 'urges noticed'} />
          <Stat value={m.checkedIn} label={m.checkedIn === 1 ? 'full check-in' : 'full check-ins'} />
        </View>

        {/* Notes */}
        <View style={[styles.card, styles.notesCard]}>
          <View style={styles.cardTop}>
            <Ionicons name="sparkles-outline" size={18} color={colors.greenDark} />
            <Text style={[styles.cardTitle, { color: colors.greenDark }]}>What we noticed</Text>
          </View>
          {notes.length ? (
            notes.map((n) => (
              <View key={n} style={styles.noteRow}>
                <View style={styles.noteDot} />
                <Text style={styles.noteText}>{n}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noteText}>
              Keep logging meals and urges. After a few days, gentle patterns will start to show up here.
            </Text>
          )}
        </View>

        {/* When urges show up */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>When urges show up</Text>
          {u.total ? (
            <>
              <View
                style={styles.chart}
                accessible
                accessibilityLabel={`Urges by time of day: ${BUCKETS.map((b, i) => `${b} ${u.counts[i]}`).join(', ')}`}
              >
                {BUCKETS.map((label, i) => {
                  const isPeak = u.peak === i;
                  return (
                    <View key={label} style={styles.barCol}>
                      <Text style={styles.barCount}>{u.counts[i] || ''}</Text>
                      <View style={styles.barSpace}>
                        <View
                          style={[styles.bar, { height: Math.max(6, (u.counts[i] / maxBucket) * 80) }, isPeak && styles.barPeak]}
                        />
                      </View>
                      <Text style={[styles.barLabel, isPeak && styles.barLabelPeak]}>{label}</Text>
                    </View>
                  );
                })}
              </View>
              {u.topFeelings.length ? (
                <View style={styles.chipRow}>
                  <Text style={styles.muted}>Most often underneath:</Text>
                  {u.topFeelings.map((f) => (
                    <Text key={f.value} style={styles.feelingChip}>
                      {f.label} · {f.count}
                    </Text>
                  ))}
                </View>
              ) : null}
            </>
          ) : (
            <Text style={styles.muted}>No urges logged in this time. That’s okay either way.</Text>
          )}
        </View>

        {/* How urges went */}
        {u.total ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>After you paused</Text>
            <View style={styles.stack} accessible accessibilityLabel={`${handled} of ${u.total} urges passed or eased`}>
              {u.outcomes.passed ? <View style={[styles.stackPart, { flex: u.outcomes.passed, backgroundColor: colors.green }]} /> : null}
              {u.outcomes.eased ? <View style={[styles.stackPart, { flex: u.outcomes.eased, backgroundColor: colors.greenTrack }]} /> : null}
              {u.outcomes.ate ? <View style={[styles.stackPart, { flex: u.outcomes.ate, backgroundColor: colors.peach }]} /> : null}
              {u.outcomes.open ? <View style={[styles.stackPart, { flex: u.outcomes.open, backgroundColor: colors.segmentBg }]} /> : null}
            </View>
            <View style={styles.legend}>
              <Legend color={colors.green} label={`Passed · ${u.outcomes.passed}`} />
              <Legend color={colors.greenTrack} label={`Eased · ${u.outcomes.eased}`} />
              <Legend color={colors.peach} label={`Ate, and that’s okay · ${u.outcomes.ate}`} />
              {u.outcomes.open ? <Legend color={colors.segmentBg} label={`Not answered · ${u.outcomes.open}`} /> : null}
            </View>
          </View>
        ) : null}

        {/* What helps */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>What helps you</Text>
          {coping.length ? (
            coping.map((c, i) => (
              <View key={c.option} style={[styles.helpRow, i > 0 && styles.divider]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.helpName}>{c.label}</Text>
                  <View style={styles.helpTrack}>
                    <View style={[styles.helpFill, { width: `${Math.round((c.helped / c.tried) * 100)}%` }]} />
                  </View>
                </View>
                <Text style={styles.helpCount}>
                  helped {c.helped} of {c.tried}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.muted}>
              When you pick something to try during an urge and say how it went, you’ll see what helps you most.
            </Text>
          )}
        </View>

        {/* Meals and mood */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Meals and mood</Text>
          {m.checkedIn ? (
            <>
              <View style={styles.shiftRow}>
                <Shift label="Felt more settled" value={m.shifts.Lifted} tint={colors.greenTint} ink={colors.greenDark} />
                <Shift label="About the same" value={m.shifts.Steady} tint={colors.segmentBg} ink={colors.textPrimary} />
                <Shift label="Felt less settled" value={m.shifts.Shifted} tint={colors.peach} ink={colors.terracottaDark} />
              </View>
              {m.topBefore || m.topAfter ? (
                <Text style={styles.muted}>
                  Most often before: {m.topBefore ? capitalize(m.topBefore) : '—'} · after:{' '}
                  {m.topAfter ? capitalize(m.topAfter) : '—'}
                </Text>
              ) : null}
            </>
          ) : (
            <Text style={styles.muted}>Check in before and after a meal to see how meals leave you feeling.</Text>
          )}
          {m.sources.body + m.sources.mind + m.sources.both ? (
            <Text style={styles.muted}>
              Hunger came from: body {m.sources.body} · mind {m.sources.mind} · both {m.sources.both}
            </Text>
          ) : null}
        </View>

        <Text style={styles.footnote}>
          Insights are worked out on your phone from your own logs. They’re for noticing, not judging.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

function Shift({ label, value, tint, ink }: { label: string; value: number; tint: string; ink: string }) {
  return (
    <View style={[styles.shift, { backgroundColor: tint }]}>
      <Text style={[styles.shiftValue, { color: ink }]}>{value}</Text>
      <Text style={[styles.shiftLabel, { color: ink }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
  back: { alignSelf: 'flex-start', marginTop: 8 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted, marginTop: -6 },
  muted: { fontSize: 13, lineHeight: 18, color: colors.textMuted },

  segment: { flexDirection: 'row', backgroundColor: colors.segmentBg, borderRadius: 999, padding: 4 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 999 },
  segmentOn: { backgroundColor: colors.surface },
  segmentText: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  segmentTextOn: { color: colors.textPrimary },

  statRow: { flexDirection: 'row', gap: 10 },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  statValue: { fontSize: 26, fontWeight: '700', color: colors.textPrimary },
  statLabel: { fontSize: 12, color: colors.textMuted },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },

  notesCard: { backgroundColor: colors.greenTint, borderColor: colors.greenTint },
  noteRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  noteDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green, marginTop: 8 },
  noteText: { flex: 1, fontSize: 15, lineHeight: 21, color: colors.greenDark },

  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barCount: { fontSize: 12, fontWeight: '600', color: colors.textMuted, height: 16 },
  barSpace: { height: 80, justifyContent: 'flex-end' },
  bar: { width: 28, borderRadius: 8, backgroundColor: colors.lavenderBar },
  barPeak: { backgroundColor: colors.lavenderBarActive },
  barLabel: { fontSize: 12, color: colors.textMuted },
  barLabelPeak: { color: colors.lavenderText, fontWeight: '700' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  feelingChip: {
    backgroundColor: colors.lavender,
    color: colors.lavenderText,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },

  stack: { flexDirection: 'row', height: 14, borderRadius: 999, overflow: 'hidden', gap: 2 },
  stackPart: { height: '100%' },
  legend: { gap: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 13, color: colors.textPrimary },

  helpRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  helpName: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: 6 },
  helpTrack: { height: 8, borderRadius: 999, backgroundColor: colors.greenTrack, overflow: 'hidden' },
  helpFill: { height: '100%', borderRadius: 999, backgroundColor: colors.green },
  helpCount: { fontSize: 13, color: colors.textMuted, minWidth: 84, textAlign: 'right' },

  shiftRow: { flexDirection: 'row', gap: 8 },
  shift: { flex: 1, borderRadius: 14, padding: 10, gap: 2 },
  shiftValue: { fontSize: 22, fontWeight: '700' },
  shiftLabel: { fontSize: 12, lineHeight: 16 },

  footnote: { fontSize: 12, lineHeight: 17, color: colors.textMuted, textAlign: 'center' },
});
