import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState, type ComponentProps } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/auth/NoticeCard';
import { colors } from '@/constants/colors';
import { getCurrentUser, getSignInMethods, logOut, type SignUpMethod, type User } from '@/storage/auth';
import { exportAllData, listEntries } from '@/storage/db';
import { deleteAllLogs, deleteEverything } from '@/storage/reset';
import { cancelAllNudges } from '@/notifications/nudges';
import { resetTheme } from '@/storage/theme';
import { signOutOfProviders } from '@/storage/socialAuth';

const METHOD_LABELS: Record<SignUpMethod, string> = {
  email: 'Email',
  google: 'Google',
  facebook: 'Facebook',
  apple: 'Apple',
};

type IconName = ComponentProps<typeof Ionicons>['name'];
type Danger = 'logs' | 'account';

const DANGER_COPY: Record<Danger, { title: string; body: string; confirm: string }> = {
  logs: {
    title: 'Delete all your logs?',
    body: 'Every meal, check-in and urge on this phone will be erased, and your points reset. Your account stays. This can’t be undone.',
    confirm: 'Yes, delete my logs',
  },
  account: {
    title: 'Delete your account?',
    body: 'Your account, logs, points, nudge settings and saved contact will all be erased from this phone. This can’t be undone.',
    confirm: 'Yes, delete everything',
  },
};

