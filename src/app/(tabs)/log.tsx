import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { TagChip } from '@/components/meal/TagChip';
import { colors } from '@/constants/colors';
import { searchFoods, SLOT_LABELS, slotForTime, stayingPower, type Food } from '@/data/foods';
import { rescheduleNudges } from '@/notifications/nudges';
import { getWindowTimes } from '@/storage/windows';
import { createEntry, listEntries } from '@/storage/db';
import {
  addFavourite,
  favouriteId,
  getFavourites,
  removeFavourite,
  type FavouriteMeal,
} from '@/storage/favourites';
import type { Entry, MealFood, MealSlot, NutritionTag } from '@/storage/types';

const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function LogMealScreen() {
  const router = useRouter();
  const [slot, setSlot] = useState<MealSlot>(() => slotForTime());
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<MealFood[]>([]);
  const [otherOpen, setOtherOpen] = useState(false);
  const [otherFood, setOtherFood] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentMeals, setRecentMeals] = useState<Entry[]>([]);
  const [favourites, setFavourites] = useState<FavouriteMeal[]>([]);
  const [editingFavs, setEditingFavs] = useState(false);

  // Fresh start each time the tab opens.
  useFocusEffect(
    useCallback(() => {
      setSlot(slotForTime());
      getWindowTimes().then(() => setSlot(slotForTime())); // match the person's own window times
      setQuery('');
      setOtherOpen(false);
      setOtherFood('');
      setSelected([]);
      setError(null);
      setSaving(false);
      setEditingFavs(false);
      // For quick log: recent meals ("same as last time") and saved favourites.
      listEntries({ type: 'meal', limit: 40 }).then(setRecentMeals).catch(() => setRecentMeals([]));
      getFavourites().then(setFavourites);
    }, [])
  );

  // The most recent meal of this type that had foods, for "Same as last <meal>".
  const lastSame = recentMeals.find((m) => m.mealSlot === slot && m.foods.length) ?? null;
  const selectedId = selected.length ? favouriteId(selected) : '';
  const isFavourite = favourites.some((f) => f.id === selectedId);

  async function toggleFavourite() {
    if (!selected.length) return;
    setFavourites(isFavourite ? await removeFavourite(selectedId) : await addFavourite(selected));
  }

  const results = useMemo(() => searchFoods(query, slot), [query, slot]);
  const trimmed = query.trim();
  const exactMatch = results.some((f) => f.name.toLowerCase() === trimmed.toLowerCase());
  const isSelected = (id: string) => selected.some((f) => f.id === id);

  const allTags = useMemo(
    () => Array.from(new Set(selected.flatMap((f) => f.tags))) as NutritionTag[],
    [selected]
  );
  const power = selected.length ? stayingPower(allTags) : null;

  function toggleFood(food: Food) {
    setSelected((list) =>
      list.some((f) => f.id === food.id)
        ? list.filter((f) => f.id !== food.id)
        : [...list, { id: food.id, name: food.name, tags: food.tags }]
    );
  }

  function addCustom() {
    if (!trimmed) return;
    const id = `custom:${trimmed.toLowerCase()}`;
    if (!isSelected(id)) setSelected((list) => [...list, { id, name: trimmed, tags: [] }]);
    setQuery('');
  }

  // "Other" at the bottom of the list: type a food that isn't listed.
  function addOtherFood() {
    const name = otherFood.trim();
    if (!name) return;
    const id = `custom:${name.toLowerCase()}`;
    if (!isSelected(id)) setSelected((list) => [...list, { id, name, tags: [] }]);
    setOtherFood('');
    setOtherOpen(false);
  }

  function removeFood(id: string) {
    setSelected((list) => list.filter((f) => f.id !== id));
  }

  async function saveMeal() {
    if (!selected.length || saving) return;
    setSaving(true);
    setError(null);
    try {
      const entry = await createEntry({
        type: 'meal',
        mealSlot: slot,
        foods: selected,
        note: selected.map((f) => f.name).join(', '),
      });
      rescheduleNudges();
      router.push({ pathname: '/check-in/before', params: { id: entry.id } });
    } catch {
      setError('Something went wrong while saving. Please try again.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Pressable
              onPress={() => router.navigate('/today')}
              accessibilityRole="button"
              accessibilityLabel="Back to Today"
              hitSlop={10}
            >
              <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
            </Pressable>
            <Text style={styles.title} accessibilityRole="header">
              Log a meal
            </Text>
          </View>

          {/* Meal type */}
          <View style={styles.slotRow} accessibilityRole="radiogroup">
            {SLOTS.map((s) => {
              const active = s === slot;
              return (
                <Pressable
                  key={s}
                  onPress={() => setSlot(s)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[styles.slotChip, active && styles.slotChipActive]}
                >
                  <Text style={[styles.slotText, active && styles.slotTextActive]}>{SLOT_LABELS[s]}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Quick log */}
          {lastSame || favourites.length ? (
            <View style={styles.quickWrap}>
              <View style={styles.quickTop}>
                <Text style={styles.label}>Quick log</Text>
                {favourites.length ? (
                  <Pressable onPress={() => setEditingFavs((e) => !e)} accessibilityRole="button" hitSlop={8}>
                    <Text style={styles.quickEdit}>{editingFavs ? 'Done' : 'Edit favourites'}</Text>
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.quickRow}>
                {lastSame && !editingFavs ? (
                  <Pressable
                    onPress={() => setSelected(lastSame.foods)}
                    accessibilityRole="button"
                    accessibilityLabel={`Same as last ${SLOT_LABELS[slot].toLowerCase()}: ${lastSame.foods.map((f) => f.name).join(', ')}`}
                    style={[styles.quickChip, styles.quickSame]}
                  >
                    <Ionicons name="repeat" size={14} color={colors.lavenderText} />
                    <Text style={[styles.quickText, { color: colors.lavenderText }]} numberOfLines={1}>
                      Same as last {SLOT_LABELS[slot].toLowerCase()}
                    </Text>
                  </Pressable>
                ) : null}
                {favourites.map((fav) => {
                  const label = fav.foods.map((f) => f.name).join(', ');
                  return (
                    <Pressable
                      key={fav.id}
                      onPress={async () =>
                        editingFavs ? setFavourites(await removeFavourite(fav.id)) : setSelected(fav.foods)
                      }
                      accessibilityRole="button"
                      accessibilityLabel={editingFavs ? `Remove favourite ${label}` : `Favourite: ${label}`}
                      style={styles.quickChip}
                    >
                      <Ionicons
                        name={editingFavs ? 'close' : 'star'}
                        size={14}
                        color={editingFavs ? colors.danger : colors.yellowText}
                      />
                      <Text style={styles.quickText} numberOfLines={1}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Search */}
          <View style={styles.search}>
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search foods, e.g. burrito"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              accessibilityLabel="Search foods"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={() => (results.length === 0 ? addCustom() : undefined)}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} accessibilityLabel="Clear search" hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {/* What's in this meal */}
          {selected.length ? (
            <View style={styles.selectedWrap}>
              <View style={styles.quickTop}>
                <Text style={styles.label}>In this meal</Text>
                <Pressable
                  onPress={toggleFavourite}
                  accessibilityRole="button"
                  accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save as a favourite'}
                  hitSlop={8}
                  style={styles.favButton}
                >
                  <Ionicons name={isFavourite ? 'star' : 'star-outline'} size={16} color={colors.yellowText} />
                  <Text style={styles.favText}>{isFavourite ? 'Favourite' : 'Save as favourite'}</Text>
                </Pressable>
              </View>
              <View style={styles.selectedRow}>
                {selected.map((f) => (
                  <Pressable
                    key={f.id}
                    onPress={() => removeFood(f.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${f.name}`}
                    style={styles.selectedChip}
                  >
                    <Text style={styles.selectedChipText}>{f.name}</Text>
                    <Ionicons name="close" size={14} color={colors.greenDark} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Results */}
          <View style={styles.listCard}>
            {!query ? <Text style={styles.listHint}>Common for {SLOT_LABELS[slot].toLowerCase()}</Text> : null}

            {results.map((food, i) => {
              const on = isSelected(food.id);
              return (
                <Pressable
                  key={food.id}
                  onPress={() => toggleFood(food)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={food.name}
                  style={[styles.foodRow, i > 0 && styles.foodRowDivider]}
                >
                  <View style={styles.foodInfo}>
                    <Text style={styles.foodName}>{food.name}</Text>
                    <View style={styles.tagRow}>
                      <Text style={styles.serving}>{food.serving}</Text>
                      {food.tags.slice(0, 2).map((t) => (
                        <TagChip key={t} tag={t} />
                      ))}
                    </View>
                  </View>
                  <View style={[styles.toggle, on && styles.toggleOn]}>
                    <Ionicons name={on ? 'checkmark' : 'add'} size={18} color={on ? colors.surface : colors.textPrimary} />
                  </View>
                </Pressable>
              );
            })}

            {trimmed && !exactMatch ? (
              <Pressable
                onPress={addCustom}
                accessibilityRole="button"
                style={[styles.foodRow, results.length > 0 && styles.foodRowDivider]}
              >
                <View style={styles.foodInfo}>
                  <Text style={styles.foodName}>Add “{trimmed}”</Text>
                  <Text style={styles.serving}>Not on the list? Add it as your own food.</Text>
                </View>
                <View style={styles.toggle}>
                  <Ionicons name="add" size={18} color={colors.textPrimary} />
                </View>
              </Pressable>
            ) : null}

            {!trimmed ? (
              <View style={[results.length > 0 && styles.foodRowDivider]}>
                <Pressable
                  onPress={() => setOtherOpen((o) => !o)}
                  accessibilityRole="button"
                  accessibilityLabel="Other. Add a food that isn’t on the list"
                  accessibilityState={{ expanded: otherOpen }}
                  style={styles.foodRow}
                >
                  <View style={styles.foodInfo}>
                    <Text style={styles.foodName}>Other</Text>
                    <Text style={styles.serving}>Not on the list? Type what you ate.</Text>
                  </View>
                  <View style={[styles.toggle, otherOpen && styles.toggleOn]}>
                    <Ionicons
                      name={otherOpen ? 'chevron-up' : 'create-outline'}
                      size={18}
                      color={otherOpen ? colors.surface : colors.textPrimary}
                    />
                  </View>
                </Pressable>
                {otherOpen ? (
                  <View style={styles.otherRow}>
                    <TextInput
                      value={otherFood}
                      onChangeText={setOtherFood}
                      placeholder="e.g. Mom’s dal and rice"
                      placeholderTextColor={colors.textMuted}
                      maxLength={40}
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={addOtherFood}
                      style={styles.otherInput}
                      accessibilityLabel="Food that isn’t on the list"
                    />
                    <Pressable
                      onPress={addOtherFood}
                      disabled={!otherFood.trim()}
                      accessibilityRole="button"
                      accessibilityLabel="Add this food"
                      style={[styles.otherAdd, !otherFood.trim() && styles.otherAddOff]}
                    >
                      <Text style={styles.otherAddText}>Add</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>

          {/* Calories hidden */}
          <View style={styles.hiddenCard}>
            <View style={styles.hiddenHeader}>
              <Ionicons name="lock-closed-outline" size={16} color={colors.lavenderText} />
              <Text style={styles.hiddenTitle}>Calories hidden by design</Text>
            </View>
            <Text style={styles.hiddenText}>
              BEATTIE looks at what’s in your meals to spot gaps and patterns. You’ll never see a number
              to chase.
            </Text>
          </View>

          {/* Staying power */}
          {power ? (
            <View style={styles.card}>
              <View style={styles.powerTop}>
                <Text style={styles.powerTitle}>Staying power</Text>
                <Text style={styles.powerLevel}>{power.level}</Text>
              </View>
              <View style={styles.powerTrack}>
                <View style={[styles.powerFill, { width: `${Math.round(power.amount * 100)}%` }]} />
              </View>
              <Text style={styles.powerDetail}>{power.detail}</Text>
            </View>
          ) : null}

          {error ? <NoticeCard message={error} tone="error" /> : null}
        </ScrollView>

        {/* Save */}
        <View style={styles.footer}>
          <Pressable
            onPress={saveMeal}
            disabled={!selected.length || saving}
            accessibilityRole="button"
            accessibilityState={{ disabled: !selected.length || saving }}
            style={({ pressed }) => [
              styles.saveButton,
              (!selected.length || saving) && styles.saveDisabled,
              pressed && styles.pressed,
            ]}
          >
            {saving ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <>
                <Text style={styles.saveText}>
                  {selected.length ? 'Next: how are you arriving?' : 'Pick what you ate'}
                </Text>
                {selected.length ? <Ionicons name="arrow-forward" size={18} color={colors.surface} /> : null}
              </>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 14 },
  pressed: { opacity: 0.85 },

  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  title: { fontSize: 26, fontWeight: '700', color: colors.textPrimary },

  slotRow: { flexDirection: 'row', gap: 6 },
  slotChip: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    backgroundColor: colors.surface,
  },
  slotChipActive: { backgroundColor: colors.green, borderColor: colors.green },
  slotText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  slotTextActive: { color: colors.surface },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  searchInput: { flex: 1, minWidth: 0, fontSize: 16, color: colors.textPrimary, paddingVertical: 12 },

  label: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  selectedWrap: { gap: 8 },
  quickWrap: { gap: 8 },
  quickTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  quickEdit: { fontSize: 13, fontWeight: '600', color: colors.green },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
    backgroundColor: colors.yellow,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  quickSame: { backgroundColor: colors.lavender },
  quickText: { fontSize: 13, fontWeight: '600', color: colors.yellowText, flexShrink: 1 },
  favButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  favText: { fontSize: 13, fontWeight: '600', color: colors.yellowText },
  selectedRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.greenTint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  selectedChipText: { fontSize: 13, fontWeight: '600', color: colors.greenDark },

  otherRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 14 },
  otherInput: {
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
  otherAdd: { backgroundColor: colors.green, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 11 },
  otherAddOff: { opacity: 0.4 },
  otherAddText: { fontSize: 15, fontWeight: '700', color: colors.surface },
  listCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  listHint: { fontSize: 13, color: colors.textMuted, paddingTop: 10 },
  foodRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  foodRowDivider: { borderTopWidth: 1, borderTopColor: colors.divider },
  foodInfo: { flex: 1, gap: 5 },
  foodName: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  serving: { fontSize: 12, color: colors.textMuted },
  toggle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleOn: { backgroundColor: colors.green, borderColor: colors.green },

  hiddenCard: { backgroundColor: colors.lavender, borderRadius: 20, padding: 16, gap: 6 },
  hiddenHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hiddenTitle: { fontSize: 14, fontWeight: '700', color: colors.lavenderText },
  hiddenText: { fontSize: 13, lineHeight: 19, color: colors.lavenderText },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  powerTop: { flexDirection: 'row', justifyContent: 'space-between' },
  powerTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  powerLevel: { fontSize: 15, fontWeight: '700', color: colors.green },
  powerTrack: { height: 6, borderRadius: 999, backgroundColor: colors.greenTrack, overflow: 'hidden' },
  powerFill: { height: '100%', borderRadius: 999, backgroundColor: colors.green },
  powerDetail: { fontSize: 13, lineHeight: 18, color: colors.textMuted },

  footer: { paddingHorizontal: 20, paddingVertical: 12, backgroundColor: colors.background },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 54,
    borderRadius: 999,
    backgroundColor: colors.textPrimary,
  },
  saveDisabled: { opacity: 0.45 },
  saveText: { color: colors.surface, fontSize: 16, fontWeight: '700' },
});
