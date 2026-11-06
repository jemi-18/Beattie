import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/colors';
import { getCurrentUser } from '@/storage/auth';

// Opens Home if someone is already signed in on this device, otherwise Welcome.
export default function Index() {
  const [target, setTarget] = useState<'/today' | '/welcome' | null>(null);

  useEffect(() => {
    getCurrentUser()
      .then((user) => setTarget(user ? '/today' : '/welcome'))
      .catch(() => setTarget('/welcome'));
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
