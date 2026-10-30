import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs, { type MainTab } from '../components/BottomTabs';
import { createEntry } from '../storage/db';
import type { Entry, UrgeOutcome } from '../storage/types';
import { colors, radius } from '../theme';
import type { HomeActionRoute } from './HomeScreen';

export type AppRoute = MainTab | HomeActionRoute;

interface AppScreenProps {
  route: Exclude<AppRoute, 'Home'>;
  entries: Entry[];
  loadingEntries: boolean;
  entriesError: string | null;
  onBack: () => void;
  onNavigate: (route: HomeActionRoute) => void;
  onSelectTab: (tab: MainTab) => void;
  onEntriesChanged: () => Promise<void>;
}

const FEELINGS = ['Anxious', 'Overwhelmed', 'Lonely', 'Tired', 'Restless'];

export default function AppScreen({
  route,
  entries,
  loadingEntries,
  entriesError,
  onBack,
  onNavigate,
  onSelectTab,
  onEntriesChanged,
}: AppScreenProps) {
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [situation, setSituation] = useState('');
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState<UrgeOutcome | null>(null);
  const [copingUsed, setCopingUsed] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedTab: MainTab =
    route === 'Diary' || route === 'Trends' || route === 'Profile'
      ? route
      : 'Home';
  const title =
    route === 'LogBefore'
      ? 'Add diary entry'
      : route === 'Urge'
        ? 'Pause with the urge'
        : route === 'Support'
          ? 'Support'
          : route;

  const saveEntry = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await createEntry({
        type: route === 'Urge' ? 'urge' : 'meal',
        emotions: selectedFeelings,
        situation: situation.trim() || null,
        note: note.trim() || null,
        copingUsed: route === 'Urge' ? copingUsed.trim() || null : null,
        outcome: route === 'Urge' ? outcome : null,
      });
      await onEntriesChanged();
      onBack();
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : 'Unable to save your entry.'
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleFeeling = (feeling: string) => {
    setSelectedFeelings((current) =>
      current.includes(feeling)
        ? current.filter((item) => item !== feeling)
        : [...current, feeling]
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to home"
          onPress={onBack}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {route === 'Support' ? (
          <View style={styles.card}>
            <Text style={styles.heading}>You deserve support.</Text>
            <Text style={styles.body}>
              Take a moment to breathe, or reach out to someone you trust. If
              you may be in immediate danger, contact your local emergency
              services.
            </Text>
            <ActionButton
              label="Take a pause"
              onPress={() => onNavigate('Urge')}
            />
          </View>
        ) : null}

        {route === 'Urge' || route === 'LogBefore' ? (
          <View style={styles.card}>
            <Text style={styles.heading}>
              {route === 'Urge'
                ? 'What are you feeling right now?'
                : 'How are you feeling?'}
            </Text>
            <Text style={styles.body}>Choose any that fit. You can skip this.</Text>
            <View style={styles.chipRow}>
              {FEELINGS.map((feeling) => {
                const selected = selectedFeelings.includes(feeling);
                return (
                  <Pressable
                    key={feeling}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => toggleFeeling(feeling)}
                    style={[
                      styles.feelingChip,
                      selected && styles.selectedFeelingChip,
                    ]}
                  >
                    <Text
                      style={[
                        styles.feelingText,
                        selected && styles.selectedFeelingText,
                      ]}
                    >
                      {feeling}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>What was happening? (optional)</Text>
            <TextInput
              value={situation}
              onChangeText={setSituation}
              placeholder="A situation, place, or thought"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              maxLength={300}
            />

            {route === 'Urge' ? (
              <>
                <Text style={styles.fieldLabel}>What did you do?</Text>
                <TextInput
                  value={copingUsed}
                  onChangeText={setCopingUsed}
                  placeholder="Anything that helped, or leave blank"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                  maxLength={300}
                />
                <Text style={styles.fieldLabel}>How did it go? (optional)</Text>
                <View style={styles.chipRow}>
                  {([
                    ['resisted', 'Rode it out'],
                    ['acted', 'Acted on it'],
                  ] as const).map(([value, label]) => {
                    const selected = outcome === value;
                    return (
                      <Pressable
                        key={value}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        onPress={() => setOutcome(selected ? null : value)}
                        style={[
                          styles.feelingChip,
                          selected && styles.selectedFeelingChip,
                        ]}
                      >
                        <Text
                          style={[
                            styles.feelingText,
                            selected && styles.selectedFeelingText,
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            <Text style={styles.fieldLabel}>Anything else? (optional)</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Add a note"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.multilineInput]}
              multiline
              textAlignVertical="top"
              maxLength={2000}
            />
            {saveError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                Could not save your entry: {saveError}
              </Text>
            ) : null}
            <ActionButton
              label={saving ? 'Saving…' : 'Save entry'}
              disabled={saving}
              onPress={() => void saveEntry()}
            />
          </View>
        ) : null}

        {route === 'Diary' ? (
          <View style={styles.card}>
            <Text style={styles.heading}>Your entries</Text>
            {loadingEntries ? (
              <Text style={styles.body}>Loading your entries…</Text>
            ) : entriesError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                Your entries could not be loaded: {entriesError}
              </Text>
            ) : entries.length ? (
              entries.map((entry) => (
                <View key={entry.id} style={styles.entry}>
                  <Text style={styles.entryTitle}>
                    {entry.type === 'meal'
                      ? 'Food diary'
                      : entry.type === 'urge'
                        ? 'Urge check-in'
                        : entry.type === 'episode'
                          ? 'Eating episode'
                          : 'Mood check-in'}
                  </Text>
                  <Text style={styles.body}>
                    {new Date(entry.occurredAt).toLocaleString()}
                  </Text>
                  {entry.emotions.length ? (
                    <Text style={styles.body}>{entry.emotions.join(', ')}</Text>
                  ) : null}
                  {entry.situation ? (
                    <Text style={styles.body}>{entry.situation}</Text>
                  ) : null}
                  {entry.note ? <Text style={styles.body}>{entry.note}</Text> : null}
                </View>
              ))
            ) : (
              <Text style={styles.body}>Your saved entries will appear here.</Text>
            )}
            <ActionButton
              label="Add diary entry"
              onPress={() => onNavigate('LogBefore')}
            />
          </View>
        ) : null}

        {route === 'Trends' ? (
          <View style={styles.card}>
            <Text style={styles.heading}>A gentle look back</Text>
            <Text style={styles.body}>
              {loadingEntries
                ? 'Loading your entries…'
                : entriesError
                  ? `Your entries could not be loaded: ${entriesError}`
                  : `You logged ${entries.filter((entry) => entry.occurredAt >= Date.now() - 7 * 24 * 60 * 60 * 1000).length} entries in the past 7 days.`}
            </Text>
            {!loadingEntries && !entriesError ? (
              <Text style={styles.body}>
                There is no right or wrong pattern—this is simply your record.
              </Text>
            ) : null}
          </View>
        ) : null}

        {route === 'Profile' ? (
          <View style={styles.card}>
            <Text style={styles.heading}>Your privacy matters</Text>
            <Text style={styles.body}>
              Your entries are stored on this device. Beattie is here to support
              reflection, without judgment.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <BottomTabs selected={selectedTab} onSelect={onSelectTab} />
    </SafeAreaView>
  );
}

function ActionButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.actionButton, disabled && styles.disabledButton]}
    >
      <Text style={styles.actionButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    minHeight: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  backButton: { width: 44, height: 44, justifyContent: 'center' },
  backText: { color: colors.green, fontSize: 34, lineHeight: 38 },
  title: { color: colors.textPrimary, fontSize: 17, fontWeight: '800' },
  scroll: { flex: 1 },
  content: { padding: 20, gap: 16 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  heading: { color: colors.textPrimary, fontSize: 22, fontWeight: '800' },
  body: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  feelingChip: {
    backgroundColor: colors.lavender,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  selectedFeelingChip: { backgroundColor: colors.green },
  feelingText: { color: colors.lavenderText, fontSize: 14, fontWeight: '700' },
  selectedFeelingText: { color: '#FFFFFF' },
  fieldLabel: { color: colors.textPrimary, fontSize: 14, fontWeight: '700' },
  input: {
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.textPrimary,
    fontSize: 15,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  multilineInput: { minHeight: 96 },
  actionButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: radius.pill,
    justifyContent: 'center',
    minHeight: 50,
    paddingHorizontal: 20,
  },
  actionButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  disabledButton: { opacity: 0.6 },
  errorText: { color: colors.terracotta, fontSize: 14, lineHeight: 20 },
  entry: {
    borderTopColor: colors.divider,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 6,
    paddingTop: 12,
  },
  entryTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
});
