// Built-in food list for "Log a meal".
// Each food has a typical serving word (shown as a hint only, never stored or
// tracked) and gentle nutrition tags. No calories or amounts, by design.
import type { Entry, MealSlot, NutritionTag } from '@/storage/types';
import { mealNameForTime, slotForTime as slotForTimeMs } from '@/utils/rhythm';

export interface Food {
  id: string;
  name: string;
  serving: string; // e.g. "1 bowl": a description, not a measurement to track
  tags: NutritionTag[];
  slots: MealSlot[]; // meals it's commonly eaten at (used for suggestions)
  keywords?: string[]; // extra search words
}

const B: MealSlot = 'breakfast';
const L: MealSlot = 'lunch';
const D: MealSlot = 'dinner';
const S: MealSlot = 'snack';

export const FOODS: Food[] = [
  // Breakfast
  { id: 'oats-berries-pb', name: 'Oats, berries, peanut butter', serving: '1 bowl', tags: ['fibre', 'slow_energy', 'protein'], slots: [B], keywords: ['oatmeal', 'porridge'] },
  { id: 'oatmeal', name: 'Oatmeal', serving: '1 bowl', tags: ['fibre', 'slow_energy'], slots: [B], keywords: ['porridge', 'oats'] },
  { id: 'overnight-oats', name: 'Overnight oats', serving: '1 jar', tags: ['fibre', 'slow_energy', 'calcium'], slots: [B, S], keywords: ['oats'] },
  { id: 'eggs-toast', name: 'Eggs on toast', serving: '1 plate', tags: ['protein', 'slow_energy'], slots: [B, L] },
  { id: 'scrambled-eggs', name: 'Scrambled eggs', serving: '1 plate', tags: ['protein', 'iron'], slots: [B] },
  { id: 'omelette-veg', name: 'Veggie omelette', serving: '1 omelette', tags: ['protein', 'veg'], slots: [B, L], keywords: ['eggs'] },
  { id: 'yogurt-granola', name: 'Yogurt with granola', serving: '1 bowl', tags: ['protein', 'calcium', 'fibre'], slots: [B, S] },
  { id: 'greek-yogurt-fruit', name: 'Greek yogurt and fruit', serving: '1 bowl', tags: ['protein', 'calcium', 'fruit'], slots: [B, S] },
  { id: 'cereal-milk', name: 'Cereal with milk', serving: '1 bowl', tags: ['calcium'], slots: [B] },
  { id: 'avocado-toast', name: 'Avocado toast', serving: '1 slice', tags: ['healthy_fat', 'fibre'], slots: [B, L] },
  { id: 'pancakes', name: 'Pancakes', serving: '1 stack', tags: [], slots: [B] },
  { id: 'smoothie', name: 'Fruit smoothie', serving: '1 glass', tags: ['fruit'], slots: [B, S] },
  { id: 'protein-smoothie', name: 'Protein smoothie', serving: '1 glass', tags: ['protein', 'fruit'], slots: [B, S] },
  { id: 'bagel-cream-cheese', name: 'Bagel with cream cheese', serving: '1 bagel', tags: [], slots: [B] },
  { id: 'breakfast-burrito', name: 'Breakfast burrito', serving: '1 burrito', tags: ['protein'], slots: [B] },
  { id: 'paratha', name: 'Paratha', serving: '1 paratha', tags: ['slow_energy'], slots: [B, L] },
  { id: 'poha', name: 'Poha', serving: '1 plate', tags: ['iron', 'slow_energy'], slots: [B] },
  { id: 'idli-sambar', name: 'Idli and sambar', serving: '1 plate', tags: ['fibre', 'protein'], slots: [B] },

  // Lunch / dinner
  { id: 'chicken-burrito-bowl', name: 'Chicken burrito bowl', serving: '1 bowl', tags: ['protein', 'fibre'], slots: [L, D], keywords: ['burrito'] },
  { id: 'bean-cheese-burrito', name: 'Bean & cheese burrito', serving: '1 burrito', tags: ['fibre', 'slow_energy'], slots: [L, D], keywords: ['burrito'] },
  { id: 'veggie-burrito', name: 'Veggie burrito', serving: '1 burrito', tags: ['fibre', 'veg'], slots: [L, D], keywords: ['burrito'] },
  { id: 'chicken-wrap', name: 'Chicken wrap', serving: '1 wrap', tags: ['protein'], slots: [L] },
  { id: 'turkey-sandwich', name: 'Turkey sandwich', serving: '1 sandwich', tags: ['protein'], slots: [L] },
  { id: 'grilled-cheese', name: 'Grilled cheese', serving: '1 sandwich', tags: ['calcium'], slots: [L] },
  { id: 'caesar-salad', name: 'Caesar salad', serving: '1 bowl', tags: ['veg'], slots: [L, D] },
  { id: 'chicken-salad', name: 'Chicken salad', serving: '1 bowl', tags: ['protein', 'veg'], slots: [L, D] },
  { id: 'quinoa-bowl', name: 'Quinoa and roasted veg bowl', serving: '1 bowl', tags: ['fibre', 'veg', 'slow_energy'], slots: [L, D] },
  { id: 'lentil-soup', name: 'Lentil soup', serving: '1 bowl', tags: ['protein', 'fibre', 'iron'], slots: [L, D], keywords: ['dal'] },
  { id: 'tomato-soup', name: 'Tomato soup', serving: '1 bowl', tags: ['veg'], slots: [L, D] },
  { id: 'sushi', name: 'Sushi', serving: '1 roll', tags: ['protein'], slots: [L, D] },
  { id: 'poke-bowl', name: 'Poke bowl', serving: '1 bowl', tags: ['protein', 'veg'], slots: [L, D] },
  { id: 'pizza', name: 'Pizza', serving: '2 slices', tags: ['calcium'], slots: [L, D] },
  { id: 'burger-fries', name: 'Burger and fries', serving: '1 meal', tags: ['protein', 'iron'], slots: [L, D] },
  { id: 'pasta-tomato', name: 'Pasta with tomato sauce', serving: '1 plate', tags: ['slow_energy', 'veg'], slots: [L, D] },
  { id: 'pasta-chicken', name: 'Chicken pasta', serving: '1 plate', tags: ['protein', 'slow_energy'], slots: [L, D] },
  { id: 'mac-cheese', name: 'Mac and cheese', serving: '1 bowl', tags: ['calcium'], slots: [L, D] },
  { id: 'stir-fry-tofu', name: 'Tofu stir-fry with rice', serving: '1 plate', tags: ['protein', 'veg', 'iron'], slots: [L, D] },
  { id: 'chicken-rice', name: 'Chicken and rice', serving: '1 plate', tags: ['protein', 'slow_energy'], slots: [L, D] },
  { id: 'salmon-veg', name: 'Salmon with vegetables', serving: '1 plate', tags: ['protein', 'healthy_fat', 'veg'], slots: [D] },
  { id: 'steak-potatoes', name: 'Steak and potatoes', serving: '1 plate', tags: ['protein', 'iron'], slots: [D] },
  { id: 'tacos', name: 'Tacos', serving: '2 tacos', tags: ['protein'], slots: [L, D] },
  { id: 'dal-rice', name: 'Dal and rice', serving: '1 plate', tags: ['protein', 'fibre', 'iron'], slots: [L, D], keywords: ['lentils'] },
  { id: 'chana-masala', name: 'Chana masala', serving: '1 bowl', tags: ['protein', 'fibre', 'iron'], slots: [L, D], keywords: ['chickpeas'] },
  { id: 'paneer-curry', name: 'Paneer curry with roti', serving: '1 plate', tags: ['protein', 'calcium'], slots: [L, D] },
  { id: 'butter-chicken', name: 'Butter chicken with rice', serving: '1 plate', tags: ['protein'], slots: [L, D] },
  { id: 'biryani', name: 'Biryani', serving: '1 plate', tags: ['protein', 'slow_energy'], slots: [L, D] },
  { id: 'roti-sabzi', name: 'Roti and sabzi', serving: '1 plate', tags: ['veg', 'fibre'], slots: [L, D] },
  { id: 'ramen', name: 'Ramen', serving: '1 bowl', tags: [], slots: [L, D] },
  { id: 'pho', name: 'Pho', serving: '1 bowl', tags: ['protein'], slots: [L, D] },
  { id: 'fried-rice', name: 'Fried rice', serving: '1 plate', tags: [], slots: [L, D] },
  { id: 'shawarma', name: 'Chicken shawarma', serving: '1 wrap', tags: ['protein'], slots: [L, D] },
  { id: 'falafel-wrap', name: 'Falafel wrap', serving: '1 wrap', tags: ['fibre', 'protein'], slots: [L] },

  // Snacks
  { id: 'apple-pb', name: 'Apple and peanut butter', serving: '1 apple', tags: ['fruit', 'fibre', 'healthy_fat'], slots: [S] },
  { id: 'banana', name: 'Banana', serving: '1 banana', tags: ['fruit'], slots: [S, B] },
  { id: 'apple', name: 'Apple', serving: '1 apple', tags: ['fruit', 'fibre'], slots: [S] },
  { id: 'nuts', name: 'Handful of nuts', serving: '1 handful', tags: ['healthy_fat', 'protein'], slots: [S], keywords: ['almonds', 'cashews'] },
  { id: 'trail-mix', name: 'Trail mix', serving: '1 handful', tags: ['healthy_fat', 'slow_energy'], slots: [S] },
  { id: 'cheese-crackers', name: 'Cheese and crackers', serving: '1 plate', tags: ['calcium'], slots: [S] },
  { id: 'hummus-veg', name: 'Hummus and veggies', serving: '1 bowl', tags: ['fibre', 'veg', 'protein'], slots: [S] },
  { id: 'granola-bar', name: 'Granola bar', serving: '1 bar', tags: ['slow_energy'], slots: [S] },
  { id: 'protein-bar', name: 'Protein bar', serving: '1 bar', tags: ['protein'], slots: [S] },
  { id: 'chips', name: 'Chips', serving: '1 bag', tags: [], slots: [S] },
  { id: 'chocolate', name: 'Chocolate', serving: '1 piece', tags: [], slots: [S] },
  { id: 'cookies', name: 'Cookies', serving: '2 cookies', tags: [], slots: [S] },
  { id: 'ice-cream', name: 'Ice cream', serving: '1 bowl', tags: ['calcium'], slots: [S, D] },
  { id: 'popcorn', name: 'Popcorn', serving: '1 bowl', tags: ['fibre'], slots: [S] },
  { id: 'boiled-eggs', name: 'Boiled eggs', serving: '2 eggs', tags: ['protein'], slots: [S, B] },
  { id: 'milk', name: 'Glass of milk', serving: '1 glass', tags: ['calcium', 'protein'], slots: [S, B] },
  { id: 'chai-biscuits', name: 'Chai and biscuits', serving: '1 cup', tags: [], slots: [S] },
  { id: 'samosa', name: 'Samosa', serving: '1 samosa', tags: [], slots: [S] },
];

