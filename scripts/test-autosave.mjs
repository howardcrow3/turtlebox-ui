// Run: node scripts/test-autosave.mjs
import assert from 'node:assert/strict';
import { Autosave, AUTOSAVE_DELAY, saveStateText } from '../js/tb-autosave.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

assert.equal(AUTOSAVE_DELAY, 600);
assert.equal(saveStateText('draft'), 'Draft');
assert.equal(saveStateText('saving'), 'Saving…');
assert.equal(saveStateText('saved'), '✓ Saved');
assert.equal(saveStateText('error'), 'Not saved');
assert.equal(saveStateText('idle'), '');

// Typing: several changes inside the delay save once, after it.
{
  let saves = 0;
  const seen = [];
  const a = new Autosave(async () => { saves++; }, { delay: 20, onchange: (s) => seen.push(s) });
  assert.equal(a.state, 'idle');
  a.schedule(); a.schedule(); a.schedule();
  assert.equal(a.pending, true);
  await wait(5);
  assert.equal(saves, 0);
  await wait(40);
  assert.equal(saves, 1);
  assert.equal(a.state, 'saved');
  assert.equal(a.pending, false);
  assert.deepEqual(seen, ['saving', 'saved']);
}

// A choice saves at once.
{
  let saves = 0;
  const a = new Autosave(async () => { saves++; }, { delay: 1000 });
  a.schedule(true);
  await wait(0);
  assert.equal(saves, 1);
}

// Saves never overlap: a change during a save runs one more save after it.
{
  let running = 0, most = 0, saves = 0;
  const a = new Autosave(async () => { running++; most = Math.max(most, running); saves++; await wait(10); running--; }, { delay: 1 });
  const first = a.flush();
  a.flush(); a.flush();
  await first;
  assert.equal(most, 1);
  assert.equal(saves, 2, 'the changes made during a save are saved once more, not once each');
}

// Draft: a save that returns false keeps a new item a draft.
{
  const a = new Autosave(async () => false, { draft: true });
  assert.equal(a.state, 'draft');
  await a.flush();
  assert.equal(a.state, 'draft');
}

// Errors keep the message; the next good save clears it.
{
  let fail = true;
  const a = new Autosave(async () => { if (fail) throw new Error('Amount must be a number'); });
  await a.flush();
  assert.equal(a.state, 'error');
  assert.equal(a.error, 'Amount must be a number');
  fail = false;
  await a.flush();
  assert.equal(a.state, 'saved');
  assert.equal(a.error, '');
}

// draft() drops anything waiting.
{
  let saves = 0;
  const a = new Autosave(async () => { saves++; }, { delay: 10 });
  a.schedule();
  a.draft();
  await wait(30);
  assert.equal(saves, 0);
  assert.equal(a.state, 'draft');
  assert.equal(a.pending, false);
}

console.log('autosave ok');
