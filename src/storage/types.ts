// Beattie data model.
// Design rule: there are intentionally NO fields for calories, weight, food
// quantity, or body metrics. Do not add them.

export type EntryType =
  | 'meal'      // a regular eating occasion
  | 'urge'      // an urge to eat that feels out of control
  | 'episode'   // an eating episode that felt out of control
  | 'check_in'; // a mood/satiety check-in with no eating

export type Helped = 'yes' | 'somewhat' | 'no';

// Only used on 'urge' entries: did the person act on it or ride it out?
export type UrgeOutcome = 'acted' | 'resisted';

export interface Entry {
  id: string;
  type: EntryType;
  occurredAt: number;           // when it happened (ms since epoch, UTC)
  createdAt: number;            // when it was logged
  emotions: string[];           // e.g. ['anxious', 'tired']
  situation: string | null;     // e.g. 'alone at home', 'after work'
  copingUsed: string | null;    // e.g. 'went for a walk'
  copingHelped: Helped | null;  // null = not answered
  outcome: UrgeOutcome | null;  // urge entries only
  hungerBefore: number | null;  // optional 1-5 scale
  fullnessAfter: number | null; // optional 1-5 scale
  note: string | null;
}

export type NewEntry = Partial<Omit<Entry, 'id' | 'createdAt'>> &
  Pick<Entry, 'type'>;

export interface ListOptions {
  from?: number;   // occurredAt >= from
  to?: number;     // occurredAt <= to
  type?: EntryType;
  limit?: number;
}

// A coping resource the person adds on the Help > Your Resources screen.
export type ResourceKind = 'hobby' | 'activity' | 'quote' | 'other';

export interface Resource {
  id: string;
  kind: ResourceKind;
  text: string;      // e.g. 'Play piano', 'Call my sister'
  createdAt: number; // ms since epoch, UTC
}

export type NewResource = Pick<Resource, 'kind' | 'text'>;
