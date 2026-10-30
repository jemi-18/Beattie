import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs, { type MainTab } from '../components/BottomTabs';
import { colors, radius } from '../theme';

const MUSIC = [
  {
    id: 'rain',
    label: 'Rain',
    icon: 'rainy-outline',
    bg: colors.lavender,
    fg: colors.lavenderText,
  },
  {
    id: 'ocean',
    label: 'Ocean waves',
    icon: 'water-outline',
    bg: colors.greenTint,
    fg: colors.green,
  },
  {
    id: 'piano',
    label: 'Soft piano',
    icon: 'musical-notes-outline',
    bg: colors.yellow,
    fg: colors.yellowText,
  },
  {
    id: 'breathing',
    label: 'Breathing',
    icon: 'ellipse-outline',
    bg: colors.peach,
    fg: colors.peachText,
  },
  {
    id: 'forest',
    label: 'Forest',
    icon: 'leaf-outline',
    bg: colors.greenTint,
    fg: colors.green,
  },
] as const;

export type HomeActionRoute = 'Support' | 'Urge' | 'LogBefore';

interface LastEntry {
  time: string;
  label: string;
}

interface HomeScreenProps {
  lastEntry?: LastEntry | null;
  entriesError?: string | null;
  selectedTab: MainTab;
  onNavigate: (route: HomeActionRoute) => void;
  onSelectTab: (tab: MainTab) => void;
}

function greeting(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function Chip({
  label,
  tone = 'feeling',
}: {
  label: string;
  tone?: 'feeling' | 'settled';
}) {
  const isGreen = tone === 'settled';
  return (
    <View
      style={[
        styles.chip,
        { backgroundColor: isGreen ? colors.greenTint : colors.lavender },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: isGreen ? colors.green : colors.lavenderText },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export default function HomeScreen({
  lastEntry = null,
  entriesError = null,
  selectedTab,
  onNavigate,
  onSelectTab,
}: HomeScreenProps) {
  const now = new Date();
  const dateText = now.toLocaleDateString('en-CA', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={styles.wordmark}>beattie</Text>
          <Pressable
            style={styles.helpButton}
            accessibilityRole="button"
            accessibilityLabel="Help and support"
            onPress={() => onNavigate('Support')}
          >
            <Ionicons name="heart-outline" size={20} color={colors.green} />
            <Text style={styles.helpText}>Help</Text>
          </Pressable>
        </View>

        <View>
          <Text style={styles.greeting}>{greeting(now)}</Text>
          <Text style={styles.date}>{dateText}</Text>
        </View>

        <View style={styles.urgeCard}>
          <Text style={styles.urgeTitle}>Feeling an urge?</Text>
          <Text style={styles.urgeSub}>
            One tap. Name what&apos;s underneath. No judgment.
          </Text>
          <Pressable
            style={styles.urgeButton}
            accessibilityRole="button"
            onPress={() => onNavigate('Urge')}
          >
            <Text style={styles.urgeButtonText}>I feel an urge</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.diaryTop}>
            <View style={styles.diaryText}>
              <Text style={styles.cardTitle}>Food diary</Text>
              <Text style={styles.cardSub}>
                Your eating moments, and how you felt before and after.
              </Text>
            </View>
            <Pressable
              style={styles.addButton}
              accessibilityRole="button"
              accessibilityLabel="Add diary entry"
              onPress={() => onNavigate('LogBefore')}
            >
              <Text style={styles.addButtonText}>Add entry</Text>
            </Pressable>
          </View>
          <View style={styles.diaryPreview}>
            {lastEntry ? (
              <>
                <Text style={styles.previewTime}>Today · {lastEntry.time}</Text>
                <Chip label={lastEntry.label} />
              </>
            ) : (
              <Text style={styles.previewTime}>No entries yet today</Text>
            )}
          </View>
        </View>

        {entriesError ? (
          <Text accessibilityRole="alert" style={styles.errorText}>
            Your entries could not be loaded: {entriesError}
          </Text>
        ) : null}

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Soothing music</Text>
          <Text style={styles.sectionHint}>Audio coming soon</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.musicRow}
        >
          {MUSIC.map((track) => (
            <View
              key={track.id}
              style={[styles.musicTile, { backgroundColor: track.bg }]}
              accessibilityLabel={`${track.label}, audio coming soon`}
            >
              <Ionicons
                name={track.icon}
                size={26}
                color={track.fg}
              />
              <Text style={[styles.musicLabel, { color: track.fg }]}>
                {track.label}
              </Text>
            </View>
          ))}
        </ScrollView>
      </ScrollView>

      <BottomTabs selected={selectedTab} onSelect={onSelectTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: 24, paddingTop: 16, gap: 20 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.green,
    letterSpacing: -0.5,
  },
  helpButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  helpText: { fontSize: 15, fontWeight: '800', color: colors.green },
  greeting: { fontSize: 30, fontWeight: '800', color: colors.textPrimary },
  date: { fontSize: 15, color: colors.textMuted, marginTop: 4 },
  urgeCard: {
    backgroundColor: colors.peach,
    borderRadius: radius.card,
    padding: 20,
    alignItems: 'center',
  },
  urgeTitle: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },
  urgeSub: {
    fontSize: 15,
    color: colors.peachText,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 14,
  },
  urgeButton: {
    minHeight: 52,
    paddingHorizontal: 32,
    borderRadius: 26,
    backgroundColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgeButtonText: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  diaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  diaryText: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  cardSub: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 19,
  },
  addButton: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  diaryPreview: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  previewTime: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  arrow: { fontSize: 14, color: colors.textMuted },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.pill },
  chipText: { fontSize: 13, fontWeight: '700' },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: colors.textPrimary },
  sectionHint: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  errorText: { color: colors.terracotta, fontSize: 14, lineHeight: 20 },
  musicRow: { gap: 10, paddingBottom: 4 },
  musicTile: {
    width: 112,
    minHeight: 96,
    borderRadius: radius.small,
    padding: 12,
    justifyContent: 'space-between',
  },
  musicLabel: { fontSize: 15, fontWeight: '800' },
});
