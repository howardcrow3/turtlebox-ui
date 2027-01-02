// Run: npm install && node scripts/test-sheet-focus.mjs
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><main><button id="row">Row</button><button id="other">Other</button></main>');
globalThis.document = dom.window.document;
const { dialogFocus, onTop, sheetFocus } = await import('../js/tb-sheet-focus.js');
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

// A dialog that covers the page: starts at its chosen tab, keeps Tab inside, and gives the keyboard back.
const press = (shiftKey = false) => {
  const e = new dom.window.KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
  document.activeElement.dispatchEvent(e);
  return e.defaultPrevented;
};
const dialog = (html) => {
  const d = document.createElement('div');
  d.setAttribute('role', 'dialog');
  d.innerHTML = html;
  $('main').append(d);
  return d;
};
$('#other').focus();
let d = dialog('<button id="a">A</button><button id="b" aria-selected="true">B</button><button disabled></button><input type="radio" name="r" id="r1" checked><input type="radio" name="r" id="r2">');
let on = dialogFocus(d, '[aria-selected="true"]');
await null;
assert.equal(at(), 'b');
assert.equal(press(), true); // past the disabled one, to the chosen of the two
assert.equal(at(), 'r1');
assert.equal(press(), true);
assert.equal(at(), 'a');
assert.equal(press(true), true);
assert.equal(at(), 'r1');
on.destroy();
d.remove();
assert.equal(at(), 'other');

// A dialog that hands on to a sheet: closing the sheet goes back to what opened the dialog.
d = dialog('<button id="tile">Tile</button>');
on = dialogFocus(d, '#tile');
await null;
assert.equal(at(), 'tile');
s = await open('<input id="name">');
on.destroy();
d.remove();
assert.equal(at(), 'name');
s.close();
assert.equal(at(), 'other');

// WebKit on Linux names Shift+Tab only by its place on the keyboard.
d = dialog('<button id="a">A</button><button id="b">B</button>');
on = dialogFocus(d, '#a');
await null;
const unnamed = new dom.window.KeyboardEvent('keydown', { key: 'Unidentified', code: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
document.activeElement.dispatchEvent(unnamed);
assert.equal(unnamed.defaultPrevented, true);
assert.equal(at(), 'b');
on.destroy();
d.remove();

// Safari doesn't give a clicked button the keyboard: closing goes back to it all the same, but not to one
// clicked before a key was used.
const click = (id) => $(id).dispatchEvent(new dom.window.Event('pointerdown', { bubbles: true }));
document.activeElement.blur();
click('#other');
assert.equal(at(), 'BODY');
d = dialog('<button id="tile">Tile</button>');
on = dialogFocus(d, '#tile');
await null;
click('#tile');
s = await open('<input id="name">');
on.destroy();
d.remove();
s.close();
assert.equal(at(), 'other');
document.activeElement.blur();
click('#other');
press();
s = await open('<input id="name">');
s.close();
assert.equal(at(), 'BODY');
$('#other').focus();

// A date has parts to step through, which are the browser's.
d = dialog('<input type="date" id="day"><button id="after">After</button>');
on = dialogFocus(d, '#day');
await null;
assert.equal(press(), false);
$('#after').focus();
assert.equal(press(true), true);
assert.equal(at(), 'day');
assert.equal(press(true), true);
assert.equal(at(), 'after');
on.destroy();
d.remove();

// With no place to start, the dialog itself. One on top of another is the one in front, and Tab after the
// keyboard is lost goes back into it.
const under = dialog('<button id="u">U</button>');
const underOn = dialogFocus(under);
await null;
assert.equal(document.activeElement, under);
d = dialog('<button id="gone">Gone</button><button id="stays">Stays</button>');
on = dialogFocus(d, '#gone');
await null;
assert.equal(onTop(d), true);
assert.equal(onTop(under), false);
$('#gone').remove();
assert.equal(at(), 'BODY');
assert.equal(press(), true);
assert.equal(at(), 'stays');
on.destroy();
d.remove();
assert.equal(onTop(under), true);
assert.equal(document.activeElement, under);
under.setAttribute('inert', '');
assert.equal(onTop(under), false);
underOn.destroy();
under.remove();
console.log('sheet focus ok');