export const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

export const TAG_LABELS: Record<NutritionTag, string> = {
  protein: 'Protein',
  fibre: 'Fibre',
  veg: 'Veg',
  fruit: 'Fruit',
  slow_energy: 'Slow energy',
  healthy_fat: 'Healthy fats',
  iron: 'Iron',
  calcium: 'Calcium',
};

// Search by name and keywords. With no query, suggest foods for the chosen meal.
export function searchFoods(query: string, slot: MealSlot, limit = 8): Food[] {
  const q = query.trim().toLowerCase();
  if (!q) return FOODS.filter((f) => f.slots.includes(slot)).slice(0, limit);

  const words = q.split(/\s+/);
  const scored = FOODS.map((food) => {
    const haystack = [food.name, ...(food.keywords ?? [])].join(' ').toLowerCase();
    if (!words.every((w) => haystack.includes(w))) return null;
    let score = 0;
    if (food.name.toLowerCase().startsWith(q)) score += 3;
    if (food.slots.includes(slot)) score += 1;
    return { food, score };
  }).filter((x): x is { food: Food; score: number } => x !== null);

  return scored
    .sort((a, b) => b.score - a.score || a.food.name.localeCompare(b.food.name))
    .slice(0, limit)
    .map((x) => x.food);
}

// Meal slot that fits the current time (the chip selected when the screen opens).
// Follows the person's own eating-window times (see src/utils/rhythm.ts).
export function slotForTime(date = new Date()): MealSlot {
  return slotForTimeMs(date.getTime());
}

