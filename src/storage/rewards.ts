// Points spent and rewards unlocked, kept on the phone (expo-sqlite key-value store), one set per account.
// Points earned are never stored: they're worked out from the logs (src/data/wins.ts).
import Storage from 'expo-sqlite/kv-store';

import { scopedKey } from './activeUser';

export interface RewardState {
  spent: number;
  unlocked: string[];
}

export const REWARDS_KEY = 'beattie.rewards.v1';
const EMPTY: RewardState = { spent: 0, unlocked: [] };

export async function getRewardState(): Promise<RewardState> {
  try {
    const key = await scopedKey(REWARDS_KEY);
    if (!key) return EMPTY;
    const raw = await Storage.getItem(key);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export async function unlockReward(id: string, cost: number, available: number): Promise<RewardState> {
  const state = await getRewardState();
  if (state.unlocked.includes(id)) return state;
  if (cost > available) throw new Error('Not enough points yet');
  const next = { spent: state.spent + cost, unlocked: [...state.unlocked, id] };
  const key = await scopedKey(REWARDS_KEY);
  if (!key) throw new Error('Please log in first.');
  await Storage.setItem(key, JSON.stringify(next));
  return next;
}
