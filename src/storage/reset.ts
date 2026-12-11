// "Delete my logs" and "Delete my account": one place that knows everything Beattie keeps.
// Both only touch the signed-in person's data; other accounts on the phone are left alone.
import Storage from 'expo-sqlite/kv-store';

import { cancelAllNudges } from '@/notifications/nudges';
import { scopedKey } from './activeUser';
import { deleteAccount, logOut } from './auth';
import { deleteAllData } from './db';
import { REWARDS_KEY } from './rewards';
import { NUDGES_KEY } from './settings';
import { signOutOfProviders } from './socialAuth';
import { forgetEmailIf } from './rememberEmail';
import { SUPPORT_KEY } from './support';
import { resetTheme } from './theme';

async function removeScoped(base: string) {
  const key = await scopedKey(base);
  if (key) await Storage.removeItem(key);
}

// Meals, check-ins, urges, and the points spent on them.
export async function deleteAllLogs(): Promise<void> {
  await deleteAllData();
  await removeScoped(REWARDS_KEY);
  await cancelAllNudges().catch(() => {});
}

// Everything: logs, settings, trusted contact, then the account itself.
export async function deleteEverything(userId: string, email?: string): Promise<void> {
  await deleteAllLogs();
  await removeScoped(NUDGES_KEY);
  await removeScoped(SUPPORT_KEY);
  await signOutOfProviders().catch(() => {});
  resetTheme();
  await logOut();
  await deleteAccount(userId);
  if (email) await forgetEmailIf(email);
}
