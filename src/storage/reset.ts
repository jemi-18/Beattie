// "Delete my logs" and "Delete my account": one place that knows everything Beattie keeps.
import Storage from 'expo-sqlite/kv-store';

import { cancelAllNudges } from '@/notifications/nudges';
import { deleteAccount, logOut } from './auth';
import { deleteAllData } from './db';
import { REWARDS_KEY } from './rewards';
import { NUDGES_KEY } from './settings';
import { signOutOfProviders } from './socialAuth';
import { SUPPORT_KEY } from './support';

// Meals, check-ins, urges, and the points spent on them.
export async function deleteAllLogs(): Promise<void> {
  await deleteAllData();
  await Storage.removeItem(REWARDS_KEY);
  await cancelAllNudges().catch(() => {});
}

// Everything: logs, settings, trusted contact, then the account itself.
export async function deleteEverything(userId: string): Promise<void> {
  await deleteAllLogs();
  await Storage.removeItem(NUDGES_KEY);
  await Storage.removeItem(SUPPORT_KEY);
  await signOutOfProviders().catch(() => {});
  await logOut();
  await deleteAccount(userId);
}
