import { Ionicons } from '@expo/vector-icons';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { HELPLINES } from '../content/helplines';
import { KNOWLEDGE_PAGES } from '../content/knowledge';
import { TREATMENT_PAGES } from '../content/treatment';
import { colors } from '../theme/colors';

type Props = {
  pageKey: string;
  onBack: () => void;
};

async function callNumber(dial: string, display: string) {
  try {
    await Linking.openURL(`tel:${dial}`);
  } catch {
    // The iOS Simulator can't make calls, so this shows instead.
    Alert.alert('Can’t start a call here', `Please dial ${display} from your phone.`);
  }
}

export default function KnowledgeDetailScreen({ pageKey, onBack }: Props) {
  const page = KNOWLEDGE_PAGES[pageKey] ?? TREATMENT_PAGES[pageKey];
  const { edLine, crisis } = HELPLINES;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable
        onPress={onBack}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
      >
        <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      {page ? (
        <>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {page.title}
            </Text>
            {page.fullName ? <Text style={styles.fullName}>{page.fullName}</Text> : null}
            <Text style={styles.summary}>{page.summary}</Text>
          </View>

          {page.blocks.map((block) => (
            <View key={block.heading} style={styles.block}>
              <Text style={styles.blockHeading} accessibilityRole="header">
                {block.heading}
              </Text>
              {block.paragraphs?.map((text) => (
                <Text key={text} style={styles.paragraph}>
                  {text}
                </Text>
              ))}
              {block.bullets?.map((text) => (
                <View key={text} style={styles.bulletRow}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.bulletText}>{text}</Text>
                </View>
              ))}
            </View>
          ))}
        </>
      ) : (
        <Text style={styles.paragraph}>This page couldn’t be found.</Text>
      )}

      <View style={styles.supportCard}>
        <View style={styles.supportHeader}>
          <View style={styles.supportIcon}>
            <Ionicons name="heart-outline" size={20} color={colors.terracotta} />
          </View>
          <Text style={styles.supportTitle} accessibilityRole="header">
            Want to talk to someone?
          </Text>
        </View>
        <Text style={styles.supportText}>{edLine.description}</Text>
        <Pressable
          onPress={() => callNumber(edLine.phoneDial, edLine.phoneDisplay)}
          accessibilityRole="button"
          accessibilityLabel={`Call the ${edLine.name} at ${edLine.phoneDisplay}`}
          style={({ pressed }) => [styles.callButton, pressed && styles.callButtonPressed]}
        >
          <Ionicons name="call-outline" size={18} color={colors.surface} />
          <Text style={styles.callButtonText}>Call {edLine.phoneDisplay}</Text>
        </Pressable>
        <Text style={styles.supportHours}>{edLine.hours}</Text>

        <View style={styles.supportDivider} />

        <Text style={styles.supportText}>{crisis.description}</Text>
        <Pressable
          onPress={() => callNumber(crisis.phoneDial, crisis.phoneDisplay)}
          accessibilityRole="button"
          accessibilityLabel={`Call the ${crisis.name} at ${crisis.phoneDisplay}`}
          style={({ pressed }) => [styles.crisisButton, pressed && styles.crisisButtonPressed]}
        >
          <Ionicons name="call-outline" size={18} color={colors.textPrimary} />
          <Text style={styles.crisisButtonText}>Call {crisis.phoneDisplay}</Text>
        </Pressable>
      </View>

      {page ? (
        <Text style={styles.sources}>Based on information from: {page.sources.join('; ')}.</Text>
      ) : null}
      <Text style={styles.disclaimer}>
        This information is for general education and can’t replace care from a doctor,
        therapist, or dietitian.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  backButtonPressed: {
    backgroundColor: colors.segmentBg,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  header: {
    marginTop: 20,
    marginBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  fullName: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '600',
    color: colors.green,
  },
  summary: {
    marginTop: 10,
    fontSize: 17,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  block: {
    marginTop: 24,
  },
  blockHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
    marginBottom: 10,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bulletDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.green,
    marginTop: 9,
    marginRight: 12,
  },
  bulletText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  supportCard: {
    marginTop: 32,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.peach,
  },
  supportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  supportIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  supportTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  supportText: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  callButton: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 20,
    backgroundColor: colors.green,
  },
  callButtonPressed: {
    backgroundColor: colors.greenDark,
  },
  callButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.surface,
  },
  supportHours: {
    marginTop: 8,
    fontSize: 14,
    textAlign: 'center',
    color: colors.textOnPeach,
  },
  supportDivider: {
    height: 1,
    backgroundColor: colors.peachMid,
    marginVertical: 16,
  },
  crisisButton: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.peachMid,
  },
  crisisButtonPressed: {
    backgroundColor: colors.segmentBg,
  },
  crisisButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sources: {
    marginTop: 24,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  disclaimer: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
});
