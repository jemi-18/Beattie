// On-device account storage for Login / Sign up.
//
// Accounts live in their own SQLite file (beattie-auth.db), separate from the
// entries database in db.ts, so the two never share migrations.
//
// Passwords are never stored. We store a PBKDF2-SHA256 hash with a random
// per-user salt. The iteration count is saved per user so it can be raised later.
//
// What we save when someone registers: id, email, first name (optional), how they signed
// up (email / Google / Facebook), when they joined and when they last signed in. For email
// accounts, a password hash and salt. Google/Facebook accounts are linked in user_identities.
//
// Note: these accounts exist only on this phone. Moving to a cloud backend later
// means replacing the functions below; the screens only use the public API.
import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';

import { setActiveUserId } from './activeUser';

// ---------- Types ----------
export type SignUpMethod = 'email' | 'google' | 'facebook' | 'apple';

export interface User {
  id: string;
  email: string;
  displayName: string | null;
  createdAt: number;
  signUpMethod: SignUpMethod;
  lastLoginAt: number | null;
}

export type AuthErrorCode = 'email_taken' | 'invalid_credentials';

export class AuthError extends Error {
  constructor(public code: AuthErrorCode, message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

// ---------- Migrations ----------
// Append new migrations to the end. Never edit one that has shipped.
const MIGRATIONS: string[] = [
  // 1: users + single-row session
  `
  CREATE TABLE users (
    id              TEXT PRIMARY KEY NOT NULL,
    email           TEXT NOT NULL UNIQUE,
    display_name    TEXT,
    password_hash   TEXT NOT NULL,
    password_salt   TEXT NOT NULL,
    hash_iterations INTEGER NOT NULL,
    created_at      INTEGER NOT NULL
  );
  CREATE TABLE session (
    id           INTEGER PRIMARY KEY CHECK (id = 1),
    user_id      TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    signed_in_at INTEGER NOT NULL
  );
  `,
  // 2: Google / Facebook / Apple identities linked to a local account.
  // Accounts created only through a provider have an empty password_hash.
  `
  CREATE TABLE user_identities (
    provider         TEXT NOT NULL CHECK (provider IN ('google','facebook','apple')),
    provider_user_id TEXT NOT NULL,
    user_id          TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    linked_at        INTEGER NOT NULL,
    PRIMARY KEY (provider, provider_user_id)
  );
  CREATE INDEX idx_user_identities_user ON user_identities (user_id);
  `,
  // 3: how the account was created, and when it was last used.
  `
  ALTER TABLE users ADD COLUMN signup_method TEXT NOT NULL DEFAULT 'email'
    CHECK (signup_method IN ('email','google','facebook','apple'));
  ALTER TABLE users ADD COLUMN last_login_at INTEGER;
  UPDATE users SET signup_method = (
    SELECT i.provider FROM user_identities i WHERE i.user_id = users.id ORDER BY i.linked_at LIMIT 1
  ) WHERE password_hash = '' AND EXISTS (SELECT 1 FROM user_identities i WHERE i.user_id = users.id);
  `,
];

// ---------- Connection ----------
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) dbPromise = openAndMigrate();
  return dbPromise;
}

