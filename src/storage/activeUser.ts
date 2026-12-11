// Who is signed in right now, so every log, point and setting belongs to one person.
//
// auth.ts calls setActiveUserId() on sign up, log in and log out. Other storage
// files call getActiveUserId() (or scopedKey()) and never import auth.ts directly.
import Storage from 'expo-sqlite/kv-store';

let activeUserId: string | null = null;
let loaded = false;

export function setActiveUserId(id: string | null): void {
  activeUserId = id;
  loaded = true;
}

export async function getActiveUserId(): Promise<string | null> {
  if (!loaded) {
    // First call after the app opens: read the saved session from auth.ts.
    const { getCurrentUser } = await import('./auth');
    // Use the result directly: with code-splitting (web), the dynamically imported
    // module can be a separate copy, so its side effect may not reach this one.
    const user = await getCurrentUser();
    if (!loaded) activeUserId = user?.id ?? null;
    loaded = true;
  }
  return activeUserId;
}

export async function requireActiveUserId(): Promise<string> {
  const id = await getActiveUserId();
  if (!id) throw new Error('Please log in first.');
  return id;
}

// A key-value store key that belongs to the signed-in person, e.g. "beattie.rewards.v1:<user id>".
// Data saved before accounts were separated (under the plain key) moves to the first person
// who opens it, so nobody loses their points or settings after updating.
export async function scopedKey(base: string): Promise<string | null> {
  const id = await getActiveUserId();
  if (!id) return null;
  const key = `${base}:${id}`;
  try {
    const legacy = await Storage.getItem(base);
    if (legacy !== null) {
      if ((await Storage.getItem(key)) === null) await Storage.setItem(key, legacy);
      await Storage.removeItem(base);
    }
  } catch {
    // Moving old data is best-effort.
  }
  return key;
}