// "Staying power": a rough, kind guess at how long a meal may keep someone full,
// based only on its qualities. Shown as words, never as a score.
export type StayingPower = { level: 'High' | 'Medium' | 'Light'; detail: string; amount: number };

export function stayingPower(tags: NutritionTag[]): StayingPower {
  const has = (t: NutritionTag) => tags.includes(t);
  const score =
    (has('protein') ? 2 : 0) +
    (has('fibre') ? 2 : 0) +
    (has('slow_energy') ? 1 : 0) +
    (has('healthy_fat') ? 1 : 0) +
    (has('veg') ? 0.5 : 0);

  if (score >= 4) return { level: 'High', detail: 'Likely to keep you full about 3 to 4 hrs', amount: 0.85 };
  if (score >= 2) return { level: 'Medium', detail: 'Likely to keep you full about 2 to 3 hrs', amount: 0.55 };
  return {
    level: 'Light',
    detail: 'Likely to keep you going about 1 to 2 hrs. Adding protein or fibre can help it last.',
    amount: 0.3,
  };
}

// What to call a logged meal: the person's own name for an "Other" meal, else its meal type.
export const OTHER_LABEL = 'Other';
export function mealTitle(meal: Pick<Entry, 'mealSlot' | 'mealLabel' | 'occurredAt'>): string {
  if (meal.mealLabel) return meal.mealLabel;
  if (meal.mealSlot) return SLOT_LABELS[meal.mealSlot];
  return mealNameForTime(meal.occurredAt);
}
