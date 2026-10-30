# Beattie data model and storage

## Design rules
- No calories, weight, food quantity, or body measurements. Never add these fields.
- No streaks or "good/bad" labels in data or UI.
- Everything is stored on the device. Nothing is sent anywhere.

## Entry
Every log is one `Entry` (defined in `src/storage/types.ts`).

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Unique ID, generated automatically |
| `type` | `meal`, `urge`, `episode`, `check_in` | Entry type |
| `occurredAt` | number (ms since epoch) | When it happened. Can be in the past |
| `createdAt` | number (ms since epoch) | When it was logged, set automatically |
| `emotions` | string[] | Emotions felt, e.g. `['anxious', 'tired']` |
| `situation` | string or null | Context, e.g. `'alone at home'` |
| `copingUsed` | string or null | What the person did to cope |
| `copingHelped` | `yes`, `somewhat`, `no`, or null | Whether it helped. Null = not answered |
| `outcome` | `acted`, `resisted`, or null | Urge entries only: acted on it or resisted |
| `hungerBefore` | 1-5 or null | Optional hunger scale |
| `fullnessAfter` | 1-5 or null | Optional fullness scale |
| `note` | string or null | Free text |

The original brief (entry type, emotion, situation, time, coping used, whether it helped) maps to `type`, `emotions`, `situation`, `occurredAt`, `copingUsed`, and `copingHelped`. `outcome`, `hungerBefore`, `fullnessAfter`, and `note` were added to match the project deck (resisted urges) and the satiety focus.

## Storage layer
`src/storage/db.ts` uses on-device SQLite (`expo-sqlite`). The database file is `beattie.db`.

| Function | What it does |
|---|---|
| `createEntry(input)` | Saves a new entry and returns it |
| `getEntry(id)` | Returns one entry, or null |
| `listEntries({ from, to, type, limit })` | Returns entries, newest first. All options optional |
| `updateEntry(id, patch)` | Changes fields on an entry |
| `deleteEntry(id)` | Deletes one entry |
| `deleteAllData()` | Deletes everything |
| `exportAllData()` | Returns all entries as a JSON string |

```ts
import { createEntry, listEntries } from './src/storage/db';

await createEntry({
  type: 'urge',
  emotions: ['stressed'],
  situation: 'after work',
  copingUsed: 'went for a walk',
  copingHelped: 'yes',
  outcome: 'resisted',
});

const recent = await listEntries({ limit: 10 });
```

`outcome` is only allowed on `urge` entries; other types throw an error.

## Changing the database
Schema changes go through migrations in `db.ts`:
1. Add a new SQL string to the end of the `MIGRATIONS` array. Never edit an existing one.
2. Update `types.ts`, the row mapping, and the insert/update statements to match.

## Known gaps
- Not yet tested on a device.
- The database is not encrypted. The project deck mentions encrypted storage, which still needs a decision with the sponsor.
- Export returns JSON but there is no share or save button yet.
- Reminders and settings have no storage yet.