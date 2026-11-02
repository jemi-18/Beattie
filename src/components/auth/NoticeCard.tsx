import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';

interface NoticeCardProps {
  message: string;
  // 'info' = lavender, 'error' = peach. Both stay calm rather than alarming.
  tone?: 'info' | 'error';
}

export function NoticeCard({ message, tone = 'info' }: NoticeCardProps) {
  const isError = tone === 'error';
  return (
    <View
      style={[styles.card, isError ? styles.errorCard : styles.infoCard]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <Text style={[styles.text, isError ? styles.errorText : styles.infoText]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 14,
  },
  infoCard: {
    backgroundColor: colors.lavender,
  },
  errorCard: {
    backgroundColor: colors.peach,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
  },
  infoText: {
    color: colors.lavenderText,
  },
  errorText: {
    color: colors.danger,
  },
});
