// Run: node scripts/test-category-picker.mjs
import assert from 'node:assert/strict';
import {
  buildTree, edgeActive, fold, kindForSign, loadRecents, matchScore, moveActive, parseCreate,
  pathText, pickerRows, pushRecent, saveRecents, sectionOrder,
} from '../js/tb-category-picker.js';

const items = [
  { name: 'Food', kind: 'expense' },
  { name: 'Groceries', kind: 'expense', parent: 'Food' },
  { name: 'Dining out', kind: 'expense', parent: 'Food' },
  { name: 'Home', kind: 'expense' },
  { name: 'Mortgage', kind: 'expense', parent: 'Home' },
  { name: 'Utilities', kind: 'expense', parent: 'Home' },
  { name: 'Gas', kind: 'expense' },
  { name: 'Pay', kind: 'income' },
  { name: 'Paycheck', kind: 'income', parent: 'Pay' },
  { name: 'Bonus', kind: 'income', parent: 'Pay' },
  { name: 'Interest', kind: 'income' },
  { name: 'Transfer', kind: 'transfer' },
  { name: 'Old stuff', kind: 'expense', hidden: true },
];

// Sign decides the order
assert.deepEqual(sectionOrder(1), ['income', 'transfer', 'expense']);
assert.deepEqual(sectionOrder(-1), ['expense', 'transfer', 'income']);
assert.deepEqual(sectionOrder(0), ['expense', 'income', 'transfer']);
assert.equal(kindForSign(5), 'income');
assert.equal(kindForSign(-5), 'expense');

// Matching
assert.equal(fold('  Café '), 'cafe');
assert.equal(matchScore('Paycheck', 'paycheck'), 4);
assert.equal(matchScore('Paycheck', 'pay'), 3);
assert.equal(matchScore('Dining out', 'out'), 2);
assert.equal(matchScore('Dining out', 'din out'), 2);
assert.equal(matchScore('Groceries', 'cer'), 1);
assert.equal(matchScore('Groceries', 'xyz'), 0);

// Tree: two levels, hidden left out unless current, orphans at top level
const t = buildTree(items);
assert.deepEqual(t.expense.map((n) => n.name), ['Food', 'Home', 'Gas']);
assert.deepEqual(t.expense[0].children.map((n) => n.name), ['Groceries', 'Dining out']);
assert.deepEqual(t.income.map((n) => n.name), ['Pay', 'Interest']);
assert.equal(t.income[0].children[0].kind, 'income');
assert.equal(buildTree(items, 'Old stuff').expense.some((n) => n.name === 'Old stuff'), true);
assert.deepEqual(buildTree([{ name: 'Kid', kind: 'expense', parent: 'Gone' }]).expense.map((n) => n.name), ['Kid']);
// A third level is flattened: the grandchild sits at the top level
const three = buildTree([{ name: 'A', kind: 'expense' }, { name: 'B', kind: 'expense', parent: 'A' }, { name: 'C', kind: 'expense', parent: 'B' }]);
assert.deepEqual(three.expense.map((n) => n.name), ['A', 'C']);

// Money in: Income first, the deposit's likely category is right there
{
  const { rows, active } = pickerRows({ items, sign: 1 });
  const heads = rows.filter((r) => r.type === 'head').map((r) => r.title);
  assert.deepEqual(heads, ['Income', 'Transfers', 'Spending']);
  assert.equal(rows[active].name, 'Pay');
  const pc = rows.find((r) => r.name === 'Paycheck');
  assert.equal(pc.depth, 1);
  assert.equal(pc.parent, 'Pay');
  assert.equal(rows.find((r) => r.name === 'Pay').isParent, true);
  assert.equal(rows.some((r) => r.name === 'Old stuff'), false);
  assert.equal(rows.some((r) => r.type === 'create'), false, 'nothing to create without a query');
}
// Money out: Spending first, current value active
{
  const { rows, active } = pickerRows({ items, sign: -1, value: 'Gas' });
  assert.equal(rows[0].title, 'Spending');
  assert.equal(rows[active].name, 'Gas');
}
// Recents on top, only ones that still exist
{
  const { rows, active } = pickerRows({ items, sign: -1, recents: ['Paycheck', 'Gone', 'Gas'] });
  assert.equal(rows[0].title, 'Recent');
  assert.deepEqual(rows.slice(1, 3).map((r) => r.name), ['Paycheck', 'Gas']);
  assert.equal(rows[1].key, 'r:Paycheck');
  assert.equal(rows[3].type, 'head');
  assert.equal(active, 1);
}
// Typing: the best match is active; a matching child shows with its parent
{
  const { rows, active } = pickerRows({ items, sign: -1, query: 'payc' });
  assert.equal(rows[active].name, 'Paycheck');
  assert.deepEqual(rows.filter((r) => r.type === 'option').map((r) => r.name), ['Pay', 'Paycheck']);
  assert.equal(rows[0].title, 'Income', 'a section with the only match comes first even for money out');
  const c = rows.at(-1);
  assert.equal(c.type, 'create');
  assert.equal(c.kind, 'expense');
  assert.equal(c.title, 'Create “payc” in Spending');
}
{
  // A matching parent brings all its children
  const { rows } = pickerRows({ items, query: 'food' });
  assert.deepEqual(rows.filter((r) => r.type === 'option').map((r) => r.name), ['Food', 'Groceries', 'Dining out']);
  assert.equal(rows.some((r) => r.type === 'create'), false, 'exact name: nothing to create');
}
{
  const { rows, active } = pickerRows({ items, query: 'zzz', sign: 1 });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].type, 'create');
  assert.equal(rows[0].kind, 'income');
  assert.equal(active, 0);
  assert.equal(pickerRows({ items, query: 'zzz', allowCreate: false }).rows.length, 0);
  assert.equal(pickerRows({ items, query: 'zzz', allowCreate: false }).active, -1);
}

