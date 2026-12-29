// Run: npm install && node scripts/test-list-dom.mjs
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><div id="root"></div>', { pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
const { mountList } = await import('../js/tb-list-dom.js');
const KeyboardEvent = dom.window.KeyboardEvent;
const MouseEvent = dom.window.MouseEvent;

const rows = [
  { id: 1, payee: 'Safeway', amount: -4520, cat: 'Groceries' },
  { id: 2, payee: 'Payroll', amount: 500000, cat: 'Salary' },
  { id: 3, payee: 'Shell', amount: -3800, cat: null },
];
const columns = [
  { id: 'payee', label: 'Payee' },
  { id: 'amount', label: 'Amount', align: 'right', format: (v) => (v / 100).toFixed(2) },
  { id: 'cat', label: 'Category' },
];
const root = document.getElementById('root');
const $ = (s) => root.querySelector(s);
const $$ = (s) => [...root.querySelectorAll(s)];
const names = () => $$('tbody tr[data-key]').map((tr) => tr.querySelector('td:not(.tb-list-pick)').textContent);
const key = (el, k, more = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, ...more }));
const click = (el, more = {}) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, ...more }));
const btn = (text) => $$('button').find((b) => b.textContent === text || b.getAttribute('aria-label') === text);

// Draws header, rows and count
let changes = [];
let list = mountList(root, { rows, columns, label: 'Transactions', noun: 'transaction', onchange: (s) => changes.push(s) });
assert.deepEqual($$('th').map((t) => t.textContent), ['Payee', 'Amount', 'Category']);
assert.deepEqual(names(), ['Safeway', 'Payroll', 'Shell']);
assert.equal($('.tb-list-count').textContent, '3 transactions');
assert.equal($('[role=grid]').getAttribute('aria-rowcount'), '4');
assert.equal($('.tb-list-bulk').hidden, true);

// Sort cycles
click(btn('Amount'));
assert.deepEqual(names(), ['Payroll', 'Shell', 'Safeway']);
assert.equal($$('th')[1].getAttribute('aria-sort'), 'descending');
assert.deepEqual(changes.at(-1).sort, { by: 'amount', dir: 'desc' });
click(btn('Amount')); click(btn('Amount'));
assert.deepEqual(names(), ['Safeway', 'Payroll', 'Shell']);

// Search and the nothing-matches state keep the header
const box = $('input[type=search]');
box.value = 'e -shell';
box.dispatchEvent(new window.Event('input'));
assert.deepEqual(names(), ['Safeway']);
assert.equal($('.tb-list-count').textContent, '1 of 3 transactions');
box.value = 'zzz';
box.dispatchEvent(new window.Event('input'));
assert.equal($$('th').length, 3);
assert.equal($('.tb-list-state').dataset.state, 'nomatch');
assert.match($('.tb-list-msg').textContent, /No transactions match “zzz”/);
click(btn('Clear search'));
assert.equal(names().length, 3);

// Empty, loading, error
list.update({ rows: [], emptyTitle: 'No transactions yet', emptyBody: 'Import a statement.' });
assert.equal($$('th').length, 3, 'header stays when empty');
assert.match($('.tb-list-msg').textContent, /No transactions yetImport a statement\./);
list.update({ loading: true });
assert.equal($$('.tb-list-skel').length, 6);
assert.equal($('.tb-list-count').textContent, 'Loading…');
let retried = 0;
list.update({ loading: false, error: 'Disk full', onretry: () => retried++ });
assert.match($('[role=alert]').textContent, /Could not load transactions/);
click(btn('Try again'));
assert.equal(retried, 1);
let cleared = 0;
list.update({ error: '', rows, filter: () => false, onclearfilters: () => cleared++ });
assert.match($('.tb-list-msg').textContent, /The filters hide all 3 transactions/);
click(btn('Clear filters'));
assert.equal(cleared, 1);
list.destroy();

// Selection, bulk bar, keys, open, detail
let opened = null;
list = mountList(root, {
  rows, columns, label: 'Transactions', noun: 'transaction', selectable: true,
  onopen: (r) => (opened = r),
  bulk: (el, keys) => el.append(Object.assign(document.createElement('span'), { className: 'bk', textContent: keys.join(',') })),
  detail: (el, r) => el.append(`Paid to ${r.payee}`), detailTitle: (r) => r.payee,
});
click($('input[aria-label="Select Safeway"]'));
assert.equal($('.tb-list-bulk').hidden, false);
assert.match($('.tb-list-bulk').textContent, /1 selected/);
click($('input[aria-label="Select Shell"]'), { shiftKey: true });
assert.deepEqual($$('tbody tr[data-key]').map((r) => r.getAttribute('aria-selected')), ['true', 'true', 'true']);
assert.equal($('.bk').textContent, '1,2,3');
assert.equal($('th input').checked, true);
click(btn('Clear selection'));
assert.equal($('.tb-list-bulk').hidden, true);
click($('input[aria-label="Select Payroll"]'));
assert.equal($('th input').indeterminate, true);

