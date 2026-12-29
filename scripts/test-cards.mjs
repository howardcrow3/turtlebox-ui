// Run: node scripts/test-cards.mjs
import assert from 'node:assert/strict';
import {
  clamp01, tone, barSegments, progressTone, percent, initials, hue, countText, sum, groupItems, moveKey, moveBefore, moveToGap, toggleClosed,
  readState, writeState, itemLabel,
} from '../js/tb-cards.js';

assert.equal(clamp01(0.4), 0.4);
assert.equal(clamp01(-1), 0);
assert.equal(clamp01(3), 1);
assert.equal(clamp01('x'), 0);
assert.equal(clamp01(undefined), 0);

assert.equal(tone('ok'), 'ok');
assert.equal(tone('purple'), 'neutral');
assert.equal(progressTone({ value: 0.5 }), 'accent');
assert.equal(progressTone({ value: 1 }), 'ok');
assert.equal(progressTone({ value: 0.2, tone: 'warn' }), 'warn');
assert.equal(progressTone(null), 'neutral');
assert.equal(percent(0.625), 63);
assert.equal(percent(2), 200, 'past the target reads as more than 100');
assert.equal(percent(-1), 0);
assert.deepEqual(barSegments(0.5), { fill: 0.5, over: 0 });
assert.deepEqual(barSegments(1.25), { fill: 0.8, over: 0.19999999999999996 });
assert.deepEqual(barSegments(NaN), { fill: 0, over: 0 });

assert.equal(initials('Chase Sapphire'), 'CS');
assert.equal(initials('Vanguard'), 'VA');
assert.equal(initials('401(k) at work'), '4K');
assert.equal(initials(''), '?');
assert.equal(initials('  '), '?');
assert.equal(hue('Chase'), hue('Chase'), 'steady');
assert.ok(hue('Chase') >= 0 && hue('Chase') < 360);
assert.notEqual(hue('Chase'), hue('Ally'));

assert.equal(countText(1, 'account'), '1 account');
assert.equal(countText(3, 'account'), '3 accounts');
assert.equal(countText(2, { one: 'property', many: 'properties' }), '2 properties');

assert.equal(sum([{ a: 1 }, { a: 2 }, { a: NaN }, { a: null }], (x) => x.a), 3);

const items = [
  { id: 1, g: 'cash' }, { id: 2, g: 'cards' }, { id: 3, g: 'cash' }, { id: 4, g: 'loans' },
];
assert.deepEqual(groupItems(items, (i) => i.g).map((g) => g.key), ['cash', 'cards', 'loans']);
assert.deepEqual(groupItems(items, (i) => i.g, ['loans']).map((g) => g.key), ['loans', 'cash', 'cards']);
assert.deepEqual(groupItems(items, (i) => i.g)[0].items.map((i) => i.id), [1, 3]);
assert.deepEqual(groupItems(items, (i) => i.g, ['gone', 'cards']).map((g) => g.key), ['cards', 'cash', 'loans'], 'unknown remembered keys are ignored');

assert.deepEqual(moveKey(['a', 'b', 'c'], 'b', -1), ['b', 'a', 'c']);
assert.deepEqual(moveKey(['a', 'b', 'c'], 'c', 1), ['a', 'b', 'c'], 'no move past the end');
assert.deepEqual(moveKey(['a', 'b'], 'x', 1), ['a', 'b']);
assert.deepEqual(moveBefore(['a', 'b', 'c'], 'c', 'a'), ['c', 'a', 'b']);
assert.deepEqual(moveBefore(['a', 'b', 'c'], 'a', 'c'), ['b', 'c', 'a']);
assert.deepEqual(moveBefore(['a', 'b'], 'a', 'a'), ['a', 'b']);
assert.deepEqual(moveToGap(['a', 'b', 'c'], 'c', 0), ['c', 'a', 'b'], 'to the front');
assert.deepEqual(moveToGap(['a', 'b', 'c'], 'a', 3), ['b', 'c', 'a'], 'to the end');
assert.deepEqual(moveToGap([1, 2, 3], 1, 2), [2, 1, 3], 'down past one, with number keys');
assert.deepEqual(moveToGap(['a', 'b', 'c'], 'b', 1), ['a', 'b', 'c'], 'the gap above it changes nothing');
assert.deepEqual(moveToGap(['a', 'b', 'c'], 'b', 2), ['a', 'b', 'c'], 'nor the gap below it');
assert.deepEqual(moveToGap(['a', 'b'], 'x', 0), ['a', 'b']);
assert.deepEqual(toggleClosed(['a'], 'a'), []);
assert.deepEqual(toggleClosed([], 'a'), ['a']);

const store = new Map();
const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
assert.deepEqual(readState(storage, 'k'), { order: [], closed: [] });
writeState(storage, 'k', { order: ['b', 'a'], closed: ['a'] });
assert.deepEqual(readState(storage, 'k'), { order: ['b', 'a'], closed: ['a'] });
store.set('bad', '{nope');
assert.deepEqual(readState(storage, 'bad'), { order: [], closed: [] });
assert.deepEqual(readState(null, 'k'), { order: [], closed: [] });
writeState({ setItem: () => { throw new Error('full'); } }, 'k', {}); // no throw

assert.equal(
  itemLabel({ key: 1, title: 'Visa', details: ['22.99% APR', ''], amount: '$1,200.00', amountNote: 'owed', chip: { label: 'Pay first' } }),
  'Visa, 22.99% APR, $1,200.00 owed, Pay first',
);
assert.equal(itemLabel({ key: 1, title: 'Trip', progress: { value: 0.4 } }), 'Trip, 40%');

console.log('cards: all tests passed');
import { sparkPath } from '../js/tb-cards.js';
assert.deepEqual(sparkPath([1]), { line: '', area: '' });
const sp = sparkPath([0, 10], 10, 10);
assert.equal(sp.line, 'M0.0,8.0L10.0,2.0');
assert.equal(sp.area, 'M0.0,8.0L10.0,2.0L10,10L0,10Z');
assert.equal(sparkPath([5, 5, 5], 10, 10).line, 'M0.0,8.0L5.0,8.0L10.0,8.0', 'flat line sits at the bottom');
console.log('cards: spark tests passed');
