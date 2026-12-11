import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import logo from '../../../assets/images/beattie-logo.png';

import { colors } from '@/constants/colors';
import { mealTitle } from '@/data/foods';
import { getCurrentUser, type User } from '@/storage/auth';
import { listEntries } from '@/storage/db';
import type { Entry } from '@/storage/types';
import { nudgesOn, rescheduleNudges } from '@/notifications/nudges';
import { useWindowTimes } from '@/hooks/useWindowTimes';
import { LONG_GAP_MS, nextWindow, windowsForDay, type EatWindow } from '@/utils/rhythm';
import {
  formatDuration,
  formatLongDate,
  formatTime,
  formatTimeRange,
  greeting,
  startOfDay,
} from '@/utils/time';


export default function TodayScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [meals, setMeals] = useState<Entry[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [nudging, setNudging] = useState(false);
  const [times] = useWindowTimes();

  // Reload whenever the tab comes back into view (e.g. after logging a meal).
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setNow(Date.now());
      getCurrentUser().then((u) => active && setUser(u)).catch(() => {});
      listEntries({ type: 'meal', from: startOfDay() })
        .then((rows) => active && setMeals(rows))
        .catch(() => active && setMeals([]));
      nudgesOn().then((on) => active && setNudging(on));
      rescheduleNudges();
      return () => {
        active = false;
      };
    }, [])
  );

  const lastMeal = meals[0] ?? null; // listEntries is newest first
  const upcoming = nextWindow(windowsForDay(meals, now, times));
  const name = user?.displayName;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Image source={logo} style={styles.logo} resizeMode="contain" accessibilityLabel="beattie" />
          <View style={styles.headerIcons}>
            <Pressable
              onPress={() => router.push('/wins')}
              accessibilityRole="button"
              accessibilityLabel="Your wins"
              hitSlop={10}
            >
              <Ionicons name="star-outline" size={24} color={colors.textPrimary} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/rhythm')}
              accessibilityRole="button"
              accessibilityLabel="Nudges"
              hitSlop={10}
            >
              <Ionicons name="notifications-outline" size={24} color={colors.textPrimary} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/settings')}
              accessibilityRole="button"
              accessibilityLabel="Settings"
              hitSlop={10}
            >
              <Ionicons name="person-circle-outline" size={26} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <Text style={styles.greeting} accessibilityRole="header">
          {greeting(new Date(now))}
          {name ? `, ${name}` : ''}
        </Text>
        <Text style={styles.date}>{formatLongDate(new Date(now))}</Text>

        <EatWindowCard next={upcoming} lastAteAt={lastMeal?.occurredAt ?? null} nudging={nudging} now={now} onLog={() => router.push('/log')} />

        {/* Urge card */}
        <View style={styles.urgeCard}>
          <Text style={styles.urgeTitle}>Feeling an urge?</Text>
          <Text style={styles.urgeText}>One tap. Name what’s underneath. No judgment.</Text>
          <Pressable
            onPress={() => router.push('/urge')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.urgeButton, pressed && styles.pressed]}
          >
            <Ionicons name="heart-outline" size={18} color={colors.surface} />
            <Text style={styles.urgeButtonText}>I feel an urge</Text>
          </Pressable>
        </View>

        {/* Insights */}
        <Pressable
          onPress={() => router.push('/insights')}
          accessibilityRole="button"
          accessibilityLabel="Your insights. Patterns from your logs"
          style={({ pressed }) => [styles.insightsCard, pressed && styles.pressed]}
        >
          <View style={styles.insightsIcon}>
            <Ionicons name="sparkles-outline" size={20} color={colors.greenDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.insightsTitle}>Your insights</Text>
            <Text style={styles.insightsText}>When urges show up, what helps, how meals feel</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>

        {/* Today's meals */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Today</Text>
          <Pressable
            onPress={() => (meals.length ? router.push({ pathname: '/history', params: { type: 'meal' } }) : router.push('/log'))}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text style={styles.sectionLink}>{meals.length ? 'See all' : 'Log a meal'}</Text>
          </Pressable>
        </View>

        {meals.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyTitle}>Nothing logged yet today</Text>
            <Text style={styles.emptyText}>Log your first meal whenever you’re ready. There’s no rush.</Text>
          </View>
        ) : (
          meals.slice(0, 3).map((meal) => <MealCard key={meal.id} meal={meal} />)
        )}

        {/* Nutrition */}
        <View style={styles.nutritionCard}>
          <View style={styles.nutritionHeader}>
            <Ionicons name="leaf-outline" size={18} color={colors.yellowText} />
            <Text style={styles.nutritionTitle}>Nutrition, quietly handled</Text>
          </View>
          <Text style={styles.nutritionText}>
            After a few meals, BEATTIE will gently point out things like protein, fibre or iron. You’ll
            never see a number to chase.
          </Text>
        </View>

        {/* Temporary until Settings exists */}
      </ScrollView>
    </SafeAreaView>
  );
}

