# Changelog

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
