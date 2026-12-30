# Category picker

One way to choose a category in every Turtlebox app: a quiet field that opens a searchable, grouped list. It replaces native `<select>` and `<datalist>` boxes, which can't search well, can't show parent > child levels, and only showed spending categories in Golden (so a net paycheck had nowhere to go).

![Money in: Income first](design-2/category-picker-money-in-light.png)
![Typing narrows the list](design-2/category-picker-search-dark.png)

## Behaviour

- **Sections by kind.** Income, Transfers and Spending, each with its own heading. The kind that fits the amount comes first: money in lists Income first, money out lists Spending first. A small dot marks the kind (green income, grey transfer, gold spending).
- **Two levels.** Parents are bold with their subcategories indented below. Either can be picked: filing on a parent is allowed, and roll-ups count it once.
- **Recent.** Up to five recent picks sit on top under "Recent" (stored per app in `localStorage`).
- **Type to search.** Typing on the closed field opens it with that letter. Every word must match ("din out" finds Dining out); the best match is highlighted, so Enter picks it. A matching parent brings all its children; a matching child shows under its parent. Accents and case don't matter. An item's `also` holds other words people type for it ("Salary" finds Net pay); they are never shown.
- **Create inline.** When nothing has the typed name, the last row offers **Create "Tips" in Income** (the kind follows the amount's sign). `Parent > Name` makes a subcategory under an existing top-level category and takes its kind.
- **As a filter.** `pinned` puts choices that aren't categories on top: "All categories" (name `""`) and "Uncategorized". Turn off `allowCreate`, and count a parent's subcategories in the result. First used by the filter on Golden's Transactions.
- **Keyboard.** ↑ ↓ (and Page Up/Down) move, Enter chooses, Esc closes and returns focus to the field, Tab moves on. Backspace on a closed field clears it when clearing is allowed.
- **Hidden categories** are left out unless one is the current value.
- The list renders at the end of `<body>`, so tables, side sheets and scrolling panels never clip it. It opens upward when there's no room below, and closes on a click outside, a scroll or a resize.

## Code

- `js/tb-category-picker.js` (with `.d.ts`): framework-free rules: `pickerRows` (sections, recents, search, create row and the highlighted row), `buildTree`, `matchScore`, `parseCreate`, `sectionOrder`, `moveActive`, recents helpers. Tested by `scripts/test-category-picker.mjs`.
- `svelte/TbCategoryPicker.svelte`: the Svelte 5 component. Props: `value`, `items` (`{ name, kind, parent, hidden }` in display order), `sign`, `label`, `placeholder`, `recentKey`, `allowCreate`, `allowClear`, `pinned` (`{ name, title }`), `titles`, `suggested` (the value is the app's guess: it shows as chosen with a quiet "Suggested" tag, and choosing it again calls `onpick` to confirm; never show a guess as a fake "Insurance?" option), `variant` (`field` looks like a text box, `cell` is the quiet in-list editor), `onpick(name)`, `oncreate({ name, kind, parent })` (throw to show an error).
- `css/category-picker.css`: `.tb-cpick` field and `.tb-cpick-pop` list, light and dark, selectors doubled to outrank `design2.css` element rules.

Copy the three files (plus `TbIcon.svelte`, `tb-icon.js`, `tb-icons.js`) into one folder in the app. Apps wrap the component with their own data: Golden's `lib/CategoryPick.svelte` feeds it every category with kind and parent, wires Create to `add_category`, and is used in Transactions (list, split parts, bulk, sheet, blank row), Rules, Budgets and setup.
