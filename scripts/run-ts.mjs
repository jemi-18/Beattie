// Runs one of the TypeScript scripts in this folder with Node.
// The scripts reuse the app's own logic from src/ (insights, wins, urge results), so the
// numbers they print are exactly what the app would show. esbuild bundles the script and
// swaps the few phone-only modules (React Native, expo-sqlite, expo-crypto) for small stubs.
//
// Usage: node scripts/run-ts.mjs scripts/evaluate.ts [args]
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const [entry, ...args] = process.argv.slice(2);
if (!entry) {
  console.error('Usage: node scripts/run-ts.mjs <script.ts> [args]');
  process.exit(1);
}

const stubs = {
  'react-native': path.join(here, 'stubs', 'react-native.ts'),
  'expo-sqlite/kv-store': path.join(here, 'stubs', 'kv-store.ts'),
  'expo-sqlite': path.join(here, 'stubs', 'expo-sqlite.ts'),
  'expo-crypto': path.join(here, 'stubs', 'expo-crypto.ts'),
};

const outDir = path.join(root, '.scripts-build');
mkdirSync(outDir, { recursive: true });
const outfile = path.join(outDir, path.basename(entry).replace(/\.ts$/, '.mjs'));

await build({
  entryPoints: [path.resolve(root, entry)],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  logLevel: 'error',
  external: ['node:*'],
  alias: { '@': path.join(root, 'src') },
  plugins: [
    {
      name: 'phone-only-stubs',
      setup(b) {
        b.onResolve({ filter: /^(react-native|expo-sqlite\/kv-store|expo-sqlite|expo-crypto)$/ }, (a) => ({ path: stubs[a.path] }));
      },
    },
  ],
});

// Times in the sample database are Toronto times, so the scripts always run in that time zone
// (otherwise "urges come late at night" would shift with the computer's clock).
const run = spawnSync(process.execPath, ['--no-warnings', outfile, ...args], {
  stdio: 'inherit',
  cwd: root,
  env: { ...process.env, TZ: 'America/Toronto' },
});
process.exit(run.status ?? 1);
