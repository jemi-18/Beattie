import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type IoniconName = keyof typeof Ionicons.glyphMap;

type KnowledgeItem = {
  key: string;
  title: string;
  subtitle?: string;
};

type KnowledgeSection = {
  title: string;
  icon: IoniconName;
  tint: string; // circle background
  iconColor: string;
  items: KnowledgeItem[];
};

const SECTIONS: KnowledgeSection[] = [
  {
    title: 'Learn the Basics',
    icon: 'information-circle-outline',
    tint: colors.greenTint,
    iconColor: colors.green,
    items: [
      {
        key: 'anorexia',
        title: 'Anorexia Nervosa',
        subtitle: 'Severely limiting food, often with a strong fear of gaining weight',
      },
      {
        key: 'bulimia',
        title: 'Bulimia Nervosa',
        subtitle: 'Cycles of binge eating followed by trying to make up for it',
      },
      {
        key: 'binge-eating',
        title: 'Binge Eating Disorder',
        subtitle: 'Repeated episodes of eating while feeling out of control',
      },
      {
        key: 'arfid',
        title: 'ARFID',
        subtitle: 'Avoiding or restricting food for reasons other than body image',
      },
      {
        key: 'osfed',
        title: 'OSFED',
        subtitle: 'Serious eating disorders that don\u2019t fit the other categories exactly',
      },
    ],
  },
  {
    title: 'Recommended Reading',
    icon: 'book-outline',
    tint: colors.lavender,
    iconColor: colors.lavenderText,
    items: [
      {
        key: 'book-life-without-ed',
        title: 'Life Without Ed',
        subtitle: 'Jenni Schaefer with Thom Rutledge',
      },
      {
        key: 'book-overcoming-binge-eating',
        title: 'Overcoming Binge Eating',
        subtitle: 'Christopher G. Fairburn',
      },
      {
        key: 'book-help-your-teenager',
        title: 'Help Your Teenager Beat an Eating Disorder',
        subtitle: 'James Lock & Daniel Le Grange',
      },
    ],
  },
  {
    title: 'Going Further',
    icon: 'compass-outline',
    tint: colors.peach,
    iconColor: colors.terracotta,
    items: [
      { key: 'myths-facts', title: 'Myths and Facts' },
      { key: 'what-recovery-looks-like', title: 'What Recovery Can Look Like' },
      { key: 'family-friends', title: 'For Family and Friends' },
    ],
  },
];

const CARD_RADIUS = 22;

type Props = {
  onBack?: () => void;
  onItemPress?: (key: string) => void;
};

export default function KnowledgeScreen({ onBack, onItemPress }: Props) {
  const handlePress = (item: KnowledgeItem) => {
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
            Knowledge
          </Text>
          <Text style={styles.subtitle}>
            Plain-language guides to help you make sense of what you&rsquo;re going through.
          </Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="book-outline" size={30} color={colors.green} />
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
        from a doctor, therapist, or dietitian. Books listed here are suggestions only, and Beattie
        has no connection to their authors or publishers.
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