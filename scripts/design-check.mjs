#!/usr/bin/env node
/**
 * The design check from the command line, for any app (rules: js/tb-design-check.js).
 *
 *   node scripts/design-check.mjs <screens folder>                          everything
 *   node scripts/design-check.mjs <screens folder> --baseline <file>        only what is new
 *   node scripts/design-check.mjs <screens folder> --files A.svelte,B.svelte   every place in these files, known or not
 *   node scripts/design-check.mjs <screens folder> --baseline <file> --write   take today's count as the baseline
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { checkDesign, countDesign, explainDesign, overBaseline } from '../js/tb-design-check.js';

const args = process.argv.slice(2);
const at = args.indexOf('--baseline');
const baselineFile = at >= 0 ? args[at + 1] : null;
const only = args.includes('--files') ? (args[args.indexOf('--files') + 1] ?? '').split(',') : null;
const src = args[0];
if (!src || src.startsWith('--')) {
  console.error('Usage: node scripts/design-check.mjs <screens folder> [--baseline <file>] [--write]');
  process.exit(2);
}
const files = {};
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name);
    // The shared files are checked here, and previews are never shipped.
    if (e.isDirectory()) { if (!['node_modules', 'turtlebox', 'turtlebox-ui', 'preview'].includes(e.name)) walk(f); }
    else if (/\.(svelte|html)$/.test(e.name)) files[relative(src, f).split(sep).join('/')] = readFileSync(f, 'utf8');
  }
})(src);

const found = checkDesign(files);
if (args.includes('--write') && baselineFile) {
  writeFileSync(baselineFile, `${JSON.stringify(countDesign(found), null, 2)}\n`);
  console.log(`Wrote ${baselineFile}: ${found.length} known places.`);
} else {
  const baseline = baselineFile && existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')) : {};
  const show = only ? found.filter((f) => only.some((o) => f.file === o || f.file.endsWith(`/${o}`))) : overBaseline(found, baseline);
  if (show.length) console.log(explainDesign(show).join('\n'));
  console.log(`${show.length} to look at, ${found.length - show.length} ${only ? 'elsewhere' : 'already known'}, in ${Object.keys(files).length} files.`);
  if (show.length) process.exitCode = 1;
}
