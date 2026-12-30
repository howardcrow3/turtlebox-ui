# List (v0.10)

One list and table control for every Turtlebox app. Use it for anything that shows rows of the same kind: transactions, jobs, applications, backup runs, files, rules. It replaces hand-built `<table>`s, so sorting, search, selection, keys, scrolling and the empty, loading and error states behave the same in CeeVee, Golden and Backer.

## Files

| File | What |
| --- | --- |
| `js/tb-list.js` (+ `tb-list.d.ts`) | The logic, with no DOM: sort, search, selection, keys, the virtual window, states and wording. Tested by `node scripts/test-list.mjs`. |
| `css/list.css` | The look. Tokens only, so light and dark both work. Every class starts with `tb-list`. |
| `svelte/TbList.svelte` | The Svelte 5 component (Golden, CeeVee). |
| `js/tb-list-dom.js` | The same control for plain-JS apps (Backer), tested by `scripts/test-list-dom.mjs` (needs `npm install` for jsdom). |
| `preview/list.html` | Live demo in light and dark: 40 rows with selection, editing and the detail panel, 20,000 rows, empty, loading then error. Serve the repo over http (`python3 -m http.server`) and open it. |

To adopt in a Svelte app, copy `svelte/TbList.svelte`, `js/tb-list.js` and `js/tb-list.d.ts` into one folder of the app (Golden: `apps/desktop/src/turtlebox/`) and load `css/list.css` with the other Turtlebox CSS.

## What every list does