const first = $('tbody tr[tabindex="0"]');
assert.equal(first.dataset.key, '2', 'the last row touched is the one in the Tab order');
assert.equal($$('tbody tr[tabindex="0"]').length, 1);
first.focus();
key(first, 'Escape');
assert.equal($('.tb-list-bulk').hidden, true, 'Escape clears the selection');
key(document.activeElement, 'Home');
assert.equal(document.activeElement.dataset.key, '1');
key(document.activeElement, 'j');
assert.equal(document.activeElement.dataset.key, '2');
key(document.activeElement, 'x');
assert.equal($('tbody tr[data-key="2"]').getAttribute('aria-selected'), 'true');
key(document.activeElement, 'ArrowDown', { shiftKey: true });
assert.equal($('tbody tr[data-key="3"]').getAttribute('aria-selected'), 'true');
key(document.activeElement, 'a', { metaKey: true });
assert.ok($$('tbody tr[data-key]').every((r) => r.getAttribute('aria-selected') === 'true'));
key(document.activeElement, 'Escape');
key(document.activeElement, 'Enter');
assert.equal(opened?.payee, 'Shell');
assert.equal($('aside').hidden, false);
assert.equal($('aside').getAttribute('aria-label'), 'Shell');
assert.match($('aside').textContent, /Paid to Shell/);
key(document.activeElement, 'k');
assert.match($('aside').textContent, /Paid to Payroll/, 'detail follows the keyboard');
key(document.activeElement, 'Escape');
assert.equal($('aside').hidden, true, 'Escape closes the detail when nothing is selected');
click($('tbody tr[data-key="1"] td:nth-child(2)'));
assert.equal(opened?.payee, 'Safeway');
click(btn('Close details'));
assert.equal($('aside').hidden, true);
list.update({ rows: rows.slice(0, 1), selected: new Set([1, 3]) });
assert.deepEqual([...list.state.selected], [1], 'gone rows leave the selection');
list.destroy();

// Inline edit and custom cells
const edits = [];
list = mountList(root, {
  rows, label: 'Transactions', search: false,
  columns: [{ id: 'payee', label: 'Payee', render: (td, r) => td.append(Object.assign(document.createElement('b'), { textContent: r.payee.toUpperCase() })) },
    { id: 'cat', label: 'Category', edit: { kind: 'combo', options: ['Groceries', 'Gas'], placeholder: 'Choose…' } }],
  onedit: (r, c, v) => edits.push([r.id, c.id, v]),
  actions: (td, r) => td.append(Object.assign(document.createElement('button'), { textContent: `Delete ${r.payee}` })),
});
assert.equal($('.tb-list-search').hidden, true);
assert.equal($('tbody b').textContent, 'SAFEWAY');
const ed = $('input[aria-label="Category for Safeway"]');
assert.equal(ed.value, 'Groceries');
assert.equal(ed.getAttribute('list') && $$('datalist option').length, 2);
ed.value = 'Gas';
ed.dispatchEvent(new window.Event('change'));
assert.deepEqual(edits, [[1, 'cat', 'Gas']]);
ed.value = 'Oops';
key(ed, 'Escape');
assert.equal(ed.value, 'Groceries');
assert.ok(btn('Delete Shell'));
list.destroy();

// Long lists draw only a window
const many = Array.from({ length: 5000 }, (_, i) => ({ id: i, payee: `Shop ${i}`, amount: i, cat: null }));
list = mountList(root, { rows: many, columns, label: 'Transactions', noun: 'transaction' });
const drawn = $$('tbody tr[data-key]').length;
assert.ok(drawn > 0 && drawn < 100, `drew ${drawn}`);
assert.equal($('.tb-list-count').textContent, '5,000 transactions');
assert.equal($$('.tb-list-spacer').length, 1);
list.destroy();

// Column widths: drag an edge, kept for the next time, double-click puts them back
const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) };
const wopts = { rows, columns, label: 'Widths', noun: 'transaction' };
list = mountList(root, wopts);
const edgeOf = (name) => $(`[aria-label="Width of ${name}"]`);
const point = (el, type, x) => el.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: x, button: 0 }));
assert.equal($$('.tb-list-edge').length, 2, 'every column but the last');
assert.equal($('colgroup'), null);
const e1 = edgeOf('Payee');
point(e1, 'pointerdown', 100); point(e1, 'pointermove', 160); point(e1, 'pointerup', 160);
assert.deepEqual($$('col').map((c) => c.style.width), ['200px', '140px', '']);
assert.equal(JSON.parse(kept.get('tb-list.widths.Widths')).payee, 200);
assert.equal($$('th')[0].getAttribute('aria-sort'), 'none', 'dragging does not sort');
list.destroy();
list = mountList(root, wopts);
assert.equal($$('col')[0].style.width, '200px', 'there next time');
key(edgeOf('Payee'), 'ArrowRight');
assert.equal($$('col')[0].style.width, '212px');
point(edgeOf('Payee'), 'dblclick', 0);
assert.equal($('colgroup'), null);
assert.equal(kept.size, 0);
list.destroy();

console.log('tb-list-dom: all tests passed');