// Pinned choices (a filter): first in the list, found by typing, current one active
{
  const pinned = [{ name: '', title: 'All categories' }, { name: 'Uncategorized', title: 'Uncategorized' }];
  const open = pickerRows({ items, pinned, recents: ['Gas'] });
  assert.deepEqual(open.rows.slice(0, 3).map((r) => r.title), ['All categories', 'Uncategorized', 'Recent']);
  assert.equal(open.active, 0);
  const on = pickerRows({ items, pinned, value: 'Uncategorized' });
  assert.equal(on.active, 1);
  const typed = pickerRows({ items, pinned, query: 'uncat', allowCreate: false });
  assert.deepEqual(typed.rows.map((r) => r.name), ['Uncategorized']);
  assert.equal(typed.active, 0);
  const food = pickerRows({ items, pinned, query: 'food', allowCreate: false });
  assert.equal(food.rows[food.active].name, 'Food');
}

// Create
assert.equal(parseCreate('', items), null);
assert.equal(parseCreate('groceries', items), null);
assert.deepEqual(parseCreate('Tips', items, 1), { name: 'Tips', kind: 'income', parent: null });
assert.deepEqual(parseCreate('Pay > Tips', items, -1), { name: 'Tips', kind: 'income', parent: 'Pay' });
assert.deepEqual(parseCreate('food>Snacks', items), { name: 'Snacks', kind: 'expense', parent: 'Food' });
assert.equal(parseCreate('Food > Groceries', items), null);
assert.deepEqual(parseCreate('Nope > Snacks', items), { name: 'Nope > Snacks', kind: 'expense', parent: null });
assert.equal(pickerRows({ items, query: 'Pay > Tips' }).rows.at(-1).title, 'Create “Tips” under Pay');

// Other words that find a category
{
  const pay = [
    { name: 'Paycheck deductions', kind: 'expense' },
    { name: 'Pay', kind: 'income' },
    { name: 'Net pay', kind: 'income', parent: 'Pay', also: ['Paycheck', 'Salary'] },
  ];
  for (const [q, sign] of [['Paycheck', -1], ['paycheck', 1], ['Salary', 0], ['sal', 1]]) {
    const { rows, active } = pickerRows({ items: pay, query: q, sign });
    assert.equal(rows[active].name, 'Net pay', q);
  }
  const { rows, active } = pickerRows({ items: pay, query: 'deductions', sign: 1 });
  assert.equal(rows[active].name, 'Paycheck deductions');
  assert.ok(!rows.some((r) => r.title === 'Salary'));
}

// Keys
{
  const { rows } = pickerRows({ items, sign: 1 });
  assert.equal(moveActive(rows, 1, -1), 1, 'stops at the first option (the head above is skipped)');
  const firstExpenseHead = rows.findIndex((r) => r.title === 'Transfers');
  assert.equal(moveActive(rows, firstExpenseHead - 1, 1), firstExpenseHead + 1);
  assert.equal(edgeActive(rows), 1);
  assert.equal(rows[edgeActive(rows, true)].name, 'Gas');
  assert.equal(edgeActive([]), -1);
}

// Recents
assert.deepEqual(pushRecent(['a', 'b', 'c'], 'b'), ['b', 'a', 'c']);
assert.deepEqual(pushRecent(['a', 'b', 'c', 'd', 'e'], 'f'), ['f', 'a', 'b', 'c', 'd']);
{
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  saveRecents('k', ['Gas'], storage);
  assert.deepEqual(loadRecents('k', storage), ['Gas']);
  mem.set('k', '{bad');
  assert.deepEqual(loadRecents('k', storage), []);
  assert.deepEqual(loadRecents('k', undefined), []);
  saveRecents('k', ['x'], { setItem() { throw new Error('full'); } });
}

assert.equal(pathText('Groceries', items), 'Food › Groceries');
assert.equal(pathText('Gas', items), 'Gas');

console.log('category picker ok');
