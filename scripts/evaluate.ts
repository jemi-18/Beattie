// Evaluates Beattie's design on the sample database (database/beattie-demo.db).
//
// It runs the app's own logic from src/ on each persona's logs, then checks:
//   A. Does Insights find the pattern we built into each persona?
//   B. Do the design rules hold (no numbers about the body, kind rewards, private accounts)?
// Results are printed and saved to database/evaluation-results.md.
//
// Run with: npm run evaluate            (uses database/beattie-demo.db)
//       or: npm run evaluate -- my.db   (any database with the same schema, e.g. one copied off a phone)
import { DatabaseSync } from 'node:sqlite';
import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { bestCoping, copingStats, insightNotes, urgeInsights, usualUrgeTime } from '@/data/insights';
import { resultFor } from '@/data/urge';
import { levelFor, pointsFor, streakDays } from '@/data/wins';
import type { Entry } from '@/storage/types';

const dbFile = path.resolve(process.argv[2] ?? 'database/beattie-demo.db');
if (!existsSync(dbFile)) {
  console.error(`Database not found: ${dbFile}\nRun "npm run db:build" first, or pass the path to a database.`);
  process.exit(1);
}
const db = new DatabaseSync(dbFile, { readOnly: true });

// ---------- Read entries exactly like the app does (src/storage/db.ts, fromRow) ----------
type RowValue = string | number | null;
type Row = Record<string, RowValue>;
const arr = (v: RowValue) => {
  try {
    const parsed = JSON.parse(String(v ?? '[]'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};
const toEntry = (r: Row): Entry => ({
  id: String(r.id),
  type: r.type as Entry['type'],
  occurredAt: Number(r.occurred_at),
  createdAt: Number(r.created_at),
  emotions: arr(r.emotions),
  situation: (r.situation as string) ?? null,
  copingUsed: (r.coping_used as string) ?? null,
  copingHelped: (r.coping_helped as Entry['copingHelped']) ?? null,
  outcome: (r.outcome as Entry['outcome']) ?? null,
  hungerBefore: (r.hunger_before as number) ?? null,
  fullnessAfter: (r.fullness_after as number) ?? null,
  note: (r.note as string) ?? null,
  mealSlot: (r.meal_slot as Entry['mealSlot']) ?? null,
  mealLabel: (r.meal_label as string) ?? null,
  foods: arr(r.foods),
  feelingsAfter: arr(r.feelings_after),
  hungerSource: (r.hunger_source as Entry['hungerSource']) ?? null,
  eatingStyle: arr(r.eating_style),
  intensity: (r.intensity as number) ?? null,
});

const allRows = db.prepare('SELECT * FROM entries ORDER BY occurred_at').all() as Row[];
const hasPersonas = !!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='demo_personas'").get();
const personas: { id: string; name: string }[] = hasPersonas
  ? (db.prepare('SELECT id, name FROM demo_personas ORDER BY rowid').all() as { id: string; name: string }[])
  : [...new Set(allRows.map((r) => String(r.user_id ?? 'unknown')))].map((id) => ({ id, name: id }));

// Insights are worked out "as of" the end of the data, as if opened that evening.
const lastTime = allRows.length ? Number(allRows[allRows.length - 1].occurred_at) : Date.now();
const now = (() => {
  const d = new Date(lastTime);
  d.setHours(23, 0, 0, 0);
  return d.getTime();
})();

// What we built into each sample persona (scripts/build-demo-db.ts), and so what Insights should find.
const EXPECTED: Record<string, { time: string; feeling: string; helps: string }> = {
  'demo-student': { time: 'late nights', feeling: 'Stressed', helps: 'ride_the_wave' },
  'demo-shift-worker': { time: 'mornings', feeling: 'Tired', helps: 'step_outside' },
  'demo-homebody': { time: 'afternoons', feeling: 'Bored', helps: 'text_someone' },
};

const out: string[] = [];
const say = (line = '') => {
  out.push(line);
  console.log(line);
};
const findings: string[] = [];
let passed = 0;
let failed = 0;
const check = (ok: boolean, label: string, detail = '') => {
  if (ok) passed++;
  else failed++;
  say(`- ${ok ? 'PASS' : 'FAIL'}: ${label}${detail ? ` (${detail})` : ''}`);
};

say('# Beattie design evaluation');
say();
say(`Database: \`${path.basename(dbFile)}\`, ${allRows.length} entries, ${personas.length} accounts.`);
say(`Insights worked out as of ${new Date(now).toLocaleString('en-CA', { dateStyle: 'full', timeStyle: 'short' })} (America/Toronto).`);
say('The sample data is synthetic, made for our three personas. It is not from real people.');

// ---------- A. Per persona ----------
say();
say('## A. What Insights finds for each persona');
const byUser = new Map<string, Entry[]>();
for (const p of personas) {
  const entries = allRows.filter((r) => String(r.user_id) === p.id).map(toEntry);
  byUser.set(p.id, entries);
  const urges = entries.filter((e) => e.type === 'urge');
  const meals = entries.filter((e) => e.type === 'meal');
  const u = urgeInsights(urges);
  const usual = usualUrgeTime(urges);
  const best = bestCoping(urges);
  const points = pointsFor(entries);
  const level = levelFor(points);

  say();
  say(`### ${p.name}`);
  say();
  say(`${meals.length} meals and ${urges.length} urges. Points ${points} (level ${level.current.level}, ${level.current.name}), streak ${streakDays(entries, now)} days.`);
  say(`Urges: ${u.outcomes.passed} passed, ${u.outcomes.eased} eased, ${u.outcomes.ate} ate, ${u.outcomes.open} not answered.`);
  say();
  say('What helped (from `copingStats`):');
  say();
  say('| Option | Tried | Helped |');
  say('|---|---|---|');
  for (const s of copingStats(urges)) say(`| ${s.label} | ${s.tried} | ${s.helped} |`);
  say();
  say('Notes the Insights page shows (from `insightNotes`):');
  say();
  const notes = insightNotes(urges, meals);
  for (const n of notes) say(`> ${n}`);
  if (!notes.length) say('> (none yet: not enough logs)');
  say();

  const exp = EXPECTED[p.id];
  if (exp) {
    check(usual?.label === exp.time, `urge heads-up time is ${exp.time}`, `found: ${usual ? `${usual.label}, from ${usual.hour}:00` : 'none'}`);
    check(u.topFeelings[0]?.label === exp.feeling, `most common feeling is ${exp.feeling}`, `found: ${u.topFeelings[0]?.label ?? 'none'}`);
    check(
      !!best && best.tried >= 2 && best.helped / best.tried >= 0.5,
      `"What's worked for you" suggests an option that really helped this person`,
      `found: ${best ? `${best.label}, ${best.helped} of ${best.tried}` : 'none'}`
    );
    // Compare with the option we built to help this persona most often (in absolute terms).
    const mostHelped = [...copingStats(urges)].sort((a, b) => b.helped - a.helped)[0];
    if (best && best.option !== mostHelped?.option) {
      findings.push(
        `${p.name}: Beattie suggests ${best.label} (${best.helped} of ${best.tried}) over ${mostHelped.label} (${mostHelped.helped} of ${mostHelped.tried}), ` +
          'because it ranks by rate. A high rate from a few tries can outrank an option that helped more often.'
      );
    }
  }
}

// ---------- B. Design rules ----------
say();
say('## B. Design rules');
say();

// 1. No numbers about the body in the data model.
const columns = (db.prepare('PRAGMA table_info(entries)').all() as { name: string }[]).map((c) => c.name);
const banned = /calor|kcal|weight|bmi|kg|lbs|portion|amount|quantity|macro|body_?size/i;
check(!columns.some((c) => banned.test(c)), 'no column stores calories, weight, portions or amounts', `${columns.length} columns checked`);

// 2. Foods are stored as names and gentle tags only.
const foodKeys = new Set<string>();
for (const r of allRows) for (const f of arr(r.foods)) Object.keys(f).forEach((k) => foodKeys.add(k));
check([...foodKeys].every((k) => ['id', 'name', 'tags'].includes(k)), 'foods hold only a name and tags', `keys: ${[...foodKeys].join(', ') || 'none'}`);

// 3. Insights speak in words, never scores or diet talk.
const allNotes = personas.flatMap((p) => {
  const e = byUser.get(p.id) ?? [];
  return insightNotes(e.filter((x) => x.type === 'urge'), e.filter((x) => x.type === 'meal'));
});
const dietWords = /calor|weight|diet|score|points|kg|lbs|fail|bad|good job/i;
check(allNotes.length > 0 && allNotes.every((n) => !dietWords.test(n)), 'Insights notes have no diet words or scores', `${allNotes.length} notes checked`);

// 4. An urge earns the same points however it turned out.
const sampleUrge = allRows.map(toEntry).find((e) => e.type === 'urge' && e.copingUsed);
if (sampleUrge) {
  const asPassed = pointsFor([{ ...sampleUrge, outcome: 'resisted', copingHelped: 'yes' }]);
  const asAte = pointsFor([{ ...sampleUrge, outcome: 'acted', copingHelped: null }]);
  check(asPassed === asAte, 'an urge earns the same points whether it passed or the person ate', `${asPassed} and ${asAte}`);
}

// 5. Streaks are kind: one rest day keeps the streak, two missed days restart it.
const home = byUser.get('demo-homebody');
if (home) {
  const streak = streakDays(home, now);
  check(streak === 15, 'one rest day does not break a streak; a two-day gap restarts it gently', `homebody streak: ${streak} days, expected 15`);
}

// 6. Insights don't claim a pattern too early.
const student = byUser.get('demo-student');
if (student) {
  const firstTwo = student.filter((e) => e.type === 'urge').slice(0, 2);
  check(bestCoping(firstTwo) === null && usualUrgeTime(firstTwo) === null, 'with only two urges, Insights does not claim a pattern yet');
}

// 7. Accounts are kept apart.
const owned = allRows.filter((r) => personas.some((p) => p.id === r.user_id)).length;
const ids = allRows.map((r) => r.id);
check(owned === allRows.length && new Set(ids).size === ids.length, 'every entry belongs to exactly one account', `${owned} of ${allRows.length}`);

// 8. Every urge result can be read back.
const urgesAll = allRows.map(toEntry).filter((e) => e.type === 'urge');
const answered = urgesAll.filter((e) => resultFor(e) !== null).length;
check(answered > 0, 'urge results are saved and read back', `${answered} of ${urgesAll.length} answered`);

say();
say('## C. What we learned');
say();
if (findings.length) {
  for (const f of findings) say(`- ${f}`);
  say('- Future work: weigh the suggestion by how many times an option was tried, not only its rate.');
} else {
  say('- Insights picked the option that helped most often for every persona.');
}

say();
say(`## Result: ${passed} passed, ${failed} failed`);

writeFileSync(path.resolve('database', 'evaluation-results.md'), out.join('\n') + '\n');
console.log('\nSaved to database/evaluation-results.md');
process.exit(failed ? 1 : 0);
