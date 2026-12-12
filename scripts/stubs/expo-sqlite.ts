// Stand-in for expo-sqlite in Node. The scripts open databases with node:sqlite instead,
// so the app's own database code must never be called from them.
export async function openDatabaseAsync(): Promise<never> {
  throw new Error('expo-sqlite is not available in Node scripts; use node:sqlite.');
}
