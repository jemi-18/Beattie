import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';

interface ComingSoonProps {
  title: string;
  subtitle: string;
  section: string; // e.g. "Section 2"
  plan: string[]; // what this screen will contain
}

// Temporary screen for parts of the mockup that aren't built yet.
export function ComingSoon({ title, subtitle, section, plan }: ComingSoonProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.card}>
          <Text style={styles.badge}>Coming in {section}</Text>
          {plan.map((item) => (
            <Text key={item} style={styles.item}>
              • {item}
            </Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 8 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary, marginTop: 8 },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted, marginBottom: 16 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.yellow,
    color: colors.yellowText,
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 4,
  },
  item: { fontSize: 15, lineHeight: 22, color: colors.textPrimary },
});
