// The person to reach out to when an urge hits. Kept only on this phone, one per account.
import Storage from 'expo-sqlite/kv-store';

import { scopedKey } from './activeUser';

export interface TrustedContact {
  name: string;
  phone: string;
}

export const SUPPORT_KEY = 'beattie.support.v1';

export async function getTrustedContact(): Promise<TrustedContact | null> {
  try {
    const key = await scopedKey(SUPPORT_KEY);
    if (!key) return null;
    const raw = await Storage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as TrustedContact) : null;
    return parsed && parsed.phone ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveTrustedContact(contact: TrustedContact | null): Promise<void> {
  const key = await scopedKey(SUPPORT_KEY);
  if (!key) throw new Error('Please log in first.');
  if (!contact) {
    await Storage.removeItem(key);
    return;
  }
  await Storage.setItem(key, JSON.stringify({ name: contact.name.trim(), phone: contact.phone.trim() }));
}

// Digits and a leading + only, so it works in tel: and sms: links.
export function cleanPhone(phone: string): string {
  return phone.replace(/(?!^\+)[^\d]/g, '');
}

export function isValidPhone(phone: string): boolean {
  const digits = cleanPhone(phone).replace('+', '');
  return digits.length >= 7 && digits.length <= 15;
}
