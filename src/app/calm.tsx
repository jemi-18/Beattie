import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CalmSoundTiles } from '@/components/calm/CalmSoundTiles';
import { useCalmPlayer } from '@/components/calm/useCalmPlayer';
import { colors } from '@/constants/colors';
import { MUSIC_APPS, MUSIC_MOODS, openMusic, type MusicApp, type MusicMood } from '@/data/music';
import { getMusicApp, saveMusicApp } from '@/storage/musicApp';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TIMER_OPTIONS = [0, 5, 10, 20]; // minutes; 0 = keep playing

// Calm sounds: soft piano, rain, waves and a warm hum, with an optional fade-out timer.
export default function CalmScreen() {
  const router = useRouter();
  const { currentId, toggle, fadeOut, stop } = useCalmPlayer();
  const [minutes, setMinutes] = useState(10);
  const [musicApp, setMusicApp] = useState<MusicApp>('spotify');

  useEffect(() => {
    getMusicApp().then(setMusicApp);
  }, []);

  function chooseApp(app: MusicApp) {
    setMusicApp(app);
    saveMusicApp(app);
  }

  async function play(mood: MusicMood) {
    stop(); // don't play two things at once
    await openMusic(musicApp, mood).catch(() => {});
  }

  // Fade out after the chosen time while something is playing.
  useEffect(() => {
    if (!currentId || minutes === 0) return;
    const t = setTimeout(() => fadeOut(6), minutes * 60_000);
    return () => clearTimeout(t);
  }, [currentId, minutes, fadeOut]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/urge'))}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={10}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>

        <Text style={styles.title} accessibilityRole="header">
          Calm sounds
        </Text>
        <Text style={styles.subtitle}>
          Something soft to sit with. Tap a sound to play, tap again to pause.
        </Text>

        <CalmSoundTiles currentId={currentId} onToggle={toggle} />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Fade out after</Text>
          <View style={styles.timerRow} accessibilityRole="radiogroup">
            {TIMER_OPTIONS.map((m) => {
              const on = minutes === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMinutes(m)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={[styles.timerChip, on && styles.timerChipOn]}
                >
                  <Text style={[styles.timerText, on && styles.timerTextOn]}>{m === 0 ? 'Keep playing' : `${m} min`}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Your music: opens Spotify or YouTube Music */}
        <View style={styles.card}>
          <View style={styles.musicTop}>
            <Text style={styles.cardTitle}>Your music</Text>
            <Ionicons name="open-outline" size={16} color={colors.textMuted} />
          </View>
          <Text style={styles.musicHelp}>Opens calm playlists in your music app. Free accounts work too.</Text>

          <View style={styles.segment} accessibilityRole="radiogroup" accessibilityLabel="Open music in">
            {MUSIC_APPS.map((a) => {
              const on = musicApp === a.value;
              return (
                <Pressable
                  key={a.value}
                  onPress={() => chooseApp(a.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={[styles.segmentItem, on && styles.segmentOn]}
                >
                  <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{a.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.moodGrid}>
            {MUSIC_MOODS.map((m) => (
              <Pressable
                key={m.id}
                onPress={() => play(m)}
                accessibilityRole="link"
                accessibilityLabel={`${m.title}. Opens in ${musicApp === 'spotify' ? 'Spotify' : 'YouTube Music'}`}
                style={({ pressed }) => [styles.mood, { backgroundColor: m.tint }, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name={m.icon as IconName} size={20} color={m.text} />
                <Text style={[styles.moodTitle, { color: m.text }]} numberOfLines={1}>
                  {m.title}
                </Text>
                <Text style={[styles.moodSub, { color: m.text }]} numberOfLines={1}>
                  {m.subtitle}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.musicNote}>Beattie doesn’t connect to your account or see what you play.</Text>
        </View>

        <View style={styles.tipCard}>
          <Ionicons name="leaf-outline" size={18} color={colors.greenDark} />
          <Text style={styles.tipText}>
            Try breathing with the waves: in as one rolls up, out as it slips away.
          </Text>
        </View>

        <Text style={styles.footnote}>The sounds above were made for BEATTIE and play right on your phone, even offline.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
  back: { alignSelf: 'flex-start', marginTop: 8 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted, marginTop: -6 },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  timerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timerChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.borderControl,
  },
  timerChipOn: { backgroundColor: colors.green, borderColor: colors.green },
  timerText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  timerTextOn: { color: colors.surface },

  musicTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  musicHelp: { fontSize: 13, lineHeight: 18, color: colors.textMuted, marginTop: -6 },
  segment: { flexDirection: 'row', backgroundColor: colors.segmentBg, borderRadius: 999, padding: 4 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 999 },
  segmentOn: { backgroundColor: colors.surface },
  segmentText: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  segmentTextOn: { color: colors.textPrimary },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  mood: { width: '48.5%', borderRadius: 16, padding: 12, gap: 4 },
  moodTitle: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  moodSub: { fontSize: 12, opacity: 0.85 },
  musicNote: { fontSize: 12, color: colors.textMuted },
  tipCard: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    backgroundColor: colors.greenTint,
    borderRadius: 16,
    padding: 14,
  },
  tipText: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.greenDark },
  footnote: { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
