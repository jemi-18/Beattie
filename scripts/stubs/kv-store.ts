// Stand-in for expo-sqlite/kv-store in Node: an in-memory store, so saved settings
// (theme, eating windows) fall back to the app's defaults.
const memory = new Map<string, string>();
const Storage = {
  getItemSync: (k: string) => memory.get(k) ?? null,
  setItemSync: (k: string, v: string) => void memory.set(k, v),
  removeItemSync: (k: string) => void memory.delete(k),
  getItem: async (k: string) => memory.get(k) ?? null,
  setItem: async (k: string, v: string) => void memory.set(k, v),
  removeItem: async (k: string) => void memory.delete(k),
};
export default Storage;
