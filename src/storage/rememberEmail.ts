// "Remember my email": the last email used to log in, so the login screen can fill it in.
// Only the email is kept here, never the password.
import Storage from 'expo-sqlite/kv-store';

const KEY = 'beattie.rememberedEmail.v1';

export async function getRememberedEmail(): Promise<string | null> {
  try {
    return await Storage.getItem(KEY);
  } catch {
    return null;
  }
}

export async function rememberEmail(email: string | null): Promise<void> {
  try {
    if (email) await Storage.setItem(KEY, email.trim().toLowerCase());
    else await Storage.removeItem(KEY);
  } catch {
    // A convenience only; never block logging in.
  }
}

// After an account is deleted, stop suggesting its email.
export async function forgetEmailIf(email: string): Promise<void> {
  const saved = await getRememberedEmail();
  if (saved && saved === email.trim().toLowerCase()) await rememberEmail(null);
}
