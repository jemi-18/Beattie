import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ImageSourcePropType,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { createResource, deleteResource, listResources } from '../storage/db';
import type { Resource, ResourceKind } from '../storage/types';
import { colors } from '../theme/colors';

type IoniconName = keyof typeof Ionicons.glyphMap;

type ResourceCategory = {
  key: string;
  label: string;
  // Shown inside the circle until a ghost illustration is added.
  icon: IoniconName;
  // Add the ghost illustrations to assets/ghosts/ and set these, e.g.
  // image: require('../../assets/ghosts/ghost-knowledge.png')
  image?: ImageSourcePropType;
};

const CATEGORIES: ResourceCategory[] = [
  { key: 'knowledge', label: 'Knowledge', icon: 'book-outline' },
  { key: 'treatment', label: 'Treatment', icon: 'medkit-outline' },
  { key: 'support', label: 'Support', icon: 'people-outline' },
];

const KINDS: { key: ResourceKind; label: string }[] = [
  { key: 'hobby', label: 'Hobby' },
  { key: 'activity', label: 'Activity' },
  { key: 'quote', label: 'Quote' },
  { key: 'other', label: 'Other' },
];

const KIND_LABEL: Record<ResourceKind, string> = {
  hobby: 'Hobby',
  activity: 'Activity',
  quote: 'Quote',
  other: 'Other',
};

type Props = {
  // Called when the Back button is tapped. The button is hidden if not set.
  onBack?: () => void;
  onCategoryPress?: (key: string) => void;
  tipImage?: ImageSourcePropType; // ghost holding the heart
};

