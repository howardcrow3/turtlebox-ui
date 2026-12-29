// Run: node scripts/test-list.mjs
import assert from 'node:assert/strict';
import {
  columnValue, cellText, compareValues, sortRows, nextSort, ariaSort, parseQuery, matchRow, filterRows, viewRows,
  toggleKey, selectRange, toggleAll, selectionState, pruneSelection, isEditable, keyAction, moveIndex,
  windowRange, scrollToIndex, listState, plural, countText, selectedText, VIRTUAL_THRESHOLD, ROW_HEIGHT,
  groupActive, groupRuns, startWidths, resizeColumn, widthPlan, loadWidths, saveWidths, widthKey, MIN_COLUMN,
} from '../js/tb-list.js';

const cols = [
  { id: 'day', label: 'Date', kind: 'date' },
  { id: 'payee', label: 'Payee' },
  { id: 'amount', label: 'Amount', align: 'right', format: (v) => (v / 100).toFixed(2) },
  { id: 'category', label: 'Category', value: (r) => r.cat },
  { id: 'secret', label: 'Secret', searchable: false },
];
const rows = [
  { id: 1, day: '2026-12-01', payee: 'Safeway', amount: -4520, cat: 'Groceries', secret: 'zzz' },
  { id: 2, day: '2026-12-03', payee: 'Payroll', amount: 500000, cat: 'Salary', secret: 'zzz' },
  { id: 3, day: '2026-12-02', payee: 'Shell', amount: -3800, cat: null, secret: 'zzz' },
  { id: 4, day: '2026-11-30', payee: 'safeway fuel', amount: -2100, cat: 'Gas', secret: 'zzz' },
];

// Values and text
assert.equal(columnValue(cols[3], rows[0]), 'Groceries');
assert.equal(columnValue(cols[1], rows[0]), 'Safeway');
assert.equal(cellText(cols[2], rows[0]), '-45.20');
assert.equal(cellText(cols[3], rows[2]), '', 'null shows as blank');
assert.equal(cellText({ id: 'd' }, { d: new Date('2026-01-02T00:00:00Z') }), '2026-01-02');

// Compare
assert.ok(compareValues(2, 10) < 0);
assert.ok(compareValues('a2', 'a10') < 0, 'natural order');
assert.equal(compareValues('Apple', 'apple'), 0, 'case-insensitive');
assert.ok(compareValues(new Date(1), new Date(2)) < 0);
assert.ok(compareValues(false, true) < 0);

// Sort
assert.deepEqual(sortRows(rows, cols, { by: 'amount', dir: 'asc' }).map((r) => r.id), [1, 3, 4, 2]);
assert.deepEqual(sortRows(rows, cols, { by: 'amount', dir: 'desc' }).map((r) => r.id), [2, 4, 3, 1]);
assert.deepEqual(sortRows(rows, cols, { by: 'category', dir: 'asc' }).map((r) => r.id), [4, 1, 2, 3], 'blank last ascending');
assert.deepEqual(sortRows(rows, cols, { by: 'category', dir: 'desc' }).map((r) => r.id), [2, 1, 4, 3], 'blank last descending too');
assert.deepEqual(sortRows(rows, cols, null).map((r) => r.id), [1, 2, 3, 4]);
assert.deepEqual(sortRows(rows, cols, { by: 'nope', dir: 'asc' }).map((r) => r.id), [1, 2, 3, 4]);
assert.notEqual(sortRows(rows, cols, null), rows, 'always a copy');
const same = [{ id: 'a', k: 1 }, { id: 'b', k: 1 }, { id: 'c', k: 1 }];
assert.deepEqual(sortRows(same, [{ id: 'k' }], { by: 'k', dir: 'desc' }).map((r) => r.id), ['a', 'b', 'c'], 'stable');
assert.deepEqual(sortRows(rows, [{ id: 'payee', compare: (a, b) => a.length - b.length }], { by: 'payee', dir: 'asc' }).map((r) => r.id), [3, 1, 2, 4], 'custom compare');

