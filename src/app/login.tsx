import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreen } from '@/components/auth/AuthScreen';
import { NoticeCard } from '@/components/auth/NoticeCard';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { TextField } from '@/components/auth/TextField';
import { colors } from '@/constants/colors';
import { AuthError, logIn } from '@/storage/auth';
import { getRememberedEmail, rememberEmail } from '@/storage/rememberEmail';
import { validateEmail, validateLoginPassword } from '@/utils/validation';

interface LoginErrors {
  email?: string | null;
  password?: string | null;
}

interface Notice {
  message: string;
  tone: 'info' | 'error';
}

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);
  const [emailWasFilled, setEmailWasFilled] = useState(false);

  // Fill in the email used last time on this phone.
  useEffect(() => {
    let active = true;
    getRememberedEmail().then((saved) => {
      if (!active || !saved) return;
      setEmail((current) => current || saved);
      setEmailWasFilled(true);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogin() {
    if (loading) return;
    const next: LoginErrors = {
      email: validateEmail(email),
      password: validateLoginPassword(password),
    };
    setErrors(next);
    setNotice(null);
    if (next.email || next.password) return;

    setLoading(true);
    try {
      await logIn(email, password);
      await rememberEmail(remember ? email : null);
      router.replace('/today');
    } catch (err) {
      const message =
        err instanceof AuthError
          ? err.message
          : 'Something went wrong while logging in. Please try again.';
      setNotice({ message, tone: 'error' });
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Log in to continue your reflections, at your own pace."
      footer={
        <Text style={styles.footerText}>
          New to Beattie?{' '}
          <Link href="/sign-up" style={styles.link}>
            Create an account
          </Link>
        </Text>
      }
    >
      <TextField
        label="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (errors.email) setErrors((e) => ({ ...e, email: null }));
        }}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        editable={!loading}
        error={errors.email}
        hint={emailWasFilled ? 'Filled in from your last visit.' : undefined}
      />

      <TextField
        label="Password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (errors.password) setErrors((e) => ({ ...e, password: null }));
        }}
        placeholder="Your password"
        isPassword
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        editable={!loading}
        error={errors.password}
      />

      <View style={styles.optionsRow}>
        <Pressable
          onPress={() => setRemember((r) => !r)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: remember }}
          hitSlop={8}
          style={styles.rememberRow}
        >
          <Ionicons
            name={remember ? 'checkbox' : 'square-outline'}
            size={22}
            color={remember ? colors.green : colors.textMuted}
          />
          <Text style={styles.rememberText}>Remember my email</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() =>
            setNotice({
              message:
                'Password reset isn’t available yet, because accounts are stored only on this device.',
              tone: 'info',
            })
          }
        >
          <Text style={styles.forgot}>Forgot password?</Text>
        </Pressable>
      </View>

      {notice ? <NoticeCard message={notice.message} tone={notice.tone} /> : null}

      <PrimaryButton label="Log in" onPress={handleLogin} loading={loading} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: -6,
  },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  rememberText: { fontSize: 14, color: colors.textPrimary },
  forgot: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.green,
  },
  footerText: {
    fontSize: 15,
    color: colors.textMuted,
  },
  link: {
    color: colors.green,
    fontWeight: '700',
  },
});
