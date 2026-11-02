import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { getCurrentUser, logOut, type User } from '@/storage/auth';
import { signOutOfProviders } from '@/storage/socialAuth';

// Placeholder home screen so Login / Sign up have somewhere to go.
// The real home screen will replace this.
export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }
  if (user === null) return <Redirect href="/welcome" />;

  async function handleLogOut() {
    await signOutOfProviders();
    await logOut();
    router.replace('/welcome');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.brand}>Beattie</Text>
        <Text style={styles.title}>
          {user.displayName ? `Hi, ${user.displayName}` : 'Hi there'}
        </Text>
        <Text style={styles.subtitle}>You’re logged in as {user.email}.</Text>

        <Pressable
          onPress={handleLogOut}
          accessibilityRole="button"
          style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}
        >
          <Text style={styles.outlineText}>Log out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 8,
  },
  brand: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.green,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textMuted,
    marginBottom: 24,
  },
  outlineButton: {
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    borderRadius: 14,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
  outlineText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});