// Next sort cycles first, other, none
assert.deepEqual(nextSort(null, cols[1]), { by: 'payee', dir: 'asc' });
assert.deepEqual(nextSort({ by: 'payee', dir: 'asc' }, cols[1]), { by: 'payee', dir: 'desc' });
assert.equal(nextSort({ by: 'payee', dir: 'desc' }, cols[1]), null);
assert.deepEqual(nextSort(null, cols[2]), { by: 'amount', dir: 'desc' }, 'numbers start high');
assert.deepEqual(nextSort(null, cols[0]), { by: 'day', dir: 'desc' }, 'dates start newest');
assert.deepEqual(nextSort({ by: 'payee', dir: 'asc' }, cols[0]), { by: 'day', dir: 'desc' }, 'another column starts fresh');
assert.deepEqual(nextSort(null, { id: 'x', sortFirst: 'desc' }), { by: 'x', dir: 'desc' });
assert.equal(ariaSort({ by: 'day', dir: 'desc' }, cols[0]), 'descending');
assert.equal(ariaSort({ by: 'day', dir: 'asc' }, cols[0]), 'ascending');
assert.equal(ariaSort({ by: 'day', dir: 'asc' }, cols[1]), 'none');

// Search
assert.deepEqual(parseQuery('  safeway -fuel "pay roll" category:gas '), [
  { text: 'safeway', exclude: false, field: null },
  { text: 'fuel', exclude: true, field: null },
  { text: 'pay roll', exclude: false, field: null },
  { text: 'gas', exclude: false, field: 'category' },
]);
assert.deepEqual(parseQuery(''), []);
assert.deepEqual(parseQuery('-'), [{ text: '-', exclude: false, field: null }], 'a lone dash is a word');
assert.deepEqual(filterRows(rows, cols, 'safeway').map((r) => r.id), [1, 4], 'any case');
assert.deepEqual(filterRows(rows, cols, 'safeway -fuel').map((r) => r.id), [1]);
assert.deepEqual(filterRows(rows, cols, 'category:gas').map((r) => r.id), [4]);
assert.deepEqual(filterRows(rows, cols, 'Payee:sh').map((r) => r.id), [3], 'column by label');
assert.deepEqual(filterRows(rows, cols, '45.20').map((r) => r.id), [1], 'searches the shown text');
assert.deepEqual(filterRows(rows, cols, 'zzz').map((r) => r.id), [], 'searchable:false is skipped');
assert.deepEqual(filterRows([{ id: 1, payee: 're:Invent' }], [{ id: 'payee' }], 're:invent').map((r) => r.id), [1], 'unknown field is a word');
assert.deepEqual(filterRows(rows, [{ id: 'payee', search: (r) => `${r.payee} ${r.cat ?? 'needs a category'}` }], 'needs').map((r) => r.id), [3], 'column.search');
assert.equal(filterRows(rows, cols, '').length, 4);
assert.ok(matchRow(rows[0], cols, []));
assert.deepEqual(viewRows(rows, cols, { query: 's', sort: { by: 'payee', dir: 'asc' } }).map((r) => r.payee), ['Payroll', 'Safeway', 'safeway fuel', 'Shell']);

// Selection
let sel = new Set();
sel = toggleKey(sel, 2);
assert.deepEqual([...sel], [2]);
sel = toggleKey(sel, 2);
assert.equal(sel.size, 0);
const keys = [1, 2, 3, 4, 5];
assert.deepEqual([...selectRange(new Set([9]), keys, 2, 4)].sort(), [2, 3, 4, 9]);
assert.deepEqual([...selectRange(new Set(), keys, 4, 2)].sort(), [2, 3, 4], 'either direction');
assert.deepEqual([...selectRange(new Set(), keys, 77, 3)], [3], 'lost anchor selects just the row');
assert.deepEqual([...toggleAll(new Set([9]), keys, true)].sort(), [1, 2, 3, 4, 5, 9]);
assert.deepEqual([...toggleAll(new Set([1, 9]), keys, false)], [9], 'keeps keys not shown');
assert.equal(selectionState(new Set(), keys), 'none');
assert.equal(selectionState(new Set([1]), keys), 'some');
assert.equal(selectionState(new Set(keys), keys), 'all');
assert.equal(selectionState(new Set(), []), 'none');
const keep = new Set([1, 2]);
assert.equal(pruneSelection(keep, keys), keep, 'same Set when nothing changed');
assert.deepEqual([...pruneSelection(new Set([1, 99]), keys)], [1]);

