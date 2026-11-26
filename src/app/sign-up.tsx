import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AuthScreen } from '@/components/auth/AuthScreen';
import { NoticeCard } from '@/components/auth/NoticeCard';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { TextField } from '@/components/auth/TextField';
import { colors } from '@/constants/colors';
import { AuthError, signUp } from '@/storage/auth';
import { rememberEmail } from '@/storage/rememberEmail';
import {
  MIN_PASSWORD_LENGTH,
  validateEmail,
  validateNewPassword,
  validatePasswordMatch,
} from '@/utils/validation';

interface SignUpErrors {
  email?: string | null;
  password?: string | null;
  confirm?: string | null;
}

export default function SignUpScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [notice, setNotice] = useState<{ message: string; tone: 'info' | 'error' } | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  function clearError(field: keyof SignUpErrors) {
    if (errors[field]) setErrors((e) => ({ ...e, [field]: null }));
  }

  async function handleSignUp() {
    if (loading) return;
    const next: SignUpErrors = {
      email: validateEmail(email),
      password: validateNewPassword(password),
      confirm: validatePasswordMatch(password, confirm),
    };
    setErrors(next);
    setNotice(null);
    if (next.email || next.password || next.confirm) return;

    setLoading(true);
    try {
      await signUp({ email, password, displayName: name });
      await rememberEmail(email); // ready on the login screen next time
      router.replace('/today');
    } catch (err) {
      if (err instanceof AuthError && err.code === 'email_taken') {
        setErrors((e) => ({ ...e, email: err.message }));
      } else {
        setNotice({
          message: 'Something went wrong while creating your account. Please try again.',
          tone: 'error',
        });
      }
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      title="Create your account"
      subtitle="A private space to notice patterns, with no calories or numbers."
      footer={
        <Text style={styles.footerText}>
          Already have an account?{' '}
          <Link href="/login" style={styles.link}>
            Log in
          </Link>
        </Text>
      }
    >
      <TextField
        label="What should we call you? (optional)"
        value={name}
        onChangeText={setName}
        placeholder="First name or nickname"
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
        returnKeyType="next"
        editable={!loading}
      />

      <TextField
        label="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearError('email');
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
      />

      <TextField
        label="Password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          clearError('password');
        }}
        placeholder="Create a password"
        isPassword
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        editable={!loading}
        hint={`At least ${MIN_PASSWORD_LENGTH} characters, with a letter and a number.`}
        error={errors.password}
      />

      <TextField
        label="Confirm password"
        value={confirm}
        onChangeText={(text) => {
          setConfirm(text);
          clearError('confirm');
        }}
        placeholder="Type it again"
        isPassword
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={handleSignUp}
        editable={!loading}
        error={errors.confirm}
      />

      <Text style={styles.privacy}>
        Your account and entries are stored only on this device. You can delete them at any time.
      </Text>

      {notice ? <NoticeCard message={notice.message} tone={notice.tone} /> : null}

      <PrimaryButton label="Create account" onPress={handleSignUp} loading={loading} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  privacy: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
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