async function openAndMigrate(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('beattie-auth.db');
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  for (let v = current; v < MIGRATIONS.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
  return db;
}

// ---------- Password hashing ----------
const HASH_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const KEY_BYTES = 32;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function hashPassword(password: string, saltHex: string, iterations: number): string {
  const key = pbkdf2(sha256, new TextEncoder().encode(password), fromHex(saltHex), {
    c: iterations,
    dkLen: KEY_BYTES,
  });
  return toHex(key);
}

// Compares every character so the time taken doesn't reveal how much matched.
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Hashing is CPU-heavy; yield once so a loading spinner can render first.
function nextFrame(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

// ---------- Row mapping ----------
interface UserRow {
  id: string;
  email: string;
  display_name: string | null;
  password_hash: string;
  password_salt: string;
  hash_iterations: number;
  created_at: number;
  signup_method: SignUpMethod;
  last_login_at: number | null;
}

function toUser(r: UserRow): User {
  return {
    id: r.id,
    email: r.email,
    displayName: r.display_name,
    createdAt: r.created_at,
    signUpMethod: r.signup_method ?? 'email',
    lastLoginAt: r.last_login_at ?? null,
  };
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function startSession(db: SQLite.SQLiteDatabase, userId: string): Promise<number> {
  const now = Date.now();
  await db.runAsync('INSERT OR REPLACE INTO session (id, user_id, signed_in_at) VALUES (1, ?, ?)', userId, now);
  await db.runAsync('UPDATE users SET last_login_at = ? WHERE id = ?', now, userId);
  return now;
}

// ---------- Public API ----------

// Creates an account and signs the user in.
export async function signUp(input: {
  email: string;
  password: string;
  displayName?: string | null;
}): Promise<User> {
  const db = await getDb();
  const email = normalizeEmail(input.email);

  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM users WHERE email = ?',
    email
  );
  if (existing) {
    throw new AuthError('email_taken', 'An account with this email already exists. Try logging in instead.');
  }

  await nextFrame();
  const salt = toHex(Crypto.getRandomBytes(SALT_BYTES));
  const hash = hashPassword(input.password, salt, HASH_ITERATIONS);

  const user: User = {
    id: Crypto.randomUUID(),
    email,
    displayName: input.displayName?.trim() || null,
    createdAt: Date.now(),
    signUpMethod: 'email',
    lastLoginAt: null,
  };

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO users
        (id, email, display_name, password_hash, password_salt, hash_iterations, created_at, signup_method)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'email')`,
      user.id,
      user.email,
      user.displayName,
      hash,
      salt,
      HASH_ITERATIONS,
      user.createdAt
    );
    user.lastLoginAt = await startSession(db, user.id);
  });
  setActiveUserId(user.id);
  return user;
}

// Checks the email and password of an existing account and signs the user in.
// The same message is used for an unknown email or a wrong password,
// so the screen never reveals which accounts exist.
export async function logIn(emailInput: string, password: string): Promise<User> {
  const db = await getDb();
  const row = await db.getFirstAsync<UserRow>(
    'SELECT * FROM users WHERE email = ?',
    normalizeEmail(emailInput)
  );

  await nextFrame();
  if (!row) {
    // Do the same hashing work anyway so timing doesn't reveal whether the email exists.
    hashPassword(password, toHex(Crypto.getRandomBytes(SALT_BYTES)), HASH_ITERATIONS);
    throw new AuthError('invalid_credentials', 'That email and password don’t match an account on this device.');
  }

  if (!row.password_hash) {
    // Account was created with Google or Facebook and has no password.
    throw new AuthError(
      'invalid_credentials',
      'This account uses Google or Facebook sign-in. Please continue with that option.'
    );
  }

  const hash = hashPassword(password, row.password_salt, row.hash_iterations);
  if (!safeEqual(hash, row.password_hash)) {
    throw new AuthError('invalid_credentials', 'That email and password don’t match an account on this device.');
  }

  const lastLoginAt = await startSession(db, row.id);
  setActiveUserId(row.id);
  return { ...toUser(row), lastLoginAt };
}

export type IdentityProvider = 'google' | 'facebook' | 'apple';

// Signs in someone who was verified by Google / Facebook / Apple on this device.
// 1. Known provider account -> that local account.
// 2. Same email as an existing local account -> link the provider to it.
// 3. Otherwise -> create a new local account (no password).
export async function signInWithIdentity(identity: {
  provider: IdentityProvider;
  providerUserId: string;
  email: string;
  displayName?: string | null;
}): Promise<User> {
  const db = await getDb();
  const email = normalizeEmail(identity.email);
  const now = Date.now();
  let user: User | null = null;

  await db.withTransactionAsync(async () => {
    const linked = await db.getFirstAsync<UserRow>(
      `SELECT u.* FROM user_identities i JOIN users u ON u.id = i.user_id
       WHERE i.provider = ? AND i.provider_user_id = ?`,
      identity.provider,
      identity.providerUserId
    );
    const name = identity.displayName?.trim() || null;
    if (linked) {
      user = toUser(linked);
    } else {
      const byEmail = await db.getFirstAsync<UserRow>('SELECT * FROM users WHERE email = ?', email);
      if (byEmail) {
        user = toUser(byEmail);
      } else {
        user = {
          id: Crypto.randomUUID(),
          email,
          displayName: name,
          createdAt: now,
          signUpMethod: identity.provider,
          lastLoginAt: null,
        };
        await db.runAsync(
          `INSERT INTO users
            (id, email, display_name, password_hash, password_salt, hash_iterations, created_at, signup_method)
           VALUES (?, ?, ?, '', '', 0, ?, ?)`,
          user.id,
          user.email,
          user.displayName,
          user.createdAt,
          identity.provider
        );
      }
      await db.runAsync(
        `INSERT INTO user_identities (provider, provider_user_id, user_id, linked_at)
         VALUES (?, ?, ?, ?)`,
        identity.provider,
        identity.providerUserId,
        user.id,
        now
      );
    }
    // Fill in a first name from Google/Facebook if the account didn't have one yet.
    if (!user.displayName && name) {
      await db.runAsync('UPDATE users SET display_name = ? WHERE id = ?', name, user.id);
      user.displayName = name;
    }
    user.lastLoginAt = await startSession(db, user.id);
  });

  setActiveUserId(user!.id);
  return user!;
}

// The signed-in user, or null if nobody is signed in.
export async function getCurrentUser(): Promise<User | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<UserRow>(
    `SELECT u.* FROM session s JOIN users u ON u.id = s.user_id WHERE s.id = 1`
  );
  const user = row ? toUser(row) : null;
  setActiveUserId(user?.id ?? null);
  return user;
}

// Which sign-in methods this account can use, e.g. ['email', 'google'].
export async function getSignInMethods(userId: string): Promise<SignUpMethod[]> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', userId);
  const links = await db.getAllAsync<{ provider: SignUpMethod }>(
    'SELECT provider FROM user_identities WHERE user_id = ? ORDER BY linked_at',
    userId
  );
  const methods: SignUpMethod[] = row?.password_hash ? ['email'] : [];
  return [...methods, ...links.map((l) => l.provider)];
}

export async function logOut(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM session');
  setActiveUserId(null);
}

// Users should always be able to remove their account.
export async function deleteAccount(userId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM users WHERE id = ?', userId);
  setActiveUserId(null);
}
