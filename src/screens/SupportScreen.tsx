import { Ionicons } from '@expo/vector-icons';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Helpline, HELPLINES } from '../content/helplines';
import { colors } from '../theme/colors';

type Props = {
  onBack?: () => void;
};

async function openLink(url: string, fallback: string) {
  try {
    await Linking.openURL(url);
  } catch {
    // The iOS Simulator can't make calls or send texts, so this shows instead.
    Alert.alert('Can’t open this here', fallback);
  }
}

function HelplineCard({ helpline }: { helpline: Helpline }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle} accessibilityRole="header">
        {helpline.name}
      </Text>
      <Text style={styles.cardHours}>{helpline.hours}</Text>
      <Text style={styles.cardText}>{helpline.description}</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={() =>
            openLink(`tel:${helpline.phoneDial}`, `Please dial ${helpline.phoneDisplay} from your phone.`)
          }
          accessibilityRole="button"
          accessibilityLabel={`Call ${helpline.name} at ${helpline.phoneDisplay}`}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
        >
          <Ionicons name="call-outline" size={18} color={colors.surface} />
          <Text style={styles.primaryButtonText}>Call {helpline.phoneDisplay}</Text>
        </Pressable>

        {helpline.textNumber && helpline.textLabel ? (
          <Pressable
            onPress={() =>
              openLink(`sms:${helpline.textNumber}`, `From your phone: ${helpline.textLabel}.`)
            }
            accessibilityRole="button"
            accessibilityLabel={`${helpline.textLabel}, ${helpline.name}`}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryButtonPressed]}
          >
            <Ionicons name="chatbubble-outline" size={18} color={colors.textPrimary} />
            <Text style={styles.secondaryButtonText}>{helpline.textLabel}</Text>
          </Pressable>
        ) : null}

        {helpline.url && helpline.website ? (
          <Pressable
            onPress={() => openLink(helpline.url!, `Visit ${helpline.website} in your browser.`)}
            accessibilityRole="link"
            accessibilityLabel={`Open ${helpline.website}`}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryButtonPressed]}
          >
            <Ionicons name="globe-outline" size={18} color={colors.textPrimary} />
            <Text style={styles.secondaryButtonText}>{helpline.website}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export default function SupportScreen({ onBack }: Props) {
  const { crisis, kidsHelpPhone, hopeForWellness, edLine } = HELPLINES;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {onBack && (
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
      )}

      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title} accessibilityRole="header">
            Support
          </Text>
          <Text style={styles.subtitle}>
            You don&rsquo;t have to go through this alone. These Canadian services are free.
          </Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="people-outline" size={30} color={colors.green} />
        </View>
      </View>

      <View style={styles.emergencyCard}>
        <View style={styles.emergencyHeader}>
          <Ionicons name="alert-circle-outline" size={22} color={colors.danger} />
          <Text style={styles.emergencyTitle} accessibilityRole="header">
            In immediate danger?
          </Text>
        </View>
        <Text style={styles.cardText}>
          Call 911 or go to your nearest emergency department.
        </Text>
        <Pressable
          onPress={() => openLink('tel:911', 'Please dial 911 from your phone.')}
          accessibilityRole="button"
          accessibilityLabel="Call 911"
          style={({ pressed }) => [styles.emergencyButton, pressed && styles.emergencyButtonPressed]}
        >
          <Ionicons name="call-outline" size={18} color={colors.surface} />
          <Text style={styles.primaryButtonText}>Call 911</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Talk to Someone Now
      </Text>
      <HelplineCard helpline={crisis} />
      <HelplineCard helpline={kidsHelpPhone} />
      <HelplineCard helpline={hopeForWellness} />

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Eating Disorder Support
      </Text>
      <HelplineCard helpline={edLine} />
      <Text style={styles.note}>
        NEDIC isn&rsquo;t a crisis line. If you&rsquo;re in crisis, call or text 988.
      </Text>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Closer to Home
      </Text>
      <View style={styles.homeCard}>
        <Ionicons name="heart-outline" size={22} color={colors.green} />
        <Text style={styles.homeText}>
          You can also reach out to your family doctor, a school or campus counsellor, or someone
          you trust. Telling one person can be a big first step.
        </Text>
      </View>

      <Text style={styles.footer}>
        Numbers last checked November 2026. Services can change their hours, so check their
        websites for the latest details.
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
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  headerText: {
    flex: 1,
    paddingRight: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textMuted,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyCard: {
    marginTop: 24,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.surface,
  },
  emergencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.danger,
  },
  emergencyButton: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 20,
    backgroundColor: colors.danger,
  },
  emergencyButtonPressed: {
    opacity: 0.85,
  },
  sectionTitle: {
    marginTop: 28,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  card: {
    marginBottom: 12,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cardHours: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '600',
    color: colors.green,
  },
  cardText: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  actions: {
    marginTop: 14,
    gap: 10,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 20,
    backgroundColor: colors.green,
  },
  primaryButtonPressed: {
    backgroundColor: colors.greenDark,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.surface,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderControl,
    backgroundColor: colors.surface,
  },
  secondaryButtonPressed: {
    backgroundColor: colors.segmentBg,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  note: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  homeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.greenTint,
  },
  homeText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  footer: {
    marginTop: 28,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    color: colors.textMuted,
  },
});