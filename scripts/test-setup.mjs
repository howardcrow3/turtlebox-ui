// Run: node scripts/test-setup.mjs
import assert from 'node:assert/strict';
import { ANSWER_TEXT, answerText, answeredCount, isAnswered, isChecked, nextOpen, stageBar, stageFill, tallyText } from '../js/tb-setup.js';

assert.equal(answerText('later'), 'Left for later');
assert.equal(answerText('found', { found: 'Found in your statements' }), 'Found in your statements');
assert.equal(answerText('none', { found: 'x' }), "I don't have any");
assert.equal(Object.keys(ANSWER_TEXT).length, 5);
assert.equal(isAnswered('open'), false);
assert.equal(isAnswered('later'), true);
assert.equal(isChecked('none'), true);
assert.equal(isChecked('later'), false);

const secs = [
  { key: 'pay', title: 'Pay', status: 'done' },
  { key: 'bills', title: 'Bills', status: 'found' },
  { key: 'gifts', title: 'Gifts', status: 'open' },
  { key: 'pets', title: 'Pets', status: 'later' },
];
assert.equal(answeredCount(secs), 3, 'found counts as answered: the data answered it');
assert.equal(nextOpen(secs).key, 'bills');
assert.equal(nextOpen([{ key: 'a', title: 'A', status: 'done' }]), null);
assert.equal(tallyText(secs), '3 of 4 sections answered');

assert.equal(stageFill(0, 0), 0);
assert.equal(stageFill(0, 3), 0.3);
assert.equal(stageFill(2, 3), 0.9, 'the last step is nearly full; finishing fills it');
assert.equal(stageFill(-1, 2), 0.45);

assert.deepEqual(stageBar({ n: 1, title: 'A' }, { current: 2 }), { past: true, on: false, fill: 1 });
assert.deepEqual(stageBar({ n: 3, title: 'C' }, { current: 2 }), { past: false, on: false, fill: 0 });
assert.deepEqual(stageBar({ n: 2, title: 'B' }, { current: 2, currentFill: 0.6 }), { past: false, on: true, fill: 0.6 });
assert.deepEqual(stageBar({ n: 2, title: 'B', sections: secs }, { current: 2, done: true }), { past: false, on: false, fill: 0.75 });
assert.deepEqual(stageBar({ n: 1, title: 'A', sections: [] }, { current: 1, done: true }), { past: true, on: false, fill: 1 });

console.log('setup ok');

// countUp lands at once without animation frames (node), and under reduced motion.
{
  const { countUp } = await import('../js/tb-setup.js');
  let v = -1;
  const cancel = countUp(1234, (n) => (v = n));
  assert.equal(v, 1234);
  cancel();
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.requestAnimationFrame = () => { throw new Error('should not animate'); };
  countUp(50, (n) => (v = n));
  assert.equal(v, 50);
  delete globalThis.matchMedia;
  delete globalThis.requestAnimationFrame;
  console.log('countUp ok');
}
