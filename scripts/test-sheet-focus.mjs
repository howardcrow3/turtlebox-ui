// Run: npm install && node scripts/test-sheet-focus.mjs
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><main><button id="row">Row</button><button id="other">Other</button></main>');
globalThis.document = dom.window.document;
const { sheetFocus } = await import('../js/tb-sheet-focus.js');
const $ = (s) => document.querySelector(s);
const at = () => document.activeElement.id || document.activeElement.tagName;

/** Opens a sheet the way Golden does: made on the screen, then moved to the end of the page. */
async function open(html, before = () => {}) {
  const focus = sheetFocus();
  const sheet = document.createElement('div');
  sheet.id = 'sheet';
  sheet.tabIndex = -1;
  sheet.innerHTML = `<button id="x">Close</button>${html}`;
  $('main').append(sheet);
  before(sheet);
  focus.enter(sheet);
  document.body.append(sheet);
  await null;
  return { sheet, close: () => { focus.leave(sheet); sheet.remove(); } };
}

// The first field, though the sheet is moved as it opens; and back to the row when it closes.
$('#row').focus();
let s = await open('<input type="hidden"><input type="file"><input disabled><input id="name"><select id="kind"></select>');
assert.equal(at(), 'name');
s.close();
assert.equal(at(), 'row');

// A field the sheet chose for itself keeps the keyboard.
s = await open('<input id="name"><input id="mine">', (el) => el.querySelector('#mine').focus());
assert.equal(at(), 'mine');
s.close();

// The chosen one of a set of choices.
s = await open('<input type="radio" name="a" id="one"><input type="radio" name="a" id="two" checked>');
assert.equal(at(), 'two');
s.close();

// Nothing to fill in, or only out of view: the sheet itself.
s = await open('<p>Words</p>');
assert.equal(at(), 'sheet');
s.close();
s = await open('<input id="low">', (el) => { el.querySelector('#low').getBoundingClientRect = () => ({ top: 900, bottom: 930 }); });
assert.equal(at(), 'sheet');
s.close();

// Someone who has gone on to something else stays there; a row that is gone is left alone.
s = await open('<input id="name">');
$('#other').focus();
s.close();
assert.equal(at(), 'other');
$('#row').focus();
s = await open('<input id="name">');
$('#row').remove();
s.close();
assert.equal(at(), 'BODY');
console.log('sheet focus ok');
