import { Ionicons } from '@expo/vector-icons';
import {
  Alert,
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '../theme/colors';

type KnowledgeItem = {
  key: string;
  title: string;
  subtitle?: string;
};

type KnowledgeSection = {
  title: string;
  items: KnowledgeItem[];
};

const SECTIONS: KnowledgeSection[] = [
  {
    title: 'Types of Eating Disorders',
    items: [
      { key: 'anorexia', title: 'Anorexia Nervosa' },
      { key: 'bulimia', title: 'Bulimia Nervosa' },
      { key: 'binge-eating', title: 'Binge Eating Disorder' },
      { key: 'arfid', title: 'ARFID' },
      { key: 'osfed', title: 'OSFED' },
    ],
  },
  {
    title: 'Books That Can Help',
    items: [
      {
        key: 'book-bite-by-bite',
        title: 'Getting Better Bite by Bite',
        subtitle: 'Ulrike Schmidt, Janet Treasure & Jill Alexander',
      },
      {
        key: 'book-anorexia-survival-guide',
        title: 'Anorexia Nervosa: A Survival Guide',
        subtitle: 'Janet Treasure',
      },
      {
        key: 'book-overcoming-binge-eating',
        title: 'Overcoming Binge Eating',
        subtitle: 'Christopher G. Fairburn',
      },
    ],
  },
  {
    title: 'More Topics',
    items: [
      { key: 'body-image', title: 'Body Image' },
      { key: 'myths-facts', title: 'Myths and Facts' },
      { key: 'helping-loved-one', title: 'Supporting Someone You Love' },
    ],
  },
];

type Props = {
  onBack?: () => void;
  onItemPress?: (key: string) => void;
  image?: ImageSourcePropType;
};

export default function KnowledgeScreen({ onBack, onItemPress, image }: Props) {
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
        {image ? (
          <Image source={image} style={styles.headerImage} resizeMode="contain" />
        ) : (
          <View style={styles.iconCircle}>
            <Ionicons name="book-outline" size={40} color={colors.green} />
          </View>
        )}
        <Text style={styles.title} accessibilityRole="header">
          Knowledge
        </Text>
        <Text style={styles.subtitle}>
          Understanding eating disorders is a good first step. Take it at your own pace.
        </Text>
      </View>

      {SECTIONS.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {section.title}
          </Text>
          <View style={styles.divider} />
          {section.items.map((item) => (
            <View key={item.key}>
              <Pressable
                onPress={() => handlePress(item)}
                accessibilityRole="button"
                accessibilityLabel={item.subtitle ? `${item.title}, by ${item.subtitle}` : item.title}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  {item.subtitle ? <Text style={styles.rowSubtitle}>{item.subtitle}</Text> : null}
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.green} />
              </Pressable>
              <View style={styles.divider} />
            </View>
          ))}
        </View>
      ))}

      <Text style={styles.disclaimer}>
        This information is for general education and is not a substitute for professional
        medical advice, diagnosis, or treatment. Beattie is not affiliated with or endorsed by
        the authors or organizations mentioned here.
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
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginLeft: 20,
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
    alignItems: 'center',
    paddingHorizontal: 32,
    marginTop: 16,
    marginBottom: 12,
  },
  headerImage: {
    width: 100,
    height: 100,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 14,
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '500',
    textAlign: 'center',
    color: colors.textPrimary,
  },
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  rowPressed: {
    backgroundColor: colors.segmentBg,
    marginHorizontal: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  rowText: {
    flex: 1,
    paddingRight: 12,
  },
  rowTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rowSubtitle: {
    marginTop: 3,
    fontSize: 14,
    color: colors.textMuted,
  },
  disclaimer: {
    marginTop: 36,
    paddingHorizontal: 28,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    color: colors.textMuted,
  },
});