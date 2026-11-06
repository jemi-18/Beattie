import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { CalmSoundTiles } from '@/components/calm/CalmSoundTiles';
import { useCalmPlayer } from '@/components/calm/useCalmPlayer';
import { TrustedContactCard } from '@/components/settings/TrustedContactCard';
import { DarkButton } from '@/components/checkin/CheckInParts';
import { colors } from '@/constants/colors';
import { HELP_OPTIONS, TIMER_MS, type HelpOption } from '@/data/urge';
import { cancelUrgeTimerDone, scheduleUrgeTimerDone } from '@/notifications/nudges';
import { updateEntry } from '@/storage/db';
import type { Helped, UrgeOutcome } from '@/storage/types';

const BREATH_MS = 4000; // 4 s in, 4 s out

type Result = 'passed' | 'eased' | 'ate';
const RESULTS: { value: Result; label: string; outcome: UrgeOutcome | null; helped: Helped | null }[] = [
  { value: 'passed', label: 'The urge passed', outcome: 'resisted', helped: 'yes' },
  { value: 'eased', label: 'It eased a little', outcome: null, helped: 'somewhat' },
  { value: 'ate', label: 'I ate, and that’s okay', outcome: 'acted', helped: null },
];

function mmss(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, '0')}`;
}

// Ten-minute timer after an urge, with a breathing circle.
export default function WaveTimer() {
  const router = useRouter();
  const { id, help } = useLocalSearchParams<{ id: string; help: HelpOption }>();
  const option = HELP_OPTIONS.find((h) => h.value === help) ?? HELP_OPTIONS[0];

  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const [finished, setFinished] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scale] = useState(() => new Animated.Value(0.7));

  const remaining = TIMER_MS - (now - startedAt);
  const calm = useCalmPlayer();
  const { fadeOut } = calm;
  const breathingIn = Math.floor((now - startedAt) / BREATH_MS) % 2 === 0;

  // A phone reminder in case they leave the app during the 10 minutes.
  useEffect(() => {
    if (!id) return;
    scheduleUrgeTimerDone(id);
  }, [id]);

  // When the timer ends, let any calm sound drift away.
  useEffect(() => {
    if (finished) fadeOut(3);
  }, [finished, fadeOut]);

  // Tick every half second until done.
  useEffect(() => {
    if (finished) return;
    const t = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current - startedAt >= TIMER_MS) setFinished(true);
    }, 500);
    return () => clearInterval(t);
  }, [finished, startedAt]);

  // Breathing circle: grow for 4 s, shrink for 4 s.
  useEffect(() => {
    if (finished) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1, duration: BREATH_MS, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.7, duration: BREATH_MS, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [finished, scale]);

  async function save() {
    const chosen = RESULTS.find((r) => r.value === result);
    if (!id || !chosen || saving) return;
    setSaving(true);
    setError(null);
    try {
      await updateEntry(id, { outcome: chosen.outcome, copingHelped: chosen.helped });
      cancelUrgeTimerDone(id);
      router.replace('/urge');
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
            accessibilityLabel="Close"
            hitSlop={10}
          >
            <Ionicons name="close" size={26} color={colors.textPrimary} />
          </Pressable>
          <Text style={styles.pill}>{option.timerTitle}</Text>
        </View>

        {!finished ? (
          <>
            <Text style={styles.title} accessibilityRole="header">
              {option.timerTitle}
            </Text>
            <Text style={styles.subtitle}>{option.timerText}</Text>

            <View style={styles.circleArea}>
              <Animated.View style={[styles.breath, { transform: [{ scale }] }]} />
              <View style={styles.circleCenter} pointerEvents="none">
                <Text style={styles.time} accessibilityLabel={`${mmss(remaining)} left`}>
                  {mmss(remaining)}
                </Text>
                <Text style={styles.breathText}>{breathingIn ? 'Breathe in' : 'Breathe out'}</Text>
              </View>
            </View>

            <View style={styles.soundBox}>
              <Text style={styles.soundLabel}>Add a calm sound (optional)</Text>
              <CalmSoundTiles compact currentId={calm.currentId} onToggle={calm.toggle} />
            </View>

            {option.value === 'text_someone' ? <TrustedContactCard mode="reach" /> : null}

            {option.value === 'planned_snack' ? (
              <DarkButton label="Log my snack" onPress={() => router.replace('/log')} />
            ) : null}

            <Pressable
              onPress={() => setFinished(true)}
              accessibilityRole="button"
              style={styles.doneLink}
              hitSlop={8}
            >
              <Text style={styles.doneText}>I’m ready to check in</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.title} accessibilityRole="header">
              How did it go?
            </Text>
            <Text style={styles.subtitle}>Every answer is okay. Noticing the urge was the win.</Text>

            <View style={styles.results}>
              {RESULTS.map((r) => {
                const on = result === r.value;
                return (
                  <Pressable
                    key={r.value}
                    onPress={() => setResult(r.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    style={[styles.result, on && styles.resultOn]}
                  >
                    <Text style={[styles.resultText, on && styles.resultTextOn]}>{r.label}</Text>
                    {on ? <Ionicons name="checkmark-circle" size={22} color={colors.green} /> : null}
                  </Pressable>
                );
              })}
            </View>

            {error ? <NoticeCard message={error} tone="error" /> : null}
            <DarkButton label="Save" onPress={save} disabled={!result} loading={saving} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  soundBox: { gap: 8, alignItems: 'center' },
  soundLabel: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 24, gap: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  pill: {
    backgroundColor: colors.peach,
    color: colors.terracottaDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  title: { fontSize: 28, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.textMuted, marginTop: -6 },

  circleArea: { height: 300, alignItems: 'center', justifyContent: 'center', marginVertical: 12 },
  breath: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: colors.greenTint },
  circleCenter: { alignItems: 'center', gap: 6 },
  time: { fontSize: 44, fontWeight: '700', color: colors.greenDark },
  breathText: { fontSize: 16, color: colors.green, fontWeight: '600' },

  doneLink: { alignSelf: 'center', paddingVertical: 8 },
  doneText: { fontSize: 15, fontWeight: '600', color: colors.textMuted, textDecorationLine: 'underline' },

  results: { gap: 10 },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
  },
  resultOn: { borderColor: colors.green, backgroundColor: colors.greenTint },
  resultText: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  resultTextOn: { color: colors.greenDark },
});
