import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RULES, checkDesign, checkFile, countDesign, explainDesign, overBaseline } from '../js/tb-design-check.js';
import { fingerprint, sharedFiles, sync } from './sync-app.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rules = (src) => checkFile('x.svelte', src).map((f) => f.rule);
const css = (s) => rules(`<style>${s}</style>`);

// Each rule finds its case, and lets the right way be.
assert.deepEqual(rules('<button onclick={() => go()}>Save changes</button>'), ['save-button']);
assert.deepEqual(rules('<button>Save up</button><button>Export plan</button>'), []);
assert.deepEqual(rules('<div role="dialog">'), ['dialog']);
assert.deepEqual(rules('<TbDialog labelledby="t">'), ['dialog']);
assert.deepEqual(rules('<div role="dialog" aria-modal="true" onclick={() => x}>'), ['dialog', 'dialog-keys']);
assert.deepEqual(rules('<div role="dialog" aria-modal="true" use:dialogFocus={".tile"}>'), ['dialog']);
assert.deepEqual(rules('<div role="menu">'), ['own-menu']);
assert.deepEqual(rules('<button role="menuitem">Rules</button>'), []);
assert.deepEqual(rules('<details><summary>Edit</summary><input bind:value={x} /></details>'), ['inline-editor']);
assert.deepEqual(rules('{#snippet detail(d)}<label>Rate <input /></label>{/snippet}'), ['inline-editor']);
assert.deepEqual(rules('<details><p>How it works</p><input type="checkbox" /></details>{#snippet cell(d)}<input />{/snippet}'), []);
assert.deepEqual(rules('<script>if (confirm("Sure?")) go()</script>'), ['browser-box']);
assert.deepEqual(rules('<script>picker.confirm("x"); confirm(row)</script>'), []);
assert.deepEqual(rules('<input type="search" placeholder="Search payees and more">'), ['search-hint']);
assert.deepEqual(rules('<input type="search" placeholder="Search">'), []);
assert.deepEqual(css('.a { color: #b3261e; }'), ['raw-colour']);
assert.deepEqual(css('.a { color: var(--danger, #b3261e); }'), ['raw-colour']);
assert.deepEqual(css('.a { color: var(--danger); box-shadow: 0 1px 2px rgb(0 0 0 / 10%); mask: linear-gradient(#000, #0000); }'), []);
assert.deepEqual(css('.a { border: 1px solid var(--line); border-radius: 8px; }'), ['outline']);
assert.deepEqual(css('td { border: 1px solid var(--line); } .a { border-bottom: 1px solid var(--line); border-radius: 8px; }'), []);
assert.deepEqual(css('.a { text-transform: uppercase; }'), ['capitals']);
assert.deepEqual(css('input { text-transform: uppercase; }'), []);
assert.deepEqual(css('.seg { display: flex; }'), ['own-control']);
assert.deepEqual(css('.sw { width: 8px; }'), []);
assert.deepEqual(css('.sw { width: 30px; } .sw::after { content: ""; }'), ['own-control']);
assert.deepEqual(rules('<!-- <div role="dialog"> --><style>/* #fff */ .a { color: var(--ink); }</style>'), []);
assert.equal(checkFile('x', 'a\nb\n<style>\n.a { color: #123456; }\n</style>')[0].line, 4);

// The baseline lets old places be and catches new ones.
const before = checkDesign({ 'a.svelte': '<style>.a { color: #123; }</style>' });
const baseline = countDesign(before);
assert.deepEqual(baseline, { 'raw-colour': { 'a.svelte': 1 } });
assert.deepEqual(overBaseline(before, baseline), []);
const after = checkDesign({ 'a.svelte': '<style>.a { color: #123; } .b { color: #456; }</style>', 'b.svelte': '<div role="dialog">' });
assert.equal(overBaseline(after, baseline).length, 3);
assert.match(explainDesign(after).at(-1), /b\.svelte:1 \[dialog\]/);

// The register: every pattern names a shared part, a document and checks that exist.
const patterns = JSON.parse(readFileSync(join(root, 'patterns/patterns.json'), 'utf8'));
const shared = sharedFiles();
assert.equal(new Set(patterns.map((p) => p.id)).size, patterns.length);
for (const p of patterns) {
  for (const k of ['when', 'use', 'code', 'doc', 'never']) assert.ok(p[k], `${p.id} has no ${k}`);
  assert.ok(existsSync(join(root, 'docs', p.doc)), `${p.id}: docs/${p.doc}`);
  for (const f of p.code.match(/\b[Tt]b[\w-]*(?:\.svelte)?\.(?:svelte|js)\b|\b[\w-]+\.css\b/g) ?? []) assert.ok(shared.has(f), `${p.id}: ${f}`);
  for (const c of p.checks) assert.ok(RULES[c], `${p.id}: no check called ${c}`);
}
for (const r of Object.keys(RULES)) assert.ok(patterns.some((p) => p.checks.includes(r)), `${r} belongs to no pattern`);
// Every shared Svelte part can be found from the register.
const named = patterns.map((p) => p.code).join(' ');
const PARTS_OF = ['TbStageBars', 'TbStepDots', 'TbLaterCard', 'TbRevealedSoFar']; // onboarding "and friends"
for (const f of shared.keys()) if (/^Tb.*\.svelte$/.test(f) && !PARTS_OF.includes(f.replace('.svelte', ''))) assert.ok(named.includes(f), `${f} is not in patterns.json`);
execFileSync('node', [join(root, 'scripts/build-patterns.mjs'), '--check'], { stdio: 'inherit' });

// Copying into an app.
const top = mkdtempSync(join(tmpdir(), 'tb-app-'));
const app = join(top, 'src/turtlebox');
mkdirSync(join(top, '.git'));
mkdirSync(app, { recursive: true });
writeFileSync(join(app, 'tb-go.js'), 'old');
writeFileSync(join(app, 'mine.css'), 'left alone');
writeFileSync(join(app, 'list.css'), 'own version');
writeFileSync(join(app, 'shared.json'), JSON.stringify({ own: { 'list.css': 'a reason' } }));
assert.ok(sync(app, { check: true }).some((f) => f.endsWith('tb-go.js')));
assert.equal(readFileSync(join(app, 'tb-go.js'), 'utf8'), 'old');
sync(app, { add: ['sheet.css'] });
// The real file from js/, not the pointer to it in svelte/.
assert.equal(readFileSync(join(app, 'tb-go.js'), 'utf8'), readFileSync(join(root, 'js/tb-go.js'), 'utf8'));
assert.equal(readFileSync(join(app, 'mine.css'), 'utf8'), 'left alone');
assert.equal(readFileSync(join(app, 'list.css'), 'utf8'), 'own version');
assert.ok(existsSync(join(app, 'sheet.css')) && existsSync(join(app, 'PATTERNS.md')));
assert.ok(existsSync(join(top, '.claude/agents/turtlebox-ui-master.md')));
const list = JSON.parse(readFileSync(join(app, 'shared.json'), 'utf8'));
assert.equal(list.files['sheet.css'], fingerprint(readFileSync(join(app, 'sheet.css'), 'utf8')));
assert.deepEqual(list.own, { 'list.css': 'a reason' });
assert.deepEqual(sync(app, { check: true }), []);
assert.throws(() => sync(app, { add: ['nope.css'] }));
console.log('design check, patterns and sync: ok');
