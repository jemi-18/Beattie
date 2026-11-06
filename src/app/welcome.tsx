import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { SocialAuthButtons } from '@/components/auth/SocialAuthButtons';
import { colors } from '@/constants/colors';
import { continueWith, SocialAuthNotReadyError, type SocialProvider } from '@/storage/socialAuth';

// First screen for anyone who isn't signed in: pick Google, Facebook (Apple on iPhone)
// or email. Email sign-up and log-in open their own screens.
export default function WelcomeScreen() {
  const router = useRouter();
  const [notice, setNotice] = useState<{ message: string; tone: 'info' | 'error' } | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSocial(provider: SocialProvider) {
    if (busy) return;
    setNotice(null);
    setBusy(true);
    try {
      const user = await continueWith(provider);
      if (user) {
        router.replace('/today');
      } else {
        setBusy(false); // the person closed the Google / Facebook sheet
      }
    } catch (err) {
      setNotice(
        err instanceof SocialAuthNotReadyError
          ? { message: err.message, tone: 'info' }
          : { message: 'Something went wrong. Please try again.', tone: 'error' }
      );
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        <View style={styles.hero}>
          {/* Soft circles from the Beattie palette, purely decorative */}
          <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={[styles.circle, styles.circleGreen]} />
            <View style={[styles.circle, styles.circlePeach]} />
            <View style={[styles.circle, styles.circleLavender]} />
          </View>
          <Text style={styles.brand} accessibilityRole="header">
            Beattie
          </Text>
          <Text style={styles.title}>Notice the moments around eating</Text>
          <Text style={styles.subtitle}>
            A calm, private space to reflect. No calories, no numbers.
          </Text>
        </View>

        <View style={styles.actions}>
          <SocialAuthButtons onSelect={handleSocial} disabled={busy} />

          <View style={styles.dividerRow}>
            <View style={styles.line} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.line} />
          </View>

          <Pressable
            onPress={() => router.push('/sign-up')}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryPill, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>Sign up with email</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/login')}
            disabled={busy}
            accessibilityRole="link"
            hitSlop={8}
            style={styles.loginLink}
          >
            <Text style={styles.loginText}>Log in with email</Text>
          </Pressable>

          {notice ? <NoticeCard message={notice.message} tone={notice.tone} /> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    gap: 32,
  },
  hero: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 10,
  },
  art: {
    height: 150,
    marginBottom: 16,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
  },
  circleGreen: {
    width: 130,
    height: 130,
    left: 0,
    top: 10,
    backgroundColor: colors.greenTint,
  },
  circlePeach: {
    width: 90,
    height: 90,
    left: 95,
    top: 50,
    backgroundColor: colors.peach,
  },
  circleLavender: {
    width: 60,
    height: 60,
    left: 160,
    top: 0,
    backgroundColor: colors.lavender,
  },
  brand: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.green,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.textMuted,
  },
  actions: {
    gap: 14,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginVertical: 6,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: 15,
    color: colors.textMuted,
  },
  primaryPill: {
    minHeight: 56,
    borderRadius: 999,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  pressed: {
    opacity: 0.85,
  },
  primaryText: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: '700',
  },
  loginLink: {
    alignSelf: 'center',
    paddingVertical: 8,
  },
  loginText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