export default function SettingsScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [confirming, setConfirming] = useState<Danger | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    text: string;
    tone: 'info' | 'error';
  } | null>(null);

  const [methods, setMethods] = useState<SignUpMethod[]>([]);

  const refresh = useCallback(() => {
    getCurrentUser().then((u) => {
      setUser(u);
      if (u) getSignInMethods(u.id).then(setMethods);
    });
    listEntries()
      .then((rows) => setCount(rows.length))
      .catch(() => setCount(0));
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
      setConfirming(null);
      setNotice(null);
    }, [refresh]),
  );

  async function exportData() {
    setNotice(null);
    setBusy('export');
    try {
      const json = await exportAllData();
      const fileName = `beattie-export-${new Date().toISOString().slice(0, 10)}.json`;
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        setNotice({ text: `Downloaded ${fileName}.`, tone: 'info' });
      } else {
        await Share.share({ title: fileName, message: json });
      }
    } catch {
      setNotice({
        text: 'Couldn’t export right now. Please try again.',
        tone: 'error',
      });
    } finally {
      setBusy(null);
    }
  }

  async function confirmDanger() {
    if (!confirming) return;
    setBusy(confirming);
    try {
      if (confirming === 'logs') {
        await deleteAllLogs();
        setConfirming(null);
        refresh();
        setNotice({
          text: 'All logs deleted. A fresh start whenever you’re ready.',
          tone: 'info',
        });
      } else {
        const current = user ?? (await getCurrentUser());
        if (!current) throw new Error('Not signed in');
        await deleteEverything(current.id, current.email);
        router.replace('/welcome');
      }
    } catch {
      setNotice({
        text: 'Something went wrong. Nothing else was changed, please try again.',
        tone: 'error',
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleLogOut() {
    setBusy('logout');
    await signOutOfProviders().catch(() => {});
    await cancelAllNudges().catch(() => {}); // reminders belong to this account
    resetTheme(); // the next person starts with the original look
    await logOut();
    router.replace('/welcome');
  }

  const confirmCard = confirming ? (
    <View style={styles.confirmCard} accessibilityLiveRegion="polite">
      <Text style={styles.confirmTitle}>{DANGER_COPY[confirming].title}</Text>
      <Text style={styles.confirmBody}>{DANGER_COPY[confirming].body}</Text>
      <View style={styles.confirmRow}>
        <Pressable onPress={() => setConfirming(null)} accessibilityRole="button" style={styles.cancelButton}>
          <Text style={styles.cancelText}>Keep it</Text>
        </Pressable>
        <Pressable
          onPress={confirmDanger}
          accessibilityRole="button"
          disabled={busy !== null}
          style={styles.dangerButton}
        >
          {busy === confirming ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <Text style={styles.dangerText}>{DANGER_COPY[confirming].confirm}</Text>
          )}
        </Pressable>
      </View>
    </View>
  ) : null;

  const name = user?.displayName || user?.email?.split('@')[0] || 'You';
  const since = user
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/today'))}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={10}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>

        <Text style={styles.title} accessibilityRole="header">
          Settings
        </Text>

        {/* Profile */}
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName} numberOfLines={1}>
              {name}
            </Text>
            {user?.email ? (
              <Text style={styles.profileMeta} numberOfLines={1}>
                {user.email}
              </Text>
            ) : null}
            {since ? <Text style={styles.profileMeta}>With Beattie since {since}</Text> : null}
          </View>
        </View>
        {methods.length ? (
          <Text style={styles.muted}>
            Signs in with {methods.map((m) => METHOD_LABELS[m]).join(' and ')}. Saved only on this phone.
          </Text>
        ) : null}

        {/* Support first: it matters most */}
        <Row
          icon="heart-circle-outline"
          tint={colors.peach}
          title="Get support"
          detail="Helplines, your person, and what Beattie isn’t"
          onPress={() => router.push('/support')}
        />

        <Text style={styles.sectionTitle}>App</Text>
        <View style={styles.group}>
          <Row
            grouped
            icon="notifications-outline"
            title="Nudges"
            detail="Reminders and quiet hours"
            onPress={() => router.push('/rhythm')}
          />
          <Row grouped icon="musical-notes-outline" title="Calm sounds" onPress={() => router.push('/calm')} />
          <Row grouped icon="sparkles-outline" title="Insights" detail="Patterns from your logs" onPress={() => router.push('/insights')} />
          <Row grouped icon="time-outline" title="History" detail="Edit or delete a meal or urge" onPress={() => router.push('/history')} />
          <Row grouped icon="star-outline" title="Your wins" onPress={() => router.push('/wins')} />
          <Row
            grouped
            icon="book-outline"
            title="See the intro again"
            onPress={() => router.push({ pathname: '/onboarding', params: { replay: '1' } })}
            last
          />
        </View>

        <Text style={styles.sectionTitle}>Your data</Text>
        <Text style={styles.muted}>
          Everything stays on this phone. Nothing is sent to a server.
          {count !== null ? ` You have ${count} ${count === 1 ? 'log' : 'logs'}.` : ''}
        </Text>
        <View style={styles.group}>
          <Row
            grouped
            icon="download-outline"
            title="Export my data"
            detail="A copy of all your logs, as a JSON file"
            onPress={exportData}
            loading={busy === 'export'}
          />
          <Row
            grouped
            icon="trash-outline"
            title="Delete all logs"
            danger
            onPress={() => {
              setNotice(null);
              setConfirming('logs');
            }}
            last
          />
        </View>
        {confirming === 'logs' ? confirmCard : null}

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.group}>
          <Row grouped icon="log-out-outline" title="Log out" onPress={handleLogOut} loading={busy === 'logout'} />
          <Row
            grouped
            icon="person-remove-outline"
            title="Delete account"
            danger
            onPress={() => {
              setNotice(null);
              setConfirming('account');
            }}
            last
          />
        </View>
        {confirming === 'account' ? confirmCard : null}

        {notice ? <NoticeCard message={notice.text} tone={notice.tone} /> : null}

        <Text style={styles.footnote}>
          Beattie {Constants.expoConfig?.version ?? ''} · A graduate project, not medical advice.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  icon,
  title,
  detail,
  onPress,
  tint,
  danger = false,
  grouped = false,
  last = false,
  loading = false,
}: {
  icon: IconName;
  title: string;
  detail?: string;
  onPress: () => void;
  tint?: string;
  danger?: boolean;
  grouped?: boolean;
  last?: boolean;
  loading?: boolean;
}) {
  const color = danger ? colors.danger : colors.textPrimary;
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${title}. ${detail}` : title}
      style={({ pressed }) => [
        styles.row,
        !grouped && styles.rowCard,
        grouped && !last && styles.rowDivider,
        pressed && { opacity: 0.6 },
      ]}
    >
      <View
        style={[
          styles.rowIcon,
          {
            backgroundColor: tint ?? (danger ? colors.peachSoft : colors.segmentBg),
          },
        ]}
      >
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color }]}>{title}</Text>
        {detail ? <Text style={styles.muted}>{detail}</Text> : null}
      </View>
      {loading ? (
        <ActivityIndicator color={colors.green} />
      ) : (
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 12 },
  back: { alignSelf: 'flex-start', marginTop: 8 },
  title: { fontSize: 30, fontWeight: '700', color: colors.textPrimary },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  muted: { fontSize: 13, lineHeight: 18, color: colors.textMuted },

  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.green,
    borderRadius: 22,
    padding: 16,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: '700', color: colors.yellowText },
  profileMeta: { fontSize: 13, lineHeight: 18, color: colors.greenTint },
  profileName: { fontSize: 18, fontWeight: '700', color: colors.surface },

  group: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 15, fontWeight: '600' },

  confirmCard: {
    backgroundColor: colors.peachSoft,
    borderColor: colors.danger,
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  confirmTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  confirmBody: { fontSize: 14, lineHeight: 20, color: colors.textPrimary },
  confirmRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.borderControl,
    backgroundColor: colors.surface,
  },
  cancelText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  dangerButton: {
    flex: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: colors.danger,
  },
  dangerText: { fontSize: 14, fontWeight: '700', color: colors.surface },

  footnote: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
});
