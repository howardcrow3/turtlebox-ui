#!/usr/bin/env node
/** Writes docs/PATTERNS.md from patterns/patterns.json. `--check` only says whether it is up to date. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RULES } from '../js/tb-design-check.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cell = (s) => s.replace(/\|/g, '\\|');
const code = (s) => (s.startsWith('<') ? `\`${s}\`` : s);

export function patternsPage(patterns) {
  return `# Patterns

Look here before building or changing a screen. Find what the person is doing, use the pattern, and use its shared part instead of drawing one. The full rules are in the document named in the last column (turtlebox-ui \`docs/\`).

Written by \`scripts/build-patterns.mjs\` from \`patterns/patterns.json\`. Change that file, not this one.

| The person needs to... | Use | Shared part | Never | Rules |
| --- | --- | --- | --- | --- |
${patterns.map((p) => `| ${cell(p.when)} | **${cell(p.use)}** | ${cell(code(p.code))} | ${cell(p.never)} | ${p.doc} |`).join('\n')}

## Nothing here fits?

First ask whether one of these fits with a small addition. If not, it is a new pattern: it goes into turtlebox-ui first (shared part, document, a row here, and a check when text can show it), then into the app. The \`turtlebox-ui-master\` agent does this.

## Checked automatically

\`tb-design-check.js\` reads every screen in the app's tests. Places that were there before are listed in the app's baseline and let be; a new one fails.

| Check | What to do instead |
| --- | --- |
${Object.entries(RULES).map(([k, v]) => `| \`${k}\` | ${cell(v)} |`).join('\n')}
`;
}

const page = patternsPage(JSON.parse(readFileSync(join(root, 'patterns/patterns.json'), 'utf8')));
const file = join(root, 'docs/PATTERNS.md');
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== page) {
    console.error('docs/PATTERNS.md is out of date: run node scripts/build-patterns.mjs');
    process.exit(1);
  }
} else writeFileSync(file, page);
