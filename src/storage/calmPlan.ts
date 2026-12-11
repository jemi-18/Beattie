// "My calm plan": a few things the person knows help them, written in a calm moment
// and shown during the urge timer. Kept on this phone, one plan per account.
import Storage from 'expo-sqlite/kv-store';

import { scopedKey } from './activeUser';

const KEY = 'beattie.calmPlan.v1';
export const MAX_PLAN_ITEMS = 6;
export const MAX_ITEM_LENGTH = 60;

export async function getCalmPlan(): Promise<string[]> {
  try {
    const key = await scopedKey(KEY);
    const raw = key ? await Storage.getItem(key) : null;
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string' && x.trim()) : [];
  } catch {
    return [];
  }
}

export async function saveCalmPlan(items: string[]): Promise<void> {
  const key = await scopedKey(KEY);
  if (!key) throw new Error('Please log in first.');
  const clean = items.map((i) => i.trim()).filter(Boolean).slice(0, MAX_PLAN_ITEMS);
  await Storage.setItem(key, JSON.stringify(clean));
}

// Ideas to start from, so the list isn't a blank page.
export const PLAN_IDEAS = [
  'Drink a glass of water',
  'Step outside for 5 minutes',
  'Text someone I trust',
  'Make a warm tea',
  'Put on a calm song',
  'Write down what I’m feeling',
];
