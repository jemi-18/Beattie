import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { WindowTimesEditor } from '@/components/rhythm/WindowTimesEditor';
import { colors } from '@/constants/colors';
import {
  cancelAllNudges,
  ensureNotificationPermission,
  hasPermission,
  rescheduleNudges,
  sendTestNudge,
} from '@/notifications/nudges';
import { useWindowTimes } from '@/hooks/useWindowTimes';
import { listEntries } from '@/storage/db';
import { DEFAULT_NUDGES, getNudgeSettings, saveNudgeSettings, type NudgeSettings } from '@/storage/settings';
import type { Entry } from '@/storage/types';
import { saveWindowTimes } from '@/storage/windows';
import {
  DEFAULT_GAP_MS,
  gapRangeLabel,
  learnedGapMs,
  nextWindow,
  RING_TITLES,
  ringStatus,
  windowsForDay,
  type EatWindow,
  type WindowStatus,
} from '@/utils/rhythm';
import { formatDuration, formatTime, startOfDay } from '@/utils/time';

const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;

const NUDGE_ROWS: { key: keyof NudgeSettings; title: string; hint: string }[] = [
  { key: 'windowReminders', title: 'Eat-window reminders', hint: '10 min before each window' },
  { key: 'longGapAlert', title: 'Long-gap alert', hint: 'if 4+ hrs pass without eating' },
  { key: 'afterMealCheckIn', title: 'After-meal check-in', hint: '20 min after you start eating' },
  { key: 'urgeHeadsUp', title: 'Urge heads-up', hint: '15 min before urges usually show up' },
  { key: 'weeklyReflection', title: 'Weekly reflection', hint: 'Sunday evening, a look at your week' },
  { key: 'quietHours', title: 'Quiet hours', hint: '10 pm to 7 am, no nudges' },
];

const STATUS_LOOK: Record<WindowStatus, { label: string; bg: string; text: string }> = {
  eaten: { label: 'Eaten', bg: colors.greenTint, text: colors.greenDark },
  open: { label: 'Open now', bg: colors.peach, text: colors.terracottaDark },
  up_next: { label: 'Up next', bg: colors.peach, text: colors.terracottaDark },
  planned: { label: 'Planned', bg: colors.segmentBg, text: colors.textMuted },
  passed: { label: 'Passed', bg: colors.segmentBg, text: colors.textMuted },
};

