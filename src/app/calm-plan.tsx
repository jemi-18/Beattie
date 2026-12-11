import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { DarkButton } from '@/components/checkin/CheckInParts';
import { colors } from '@/constants/colors';
import { getCalmPlan, MAX_ITEM_LENGTH, MAX_PLAN_ITEMS, PLAN_IDEAS, saveCalmPlan } from '@/storage/calmPlan';

// "My calm plan": write down what helps you in a calm moment, so it's there when an urge hits.
export default function CalmPlanScreen() {
  const router = useRouter();
  const [items, setItems] = useState<string[] | null>(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);

  useEffect(() => {
    getCalmPlan().then(setItems);
  }, []);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/urge'));

  if (!items) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  const full = items.length >= MAX_PLAN_ITEMS;

  function add(text: string) {
    const t = text.trim();
    if (!t || full) return;
    if (items!.some((i) => i.toLowerCase() === t.toLowerCase())) return;
    setNotice(null);
    setItems([...items!, t]);
    setDraft('');
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= items!.length) return;
    const next = [...items!];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
  }

  async function save() {
    setSaving(true);
    try {
      await saveCalmPlan(draft.trim() && !full ? [...items!, draft.trim()] : items!);
      goBack();
    } catch {
      setNotice({ text: 'Couldn’t save your plan. Please try again.', tone: 'error' });
      setSaving(false);
    }
  }

  const ideas = PLAN_IDEAS.filter((idea) => !items.some((i) => i.toLowerCase() === idea.toLowerCase()));

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} style={styles.back}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          My calm plan
        </Text>
        <Text style={styles.subtitle}>
          A few small things that help you. Written now, while things are calm, so they’re ready on your urge timer.
        </Text>

        <View style={styles.card}>
          {items.length ? (
            items.map((item, i) => (
              <View key={`${i}-${item}`} style={[styles.row, i > 0 && styles.divider]}>
                <Text style={styles.number}>{i + 1}</Text>
                <Text style={styles.item}>{item}</Text>
                <Pressable onPress={() => move(i, -1)} disabled={i === 0} accessibilityRole="button" accessibilityLabel={`Move ${item} up`} hitSlop={6}>
                  <Ionicons name="chevron-up" size={18} color={i === 0 ? colors.borderControl : colors.textMuted} />
                </Pressable>
                <Pressable
                  onPress={() => setItems(items.filter((_, k) => k !== i))}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item}`}
                  hitSlop={6}
                >
                  <Ionicons name="close" size={18} color={colors.textMuted} />
                </Pressable>
              </View>
            ))
          ) : (
            <Text style={styles.muted}>Your plan is empty. Add something below, or tap an idea.</Text>
          )}

          {!full ? (
            <View style={styles.addRow}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="e.g. Call my sister"
                placeholderTextColor={colors.textMuted}
                maxLength={MAX_ITEM_LENGTH}
                returnKeyType="done"
                onSubmitEditing={() => add(draft)}
                style={styles.input}
                accessibilityLabel="Add a step to your calm plan"
              />
              <Pressable
                onPress={() => add(draft)}
                disabled={!draft.trim()}
                accessibilityRole="button"
                accessibilityLabel="Add step"
                style={[styles.addButton, !draft.trim() && styles.addOff]}
              >
                <Text style={styles.addText}>Add</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.muted}>That’s {MAX_PLAN_ITEMS} steps. A short plan is easier to use in a hard moment.</Text>
          )}
        </View>

        {ideas.length && !full ? (
          <View style={styles.ideas}>
            <Text style={styles.ideasTitle}>Ideas to start from</Text>
            <View style={styles.ideaWrap}>
              {ideas.map((idea) => (
                <Pressable key={idea} onPress={() => add(idea)} accessibilityRole="button" accessibilityLabel={`Add ${idea}`} style={styles.idea}>
                  <Ionicons name="add" size={14} color={colors.greenDark} />
                  <Text style={styles.ideaText}>{idea}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {notice ? <NoticeCard message={notice.text} tone={notice.tone} /> : null}

        <DarkButton label="Save my plan" onPress={save} loading={saving} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
  back: { alignSelf: 'flex-start', marginTop: 8 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted, marginTop: -6 },
  muted: { fontSize: 13, lineHeight: 18, color: colors.textMuted },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 4,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },
  number: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.greenTint,
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
    overflow: 'hidden',
  },
  item: { flex: 1, fontSize: 15, color: colors.textPrimary },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  input: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  addButton: { backgroundColor: colors.green, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 11 },
  addOff: { opacity: 0.4 },
  addText: { fontSize: 15, fontWeight: '700', color: colors.surface },

  ideas: { gap: 8 },
  ideasTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  ideaWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  idea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.greenTint,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ideaText: { fontSize: 13, fontWeight: '600', color: colors.greenDark },
});