export default function ResourcesScreen({ onBack, onCategoryPress, tipImage }: Props) {
  const [tipDismissed, setTipDismissed] = useState(false);
  const [resources, setResources] = useState<Resource[]>([]);
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<ResourceKind>('hobby');
  const [text, setText] = useState('');

  const refresh = useCallback(async () => {
    try {
      setResources(await listResources());
    } catch (e) {
      console.warn('Could not load resources', e);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const closeForm = () => {
    setAdding(false);
    setText('');
    setKind('hobby');
  };

  const save = async () => {
    if (!text.trim()) return;
    try {
      await createResource({ kind, text });
      closeForm();
      refresh();
    } catch (e) {
      Alert.alert('Could not save', 'Please try again.');
    }
  };

  const confirmDelete = (r: Resource) => {
    Alert.alert('Remove this resource?', r.text, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await deleteResource(r.id);
          refresh();
        },
      },
    ]);
  };

  const showTip = !tipDismissed && resources.length === 0;

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {onBack && (
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
          >
            <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        )}

        <Text style={styles.heading}>Resources</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
          style={styles.carouselOuter}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.key}
              onPress={() => onCategoryPress?.(cat.key)}
              style={({ pressed }) => [styles.categoryCard, pressed && styles.categoryCardPressed]}
              accessibilityRole="button"
              accessibilityLabel={cat.label}
            >
              {cat.image ? (
                <Image source={cat.image} style={styles.categoryImage} resizeMode="contain" />
              ) : (
                <View style={[styles.categoryImage, styles.iconCircle]}>
                  <Ionicons name={cat.icon} size={40} color={colors.green} />
                </View>
              )}
              <Text style={styles.categoryLabel}>{cat.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.yourHeader}>
          <Text style={styles.heading}>Your Resources</Text>
          <Pressable
            onPress={() => setAdding(true)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Add a resource"
          >
            <Ionicons name="add-circle-outline" size={34} color={colors.textPrimary} />
          </Pressable>
        </View>

        {showTip && (
          <View style={[styles.card, styles.tipCard]}>
            <View style={styles.tipRow}>
              {tipImage ? (
                <Image source={tipImage} style={styles.tipImage} resizeMode="contain" />
              ) : (
                <View style={[styles.tipImage, styles.tipIconCircle]}>
                  <Ionicons name="heart-outline" size={34} color={colors.terracotta} />
                </View>
              )}
              <View style={styles.flex}>
                <Text style={styles.tipText}>
                  What helps you cope with eating disorder? Hobbies, fun activities, inspiring
                  quotes...
                </Text>
                <Text style={[styles.tipText, styles.tipTextSpaced]}>Add them here!</Text>
              </View>
            </View>
            <Pressable
              onPress={() => setTipDismissed(true)}
              style={styles.gotIt}
              hitSlop={10}
              accessibilityRole="button"
            >
              <Text style={styles.gotItText}>Got it</Text>
            </Pressable>
          </View>
        )}

        {resources.length > 0 && (
          <View style={[styles.card, styles.listCard]}>
            {resources.map((r, i) => (
              <View key={r.id} style={[styles.resourceRow, i > 0 && styles.resourceDivider]}>
                <View style={styles.flex}>
                  <Text style={styles.resourceKind}>{KIND_LABEL[r.kind]}</Text>
                  <Text style={[styles.resourceText, r.kind === 'quote' && styles.quoteText]}>
                    {r.kind === 'quote' ? `“${r.text}”` : r.text}
                  </Text>
                </View>
                <Pressable
                  onPress={() => confirmDelete(r)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${r.text}`}
                >
                  <Ionicons name="close" size={20} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={adding} transparent animationType="slide" onRequestClose={closeForm}>
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={styles.flex} onPress={closeForm} accessibilityLabel="Close" />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Add a resource</Text>

            <View style={styles.chips}>
              {KINDS.map((k) => {
                const selected = k.key === kind;
                return (
                  <Pressable
                    key={k.key}
                    onPress={() => setKind(k.key)}
                    style={[styles.chip, selected && styles.chipSelected]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {k.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={
                kind === 'quote' ? 'A quote that lifts you up' : 'Something that helps you cope'
              }
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              multiline
              autoFocus
            />

            <View style={styles.sheetButtons}>
              <Pressable style={[styles.button, styles.buttonOutline]} onPress={closeForm}>
                <Text style={[styles.buttonText, styles.buttonOutlineText]}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.buttonPrimary, !text.trim() && styles.buttonDisabled]}
                onPress={save}
                disabled={!text.trim()}
              >
                <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Save</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

// Matches radius.card in the Home page theme (src/theme.ts on feature/home-page).
const CARD_RADIUS = 22;

const cardShadow = {
  shadowColor: '#000',
  shadowOpacity: 0.05,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: 24,
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 2,
    marginLeft: 20,
    marginBottom: 16,
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 7,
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
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingHorizontal: 20,
  },
  carouselOuter: {
    marginTop: 18,
  },
  carousel: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    gap: 16,
  },
  categoryCard: {
    width: 156,
    height: 156,
    borderRadius: CARD_RADIUS,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  categoryCardPressed: {
    backgroundColor: colors.segmentBg,
  },
  categoryImage: {
    width: 80,
    height: 80,
  },
  iconCircle: {
    borderRadius: 40,
    backgroundColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  yourHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 36,
  },
  card: {
    marginTop: 28,
    marginHorizontal: 16,
    borderRadius: CARD_RADIUS,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },
  tipCard: {
    padding: 18,
  },
  tipRow: {
    flexDirection: 'row',
    gap: 14,
  },
  tipImage: {
    width: 72,
    height: 72,
  },
  tipIconCircle: {
    borderRadius: 36,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipText: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tipTextSpaced: {
    marginTop: 18,
  },
  gotIt: {
    alignSelf: 'flex-end',
    marginTop: 12,
  },
  gotItText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.green,
    textDecorationLine: 'underline',
  },
  listCard: {
    paddingHorizontal: 18,
  },
  resourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  resourceDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  resourceKind: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  resourceText: {
    marginTop: 3,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  quoteText: {
    fontStyle: 'italic',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(38, 51, 44, 0.35)',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_RADIUS,
    padding: 20,
    paddingBottom: 36,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderControl,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  chipTextSelected: {
    color: colors.surface,
  },
  input: {
    marginTop: 16,
    minHeight: 96,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 16,
    color: colors.textPrimary,
    textAlignVertical: 'top',
  },
  sheetButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  buttonOutline: {
    borderWidth: 1,
    borderColor: colors.borderControl,
    backgroundColor: colors.surface,
  },
  buttonPrimary: {
    backgroundColor: colors.green,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  buttonOutlineText: {
    color: colors.textPrimary,
  },
  buttonPrimaryText: {
    color: colors.surface,
  },
});