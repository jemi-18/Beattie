import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import type {
  Entry,
  EntryType,
  Helped,
  ListOptions,
  NewEntry,
  NewResource,
  Resource,
  ResourceKind,
  UrgeOutcome,
} from './types';

// ---------- Migrations ----------
// Append new migrations to the end. Never edit one that has shipped.
// The DB version is tracked with PRAGMA user_version.
const MIGRATIONS: string[] = [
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
  // 3: user's own coping resources (hobbies, activities, quotes...)
  `
  CREATE TABLE resources (
    id         TEXT PRIMARY KEY NOT NULL,
    kind       TEXT NOT NULL CHECK (kind IN ('hobby','activity','quote','other')),
    text       TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX idx_resources_created_at ON resources (created_at);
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
}

function fromRow(r: EntryRow): Entry {
  let emotions: string[] = [];
  try {
    emotions = JSON.parse(r.emotions);
  } catch {
    emotions = [];
  }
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
  };
}

// ---------- Public API ----------
export async function createEntry(input: NewEntry): Promise<Entry> {
  if (input.outcome && input.type !== 'urge') {
    throw new Error("'outcome' can only be set on urge entries");
  }

  const db = await getDb();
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
  };

  await db.runAsync(
    `INSERT INTO entries
      (id, type, occurred_at, created_at, emotions, situation,
       coping_used, coping_helped, outcome, hunger_before, fullness_after, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
    entry.note
  );
  return entry;
}

export async function getEntry(id: string): Promise<Entry | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<EntryRow>(
    'SELECT * FROM entries WHERE id = ?',
    id
  );
  return row ? fromRow(row) : null;
}

export async function listEntries(opts: ListOptions = {}): Promise<Entry[]> {
  const db = await getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];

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

  let sql = 'SELECT * FROM entries';
  if (where.length) sql += ' WHERE ' + where.join(' AND ');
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

  const db = await getDb();
  await db.runAsync(
    `UPDATE entries SET
       type = ?, occurred_at = ?, emotions = ?, situation = ?,
       coping_used = ?, coping_helped = ?, outcome = ?, hunger_before = ?,
       fullness_after = ?, note = ?
     WHERE id = ?`,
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
    id
  );
  return next;
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM entries WHERE id = ?', id);
}

// ---------- Resources ----------
interface ResourceRow {
  id: string;
  kind: ResourceKind;
  text: string;
  created_at: number;
}

export async function createResource(input: NewResource): Promise<Resource> {
  const text = input.text.trim();
  if (!text) throw new Error('Resource text cannot be empty');

  const db = await getDb();
  const resource: Resource = {
    id: Crypto.randomUUID(),
    kind: input.kind,
    text,
    createdAt: Date.now(),
  };
  await db.runAsync(
    'INSERT INTO resources (id, kind, text, created_at) VALUES (?, ?, ?, ?)',
    resource.id,
    resource.kind,
    resource.text,
    resource.createdAt
  );
  return resource;
}

export async function listResources(): Promise<Resource[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<ResourceRow>(
    'SELECT * FROM resources ORDER BY created_at DESC'
  );
  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    text: r.text,
    createdAt: r.created_at,
  }));
}

export async function deleteResource(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM resources WHERE id = ?', id);
}

// Users should always be able to erase their data.
export async function deleteAllData(): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM entries');
    await db.runAsync('DELETE FROM resources');
  });
}

// Users should always be able to take their data with them.
// Returns all entries and resources as a JSON string (sharing/saving it comes later).
export async function exportAllData(): Promise<string> {
  const entries = await listEntries();
  const resources = await listResources();
  return JSON.stringify(
    { app: 'beattie', exportVersion: 2, exportedAt: Date.now(), entries, resources },
    null,
    2
  );
}