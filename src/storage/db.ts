import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import type {
  Entry,
  EatingStyle,
  EntryType,
  Helped,
  HungerSource,
  ListOptions,
  MealFood,
  MealSlot,
  NewEntry,
  UrgeOutcome,
} from './types';
import { requireActiveUserId } from './activeUser';

// ---------- Migrations ----------
// Append new migrations to the end. Never edit one that has shipped.
// The DB version is tracked with PRAGMA user_version.
export const MIGRATIONS: string[] = [
  // 1: initial table
  `
  CREATE TABLE entries (
    id            TEXT PRIMARY KEY NOT NULL,
    type          TEXT NOT NULL CHECK (type IN ('meal','urge','episode','check_in')),
    occurred_at   INTEGER NOT NULL,
    created_at    INTEGER NOT NULL,
    emotions      TEXT NOT NULL DEFAULT '[]',
    situation     TEXT,
    coping_used   TEXT,
    coping_helped TEXT CHECK (coping_helped IN ('yes','somewhat','no')),
    hunger_before INTEGER CHECK (hunger_before BETWEEN 1 AND 5),
    fullness_after INTEGER CHECK (fullness_after BETWEEN 1 AND 5),
    note          TEXT
  );
  CREATE INDEX idx_entries_occurred_at ON entries (occurred_at);
  CREATE INDEX idx_entries_type ON entries (type);
  `,
  // 2: urge outcome (acted on vs resisted)
  `
  ALTER TABLE entries ADD COLUMN outcome TEXT CHECK (outcome IN ('acted','resisted'));
  `,
  // 3: meal slot + foods eaten (names and nutrition tags only, no amounts)
  `
  ALTER TABLE entries ADD COLUMN meal_slot TEXT CHECK (meal_slot IN ('breakfast','lunch','dinner','snack'));
  ALTER TABLE entries ADD COLUMN foods TEXT NOT NULL DEFAULT '[]';
  `,
  // 4: meal check-ins. Feelings before eating stay in 'emotions';
  // feelings after, where the hunger came from and how they ate live alongside.
  `
  ALTER TABLE entries ADD COLUMN feelings_after TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE entries ADD COLUMN hunger_source TEXT CHECK (hunger_source IN ('body','mind','both'));
  ALTER TABLE entries ADD COLUMN eating_style TEXT NOT NULL DEFAULT '[]';
  `,
  // 5: how strong an urge felt (1-5)
  `
  ALTER TABLE entries ADD COLUMN intensity INTEGER CHECK (intensity BETWEEN 1 AND 5);
  `,
  // 6: each entry belongs to one account (the id from beattie-auth.db).
  // Older rows have no owner yet; the first person to sign in claims them (see claimOlderEntries).
  `
  ALTER TABLE entries ADD COLUMN user_id TEXT;
  CREATE INDEX idx_entries_user_time ON entries (user_id, occurred_at);
  `,
  // 7: "Other" meals: the person's own name for a meal that isn't breakfast, lunch, dinner or snack.
  `
  ALTER TABLE entries ADD COLUMN meal_label TEXT;
  `,
];

// ---------- Connection ----------
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) dbPromise = openAndMigrate();
  return dbPromise;
}

