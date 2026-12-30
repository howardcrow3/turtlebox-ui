// Run: node scripts/test-split-button.mjs
import assert from 'node:assert/strict';
import { menuMove, menuSide } from '../js/tb-split-button.js';

const items = ['Upload a statement', 'Type it in', 'Use a template'];
assert.equal(menuMove('ArrowDown', 0, items), 1);
assert.equal(menuMove('ArrowDown', 2, items), 0);
assert.equal(menuMove('ArrowUp', 0, items), 2);
assert.equal(menuMove('ArrowUp', -1, items), 2);
assert.equal(menuMove('ArrowDown', -1, items), 0);
assert.equal(menuMove('Home', 2, items), 0);
assert.equal(menuMove('End', 0, items), 2);
// A letter goes to the next match, round and round.
assert.equal(menuMove('u', 0, items), 2);
assert.equal(menuMove('U', 2, items), 0);
assert.equal(menuMove('t', 1, items), 1);
assert.equal(menuMove('z', 0, items), -1);
// Not moves: these press the item, leave, or do nothing.
for (const k of ['Enter', ' ', 'Tab', 'Escape', 'Shift']) assert.equal(menuMove(k, 0, items), -1, k);
assert.equal(menuMove('ArrowDown', 0, []), -1);

assert.equal(menuSide(800, 260, 232), 'end');
assert.equal(menuSide(400, 260, 232), 'start');
assert.equal(menuSide(492, 260, 232), 'end');

console.log('split button ok');
