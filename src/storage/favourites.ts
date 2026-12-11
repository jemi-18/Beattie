// Favourite meals for quick logging: a saved set of foods, one list per account.
import Storage from 'expo-sqlite/kv-store';

import type { MealFood } from './types';
import { scopedKey } from './activeUser';

export interface FavouriteMeal {
  id: string;
  foods: MealFood[];
}

const KEY = 'beattie.favourites.v1';
export const MAX_FAVOURITES = 8;

// Same foods in any order count as the same favourite.
export function favouriteId(foods: MealFood[]): string {
  return foods
    .map((f) => f.id)
    .sort()
    .join('+');
}

export async function getFavourites(): Promise<FavouriteMeal[]> {
  try {
    const key = await scopedKey(KEY);
    const raw = key ? await Storage.getItem(key) : null;
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

async function save(list: FavouriteMeal[]): Promise<void> {
  const key = await scopedKey(KEY);
  if (!key) throw new Error('Please log in first.');
  await Storage.setItem(key, JSON.stringify(list.slice(0, MAX_FAVOURITES)));
}

// Newest first; adding one that already exists just moves it to the front.
export async function addFavourite(foods: MealFood[]): Promise<FavouriteMeal[]> {
  const id = favouriteId(foods);
  const list = (await getFavourites()).filter((f) => f.id !== id);
  const next = [{ id, foods }, ...list].slice(0, MAX_FAVOURITES);
  await save(next);
  return next;
}

export async function removeFavourite(id: string): Promise<FavouriteMeal[]> {
  const next = (await getFavourites()).filter((f) => f.id !== id);
  await save(next);
  return next;
}