// Keyboard
assert.equal(isEditable({ tagName: 'INPUT', type: 'text' }), true);
assert.equal(isEditable({ tagName: 'INPUT', type: 'checkbox' }), false);
assert.equal(isEditable({ tagName: 'SELECT' }), true);
assert.equal(isEditable({ tagName: 'DIV', isContentEditable: true }), true);
assert.equal(isEditable({ tagName: 'TR' }), false);
assert.equal(isEditable(null), false);
assert.deepEqual(keyAction({ key: 'j' }), { type: 'move', to: 'next', extend: false });
assert.deepEqual(keyAction({ key: 'ArrowUp', shiftKey: true }), { type: 'move', to: 'prev', extend: true });
assert.deepEqual(keyAction({ key: 'ArrowUp', shiftKey: true }, { selectable: false }), { type: 'move', to: 'prev', extend: false });
assert.deepEqual(keyAction({ key: 'End' }), { type: 'move', to: 'last', extend: false });
assert.deepEqual(keyAction({ key: 'PageDown' }), { type: 'move', to: 'pagedown', extend: false });
assert.deepEqual(keyAction({ key: 'x' }), { type: 'toggle' });
assert.deepEqual(keyAction({ key: ' ' }), { type: 'toggle' });
assert.equal(keyAction({ key: 'x' }, { selectable: false }), null);
assert.deepEqual(keyAction({ key: 'Enter' }), { type: 'open' });
assert.deepEqual(keyAction({ key: 'a', metaKey: true }), { type: 'all' });
assert.deepEqual(keyAction({ key: 'a', ctrlKey: true }), { type: 'all' });
assert.equal(keyAction({ key: 'a' }), null);
assert.deepEqual(keyAction({ key: 'Escape' }), { type: 'clear' });
assert.equal(keyAction({ key: 'F2' }), null);
assert.deepEqual(keyAction({ key: 'F2' }, { editable: true }), { type: 'edit' });
assert.equal(keyAction({ key: 'j', target: { tagName: 'INPUT', type: 'search' } }), null, 'typing in a box is left alone');
assert.equal(keyAction({ key: 'j', altKey: true }), null);
assert.equal(keyAction({ key: 'q' }), null);
assert.equal(moveIndex(-1, 5, 'next'), 0);
assert.equal(moveIndex(-1, 5, 'last'), 4);
assert.equal(moveIndex(2, 5, 'next'), 3);
assert.equal(moveIndex(4, 5, 'next'), 4, 'stays on the last row');
assert.equal(moveIndex(0, 5, 'prev'), 0);
assert.equal(moveIndex(3, 50, 'pagedown', 10), 13);
assert.equal(moveIndex(3, 50, 'pageup', 10), 0);
assert.equal(moveIndex(3, 5, 'first'), 0);
assert.equal(moveIndex(0, 0, 'next'), -1);

// Virtual window
assert.deepEqual(windowRange({ count: 0, rowHeight: 30 }), { start: 0, end: 0, top: 0, bottom: 0 });
let w = windowRange({ count: 1000, rowHeight: 30, scrollTop: 0, viewport: 300, overscan: 5 });
assert.deepEqual(w, { start: 0, end: 16, top: 0, bottom: 984 * 30 });
w = windowRange({ count: 1000, rowHeight: 30, scrollTop: 3000, viewport: 300, overscan: 5 });
assert.equal(w.start, 95);
assert.equal(w.end, 116);
assert.equal(w.top + (w.end - w.start) * 30 + w.bottom, 1000 * 30, 'spacers keep the full height');
w = windowRange({ count: 20, rowHeight: 30, scrollTop: 10_000, viewport: 300 });
assert.ok(w.end === 20 && w.start < 20, 'past the end still draws the last rows');
assert.equal(scrollToIndex({ index: 5, rowHeight: 30, scrollTop: 0, viewport: 330, offset: 30 }), null, 'in view');
assert.equal(scrollToIndex({ index: 20, rowHeight: 30, scrollTop: 0, viewport: 330, offset: 30 }), 330);
assert.equal(scrollToIndex({ index: 2, rowHeight: 30, scrollTop: 300, viewport: 330 }), 60);

