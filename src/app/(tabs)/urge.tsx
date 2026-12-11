import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { colors } from '@/constants/colors';
import { BUCKETS, feelingLabel, summarizeWeek, type WeekSummary } from '@/data/urge';
import { createEntry, listEntries } from '@/storage/db';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export default function UrgeScreen() {
  const router = useRouter();
  const [week, setWeek] = useState<WeekSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setBusy(false);
      setError(null);
      listEntries({ type: 'urge', from: Date.now() - WEEK_MS })
        .then((rows) => active && setWeek(summarizeWeek(rows)))
        .catch(() => active && setWeek(summarizeWeek([])));
      return () => {
        active = false;
      };
    }, [])
  );

  // Logging the moment comes first, so the urge is saved straight away.
  async function tap() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const entry = await createEntry({ type: 'urge' });
      router.push({ pathname: '/urge-check/underneath', params: { id: entry.id } });
    } catch {
      setError('Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  const max = week ? Math.max(1, ...week.counts) : 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          Urge check
        </Text>
        <Text style={styles.subtitle}>Logging the moment is the win. What comes next is still your call.</Text>

        <View style={styles.tapArea}>
          <View style={styles.ringOuter}>
            <View style={styles.ringMid}>
              <Pressable
                onPress={tap}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel="Log an urge"
                accessibilityHint="Saves the moment, then asks what's underneath"
                style={({ pressed }) => [styles.tapButton, pressed && styles.pressed]}
              >
                {busy ? (
                  <ActivityIndicator color={colors.surface} />
                ) : (
                  <>
                    <Text style={styles.tapText}>Tap</Text>
                    <Text style={styles.tapHint}>when an urge hits</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>

        {error ? <NoticeCard message={error} tone="error" /> : null}

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle}>This week</Text>
            <Text style={styles.muted}>
              {week ? `${week.total} ${week.total === 1 ? 'urge' : 'urges'} logged` : ''}
            </Text>
          </View>

          <View
            style={styles.chart}
            accessible
            accessibilityLabel={
              week
                ? `Urges by time of day: ${BUCKETS.map((b, i) => `${b} ${week.counts[i]}`).join(', ')}`
                : 'Loading'
            }
          >
            {BUCKETS.map((label, i) => {
              const count = week?.counts[i] ?? 0;
              const isPeak = week?.peak === i;
              return (
                <View key={label} style={styles.barCol}>
                  <View style={styles.barSpace}>
                    <View
                      style={[
                        styles.bar,
                        { height: Math.max(6, (count / max) * 60) },
                        isPeak && styles.barPeak,
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, isPeak && styles.barLabelPeak]}>{label}</Text>
                </View>
              );
            })}
          </View>

          {week && week.topFeelings.length ? (
            <View style={styles.topRow}>
              <Text style={styles.muted}>Top feeling</Text>
              {week.topFeelings.map((f) => (
                <Text key={f} style={styles.feelingChip}>
                  {feelingLabel(f)}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={styles.muted}>Your urges this week will show here, by time of day.</Text>
          )}
          <Pressable
            onPress={() => router.push('/insights')}
            accessibilityRole="button"
            hitSlop={8}
            style={styles.insightsLink}
          >
            <Text style={styles.insightsLinkText}>See your insights</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.green} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push('/calm-plan')}
          accessibilityRole="button"
          accessibilityLabel="My calm plan. Small things that help you, ready for hard moments"
          style={styles.calmCard}
        >
          <View style={[styles.calmIcon, { backgroundColor: colors.greenTint }]}>
            <Ionicons name="list-outline" size={22} color={colors.greenDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.calmTitle}>My calm plan</Text>
            <Text style={styles.muted}>Small things that help you, ready for hard moments</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>

        <Pressable
          onPress={() => router.push('/calm')}
          accessibilityRole="button"
          accessibilityLabel="Calm sounds. Soft piano, rain, waves and a warm hum"
          style={styles.calmCard}
        >
          <View style={styles.calmIcon}>
            <Ionicons name="musical-notes-outline" size={22} color={colors.lavenderText} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.calmTitle}>Calm sounds</Text>
            <Text style={styles.muted}>Soft piano, rain, waves and a warm hum</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>

        <Pressable
          onPress={() => router.push({ pathname: '/history', params: { type: 'urge' } })}
          accessibilityRole="button"
          accessibilityLabel="Your urges. See, edit or delete past urges"
          style={styles.calmCard}
        >
          <View style={[styles.calmIcon, { backgroundColor: colors.peach }]}>
            <Ionicons name="time-outline" size={22} color={colors.terracottaDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.calmTitle}>Your urges</Text>
            <Text style={styles.muted}>See, edit or delete past urges</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>

        <Pressable onPress={() => router.push('/support')} accessibilityRole="button" hitSlop={8} style={styles.supportLink}>
          <Ionicons name="heart-circle-outline" size={18} color={colors.terracotta} />
          <Text style={styles.supportText}>Feeling overwhelmed? Get support</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  insightsLink: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', marginTop: 4 },
  insightsLinkText: { fontSize: 14, fontWeight: '600', color: colors.green },
  calmCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
  },
  calmIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 4 },
  supportText: { fontSize: 14, fontWeight: '600', color: colors.terracotta, textDecorationLine: 'underline' },
  calmTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 12 },
  pressed: { opacity: 0.85 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary, marginTop: 8 },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted },

  tapArea: { alignItems: 'center', marginVertical: 20 },
  ringOuter: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringMid: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: colors.peachMid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tapText: { color: colors.surface, fontSize: 32, fontWeight: '700' },
  tapHint: { color: colors.surface, fontSize: 13 },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 14,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  muted: { fontSize: 13, color: colors.textMuted },

  chart: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  barCol: { flex: 1, alignItems: 'center', gap: 6 },
  barSpace: { height: 62, justifyContent: 'flex-end', width: '100%', alignItems: 'center' },
  bar: { width: '70%', borderRadius: 8, backgroundColor: colors.lavenderBar },
  barPeak: { backgroundColor: colors.lavenderBarActive },
  barLabel: { fontSize: 11, color: colors.textMuted },
  barLabelPeak: { color: colors.textPrimary, fontWeight: '700' },

  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  feelingChip: {
    backgroundColor: colors.lavender,
    color: colors.lavenderText,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
});