export default function RhythmScreen() {
  const [now, setNow] = useState(() => Date.now());
  const [today, setToday] = useState<Entry[]>([]);
  const [gap, setGap] = useState(DEFAULT_GAP_MS);
  const [learned, setLearned] = useState(false);
  const [lastAteAt, setLastAteAt] = useState<number | null>(null);
  const [settings, setSettings] = useState<NudgeSettings>(DEFAULT_NUDGES);
  const [allowed, setAllowed] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [times, setTimes] = useWindowTimes();
  const [editing, setEditing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const t = Date.now();
      setNow(t);
      setNotice(null);
      setEditing(false);
      listEntries({ type: 'meal', from: t - TWO_WEEKS_MS }).then((meals) => {
        if (!active) return;
        const g = learnedGapMs(meals);
        setGap(g);
        setLearned(g !== DEFAULT_GAP_MS);
        setLastAteAt(meals[0]?.occurredAt ?? null);
        setToday(meals.filter((m) => m.occurredAt >= startOfDay(new Date(t))));
      });
      getNudgeSettings().then((s) => active && setSettings(s));
      hasPermission().then((p) => active && setAllowed(p));
      const tick = setInterval(() => setNow(Date.now()), 60_000);
      return () => {
        active = false;
        clearInterval(tick);
      };
    }, [])
  );

  const windows = windowsForDay(today, now, times);
  const next = nextWindow(windows);
  const status = ringStatus(lastAteAt, gap, now);
  const since = lastAteAt ? now - lastAteAt : 0;
  const progress = lastAteAt ? Math.min(1, since / gap) : 0;

  async function toggle(key: keyof NudgeSettings, value: boolean) {
    setNotice(null);
    const nextSettings = { ...settings, [key]: value };
    if (value && key !== 'quietHours') {
      const ok = await ensureNotificationPermission();
      setAllowed(ok);
      if (!ok) {
        setNotice(
          Platform.OS === 'web'
            ? 'Nudges work in the phone app, not in the web preview.'
            : 'Notifications are off for this app. You can turn them on in your phone’s settings.'
        );
      }
    }
    setSettings(nextSettings);
    await saveNudgeSettings(nextSettings);
    const anyOn =
      nextSettings.windowReminders ||
      nextSettings.longGapAlert ||
      nextSettings.afterMealCheckIn ||
      nextSettings.urgeHeadsUp ||
      nextSettings.weeklyReflection;
    if (anyOn) await rescheduleNudges();
    else await cancelAllNudges();
  }

  async function test() {
    const ok = await sendTestNudge();
    setAllowed(ok);
    setNotice(
      ok
        ? 'A sample nudge will arrive in about 10 seconds. You can leave the app to see it.'
        : Platform.OS === 'web'
          ? 'Nudges work in the phone app, not in the web preview.'
          : 'Notifications are off for this app. You can turn them on in your phone’s settings.'
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          Your rhythm
        </Text>
        <Text style={styles.subtitle}>Built from your logs and hunger check-ins.</Text>

        {/* Time since eating */}
        <View style={[styles.card, styles.ringCard]}>
          <Ring progress={progress} label={lastAteAt ? formatDuration(since) : '—'} caption="since eating" />
          <View style={styles.ringText}>
            <Text style={styles.ringTitle}>{RING_TITLES[status]}</Text>
            <Text style={styles.ringBody}>
              {lastAteAt === null
                ? 'Log a meal and your rhythm will start to take shape.'
                : learned
                  ? `Your body seems happiest eating every ${gapRangeLabel(gap)}. Nudges are gentle and always optional.`
                  : `Many people feel steady eating every ${gapRangeLabel(gap)}. As you log, this learns your own rhythm.`}
            </Text>
            {next ? (
              <Text style={styles.nextPill}>
                {next.status === 'open' ? `${next.name} open now` : `${next.name} opens ${formatTime(next.start)}`}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Today's windows */}
        <View style={styles.card}>
          <View style={styles.windowsHeader}>
            <Text style={styles.cardTitle}>{editing ? 'Your eating windows' : 'Today’s windows'}</Text>
            {!editing ? (
              <Pressable
                onPress={() => {
                  setNotice(null);
                  setEditing(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Edit window times"
                hitSlop={8}
                style={styles.editLink}
              >
                <Ionicons name="time-outline" size={16} color={colors.green} />
                <Text style={styles.editText}>Edit times</Text>
              </Pressable>
            ) : null}
          </View>
          {editing ? (
            <WindowTimesEditor
              initial={times}
              onCancel={() => setEditing(false)}
              onSave={async (next) => {
                await saveWindowTimes(next);
                setTimes(next);
                setEditing(false);
                setNotice('Saved. Your windows and reminders now follow these times.');
                await rescheduleNudges();
              }}
            />
          ) : (
            windows.map((w, i) => <WindowRow key={w.slot} window={w} divider={i > 0} />)
          )}
        </View>

        {/* Nudges */}
        <View style={styles.card}>
          <View style={styles.nudgeHeader}>
            <Ionicons name="notifications-outline" size={18} color={colors.textPrimary} />
            <Text style={styles.cardTitle}>Nudges</Text>
          </View>
          {NUDGE_ROWS.map((row, i) => (
            <View key={row.key} style={[styles.nudgeRow, i > 0 && styles.divider]}>
              <View style={styles.nudgeText}>
                <Text style={styles.nudgeTitle}>{row.title}</Text>
                <Text style={styles.nudgeHint}>{row.hint}</Text>
              </View>
              <Switch
                value={settings[row.key]}
                onValueChange={(v) => toggle(row.key, v)}
                trackColor={{ false: colors.toggleOff, true: colors.green }}
                thumbColor={colors.surface}
                accessibilityLabel={row.title}
              />
            </View>
          ))}
          {!allowed && Platform.OS !== 'web' ? (
            <Text style={styles.warn}>Notifications are off for this app, so nudges can’t appear yet.</Text>
          ) : null}
          <Pressable onPress={test} accessibilityRole="button" style={styles.testLink} hitSlop={8}>
            <Text style={styles.testText}>Send a sample nudge</Text>
          </Pressable>
        </View>

        {notice ? <NoticeCard message={notice} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

// Dotted ring that fills as time since eating grows.
function Ring({ progress, label, caption }: { progress: number; label: string; caption: string }) {
  const DOTS = 28;
  const SIZE = 124;
  const R = 54;
  const filled = Math.round(progress * DOTS);
  return (
    <View
      style={{ width: SIZE, height: SIZE }}
      accessible
      accessibilityLabel={`${label} ${caption}`}
    >
      {Array.from({ length: DOTS }, (_, i) => {
        const angle = (i / DOTS) * 2 * Math.PI - Math.PI / 2;
        return (
          <View
            key={i}
            style={[
              styles.ringDot,
              {
                left: SIZE / 2 + R * Math.cos(angle) - 5,
                top: SIZE / 2 + R * Math.sin(angle) - 5,
                backgroundColor: i < filled ? colors.green : colors.greenTrack,
              },
            ]}
          />
        );
      })}
      <View style={styles.ringCenter}>
        <Text style={styles.ringValue}>{label}</Text>
        <Text style={styles.ringCaption}>{caption}</Text>
      </View>
    </View>
  );
}

function WindowRow({ window: w, divider }: { window: EatWindow; divider: boolean }) {
  const look = STATUS_LOOK[w.status];
  const active = w.status === 'open' || w.status === 'up_next';
  return (
    <View style={[styles.windowRow, divider && styles.divider]}>
      <Text style={styles.windowTime}>{formatTime(w.eatenAt ?? w.start)}</Text>
      {w.status === 'eaten' ? (
        <Ionicons name="checkmark-circle" size={24} color={colors.green} />
      ) : (
        <View style={[styles.windowDot, active && styles.windowDotActive]} />
      )}
      <Text style={[styles.windowName, (w.status === 'planned' || w.status === 'passed') && styles.windowNameMuted]}>
        {w.status === 'eaten' ? w.name : `${w.name} window`}
      </Text>
      <Text style={[styles.statusPill, { backgroundColor: look.bg, color: look.text }]}>{look.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary, marginTop: 8 },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: -8 },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },

  ringCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  ringDot: { position: 'absolute', width: 10, height: 10, borderRadius: 5 },
  ringCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  ringValue: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  ringCaption: { fontSize: 11, color: colors.textMuted },
  ringText: { flex: 1, gap: 6 },
  ringTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  ringBody: { fontSize: 13, lineHeight: 18, color: colors.textMuted },
  nextPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.peach,
    color: colors.terracottaDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },

  windowsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  editLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editText: { fontSize: 14, fontWeight: '600', color: colors.green },
  windowRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  windowTime: { width: 68, fontSize: 13, color: colors.textMuted },
  windowDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: colors.borderControl },
  windowDotActive: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  windowName: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  windowNameMuted: { color: colors.textMuted, fontWeight: '500' },
  statusPill: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },

  nudgeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  nudgeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  nudgeText: { flex: 1, gap: 2 },
  nudgeTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  nudgeHint: { fontSize: 12, color: colors.textMuted },
  warn: { fontSize: 13, color: colors.terracottaDark, marginTop: 4 },
  testLink: { alignSelf: 'flex-start', paddingTop: 10 },
  testText: { fontSize: 14, fontWeight: '600', color: colors.green, textDecorationLine: 'underline' },
});
