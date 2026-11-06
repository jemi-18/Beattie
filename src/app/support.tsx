import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TrustedContactCard } from '@/components/settings/TrustedContactCard';
import { colors } from '@/constants/colors';
import { EMERGENCY_NUMBER, SUPPORT_RESOURCES } from '@/data/support';

type IconName = ComponentProps<typeof Ionicons>['name'];

const open = (url: string) => Linking.openURL(url).catch(() => {});

// Get support: people and services outside the app, and a clear note on what Beattie is not.
export default function SupportScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/today'))}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={10}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>

        <Text style={styles.title} accessibilityRole="header">
          Get support
        </Text>
        <Text style={styles.subtitle}>You don’t have to handle this on your own. Reaching out is a strong move.</Text>

        {/* Emergency */}
        <Pressable
          onPress={() => open(`tel:${EMERGENCY_NUMBER}`)}
          accessibilityRole="button"
          accessibilityLabel={`In danger right now? Call ${EMERGENCY_NUMBER}`}
          style={styles.emergency}
        >
          <Ionicons name="alert-circle-outline" size={24} color={colors.surface} />
          <View style={{ flex: 1 }}>
            <Text style={styles.emergencyTitle}>In danger right now?</Text>
            <Text style={styles.emergencyText}>Call {EMERGENCY_NUMBER} or go to your nearest emergency department.</Text>
          </View>
          <Ionicons name="call" size={20} color={colors.surface} />
        </Pressable>

        <TrustedContactCard />

        <Text style={styles.sectionTitle}>Talk to someone trained</Text>
        {SUPPORT_RESOURCES.map((r) => (
          <View key={r.id} style={styles.card}>
            <Text style={styles.cardTitle}>{r.name}</Text>
            <Text style={styles.body}>{r.detail}</Text>
            {r.hours ? <Text style={styles.hours}>{r.hours}</Text> : null}
            <View style={styles.actions}>
              {r.actions.map((a) => (
                <Pressable
                  key={a.url}
                  onPress={() => open(a.url)}
                  accessibilityRole={a.url.startsWith('http') ? 'link' : 'button'}
                  style={styles.action}
                >
                  <Ionicons name={a.icon as IconName} size={16} color={colors.greenDark} />
                  <Text style={styles.actionText}>{a.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>About Beattie</Text>
          <Text style={styles.noteText}>
            Beattie helps you notice patterns. It isn’t medical advice, a diagnosis or treatment, and it can’t replace
            a doctor, dietitian or therapist. If eating feels out of control or is affecting your health, please talk
            to your family doctor or a campus health service.
          </Text>
        </View>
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
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginTop: 6 },

  emergency: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.terracotta,
    borderRadius: 20,
    padding: 16,
  },
  emergencyTitle: { fontSize: 16, fontWeight: '700', color: colors.surface },
  emergencyText: { fontSize: 13, lineHeight: 18, color: colors.surface, marginTop: 2 },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  body: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
  hours: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: colors.greenTint,
  },
  actionText: { fontSize: 14, fontWeight: '700', color: colors.greenDark },

  noteCard: { backgroundColor: colors.lavender, borderRadius: 20, padding: 16, gap: 6 },
  noteTitle: { fontSize: 15, fontWeight: '700', color: colors.lavenderText },
  noteText: { fontSize: 13, lineHeight: 19, color: colors.lavenderText },
});
