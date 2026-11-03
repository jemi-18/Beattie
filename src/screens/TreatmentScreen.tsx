import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type IoniconName = keyof typeof Ionicons.glyphMap;

type TreatmentItem = {
  key: string;
  title: string;
  subtitle?: string;
};

type TreatmentSection = {
  title: string;
  icon: IoniconName;
  tint: string; // circle background
  iconColor: string;
  items: TreatmentItem[];
};

const SECTIONS: TreatmentSection[] = [
  {
    title: 'Getting Started',
    icon: 'flag-outline',
    tint: colors.greenTint,
    iconColor: colors.green,
    items: [
      {
        key: 'first-step',
        title: 'Taking the First Step',
        subtitle: 'Where to start and what to say',
      },
      {
        key: 'care-team',
        title: 'Your Care Team',
        subtitle: 'The people who can help with recovery',
      },
    ],
  },
  {
    title: 'Types of Treatment',
    icon: 'medkit-outline',
    tint: colors.lavender,
    iconColor: colors.lavenderText,
    items: [
      {
        key: 'levels-of-care',
        title: 'Levels of Care',
        subtitle: 'From weekly appointments to hospital care',
      },
      {
        key: 'cbt',
        title: 'CBT',
        subtitle: 'Cognitive behavioural therapy',
      },
      {
        key: 'fbt',
        title: 'Family-Based Treatment',
        subtitle: 'When families help a young person recover',
      },
    ],
  },
  {
    title: 'Care in Canada',
    icon: 'location-outline',
    tint: colors.peach,
    iconColor: colors.terracotta,
    items: [
      {
        key: 'finding-care-canada',
        title: 'Finding Care in Canada',
        subtitle: 'Referrals, directories, and virtual care',
      },
      {
        key: 'costs-coverage',
        title: 'Costs and Coverage',
        subtitle: 'What’s covered and free options',
      },
      {
        key: 'while-you-wait',
        title: 'While You Wait',
        subtitle: 'Staying supported on a wait list',
      },
    ],
  },
];

const CARD_RADIUS = 22;

type Props = {
  onBack?: () => void;
  onItemPress?: (key: string) => void;
};

export default function TreatmentScreen({ onBack, onItemPress }: Props) {
  const handlePress = (item: TreatmentItem) => {
    if (onItemPress) {
      onItemPress(item.key);
    } else {
      Alert.alert(item.title, 'This page is coming soon.');
    }
  };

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
            Treatment
          </Text>
          <Text style={styles.subtitle}>
            What treatment can look like, and how to find care in Canada.
          </Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="medkit-outline" size={30} color={colors.green} />
        </View>
      </View>

      {SECTIONS.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {section.title}
          </Text>
          <View style={styles.card}>
            {section.items.map((item, index) => (
              <View key={item.key}>
                {index > 0 && <View style={styles.rowDivider} />}
                <Pressable
                  onPress={() => handlePress(item)}
                  accessibilityRole="button"
                  accessibilityLabel={item.subtitle ? `${item.title}. ${item.subtitle}` : item.title}
                  style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                >
                  <View style={[styles.rowIcon, { backgroundColor: section.tint }]}>
                    <Ionicons name={section.icon} size={20} color={section.iconColor} />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{item.title}</Text>
                    {item.subtitle ? <Text style={styles.rowSubtitle}>{item.subtitle}</Text> : null}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      ))}

      <Text style={styles.disclaimer}>
        Beattie shares general information to support your recovery. It can&rsquo;t replace care
        from a doctor, therapist, or dietitian. Services and coverage can change, so check with
        providers directly.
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
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  rowPressed: {
    backgroundColor: colors.segmentBg,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  rowText: {
    flex: 1,
    paddingRight: 10,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rowSubtitle: {
    marginTop: 3,
    fontSize: 14,
    lineHeight: 19,
    color: colors.textMuted,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginLeft: 66,
  },
  disclaimer: {
    marginTop: 32,
    paddingHorizontal: 8,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    color: colors.textMuted,
  },
});