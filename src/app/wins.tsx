import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState, type ComponentProps } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { useWindowTimes } from '@/hooks/useWindowTimes';
import { activeThemeId, colors } from '@/constants/colors';
import { THEMES, type ThemeId } from '@/constants/themes';
import { badgesFor, levelFor, pointsFor, REWARDS, streakDays, weekDots, type Badge } from '@/data/wins';
import { listEntries } from '@/storage/db';
import { getRewardState, unlockReward, type RewardState } from '@/storage/rewards';
import { applyTheme } from '@/storage/theme';
import type { Entry } from '@/storage/types';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function WinsScreen() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [rewards, setRewards] = useState<RewardState>({ spent: 0, unlocked: [] });
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  useWindowTimes(); // the 'On rhythm' badge uses the person's own window times

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setNow(Date.now());
      listEntries().then((rows) => active && setEntries(rows)).catch(() => active && setEntries([]));
      getRewardState().then((r) => active && setRewards(r));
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

  const earned = pointsFor(entries);
  const available = Math.max(0, earned - rewards.spent);
  const streak = streakDays(entries, now);
  const week = weekDots(entries, now);
  const { current, next, toNext, progress } = levelFor(earned);
  const badges = badgesFor(entries, streak, colors);
  const earnedCount = badges.filter((b) => b.earned).length;

  async function unlock(id: string, cost: number) {
    setNotice(null);
    setBusy(id);
    try {
      setRewards(await unlockReward(id, cost, available));
      setNotice('Unlocked! Tap “Use” to switch to it.');
    } catch {
      setNotice(`You need ${cost - available} more points for this one. Keep showing up, there’s no rush.`);
    } finally {
      setBusy(null);
    }
  }

  function chooseTheme(id: ThemeId) {
    setNotice(null);
    if (!applyTheme(id)) setNotice('Theme saved. Close and reopen Beattie to see it.');
  }

  const anyThemeOwned = THEMES.some((t) => t.rewardId && rewards.unlocked.includes(t.rewardId));

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/today'))}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={10}
          >
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text style={styles.pointsPill} accessibilityLabel={`${available} points`}>
            {available} pts
          </Text>
        </View>

        <Text style={styles.title} accessibilityRole="header">
          Your wins
        </Text>
        <Text style={styles.subtitle}>Rewards for showing up, never for eating less.</Text>

        {/* Streak */}
        <View style={styles.streakCard}>
          <View style={styles.streakTop}>
            <View>
              <Text style={styles.eyebrow}>CHECK-IN STREAK</Text>
              <Text style={styles.streakValue}>
                {streak} {streak === 1 ? 'day' : 'days'}
              </Text>
            </View>
            <Ionicons name="star-outline" size={28} color={colors.yellow} />
          </View>
          <View style={styles.weekRow} accessible accessibilityLabel={`This week: ${week.filter((d) => d.logged).length} days logged`}>
            {week.map((d, i) => (
              <View key={i} style={styles.dayCol}>
                <View style={[styles.dayDot, d.logged && styles.dayDotOn]}>
                  {d.logged ? <Ionicons name="checkmark" size={16} color={colors.greenDark} /> : null}
                </View>
                <Text style={styles.dayLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.streakNote}>Any log counts: a meal, a check-in or an urge. One rest day won’t break your streak.</Text>
        </View>

        {/* Level */}
        <View style={styles.card}>
          <View style={styles.levelTop}>
            <Text style={styles.levelTitle}>
              Level {current.level} · {current.name}
            </Text>
            {next ? <Text style={styles.levelNext}>Next: {next.name}</Text> : null}
          </View>
          <View style={styles.track}>
            <View style={[styles.trackFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <Text style={styles.muted}>
            {next ? `${toNext} pts to go. ` : 'Top level reached. '}Earn by logging, checking in and riding urges.
          </Text>
        </View>

        {/* Badges */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Badges</Text>
          <Text style={styles.muted}>
            {earnedCount} of {badges.length}
          </Text>
        </View>
        <View style={styles.badgeGrid}>
          {badges.map((b) => (
            <BadgeTile key={b.id} badge={b} />
          ))}
        </View>

        {/* Spend */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Spend your points</Text>
          {REWARDS.map((r, i) => {
            const owned = rewards.unlocked.includes(r.id);
            const affordable = available >= r.cost;
            const theme = THEMES.find((t) => t.rewardId === r.id);
            const inUse = theme?.id === activeThemeId;
            return (
              <View key={r.id} style={[styles.rewardRow, i > 0 && styles.divider]}>
                {theme ? <View style={[styles.swatch, { backgroundColor: theme.swatch }]} /> : null}
                <Text style={styles.rewardTitle}>{r.title}</Text>
                {owned && theme ? (
                  <Pressable
                    onPress={() => chooseTheme(theme.id)}
                    disabled={inUse}
                    accessibilityRole="button"
                    accessibilityLabel={inUse ? `${r.title}, in use` : `Use ${r.title}`}
                    style={[styles.costPill, styles.costOwned]}
                  >
                    <Text style={[styles.costText, styles.costTextOwned]}>{inUse ? 'In use' : 'Use'}</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => unlock(r.id, r.cost)}
                    disabled={owned || busy !== null}
                    accessibilityRole="button"
                    accessibilityLabel={owned ? `${r.title}, unlocked` : `Unlock ${r.title} for ${r.cost} points`}
                    style={[styles.costPill, owned && styles.costOwned, !owned && !affordable && styles.costLocked]}
                  >
                    {busy === r.id ? (
                      <ActivityIndicator color={colors.surface} size="small" />
                    ) : (
                      <Text style={[styles.costText, owned && styles.costTextOwned]}>
                        {owned ? 'Unlocked' : `${r.cost} pts`}
                      </Text>
                    )}
                  </Pressable>
                )}
              </View>
            );
          })}
          {anyThemeOwned ? (
            <View style={[styles.rewardRow, styles.divider]}>
              <View style={[styles.swatch, { backgroundColor: THEMES[0].swatch }]} />
              <Text style={styles.rewardTitle}>{THEMES[0].name}</Text>
              <Pressable
                onPress={() => chooseTheme('beattie')}
                disabled={activeThemeId === 'beattie'}
                accessibilityRole="button"
                style={[styles.costPill, styles.costOwned]}
              >
                <Text style={[styles.costText, styles.costTextOwned]}>
                  {activeThemeId === 'beattie' ? 'In use' : 'Use'}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {notice ? <NoticeCard message={notice} /> : null}

        <Text style={styles.footnote}>
          Points come from showing up: logging any meal, checking in, and noticing urges. An urge earns the
          same points however it went.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function BadgeTile({ badge }: { badge: Badge }) {
  return (
    <View
      style={[styles.badge, !badge.earned && styles.badgeLocked]}
      accessible
      accessibilityLabel={`${badge.title}, ${badge.detail}, ${badge.earned ? 'earned' : 'not yet'}`}
    >
      <View style={[styles.badgeIcon, { backgroundColor: badge.earned ? badge.tint : colors.segmentBg }]}>
        <Ionicons
          name={(badge.earned ? badge.icon : 'lock-closed-outline') as IconName}
          size={20}
          color={badge.earned ? colors.textPrimary : colors.textMuted}
        />
      </View>
      <Text style={[styles.badgeTitle, !badge.earned && styles.badgeTitleLocked]} numberOfLines={2}>
        {badge.title}
      </Text>
      <Text style={styles.badgeDetail} numberOfLines={2}>
        {badge.detail}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  pointsPill: {
    backgroundColor: colors.yellow,
    color: colors.yellowText,
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: -8 },
  muted: { fontSize: 13, lineHeight: 18, color: colors.textMuted },

  streakCard: { backgroundColor: colors.green, borderRadius: 22, padding: 18, gap: 14 },
  streakTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  eyebrow: { color: colors.greenTint, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  streakValue: { color: colors.surface, fontSize: 30, fontWeight: '700', marginTop: 4 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 4 },
  dayDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDotOn: { backgroundColor: colors.yellow, borderColor: colors.yellow },
  dayLabel: { fontSize: 11, color: colors.greenTint },
  streakNote: { fontSize: 12, color: colors.greenTint },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },
  levelTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  levelTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  levelNext: { fontSize: 13, fontWeight: '700', color: colors.green },
  track: { height: 8, borderRadius: 999, backgroundColor: colors.greenTrack, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 999, backgroundColor: colors.green },

  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  badge: {
    width: '31.5%',
    minWidth: 0,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  badgeLocked: { backgroundColor: colors.background },
  badgeIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  badgeTitle: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  badgeTitleLocked: { color: colors.textMuted },
  badgeDetail: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },

  rewardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 10 },
  rewardTitle: { flex: 1, fontSize: 15, color: colors.textPrimary },
  swatch: { width: 18, height: 18, borderRadius: 9 },
  costPill: {
    minWidth: 78,
    alignItems: 'center',
    backgroundColor: colors.textPrimary,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  costLocked: { opacity: 0.45 },
  costOwned: { backgroundColor: colors.greenTint },
  costText: { color: colors.surface, fontSize: 13, fontWeight: '700' },
  costTextOwned: { color: colors.greenDark },

  footnote: { fontSize: 12, lineHeight: 17, color: colors.textMuted, textAlign: 'center' },
});
