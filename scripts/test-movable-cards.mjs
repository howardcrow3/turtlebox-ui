// Run: node scripts/test-movable-cards.mjs
import assert from 'node:assert/strict';
import { keepCards, landing, moveCard, readCards, withHidden } from '../js/tb-movable-cards.js';

const usual = ['income', 'expenses', 'goals'];
// Nowhere to remember: the usual order, and no crash.
assert.deepEqual(readCards('k', usual), usual);
keepCards('k', usual);

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
keepCards('k', ['goals', 'income', 'gone']);
assert.deepEqual(readCards('k', usual), ['goals', 'income', 'expenses']);
kept.set('k', '{not json');
assert.deepEqual(readCards('k', usual), usual);

assert.equal(moveCard(usual, 'income', 0), usual);
assert.equal(moveCard(usual, 'goals', 9), usual);
assert.deepEqual(moveCard(usual, 'income', 9), ['expenses', 'goals', 'income']);
assert.deepEqual(moveCard(usual, 'goals', -1), ['goals', 'income', 'expenses']);

// One that isn't showing keeps its place.
assert.deepEqual(withHidden(usual, ['goals', 'income']), ['goals', 'expenses', 'income']);

// A tall card is passed a little way in from its nearer edge, a short one at its middle.
const boxes = { income: { top: 0, bottom: 200 }, expenses: { top: 222, bottom: 1222 } };
const two = ['income', 'expenses'];
assert.deepEqual([210, 282, 283, 900].map((y) => landing(two, 'income', y, boxes)), [0, 0, 1, 1]);
assert.deepEqual([900, 210, 140, 139].map((y) => landing(two, 'expenses', y, boxes)), [1, 1, 1, 0]);
assert.equal(landing(two, 'income', 21, { income: { top: 0, bottom: 10 }, expenses: { top: 10, bottom: 30 } }), 1);
assert.equal(landing(two, 'income', 900, { income: boxes.income }), 0);
console.log('movable cards ok');
