#!/usr/bin/env node
/**
 * Copies the shared files into an app, or says which of the app's copies differ.
 *
 *   node scripts/sync-app.mjs ../golden/apps/desktop/src/turtlebox            copy what the app already has
 *   node scripts/sync-app.mjs ../golden/apps/desktop/src/turtlebox switch.css and also start using this file
 *   node scripts/sync-app.mjs ../golden/apps/desktop/src/turtlebox --check    change nothing, exit 1 on a difference
 *
 * The app's shared.json lists each copy's fingerprint, so the app's own tests notice an edit made there
 * instead of here. Its "own" list names files the app keeps in its own version, with the reason.
 * The agent goes to .claude/agents/ at the top of the app's repository.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const AGENT = 'turtlebox-ui-master.md';

/** File name to where it lives here. js/ comes after svelte/, whose js files only point to it. */
export function sharedFiles() {
  const out = new Map();
  for (const dir of ['css', 'svelte', 'js']) for (const f of readdirSync(join(root, dir))) out.set(f, join(root, dir, f));
  out.set('PATTERNS.md', join(root, 'docs/PATTERNS.md'));
  return out;
}

/** Line endings don't count: Windows checkouts change them. */
export const fingerprint = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);
const read = (f) => readFileSync(f, 'utf8');
const same = (a, b) => existsSync(b) && fingerprint(read(a)) === fingerprint(read(b));

function repoTop(dir) {
  for (let d = resolve(dir); d !== dirname(d); d = dirname(d)) if (existsSync(join(d, '.git'))) return d;
  return null;
}

export function sync(app, { add = [], check = false } = {}) {
  const shared = sharedFiles();
  const listFile = join(app, 'shared.json');
  const list = existsSync(listFile) ? JSON.parse(read(listFile)) : {};
  const own = list.own ?? {};
  for (const f of add) if (!shared.has(f)) throw new Error(`${f} is not a shared file`);
  const wanted = [...new Set([...readdirSync(app).filter((f) => shared.has(f)), 'PATTERNS.md', 'tb-design-check.js', 'tb-design-check.d.ts', ...add])]
    .filter((f) => !own[f])
    .sort();
  const pairs = wanted.map((f) => [shared.get(f), join(app, f)]);
  const top = repoTop(app);
  if (top) pairs.push([join(root, 'agents', AGENT), join(top, '.claude/agents', AGENT)]);
  const changed = pairs.filter(([from, to]) => !same(from, to)).map(([, to]) => to);
  if (!check) {
    for (const [from, to] of pairs) {
      if (!changed.includes(to)) continue;
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, read(from));
    }
    const files = Object.fromEntries(wanted.map((f) => [f, fingerprint(read(shared.get(f)))]));
    writeFileSync(listFile, `${JSON.stringify({ about: 'Written by scripts/sync-app.mjs in turtlebox-ui. Change shared files there, not here.', own, files }, null, 2)}\n`);
  }
  return changed;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const [app, ...add] = args.filter((a) => a !== '--check');
  if (!app) {
    console.error('Usage: node scripts/sync-app.mjs <app folder> [new files] [--check]');
    process.exit(2);
  }
  const changed = sync(app, { add, check });
  console.log(changed.length ? `${check ? 'Different' : 'Copied'}:\n${changed.map((f) => `  ${basename(f)}`).join('\n')}` : 'All the same.');
  if (check && changed.length) process.exit(1);
}