// States and words
assert.equal(listState({ loading: true }), 'loading');
assert.equal(listState({ loading: true, total: 3, shown: 3 }), 'ready', 'a reload keeps the rows');
assert.equal(listState({ error: 'Disk full', total: 3, shown: 3 }), 'error');
assert.equal(listState({ total: 0 }), 'empty');
assert.equal(listState({ total: 4, shown: 0 }), 'nomatch');
assert.equal(plural(1, 'transaction'), '1 transaction');
assert.equal(plural(1200, 'transaction'), '1,200 transactions');
assert.equal(plural(2, { one: 'person', many: 'people' }), '2 people');
assert.equal(countText(4, 4, 'job'), '4 jobs');
assert.equal(countText(1, 4, 'job'), '1 of 4 jobs');
assert.equal(selectedText(new Set([1, 2, 3]), [1, 2, 3]), '3 selected');
assert.equal(selectedText(new Set([1, 2, 3]), [1]), '3 selected (2 hidden by the search)');
assert.equal(VIRTUAL_THRESHOLD, 200);
assert.deepEqual(ROW_HEIGHT, { compact: 30, comfortable: 38 });

// A big list stays quick: 50,000 rows searched and sorted well under a second.
const big = Array.from({ length: 50_000 }, (_, i) => ({ id: i, payee: `Shop ${i % 977}`, amount: (i * 7919) % 100_000 }));
const t0 = performance.now();
const out = viewRows(big, [{ id: 'payee' }, { id: 'amount', align: 'right' }], { query: 'shop 9', sort: { by: 'amount', dir: 'desc' } });
const ms = performance.now() - t0;
assert.ok(out.length > 0 && ms < 1000, `50k rows took ${ms.toFixed(0)} ms`);

// Grouping: on with no sort or a sort the groups follow, off (flat) for any other sort.
const g = { by: (r) => r.day, sortBy: 'day' };
assert.equal(groupActive(null, null), false);
assert.equal(groupActive(g, null), true);
assert.equal(groupActive(g, { by: 'day', dir: 'desc' }), true);
assert.equal(groupActive(g, { by: 'amount', dir: 'asc' }), false);
assert.equal(groupActive({ by: g.by, sortBy: ['day', 'payee'] }, { by: 'payee', dir: 'asc' }), true);
assert.equal(groupActive({ by: g.by }, { by: 'day', dir: 'asc' }), false);
// Runs are consecutive: a key that comes back later starts a new run.
const runs = groupRuns([{ day: 'a' }, { day: 'a' }, { day: 'b' }, { day: 'a' }], (r) => r.day);
assert.deepEqual(runs.map((r) => [r.key, r.start, r.rows.length]), [['a', 0, 2], ['b', 2, 1], ['a', 3, 1]]);
assert.deepEqual(groupRuns([], (r) => r), []);
assert.equal(groupRuns([{ n: 1 }], (r) => r.n)[0].key, '1');

// Column widths
{
  const wc = [{ id: 'a' }, { id: 'b', width: '96px' }, { id: 'c' }];
  assert.equal(widthPlan(wc, null), null, 'sized by content until dragged');
  assert.deepEqual(startWidths(wc, null, { a: 200.4, b: 100, c: 500, '#acts': 30 }), { a: 200, b: 100, c: 160, '#acts': 30 }, 'starts from the screen; the last gives up spare room');
  assert.deepEqual(startWidths(wc, { a: 300 }, {}), { a: 300, b: 96, c: 140 }, 'a new column gets its own width');
  assert.equal(resizeColumn({ a: 200 }, 'a', 10).a, MIN_COLUMN);
  assert.deepEqual(widthPlan(wc, { a: 200, b: 100, c: 160 }), { cols: [200, 100, null], min: 460 });
  assert.deepEqual(widthPlan(wc, { a: 200, b: 100, c: 160, '#pick': 38 }, { pick: true, acts: true }), { cols: [38, 200, 100, null, 60], min: 558 });
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  saveWidths('Docs', { a: 200 });
  assert.deepEqual(loadWidths('Docs'), { a: 200 });
  assert.equal(loadWidths('Other'), null);
  saveWidths('Docs', null);
  assert.equal(loadWidths('Docs'), null);
  m.set('tb-list.widths.Docs', '{broken');
  assert.equal(loadWidths('Docs'), null, 'broken storage is ignored');
  saveWidths(false, { a: 1 });
  assert.equal(m.size, 1, 'false keeps nothing');
  delete globalThis.localStorage;
  const wk = (key, more = {}) => widthKey({ key, shiftKey: false, metaKey: false, ctrlKey: false, altKey: false, ...more });
  assert.equal(wk('ArrowRight'), 12);
  assert.equal(wk('ArrowLeft', { shiftKey: true }), -48);
  assert.equal(wk('Enter'), 'reset');
  assert.equal(wk('Tab'), null);
}

console.log('tb-list: all tests passed');
