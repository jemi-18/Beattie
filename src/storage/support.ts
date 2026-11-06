// The person to reach out to when an urge hits. Kept only on this phone.
import Storage from 'expo-sqlite/kv-store';

export interface TrustedContact {
  name: string;
  phone: string;
}

export const SUPPORT_KEY = 'beattie.support.v1';

export async function getTrustedContact(): Promise<TrustedContact | null> {
  try {
    const raw = await Storage.getItem(SUPPORT_KEY);
    const parsed = raw ? (JSON.parse(raw) as TrustedContact) : null;
    return parsed && parsed.phone ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveTrustedContact(contact: TrustedContact | null): Promise<void> {
  if (!contact) {
    await Storage.removeItem(SUPPORT_KEY);
    return;
  }
  await Storage.setItem(SUPPORT_KEY, JSON.stringify({ name: contact.name.trim(), phone: contact.phone.trim() }));
}

// Digits and a leading + only, so it works in tel: and sms: links.
export function cleanPhone(phone: string): string {
  return phone.replace(/(?!^\+)[^\d]/g, '');
}

export function isValidPhone(phone: string): boolean {
  const digits = cleanPhone(phone).replace('+', '');
  return digits.length >= 7 && digits.length <= 15;
}