async function openAndMigrate(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('beattie.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const row = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const current = row?.user_version ?? 0;

  for (let v = current; v < MIGRATIONS.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
  return db;
}

// ---------- Whose data ----------
// Every query below is limited to the signed-in account.
const claimed = new Set<string>();

async function currentUser(db: SQLite.SQLiteDatabase): Promise<string> {
  const userId = await requireActiveUserId();
  if (!claimed.has(userId)) {
    // Entries saved before accounts were separated get an owner the first time someone signs in.
    await db.runAsync('UPDATE entries SET user_id = ? WHERE user_id IS NULL', userId);
    claimed.add(userId);
  }
  return userId;
}

// ---------- Row mapping ----------
interface EntryRow {
  id: string;
  type: EntryType;
  occurred_at: number;
  created_at: number;
  emotions: string;
  situation: string | null;
  coping_used: string | null;
  coping_helped: Helped | null;
  outcome: UrgeOutcome | null;
  hunger_before: number | null;
  fullness_after: number | null;
  note: string | null;
  meal_slot: MealSlot | null;
  meal_label: string | null;
  foods: string;
  feelings_after: string;
  hunger_source: HungerSource | null;
  eating_style: string;
  intensity: number | null;
}

function parseJsonArray<T>(text: string | null | undefined): T[] {
  try {
    const value = JSON.parse(text ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function fromRow(r: EntryRow): Entry {
  const emotions = parseJsonArray<string>(r.emotions);
  return {
    id: r.id,
    type: r.type,
    occurredAt: r.occurred_at,
    createdAt: r.created_at,
    emotions,
    situation: r.situation,
    copingUsed: r.coping_used,
    copingHelped: r.coping_helped,
    outcome: r.outcome,
    hungerBefore: r.hunger_before,
    fullnessAfter: r.fullness_after,
    note: r.note,
    mealSlot: r.meal_slot,
    mealLabel: r.meal_label ?? null,
    foods: parseJsonArray<MealFood>(r.foods),
    feelingsAfter: parseJsonArray<string>(r.feelings_after),
    hungerSource: r.hunger_source,
    eatingStyle: parseJsonArray<EatingStyle>(r.eating_style),
    intensity: r.intensity,
  };
}

function checkUrgeFields(e: Pick<Entry, 'type' | 'intensity'>) {
  if (e.type !== 'urge' && e.intensity !== null) {
    throw new Error("'intensity' can only be set on urge entries");
  }
}

function checkMealFields(
  e: Pick<Entry, 'type' | 'mealSlot' | 'mealLabel' | 'foods' | 'feelingsAfter' | 'hungerSource' | 'eatingStyle'>
) {
  const hasMealData =
    e.mealSlot || e.mealLabel || e.foods.length || e.feelingsAfter.length || e.hungerSource || e.eatingStyle.length;
  if (e.type !== 'meal' && hasMealData) {
    throw new Error('Meal fields can only be set on meal entries');
  }
}

// ---------- Public API ----------
export async function createEntry(input: NewEntry): Promise<Entry> {
  if (input.outcome && input.type !== 'urge') {
    throw new Error("'outcome' can only be set on urge entries");
  }

  const db = await getDb();
  const userId = await currentUser(db);
  const now = Date.now();
  const entry: Entry = {
    id: Crypto.randomUUID(),
    type: input.type,
    occurredAt: input.occurredAt ?? now,
    createdAt: now,
    emotions: input.emotions ?? [],
    situation: input.situation ?? null,
    copingUsed: input.copingUsed ?? null,
    copingHelped: input.copingHelped ?? null,
    outcome: input.outcome ?? null,
    hungerBefore: input.hungerBefore ?? null,
    fullnessAfter: input.fullnessAfter ?? null,
    note: input.note ?? null,
    mealSlot: input.mealSlot ?? null,
    mealLabel: input.mealLabel?.trim() || null,
    foods: input.foods ?? [],
    feelingsAfter: input.feelingsAfter ?? [],
    hungerSource: input.hungerSource ?? null,
    eatingStyle: input.eatingStyle ?? [],
    intensity: input.intensity ?? null,
  };
  checkMealFields(entry);
  checkUrgeFields(entry);

  await db.runAsync(
    `INSERT INTO entries
      (id, type, occurred_at, created_at, emotions, situation,
       coping_used, coping_helped, outcome, hunger_before, fullness_after, note,
       meal_slot, foods, feelings_after, hunger_source, eating_style, intensity, user_id, meal_label)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    entry.id,
    entry.type,
    entry.occurredAt,
    entry.createdAt,
    JSON.stringify(entry.emotions),
    entry.situation,
    entry.copingUsed,
    entry.copingHelped,
    entry.outcome,
    entry.hungerBefore,
    entry.fullnessAfter,
    entry.note,
    entry.mealSlot,
    JSON.stringify(entry.foods),
    JSON.stringify(entry.feelingsAfter),
    entry.hungerSource,
    JSON.stringify(entry.eatingStyle),
    entry.intensity,
    userId,
    entry.mealLabel
  );
  return entry;
}

export async function getEntry(id: string): Promise<Entry | null> {
  const db = await getDb();
  const userId = await currentUser(db);
  const row = await db.getFirstAsync<EntryRow>(
    'SELECT * FROM entries WHERE id = ? AND user_id = ?',
    id,
    userId
  );
  return row ? fromRow(row) : null;
}

export async function listEntries(opts: ListOptions = {}): Promise<Entry[]> {
  const db = await getDb();
  const where: string[] = ['user_id = ?'];
  const params: (string | number)[] = [await currentUser(db)];

  if (opts.from !== undefined) {
    where.push('occurred_at >= ?');
    params.push(opts.from);
  }
  if (opts.to !== undefined) {
    where.push('occurred_at <= ?');
    params.push(opts.to);
  }
  if (opts.type) {
    where.push('type = ?');
    params.push(opts.type);
  }

  let sql = 'SELECT * FROM entries WHERE ' + where.join(' AND ');
  sql += ' ORDER BY occurred_at DESC';
  if (opts.limit) {
    sql += ' LIMIT ?';
    params.push(opts.limit);
  }

  const rows = await db.getAllAsync<EntryRow>(sql, ...params);
  return rows.map(fromRow);
}

export async function updateEntry(
  id: string,
  patch: Partial<Omit<Entry, 'id' | 'createdAt'>>
): Promise<Entry | null> {
  const existing = await getEntry(id);
  if (!existing) return null;
  const next: Entry = { ...existing, ...patch };

  if (next.outcome && next.type !== 'urge') {
    throw new Error("'outcome' can only be set on urge entries");
  }
  checkMealFields(next);
  checkUrgeFields(next);

  const db = await getDb();
  const userId = await currentUser(db);
  await db.runAsync(
    `UPDATE entries SET
       type = ?, occurred_at = ?, emotions = ?, situation = ?,
       coping_used = ?, coping_helped = ?, outcome = ?, hunger_before = ?,
       fullness_after = ?, note = ?, meal_slot = ?, foods = ?,
       feelings_after = ?, hunger_source = ?, eating_style = ?, intensity = ?, meal_label = ?
     WHERE id = ? AND user_id = ?`,
    next.type,
    next.occurredAt,
    JSON.stringify(next.emotions),
    next.situation,
    next.copingUsed,
    next.copingHelped,
    next.outcome,
    next.hungerBefore,
    next.fullnessAfter,
    next.note,
    next.mealSlot,
    JSON.stringify(next.foods),
    JSON.stringify(next.feelingsAfter),
    next.hungerSource,
    JSON.stringify(next.eatingStyle),
    next.intensity,
    next.mealLabel?.trim() || null,
    id,
    userId
  );
  return next;
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM entries WHERE id = ? AND user_id = ?', id, await currentUser(db));
}

// Users should always be able to erase their data (only their own, if others share the phone).
export async function deleteAllData(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM entries WHERE user_id = ?', await currentUser(db));
}

// Users should always be able to take their data with them.
// Returns all entries as a JSON string (sharing/saving it comes later).
export async function exportAllData(): Promise<string> {
  const entries = await listEntries();
  return JSON.stringify(
    { app: 'beattie', exportVersion: 1, exportedAt: Date.now(), entries },
    null,
    2
  );
}