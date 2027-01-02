# Changelog

## 0.17.0 (draft)
- Side sheet: what is in it is never wider than the sheet. One row too wide for it used to widen everything else, so amounts at the right edge were cut off (a six-figure amount showed only its first three digits in Golden).
- Dialog: `svelte/TbDialog.svelte`, the small box for choosing a kind or agreeing to something, looks after the keyboard by itself. The design check's new `dialog-keys` finds a dialog that covers the page without it. The setup reveal has it too.
- Dialogs that cover the page: `dialogFocus` in `js/tb-sheet-focus.js` starts the keyboard in the dialog, keeps Tab inside it, and puts the keyboard back when it closes.
- Side sheet: the keyboard starts in the first field again. An app that moves the sheet to the end of the page as it opens (Golden does) lost it, and it stayed on the screen behind. It also goes back to where it was when the sheet closes. New file to copy: `tb-sheet-focus.js`.
- Dialogs: in dark mode the page behind one is dimmed. `.tb-scrim` used `--inverse`, which is cream in dark, so it turned light and milky; it now uses `--scrim`.
- Movable cards (`docs/MOVABLE-CARDS.md`): `svelte/TbMovableCards.svelte`, `css/movable-cards.css`, `js/tb-movable-cards.js`. A page's own cards in the order the person drags them into, with the arrow keys too. From Golden's Budget and Payments.
- Dark wells (text boxes, tracks) are darker: `--sunken` is #100f0e. It had been the same shade as a side sheet, so an empty text box hardly showed. `scripts/test-contrast.mjs` now holds it to the step light mode has. A table row under the pointer no longer takes its shade from the well.
- Slider (`docs/SLIDER.md`): `svelte/TbSlider.svelte`, `css/slider.css`. For trying things out beside a chart: the value in words, a notch at the saved value, what one more step does, and a bar (`.tb-try`) that keeps the changes or puts them back. First used by Golden's Retirement (the owner, 2026-12-31).
- Estimate mark (`docs/ESTIMATE.md`): `svelte/TbEstimate.svelte`, `css/estimate.css`. One pill, "Estimate", on any figure the app worked out itself, that opens the place to make it more precise. New icon `approximate-equals`. First used by Golden (the owner, 2026-12-31).
- Side sheet: a long title goes on to another line instead of being cut.
- Rows with a long name beside several figures: `docs/LIST.md` rule 16 and a row in the pattern register. A card's title goes on to a second line before it is cut. From Golden (Howard, 2026-12-30).
- Menu (`docs/MENU.md`): `svelte/TbMenu.svelte`, `css/menu.css`. A button that opens a short list of actions, with the split button's keyboard. Replaces the menus Golden drew itself, which missed the arrow keys. New design check `own-menu`.
- Design master (Howard, 2026-12-30): `agents/turtlebox-ui-master.md`, an agent every app's threads run before a change to a screen. It reviews against the patterns and adds new ones here.
- Pattern register: `patterns/patterns.json` and the page written from it, `docs/PATTERNS.md`.
- Design check: `js/tb-design-check.js` and `scripts/design-check.mjs` find Save buttons, hand-made dialogs, editors that open in a fold-out or under a row, browser alert boxes, colours written into a screen, drawn outlines, capital-letter labels, home-made switches and segmented controls, and long search hints. A baseline lets old places be.
- `scripts/sync-app.mjs` copies shared files into an app with their fingerprints, so an app notices an edit made to its copy.
- Side sheet: `wide` (600px, or `"table"` for 860px), sheets that open on top of the sheet they came from with Esc closing only the top one, `alone` for a panel read beside others, an `error` that shows whenever there is one, and closing leaves the box being typed in first, so a box that saves on leaving is kept. From Golden, where every editor moved into the sheet (Howard, 2026-12-30).
- Data entry: what you open to edit opens in the side sheet, said in one line, with what stays in place.
- Switch (`docs/SWITCH.md`): `css/switch.css` draws any `<input type="checkbox" role="switch">` as a slider, light, dark and high contrast, with `.tb-switch-row` for a setting on its own line. Everything that is on or off uses it; picking from a list and agreeing stay checkboxes. First used by Golden (Howard, 2026-12-30), and a row in the pattern register.

