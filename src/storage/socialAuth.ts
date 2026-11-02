// "Continue with Google" and "Continue with Facebook".
//
// Uses the providers' own native SDKs, as the Expo docs recommend:
//   - Google:   @react-native-google-signin/google-signin
//   - Facebook: react-native-fbsdk-next
// Both contain native code, so they only work in a development build
// (eas build --profile development), not in Expo Go or the web preview.
// Keys are read from .env.local; see .env.example and app.config.js.
//
// After the provider confirms who the person is, we sign them in to their
// local Beattie account (created or linked by email) via signInWithIdentity().
import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';

import { signInWithIdentity, type User } from '@/storage/auth';

export type SocialProvider = 'google' | 'facebook';

export const PROVIDER_LABELS: Record<SocialProvider, string> = {
  google: 'Google',
  facebook: 'Facebook',
};

const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';
const FACEBOOK_APP_ID = process.env.EXPO_PUBLIC_FACEBOOK_APP_ID ?? '';

export function availableProviders(): SocialProvider[] {
  return ['google', 'facebook'];
}

// Shown (calmly) when sign-in can't run here, e.g. in Expo Go or with keys missing.
export class SocialAuthNotReadyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SocialAuthNotReadyError';
  }
}

function assertCanRun(provider: SocialProvider) {
  const label = PROVIDER_LABELS[provider];
  if (Platform.OS === 'web') {
    throw new SocialAuthNotReadyError(
      `Continue with ${label} works in the phone app, not in the web preview. Please use your email here.`
    );
  }
  if (isRunningInExpoGo()) {
    throw new SocialAuthNotReadyError(
      `Continue with ${label} needs the Beattie development build. It can’t run in Expo Go, so please use your email for now.`
    );
  }
  const missingKey =
    provider === 'google'
      ? !GOOGLE_WEB_CLIENT_ID || (Platform.OS === 'ios' && !GOOGLE_IOS_CLIENT_ID)
      : !FACEBOOK_APP_ID;
  if (missingKey) {
    throw new SocialAuthNotReadyError(
      `Continue with ${label} isn’t set up yet (its key is missing from .env.local). Please use your email for now.`
    );
  }
}

// ---------- Google ----------
let googleConfigured = false;

async function signInWithGoogle(): Promise<User | null> {
  // Loaded only when needed, so Expo Go and web never touch the native module.
  const { GoogleSignin, isSuccessResponse } = await import(
    '@react-native-google-signin/google-signin'
  );

  if (!googleConfigured) {
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
    });
    googleConfigured = true;
  }

  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) return null; // the person closed the Google sheet

  const { id, email, name, givenName } = response.data.user;
  return signInWithIdentity({
    provider: 'google',
    providerUserId: id,
    email,
    displayName: givenName ?? name,
  });
}

// ---------- Facebook ----------
interface FacebookMe {
  id?: string;
  name?: string;
  first_name?: string;
  email?: string;
}

async function signInWithFacebook(): Promise<User | null> {
  const fb = await import('react-native-fbsdk-next');
  fb.Settings.initializeSDK();

  const result = await fb.LoginManager.logInWithPermissions(['public_profile', 'email']);
  if (result.isCancelled) return null;

  let me: FacebookMe = {};
  const token = await fb.AccessToken.getCurrentAccessToken();
  if (token) {
    me = await new Promise<FacebookMe>((resolve, reject) => {
      const request = new fb.GraphRequest(
        '/me',
        { parameters: { fields: { string: 'id,name,first_name,email' } } },
        (error, data) => (error ? reject(error) : resolve((data ?? {}) as FacebookMe))
      );
      new fb.GraphRequestManager().addRequest(request).start();
    });
  } else {
    // iOS "limited login" gives a profile instead of an access token.
    const profile = await fb.Profile.getCurrentProfile();
    me = {
      id: profile?.userID ?? undefined,
      name: profile?.name ?? undefined,
      first_name: profile?.firstName ?? undefined,
      email: profile?.email ?? undefined,
    };
  }

  if (!me.id) throw new Error('Facebook did not return an account ID.');
  if (!me.email) {
    fb.LoginManager.logOut();
    throw new SocialAuthNotReadyError(
      'Facebook didn’t share an email address for this account, so we can’t create your Beattie account with it. Please sign up with your email instead.'
    );
  }

  return signInWithIdentity({
    provider: 'facebook',
    providerUserId: me.id,
    email: me.email,
    displayName: me.first_name ?? me.name,
  });
}

// ---------- Public API ----------

// Returns the signed-in user, or null if the person cancelled.
export async function continueWith(provider: SocialProvider): Promise<User | null> {
  assertCanRun(provider);
  return provider === 'google' ? signInWithGoogle() : signInWithFacebook();
}

// Also sign out of Google / Facebook so the account picker shows next time.
// Best-effort: never blocks logging out of Beattie.
export async function signOutOfProviders(): Promise<void> {
  if (Platform.OS === 'web') return;
  if (isRunningInExpoGo()) return;
  try {
    if (GOOGLE_WEB_CLIENT_ID) {
      const { GoogleSignin } = await import('@react-native-google-signin/google-signin');
      await GoogleSignin.signOut();
    }
  } catch {
    // ignore
  }
  try {
    if (FACEBOOK_APP_ID) {
      const { LoginManager } = await import('react-native-fbsdk-next');
      LoginManager.logOut();
    }
  } catch {
    // ignore
  }
}