function EatWindowCard({
  next,
  lastAteAt,
  nudging,
  now,
  onLog,
}: {
  next: EatWindow | null;
  lastAteAt: number | null;
  nudging: boolean;
  now: number;
  onLog: () => void;
}) {
  let heading: string;
  let detail: string;
  let progress = 0;
  const lastAte = lastAteAt ? `  ·  last ate ${formatTime(lastAteAt)}` : '';

  if (next && next.status === 'open') {
    heading = `${next.name} window is open`;
    detail = `until ${formatTime(next.end)}${lastAte}`;
    progress = 1;
  } else if (next) {
    heading = `${next.name} in ${formatDuration(next.start - now)}`;
    detail = `${formatTimeRange(next.start, next.end)}${lastAte}`;
    const from = lastAteAt ?? startOfDay(new Date(now));
    progress = Math.min(1, Math.max(0, (now - from) / Math.max(1, next.start - from)));
  } else if (lastAteAt && now - lastAteAt >= LONG_GAP_MS) {
    heading = `${formatDuration(now - lastAteAt)} since you ate`;
    detail = 'A small snack counts. Even a handful is a win.';
    progress = 1;
  } else {
    heading = 'That’s today’s windows';
    detail = 'Rest well. Your rhythm picks up again tomorrow.';
    progress = 1;
  }

  return (
    <Pressable onPress={onLog} accessibilityRole="button" style={styles.windowCard}>
      <View style={styles.windowTop}>
        <Text style={styles.windowEyebrow}>NEXT EAT WINDOW</Text>
        <Text style={styles.nudgePill}>{nudging ? 'Nudge on' : 'Nudge off'}</Text>
      </View>
      <Text style={styles.windowHeading}>{heading}</Text>
      <Text style={styles.windowDetail}>{detail}</Text>
      <View style={styles.track} accessibilityLabel={`${Math.round(progress * 100)} percent of the way to your next window`}>
        <View style={[styles.trackFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
    </Pressable>
  );
}

function MealCard({ meal }: { meal: Entry }) {
  const router = useRouter();
  const needsAfter = meal.fullnessAfter === null && meal.feelingsAfter.length === 0;
  const before = meal.emotions.slice(0, 2);
  const after = meal.feelingsAfter.slice(0, 2);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => router.push({ pathname: '/entry/[id]', params: { id: meal.id } })}
        accessibilityRole="button"
        accessibilityHint="Edit or delete this meal"
        style={styles.mealTop}
      >
        <View style={styles.mealInfo}>
          <Text style={styles.mealMeta}>
            {mealTitle(meal)} ·{' '}
            {formatTime(meal.occurredAt)}
          </Text>
          <Text style={styles.mealName}>{meal.note || 'Meal'}</Text>
          {meal.situation ? <Text style={styles.mealNote}>“{meal.situation}”</Text> : null}
        </View>
        {meal.fullnessAfter !== null ? (
          <Text style={styles.fullnessPill}>Fullness {meal.fullnessAfter}</Text>
        ) : (
          <Ionicons name="create-outline" size={18} color={colors.textMuted} accessibilityLabel="Edit" />
        )}
      </Pressable>

      {before.length || after.length ? (
        <View style={styles.chips}>
          {before.map((f) => (
            <Text key={`b-${f}`} style={styles.feelingChip}>
              {f}
            </Text>
          ))}
          {before.length && after.length ? (
            <Ionicons name="arrow-forward" size={14} color={colors.textMuted} />
          ) : null}
          {after.map((f) => (
            <Text key={`a-${f}`} style={styles.afterChip}>
              {f}
            </Text>
          ))}
        </View>
      ) : null}

      {needsAfter ? (
        <Pressable
          onPress={() => router.push({ pathname: '/check-in/after', params: { id: meal.id } })}
          accessibilityRole="button"
          style={styles.checkBack}
        >
          <Text style={styles.checkBackText}>How did it land? Check in</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.green} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  pressed: { opacity: 0.85 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  logo: { width: 96, height: 35 },
  headerIcons: { flexDirection: 'row', gap: 18 },

  greeting: { fontSize: 28, fontWeight: '700', color: colors.textPrimary, marginTop: 4 },
  date: { fontSize: 15, color: colors.textMuted, marginTop: -12 },

  windowCard: { backgroundColor: colors.green, borderRadius: 22, padding: 18, gap: 6 },
  windowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  windowEyebrow: { color: colors.greenTint, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  nudgePill: {
    color: colors.surface,
    backgroundColor: colors.greenDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  windowHeading: { color: colors.surface, fontSize: 28, fontWeight: '700' },
  windowDetail: { color: colors.greenTint, fontSize: 14 },
  track: { height: 8, borderRadius: 999, backgroundColor: colors.greenDark, marginTop: 8, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 999, backgroundColor: colors.yellow },

  mealNote: { fontSize: 13, fontStyle: 'italic', color: colors.textMuted, marginTop: 2 },
  insightsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
  },
  insightsIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightsTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  insightsText: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  urgeCard: { backgroundColor: colors.peach, borderRadius: 22, padding: 20, alignItems: 'center', gap: 8 },
  urgeTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  urgeText: { fontSize: 14, color: colors.textOnPeach, textAlign: 'center' },
  urgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.terracotta,
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 13,
    marginTop: 6,
  },
  urgeButtonText: { color: colors.surface, fontSize: 16, fontWeight: '700' },

  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  sectionLink: { fontSize: 14, fontWeight: '600', color: colors.textMuted },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 10,
    marginTop: -6,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  emptyText: { fontSize: 14, lineHeight: 20, color: colors.textMuted },

  mealTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  mealInfo: { flex: 1, gap: 3 },
  mealMeta: { fontSize: 13, color: colors.textMuted },
  mealName: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  fullnessPill: {
    backgroundColor: colors.greenTint,
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  afterChip: {
    backgroundColor: colors.greenTint,
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    textTransform: 'capitalize',
  },
  checkBack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: 10,
  },
  checkBackText: { fontSize: 14, fontWeight: '700', color: colors.green },
  feelingChip: {
    backgroundColor: colors.lavender,
    color: colors.lavenderText,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    textTransform: 'capitalize',
  },

  nutritionCard: { backgroundColor: colors.yellow, borderRadius: 20, padding: 16, gap: 6 },
  nutritionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nutritionTitle: { fontSize: 15, fontWeight: '700', color: colors.yellowText },
  nutritionText: { fontSize: 14, lineHeight: 20, color: colors.yellowText },

});
