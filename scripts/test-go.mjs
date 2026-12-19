// Run: node scripts/test-go.mjs
import assert from 'node:assert/strict';
import { GO_EVENT, goTo, setGoHandler, unlinkedActions } from '../js/tb-go.js';

// Without a handler: a tb:navigate event.
const seen = [];
globalThis.window = new EventTarget();
globalThis.CustomEvent ??= class extends Event { constructor(t, o) { super(t); this.detail = o?.detail; } };
window.addEventListener(GO_EVENT, (e) => seen.push(e.detail));
goTo('Documents');
assert.deepEqual(seen, ['Documents']);

// With a handler: the handler, and no event.
const handled = [];
setGoHandler((to) => handled.push(to));
goTo('Settings > Family');
assert.deepEqual(handled, ['Settings > Family']);
assert.deepEqual(seen, ['Documents']);
setGoHandler(null);
goTo('Overview');
assert.deepEqual(seen, ['Documents', 'Overview']);

// Sweep helper.
const phrases = [/import a statement/i, /connect a bank/i];
assert.deepEqual(unlinkedActions('<p>Import a statement or <TbGoLink to="Banks">connect a bank</TbGoLink>.</p>', phrases), ['Import a statement']);
assert.deepEqual(unlinkedActions('<p><TbGoLink to="Documents">Import a statement</TbGoLink>, <button>connect a bank</button></p>', phrases), []);

console.log('go ok');
