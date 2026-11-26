// Beattie data model.
// Design rule: there are intentionally NO fields for calories, weight, food
// quantity, or body metrics. Do not add them.

export type EntryType =
  | 'meal'      // a regular eating occasion
  | 'urge'      // an urge to eat that feels out of control
  | 'episode'   // an eating episode that felt out of control
  | 'check_in'; // a mood/satiety check-in with no eating

export type Helped = 'yes' | 'somewhat' | 'no';

// Which meal a 'meal' entry was logged as.
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// Gentle nutrition qualities. Words only: never amounts or calories.
export type NutritionTag =
  | 'protein'
  | 'fibre'
  | 'veg'
  | 'fruit'
  | 'slow_energy'
  | 'healthy_fat'
  | 'iron'
  | 'calcium';

// Meal check-ins (Section 3)
export type HungerSource = 'body' | 'mind' | 'both';
export type EatingStyle = 'slowly' | 'fast' | 'distracted' | 'mindfully' | 'with_others';

// A food on a meal entry: just its name and qualities (no portion or amount).
export interface MealFood {
  id: string;     // id from the built-in food list, or 'custom:<name>'
  name: string;   // e.g. 'Chicken burrito bowl'
  tags: NutritionTag[];
}

// Only used on 'urge' entries: did the person act on it or ride it out?
export type UrgeOutcome = 'acted' | 'resisted';

export interface Entry {
  id: string;
  type: EntryType;
  occurredAt: number;           // when it happened (ms since epoch, UTC)
  createdAt: number;            // when it was logged
  emotions: string[];           // e.g. ['anxious', 'tired']; on meals: feelings BEFORE eating
  situation: string | null;     // e.g. 'alone at home', 'after work'
  copingUsed: string | null;    // e.g. 'went for a walk'
  copingHelped: Helped | null;  // null = not answered
  outcome: UrgeOutcome | null;  // urge entries only
  hungerBefore: number | null;  // optional 1-5 scale (1 empty, 3 ready, 5 very full)
  fullnessAfter: number | null; // optional 1-5 scale (1 still hungry, 3 satisfied, 5 very full)
  note: string | null;
  mealSlot: MealSlot | null;    // meal entries only; null for an "Other" meal
  mealLabel: string | null;     // meal entries only: the person's own name for an "Other" meal, e.g. 'Brunch'
  foods: MealFood[];            // meal entries only; [] otherwise
  feelingsAfter: string[];      // meal entries only: feelings AFTER eating
  hungerSource: HungerSource | null; // meal entries only: where the hunger came from
  eatingStyle: EatingStyle[];   // meal entries only: how they ate
  intensity: number | null;     // urge entries only: how strong, 1-5
}

export type NewEntry = Partial<Omit<Entry, 'id' | 'createdAt'>> &
  Pick<Entry, 'type'>;

export interface ListOptions {
  from?: number;   // occurredAt >= from
  to?: number;     // occurredAt <= to
  type?: EntryType;
  limit?: number;
}