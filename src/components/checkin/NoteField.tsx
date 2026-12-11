import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '@/constants/colors';

export const NOTE_MAX = 120;

// An optional one-line note on a meal or urge, e.g. "after a stressful call".
// Saved in the entry's `situation` field.
export function NoteField({
  value,
  onChange,
  placeholder = 'e.g. after a stressful call',
}: {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Add a note (optional)</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        maxLength={NOTE_MAX}
        returnKeyType="done"
        style={styles.input}
        accessibilityLabel="Note"
      />
      <Text style={styles.hint}>
        Only you can see this. {value.length > NOTE_MAX - 20 ? `${NOTE_MAX - value.length} characters left.` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  label: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  input: {
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  hint: { fontSize: 12, color: colors.textMuted },
});
