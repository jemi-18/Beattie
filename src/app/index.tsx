import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/colors';
import { getCurrentUser } from '@/storage/auth';
import { hasSeenOnboarding } from '@/storage/onboarding';

// First open on this phone: the intro. Then Home if someone is signed in, otherwise Welcome.
export default function Index() {
  const [target, setTarget] = useState<'/today' | '/welcome' | '/onboarding' | null>(null);

  useEffect(() => {
    (async () => {
      try {
        if (!(await hasSeenOnboarding())) return setTarget('/onboarding');
        const user = await getCurrentUser();
        setTarget(user ? '/today' : '/welcome');
      } catch {
        setTarget('/welcome');
      }
    })();
  }, []);

  if (!target) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }
  return <Redirect href={target} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
