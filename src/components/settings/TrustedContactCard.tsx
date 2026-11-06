import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { TextField } from '@/components/auth/TextField';
import { DarkButton } from '@/components/checkin/CheckInParts';
import { colors } from '@/constants/colors';
import {
  cleanPhone,
  getTrustedContact,
  isValidPhone,
  saveTrustedContact,
  type TrustedContact,
} from '@/storage/support';

const HELLO = 'Hey, could use a quick chat right now. No need to fix anything, just say hi.';

function smsLink(phone: string) {
  return `sms:${cleanPhone(phone)}?body=${encodeURIComponent(HELLO)}`;
}

// "Your person": one trusted contact, with Text and Call buttons.
// mode="manage" shows edit/remove (Get support screen); mode="reach" only the buttons (urge timer).
export function TrustedContactCard({ mode = 'manage' }: { mode?: 'manage' | 'reach' }) {
  const [contact, setContact] = useState<TrustedContact | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getTrustedContact().then((c) => {
        if (!active) return;
        setContact(c);
        setLoaded(true);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  function startEdit() {
    setName(contact?.name ?? '');
    setPhone(contact?.phone ?? '');
    setError(null);
    setEditing(true);
  }

  async function save() {
    if (!isValidPhone(phone)) {
      setError('Enter a phone number with 7 to 15 digits.');
      return;
    }
    const next = { name: name.trim() || 'My person', phone: phone.trim() };
    await saveTrustedContact(next);
    setContact(next);
    setEditing(false);
  }

  async function remove() {
    await saveTrustedContact(null);
    setContact(null);
    setEditing(false);
  }

  if (!loaded) return null;

  if (mode === 'reach') {
    if (!contact) {
      return <Text style={styles.muted}>Tip: add your person in Settings → Get support, and they’ll show up here.</Text>;
    }
    return <ReachButtons contact={contact} />;
  }

  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <Ionicons name="people-outline" size={20} color={colors.greenDark} />
        <Text style={styles.title}>Your person</Text>
      </View>

      {editing ? (
        <View style={styles.form}>
          <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. Mom, Priya" autoCapitalize="words" />
          <TextField
            label="Phone number"
            value={phone}
            onChangeText={(t) => {
              setPhone(t);
              setError(null);
            }}
            keyboardType="phone-pad"
            placeholder="e.g. 905 555 0123"
            error={error}
          />
          <DarkButton label="Save" onPress={save} />
          <View style={styles.linkRow}>
            <Pressable onPress={() => setEditing(false)} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.link}>Cancel</Text>
            </Pressable>
            {contact ? (
              <Pressable onPress={remove} accessibilityRole="button" hitSlop={8}>
                <Text style={[styles.link, styles.danger]}>Remove</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : contact ? (
        <>
          <Text style={styles.body}>
            {contact.name} · {contact.phone}
          </Text>
          <ReachButtons contact={contact} />
          <Pressable onPress={startEdit} accessibilityRole="button" hitSlop={8} style={styles.editLink}>
            <Text style={styles.link}>Edit</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.body}>
            Someone you trust to text when things feel heavy. They’ll appear on your urge timer too. Saved only on
            this phone.
          </Text>
          <DarkButton label="Add your person" onPress={startEdit} />
        </>
      )}
    </View>
  );
}

function ReachButtons({ contact }: { contact: TrustedContact }) {
  return (
    <View style={styles.reachRow}>
      <Pressable
        onPress={() => Linking.openURL(smsLink(contact.phone)).catch(() => {})}
        accessibilityRole="button"
        accessibilityLabel={`Text ${contact.name}`}
        style={[styles.reach, styles.reachPrimary]}
      >
        <Ionicons name="chatbox-outline" size={18} color={colors.surface} />
        <Text style={styles.reachPrimaryText}>Text {contact.name}</Text>
      </Pressable>
      <Pressable
        onPress={() => Linking.openURL(`tel:${cleanPhone(contact.phone)}`).catch(() => {})}
        accessibilityRole="button"
        accessibilityLabel={`Call ${contact.name}`}
        style={styles.reach}
      >
        <Ionicons name="call-outline" size={18} color={colors.greenDark} />
        <Text style={styles.reachText}>Call</Text>
      </Pressable>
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
    gap: 12,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  body: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
  muted: { fontSize: 13, lineHeight: 18, color: colors.textMuted, textAlign: 'center' },
  form: { gap: 12 },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between' },
  editLink: { alignSelf: 'flex-start' },
  link: { fontSize: 14, fontWeight: '600', color: colors.green, textDecorationLine: 'underline' },
  danger: { color: colors.danger },
  reachRow: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  reach: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.greenTint,
  },
  reachPrimary: { backgroundColor: colors.green, flexShrink: 1 },
  reachText: { fontSize: 14, fontWeight: '700', color: colors.greenDark },
  reachPrimaryText: { fontSize: 14, fontWeight: '700', color: colors.surface, flexShrink: 1 },
});
