// Run: node scripts/test-icons.mjs
import assert from 'node:assert/strict';
import { ICONS } from '../js/tb-icons.js';
import { MEANINGS, iconFor, hasIcon, iconPaths, iconSvg, iconNames } from '../js/tb-icon.js';

assert.ok(iconNames().length >= 200);
for (const [k, v] of Object.entries(MEANINGS)) assert.ok(hasIcon(v), `meaning ${k} -> ${v} is bundled`);
for (const [n, i] of Object.entries(ICONS)) {
  assert.ok(i.r.length && i.d.length, n);
  assert.ok(i.d.some((p) => p.length === 2), `${n} duotone has a tint layer`);
}
assert.equal(iconFor('Savings'), 'piggy-bank');
assert.equal(iconFor('mortgage'), 'house-line');
assert.equal(iconFor('Chase Sapphire credit card'), 'credit-card');
assert.equal(iconFor('Japan trip'), 'airplane-tilt');
assert.equal(iconFor('student loan'), 'graduation-cap');
assert.equal(iconFor('house'), 'house');
assert.equal(iconFor('rocket'), 'rocket', 'an icon name passes through');
assert.equal(iconFor('zzz'), 'wallet');
assert.equal(iconFor(null, 'target'), 'target');
assert.deepEqual(iconPaths('nope'), ICONS.question.r);
assert.equal(iconPaths('bank', 'duotone'), ICONS.bank.d);
const s = iconSvg('bank', { weight: 'duotone', size: 20 });
assert.ok(s.startsWith('<svg class="tb-icon" viewBox="0 0 256 256" width="20" height="20"'));
assert.ok(s.includes('aria-hidden="true"') && s.includes('tb-icon-duo'));
assert.ok(iconSvg('bank', { label: 'A "bank"' }).includes('aria-label="A &quot;bank&quot;"'));
console.log('icons: all tests passed');
