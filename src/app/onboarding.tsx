import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import logo from '../../assets/images/beattie-logo.png';
import { colors } from '@/constants/colors';
import { markOnboardingSeen } from '@/storage/onboarding';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface Slide {
  eyebrow: string;
  title: string;
  body: string;
  points: { icon: IconName; text: string }[];
  tint: string;
  ink: string;
}

const SLIDES: Slide[] = [
  {
    eyebrow: 'WELCOME',
    title: 'A calmer way to eat',
    body: 'Beattie helps you notice urges, pause for a moment, and build a steady eating rhythm, one small step at a time.',
    points: [
      { icon: 'heart-outline', text: 'One tap when an urge hits' },
      { icon: 'time-outline', text: 'Gentle eating windows that fit your day' },
      { icon: 'musical-notes-outline', text: 'Calm sounds and a 10-minute pause' },
    ],
    tint: colors.greenTint,
    ink: colors.greenDark,
  },
  {
    eyebrow: 'OUR PROMISE',
    title: 'No calories. No judgment.',
    body: 'You’ll never see a calorie, a weight or a number to chase. We look at how you felt, not how much you ate.',
    points: [
      { icon: 'leaf-outline', text: 'Log what you ate, not how much' },
      { icon: 'chatbubble-ellipses-outline', text: 'Check in on how you feel before and after' },
      { icon: 'star-outline', text: 'Earn points for showing up, never for eating less' },
    ],
    tint: colors.peach,
    ink: colors.terracottaDark,
  },
  {
    eyebrow: 'YOUR SPACE',
    title: 'Private, and here for you',
    body: 'Everything you log stays on this phone. You can export it or delete it any time.',
    points: [
      { icon: 'lock-closed-outline', text: 'Nothing is sent to a server' },
      { icon: 'heart-circle-outline', text: 'Helplines and your trusted person, one tap away' },
      { icon: 'information-circle-outline', text: 'Beattie supports you, but isn’t medical advice' },
    ],
    tint: colors.lavender,
    ink: colors.lavenderText,
  },
];

// Three short intro screens, shown the first time the app opens.
export default function OnboardingScreen() {
  const router = useRouter();
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  async function finish() {
    await markOnboardingSeen();
    if (replay && router.canGoBack()) router.back();
    else router.replace('/welcome');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topRow}>
        <Image source={logo} style={styles.logo} resizeMode="contain" accessibilityLabel="beattie" />
        {!last ? (
          <Pressable onPress={finish} accessibilityRole="button" hitSlop={10}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.art, { backgroundColor: slide.tint }]}>
          <Ionicons name={slide.points[0].icon} size={56} color={slide.ink} />
        </View>

        <Text style={[styles.eyebrow, { color: slide.ink }]}>{slide.eyebrow}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {slide.title}
        </Text>
        <Text style={styles.body}>{slide.body}</Text>

        <View style={styles.points}>
          {slide.points.map((p) => (
            <View key={p.text} style={styles.point}>
              <View style={[styles.pointIcon, { backgroundColor: slide.tint }]}>
                <Ionicons name={p.icon} size={18} color={slide.ink} />
              </View>
              <Text style={styles.pointText}>{p.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View
          style={styles.dots}
          accessible
          accessibilityLabel={`Step ${index + 1} of ${SLIDES.length}`}
        >
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotOn]} />
          ))}
        </View>
        <View style={styles.buttons}>
          {index > 0 ? (
            <Pressable
              onPress={() => setIndex(index - 1)}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={styles.backButton}
            >
              <Ionicons name="chevron-back" size={22} color={colors.textPrimary} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => (last ? finish() : setIndex(index + 1))}
            accessibilityRole="button"
            style={({ pressed }) => [styles.next, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.nextText}>{last ? 'Get started' : 'Next'}</Text>
            {!last ? <Ionicons name="arrow-forward" size={18} color={colors.surface} /> : null}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  logo: { width: 110, height: 40 },
  skip: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16, gap: 12 },
  art: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', color: colors.textPrimary },
  body: { fontSize: 16, lineHeight: 23, color: colors.textMuted },
  points: { gap: 12, marginTop: 8 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pointIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  pointText: { flex: 1, fontSize: 15, lineHeight: 21, color: colors.textPrimary },
  footer: { paddingHorizontal: 24, paddingBottom: 16, gap: 18 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.borderControl },
  dotOn: { width: 24, backgroundColor: colors.green },
  buttons: { flexDirection: 'row', gap: 10 },
  backButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  next: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nextText: { fontSize: 16, fontWeight: '700', color: colors.surface },
});