1. **The header always shows.** An empty list keeps its column headers and puts one message row under them. Never replace a list with a paragraph or hide it.
2. **Four states, each with words.**
   - *Loading* (first load only): six skeleton rows and "Loading…" where the count goes. A reload keeps the old rows and spins next to the count.
   - *Empty* (no rows at all): a title such as "No transactions yet" and one line on how to get some. The `empty` snippet can add a button.
   - *Nothing matches* (rows exist, but the search or the app's filters hide them all): says which one hides them, with **Clear search** and **Clear filters** buttons. This is the state that used to look like a broken screen.
   - *Error*: "Could not load transactions", the reason, and **Try again** when the app gives `onretry`.
3. **Count.** "340 transactions", or "12 of 340 transactions" while a search or filter is on. It is a polite live region, so screen readers hear the new count.
4. **Search** in the toolbar, as you type, any case, across every searchable column's shown text. `-word` leaves out rows that match, `"two words"` keeps words together, and `column:word` searches one column by id or label (`category:gas`). Escape clears it, Down arrow moves into the list.
5. **Sort** by clicking a header: first direction, other direction, then back to the app's own order. Numbers and dates start high (newest) first, text starts A to Z. Blanks always go last. Text sorts naturally ("Item 2" before "Item 10"). `aria-sort` is set on the header.
6. **Select** (when `selectable`): checkbox per row and a header checkbox that is checked, empty or mixed. Shift-click selects a range, Cmd/Ctrl-click a single row. A bulk bar with the app's actions shows while anything is selected and says "3 selected", adding "(1 hidden by the search)" when some selected rows are out of view. Rows that disappear after a reload or delete are dropped from the selection.
7. **Keys** (focus is on a row; one row is in the Tab order):

   | Key | Does |
   | --- | --- |
   | Down or `j`, Up or `k` | Next or previous row. With the detail panel open, it follows. |
   | Home, End, Page Down, Page Up | First, last, a screen down or up |
   | Shift with any move | Extends the selection |
   | Space or `x` | Selects or clears the row |
   | Enter | Opens the row (detail panel or `onopen`) |
   | Cmd/Ctrl+A | Selects every shown row (again clears them) |
   | Escape | Clears the selection, then closes the detail panel |
   | F2 | Goes into the row's first editable cell |

   Keys typed into a text box, menu or editor inside the list are left alone.
8. **Open a row** by clicking it (not its checkbox, buttons or editors) or pressing Enter. With a `detail` snippet the list shows a side panel (320px, set `--tb-list-detail` to change), which goes under the list on narrow windows. Without one, `onopen` gets the row so the app can navigate.
9. **Edit in place** with `column.edit`: a quiet box that looks like text until hovered or focused. `text`, `select` (with options) or `combo` (text box with suggestions). Changing it calls `onedit(row, column, value)`. Enter saves and goes back to the row, Escape puts the old value back. The app saves and reloads; the list never changes the data itself.
10. **Sticky header** inside the list's own scroll box.
11. **Long lists** (more than 200 rows, or `virtual={true}`) draw only the rows in view plus a margin, so 50,000 rows scroll smoothly. Rows then have a fixed height, so keep cell content on one line. While a row is expanded the whole list is drawn.
12. **Density**: `compact` (30px rows, the default) or `comfortable` (38px).
13. **Row actions** go in the `actions` snippet, in the last column. Use 22px `tb-list-iconbtn` buttons, add `tb-list-hover` to show them only on hover or focus, and give each an `aria-label`. Anything an action does must also be reachable some other way (the detail panel or the bulk bar).
14. **Accessible**: `role="grid"` with `aria-rowcount` and `aria-rowindex` (so virtual lists announce true positions), `aria-selected` and `aria-multiselectable` when selectable, labelled checkboxes ("Select Safeway"), labelled editors ("Category for Safeway"), and a visible focus ring on the row.
15. **Column widths.** Columns fit their content until someone drags the edge of a header. From then on every column has a set width, the last one takes the room that is left, and the list scrolls sideways when they don't fit. Widths are kept on the computer under the list's `label` (or `remember`), so they are there next time. Double-clicking an edge puts every column back. From the keyboard, Tab to an edge: Left and Right move it 12px (48px with Shift), Enter puts every column back. While widths are set, cells cut what doesn't fit, so a `cell` snippet should shrink with an ellipsis, and its own `min-width` or `max-width` should apply only under `.tb-list-table:not([data-sized])`.
16. **A row's name gets the room** (rows an app draws itself, where the whole row opens something and its figures pair up; anything else is `TbList`). When the whole row is a button, set `white-space: normal` on it: a button keeps its words on one line, so a long account name runs straight through the figures beside it. The name's column is `minmax(0, 1fr)` and wraps; it keeps at least 230px, its icon included. Make that room by pairing figures in two lines (shares over price, gain over return, with their headings stacked the same way) and by dropping whole columns through container queries on the list's own width, never the window's. A figure that drops out must still be readable in what the row opens. Try it with a long account name and two owners. From Golden's What you own (2026-12-30: "ux is very cramped").

## Svelte

```svelte
<script lang="ts">
  import TbList from '../turtlebox/TbList.svelte';
  import type { Column } from '../turtlebox/tb-list';
  let sort = $state({ by: 'day', dir: 'desc' });
  let selected = $state(new Set());
  const columns: Column<Txn>[] = [
    { id: 'day', label: 'Date', kind: 'date', width: '96px' },
    { id: 'payee', label: 'Payee', cell: payeeCell },
    { id: 'amount', label: 'Amount', align: 'right', format: (c) => formatCents(c) },
    { id: 'category', label: 'Category', edit: { kind: 'combo', options: categories, placeholder: 'Choose…' } },
  ];
</script>

{#snippet payeeCell(r: Txn)}{r.merchant ?? r.payee}{#if r.hidden}<span class="tb-badge">Hidden</span>{/if}{/snippet}

<TbList rows={txns} {columns} label="Transactions" noun="transaction" selectable
  bind:sort bind:selected filter={(r) => inRange(r)} onclearfilters={resetFilters}
  onedit={(r, c, v) => setCategory(r.id, v)} {loading} {error} onretry={load}
  emptyTitle="No transactions yet" emptyBody="Import a statement or add one by hand.">
  {#snippet tools()}<button>Needs a category</button>{/snippet}
  {#snippet bulk(keys, clear)}<button onclick={() => file(keys).then(clear)}>File under…</button>{/snippet}
  {#snippet detail(r, close)}<TxnDetail txn={r} onclose={close} />{/snippet}
</TbList>
```

### Props

| Prop | Default | What |
| --- | --- | --- |
| `rows` | required | The data. |
| `columns` | required | Column definitions (below). |
| `label` | required | Accessible name, also used for "Search {label}". |
| `key` | `row.id` | A stable key per row. |
| `noun` | `'row'` | `'job'` or `{ one: 'person', many: 'people' }`, for counts and messages. |
| `sort` | `null` | Bindable `{ by, dir }`. `null` keeps the order of `rows`. |
| `query` | `''` | Bindable search text. |
| `search` | `true` | `false` hides the box. Its hint is "Search" beside a magnifying glass; a string replaces the hint, which is rarely needed. |
| `filter` | none | The app's own filters. Rows it rejects count as hidden, so the count reads "12 of 340" and the Nothing matches state can offer Clear filters. |
| `match` | none | `(row, query) => boolean`: the app's own search language in place of the built-in one (Golden's Transactions search, shared with saved views and the command palette). |
| `onclearfilters` | none | Shows Clear filters in the Nothing matches state. |
| `selectable` | `false` | Checkboxes, the bulk bar and selection keys. |
| `selected` | empty | Bindable `Set` of keys. |
| `open` | `null` | Bindable key of the row in the detail panel. |
| `onopen` | none | Called when a row is opened. |
| `onedit` | none | `(row, column, value)` when an inline editor changes. Editors draw only when this is set. |
| `loading`, `error`, `onretry` | | The loading and error states. |
| `emptyTitle`, `emptyBody` | "No {many} yet" | The empty state's words. The `empty` snippet replaces both. |
| `density` | `'compact'` | Or `'comfortable'`. |
| `virtual` | `'auto'` | `true`, `false` or `'auto'` (over 200 rows). |
| `maxHeight` | none (virtual: `calc(100vh - 220px)`) | Height cap of the scroll box, which is what makes the header stick. |
| `remember` | `label` | The name the column widths are kept under. Two lists in one app must not share it. `false` forgets them when the list closes. |
| `rowClass`, `rowLabel`, `detailTitle` | | Extra row class; the name used in "Select …" labels (defaults to the first column's text); the detail panel title. |
| `expanded` | `null` | Bindable key of a row whose `expand` snippet shows under it, full width (for example a split editor). |

Snippets: `tools` (left of search), `bulk(keys, clear)`, `empty`, `detail(row, close)`, `actions(row)`, `expand(row)`.

### Groups

Pass `group` to show rows under headers, such as one per day with the day's total:

```svelte
<TbList rows={txns} {columns} group={{
  by: (t) => t.day,
  label: (day) => formatDay(day),
  total: (day, rows) => money(sum(rows.map((r) => r.amount))),
  totalColumn: 'amount',
  sortBy: 'day',
}} />
```

- Rows in a run with the same `by` key share one header (`groupRuns` in `js/tb-list.js`); the list's own order decides the runs.
- Groups show with no sort or a sort on a `sortBy` column (`groupActive`). Sorting by any other column shows a flat list, so a group never breaks into scattered pieces.
- `totalColumn` lines the total up under that column; without it the total sits at the right edge.
- Grouping turns off the virtual window. The plain-JS view (`mountList`) does not group yet.

## Plain JS

```js
import { mountList } from './tb-list-dom.js';
const list = mountList(document.getElementById('runs'), {
  rows: runs, columns, label: 'Backup runs', noun: 'run', sort: { by: 'started', dir: 'desc' },
  onopen: (run) => showRun(run.id),
  actions: (td, run) => td.append(iconButton('Delete', () => remove(run.id))),
  onchange: ({ sort, query, selected, open }) => save({ sort }),
});
list.update({ rows: await loadRuns() });
```

Options are the Svelte props, with functions in place of snippets: `tools(el)`, `bulk(el, keys, clear)`, `empty(el)`, `detail(el, row, close)`, `actions(td, row)`, and `column.render(td, row)` in place of `column.cell`. `onchange` hears sort, query, selection and the open row, since there is no binding. `list.state` reads them back.

### Columns

| Field | What |
| --- | --- |
| `id`, `label` | Required. `label` is the header text. |
| `value(row)` | The raw value used to sort and search. Defaults to `row[id]`. |
| `format(value, row)` | The shown text. |
| `search(row)` | Extra text to search, for example a category's "needs a category" when blank. |
| `kind` | `'number'` or `'date'` start sorting high first. |
| `align` | `'right'` for amounts and counts (tabular figures), `'center'`. |
| `width` | A CSS length for the column, such as `'96px'` or `'20%'`. |
| `max` | The widest text can stretch the column before it is cut (default 280px). Use it for a column that is usually blank or short, so one long value doesn't take the room from the others. |
| `sortable`, `sortFirst`, `compare` | Turn sorting off, pick the first direction, or compare values yourself. |
| `searchable` | `false` leaves the column out of search. |
| `nowrap` | Default `true`: one line, cut with an ellipsis, full text in the tooltip. |
| `hidden` | Not drawn, still sorted and searched. |
| `edit` | `{ kind: 'text' | 'select' | 'combo', options, placeholder }`. |
| `cell` | A snippet `(row)` that draws the cell. |

## Rules for app screens

1. One list per screen region. Filters that are not text search go in `tools` as chips or menus and in `filter`, never as a wall of buttons above the list.
2. Screen-level actions (Import, Export, Add) sit in the page header, not in the list toolbar.
3. Never show a list as empty without saying why and how to change it.
4. Write the empty state for a first-time user ("Import a statement or add one by hand"), and the Nothing matches state for someone who filtered too hard. Every action it names is a link (`TbGoLink`, `docs/DESIGN-2.md` section 6a).
5. Amounts align right; dates are `YYYY-MM-DD` or the app's short date, never both in one list.
6. Bulk actions act on every selected row, including ones hidden by the search, and say so in the bar.
7. Inline cell editors stay transparent until the row is hovered or the editor focused, even under Design 2.0, which makes other text boxes sunken wells (`css/list.css`).


## Blank row (new items)

`newRow` is a snippet `(ids: string[])` rendered as the first row of the body whenever the list isn't loading, empty lists included. Render one `<td>` per column id, in order, so the blank row lines up with the columns below; give inputs the class `tb-list-new-in` (plain text on a thin accent underline). Enter adds, Esc clears, and details come after: clicking the added row opens it. See `docs/DATA-ENTRY.md`. Add `tb-list-just` to a row's class for a moment after it's added to flash it. First used by Golden's Transactions.