## 0.16.0 (draft)
- Category picker: an item can carry `also`, other words that find it ("Paycheck" and "Salary" find Net pay). From Golden, 2026-12-30.
- Search boxes: every `input[type="search"]` in the Design 2.0 skin, and the list's own, has a magnifying glass and the hint "Search", nothing more. The category picker's hint is "Search" too. From Golden (Howard, 2026-12-29).
- Split button (`docs/SPLIT-BUTTON.md`): `svelte/TbSplitButton.svelte`, `css/split-button.css`, `js/tb-split-button.js` (tested by `scripts/test-split-button.mjs`). The usual action plus an arrow with the other ways to do it, with full keyboard support. First used by Golden's Add buttons, which gained Upload a statement (Howard, 2026-12-29).
- Card list: cards can be moved within their group (`reorderItems`, `onitemorder`), and an app can keep the order itself by taking `onorder`. Dragging now uses pointer events with a line where the item lands, scrolling at the edges, Esc to cancel, arrow keys and a spoken position (`docs/CARDS.md`). New `moveToGap` in `js/tb-cards.js`. `onorder` used to be told about an order the list also stored; now the app that takes it owns the order. From Golden's All accounts (Howard, 2026-12-28).
- Side sheet: Esc is ignored while the sheet sits inside an `inert` part of the page, so a sheet on a screen kept waiting behind another stays open. From Golden's way back.
- List column widths (`docs/LIST.md`, rule 15): drag the edge of any header, in `TbList` and `mountList`. Widths are kept per list on the computer; double-click puts them back. New column field `max` keeps one long value from stretching a column. From Golden's Documents (Howard, 2026-12-28).
- Card list: row amounts end exactly under the group total. Actions moved to the left of the amount, and the open arrow, which only shows on hover, no longer holds room open beside it. The group header starts on the same left edge as its cards.
- Drop-downs (`select`) in the Design 2.0 skin draw their own box and arrow, so they match the fields beside them in every browser (WebKit drew its own corners, shade and double arrow). An app rule that recolours a select sets `background-color`, not `background`, or the arrow goes.
- Readable text: `muted` is darker in light mode (#655d52) and lighter in dark mode (#ada595), so small text is at least 4.5:1 on every ground, sunken and selected included. New `link` token for text links: `accent` gold is 1.9 to 2.2:1 on the light grounds, so use it for fills and marks, never for words. Tested by `scripts/test-contrast.mjs`.
- Chips, and small text on the dark tiles, are readable too: chip words mix the tone with ink. The category picker shows its placeholder in full on hover when a narrow cell cuts it off.
- Category picker `pinned` prop: "All categories" and "Uncategorized" on top when the picker filters a list.

## 0.15.0 (draft)
- Category picker (`docs/CATEGORY-PICKER.md`): `svelte/TbCategoryPicker.svelte`, `js/tb-category-picker.js` (tested by `scripts/test-category-picker.mjs`), `css/category-picker.css`. Searchable, grouped by kind (Income, Transfers, Spending, the amount's kind first) and parent > child, recent picks, create inline (`Parent > Name` for a subcategory), full keyboard. Replaces native selects and datalists for categories. First used by Golden.
- Category picker `suggested` prop: an app's guess shows as the chosen value with a quiet "Suggested" tag until the person confirms or changes it (Golden, Howard 2026-12-19: no "Insurance?" pseudo-options).

## 0.13.0 (draft)
- List blank row: `newRow` snippet on `TbList` and `.tb-list-new`/`.tb-list-new-in`/`.tb-list-just` in `css/list.css` (`docs/LIST.md`, "Blank row"). From Golden PR 431.
- Data entry pattern (`docs/DATA-ENTRY.md`, `docs/DESIGN-2.md` section 6): blank row for quick adds, side sheet for detailed items, picker dialog only for choosing a kind, in-place edits, one set of autosave rules, no Save buttons except Export. Mockups in `docs/design-2/data-entry-*.webp`.
- List groups (`docs/LIST.md`, "Groups"): `group` on `TbList` shows rows under headers (such as days) with an optional total lined up under a column; flat when sorted by a column the groups don't follow. `groupActive` and `groupRuns` in `js/tb-list.js`, tested by `scripts/test-list.mjs`; `.tb-list-group` styles in `css/list.css`. First used by Golden's Transactions (by day).
- Design 2.0 skin `css/design2.css` (see `docs/DESIGN-2.md`).

## 2.0.0 (draft) - Design 2.0
- `docs/DESIGN-2.md`: the Design 2.0 guide (principles, depth tokens and recipes, shapes and type, components, icons, how to move a screen, rollout), with mockups in `docs/design-2/`. Builds on 0.11 (depth tokens, card list) and 0.12 (icons).

## 0.12.0 (draft)
- Icons (`docs/ICONS.md`): Phosphor (MIT) bundled offline, 224 icons in regular and duotone (`js/tb-icons.js`, generated by `scripts/build-icons.mjs` from `icons/names.txt`), `js/tb-icon.js` with `iconFor` meanings, `svelte/TbIcon.svelte`, `css/icons.css` (duotone tint, medallion icons, `.tb-icon-tile`). Tested by `scripts/test-icons.mjs`.

## 0.11.0 (draft)
- Depth tokens (tokens.json 0.3): `canvas`, `raised`, `raised-2`, `sunken`, `inverse`/`on-inverse`, `sheen`, `well`, `elev-1..3`, `warn`, light and dark. Depth from layered shades and soft shadows, no hard outlines.
- Card list (`docs/CARDS.md`): grouped, raised cards for accounts, loans, goals and banks, with medallions, status chips, glossy progress bars (overshoot segment), in-place detail, reorderable remembered groups, loading and empty states. `js/tb-cards.js` (tested by `scripts/test-cards.mjs`), `css/cards.css`, `svelte/TbCardList.svelte`. First used by Golden's Loans, Net worth, Investments, Banks and Goals.

## 0.10.0 (draft)
- List: one list and table control for every app (`docs/LIST.md`). DOM-free logic in `js/tb-list.js` (sort with blanks last and natural text order, search with `-word`, quotes and `column:word`, selection with ranges, keys, virtual window, states and wording) tested by `scripts/test-list.mjs`; look in `css/list.css` (sticky header, sort arrows, selected and open rows, quiet inline editors, bulk bar, detail panel, skeleton, empty, no-match and error rows, compact and comfortable density, light and dark); Svelte 5 component `svelte/TbList.svelte`; plain-JS view `js/tb-list-dom.js` (`mountList`) for Backer with jsdom tests; live demo `preview/list.html`. An empty list keeps its header and explains itself. First used by Golden's Transactions.

## 0.9.0 (draft)
- Account menu, one calm column (first in CeeVee on 2026-12-15, now in Golden and Backer too): a header row with a license tag and Buy only when it matters, the settings rows, and a bottom row with Send feedback and three icon buttons for System, Light and Dark. The license block and the wide theme bar are gone from the menu. New `.pop .mhead`, `.tag`, `.buy`, `.mfoot` and `.themes` in `css/components.css` and `css/shell.css`; rule 3 of "Account pill and menu" in `docs/DESIGN.md` rewritten.
- Chat and forms: documented autosave for existing records (no Save button, about 0.8 s, status beside the form) and the one shared chat-beside-form pane, both from CeeVee.

## 0.8.0 (draft)
- Downloads motion, so a running download is obvious: the toolbar button becomes a glowing pill with a progress ring, bobbing arrow and percentage while anything downloads, and a chip flies from where the user started the download to the button. New `js/tb-downloads-motion.js` (`bindDownloadsButton`, `flyToDownloads`), `overallProgress` in `js/tb-downloads.js`, Motion block in `css/downloads.css`, "Motion" in `docs/DOWNLOADS.md`, live demo in `preview/downloads.html`. Reduced motion respected. Ported from CeeVee.

## 0.7.0 (draft)
- Status colors: healthy is green, gold stays for running and activity. New tokens `ok-dot` (bright green for small status dots, #34c759 light, #30d158 dark), `ok-soft` (card wash) and `on-ok` (glyph on an `ok` fill). `.dot.ok` now uses `ok-dot`. Rules, contrast and colour-blind notes in `docs/DESIGN.md`, section Status colors. First used by Backer.

## 0.6.1 (draft)
- One progress indicator for every busy state (`css/extensions.css`, `docs/EXTENSIONS.md`): `button[aria-busy="true"]` stays vivid with a spinner instead of greying out, `.tb-spinner`, `.tb-busy` status line, `.tb-progress.tb-indeterminate` and `.tb-dots`. Tokens only, light and dark, reduced-motion safe. First used by CeeVee.
- Charts: `format: 'count'` on `columns` and `line` draws plain numbers on the axis and in the tooltip, for charts of counts instead of dollars. Golden's final-balances histogram uses it.

## 0.6.0 (draft)
- Downloads panel for every long-running download: `css/downloads.css`, `js/tb-downloads.js` (state, speed, time left, wording) and `docs/DOWNLOADS.md`. Toolbar button with a count badge while downloads run, popover with filter, Ongoing and Completed, and per-item progress, size, speed, time left, pause and cancel. Inline card variant shares the same state.

## 0.5.0 (draft)
- Account pill fix for every app: pinned bottom left at any window size (`.tb-shell`, `.tb-main`, `.side .scroll`, `.side .foot`), a menu that lists all settings categories at once, and the trial or license countdown in the pill and its menu instead of a banner at the top of the page. Rules in `docs/DESIGN.md`, section Account pill and menu.

## 0.4.0 (draft)
- Web layer for all websites (`css/web.css`, `docs/WEB.md`): the app tokens and controls at website scale, light mode only.
- `css/tokens-light.css` and `web` tokens (spacing, control heights, measure) in `tokens.json`.
- Inter 400, 500 and 600 in `fonts/`, and `dist/web-light.css` built by `scripts/build-web.py`.
- Adopted by highturtle.com and turtlebox.studio.

## 0.3.0 (draft)
- CeeVee adopted steps 5 to 9 (Jobs list and detail, Applications board, Sign in with Google, chat home, chat pane). Notes are in `docs/DESIGN.md`.
- `docs/GOLDEN.md`: how Golden consumes the framework.
- CeeVee adopted steps 1 to 4 of the plan (tokens and base, sidebar and account menu, settings modal with tabs, Job types). Notes from the build are in `docs/DESIGN.md`, section Adopted in CeeVee.
- `css/shell.css` (generated by `scripts/build-shell.py`): app shell only.
- Settings modal pieces in `css/extensions.css` (prefixed).
- Chat pieces in `css/extensions.css`: thread, bubbles, composer, suggestion chips (prefixed to avoid clashes).
- `css/extensions.css` and `docs/EXTENSIONS.md`: segmented control, field, notice, badge, empty state, progress, data table, section. Added for Golden, which now vendors the framework.

## 0.2.0 (draft)
- Chart kit (`js/tb-charts.js`), chart tokens and `css/charts.css`, `docs/CHARTS.md`
- Compact density: 26px buttons, 30px table rows
- Lists, three-pane layout and the two-column modal documented
- Job types added to the CeeVee navigation
- Light and dark themes shown side by side; light border darkened
- Boldin and Unsloth and Claude references added

## 0.1.0 (draft)
- First upload: tokens, base and component CSS, design rules, review preview
