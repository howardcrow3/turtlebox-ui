# Turtlebox Design 2.0

Design 2.0 is the second look of every Turtlebox app (Golden first, then CeeVee and Backer). Howard set the direction on 2026-12-16: modern and calm, with **depth from layered shades and very soft shadows, and no hard outlines**. Lists of things a person owns or owes become raised cards with pictures, status and progress, and there is one icon family everywhere.

It builds on Design 1 (`DESIGN.md`): same Inter type, warm paper and gold accent, compact controls, light and dark, and the same rules for menus, lists and states. Where the two disagree, this file wins for screens that have moved to 2.0.

![Overview, light](design-2/overview-light.webp)
![Overview, dark](design-2/overview-dark.webp)

## The skin: css/design2.css

Import `css/design2.css` last (after tokens, base, shell, extensions and any app-wide element styles). It restyles the shared building blocks so a whole app moves to Design 2.0 in one step:

- `.tb-section`, `.card` and `.tb-panel` inside `main` become raised panels (one level only: a panel inside a panel stays flat).
- Stacked blocks never touch: top-level panels, empty states, notices and tables in `main` (directly or inside one wrapper div) keep an 18px gap.
- Empty states are sunken wells with no outline, dashed or solid.
- Buttons are raised; `button.primary` is the accent gradient; `aria-pressed` buttons sit in a well; `button.link` and `button.ghost` stay flat.
- Text inputs, selects and textareas are sunken wells with an accent focus ring.
- Search boxes are `<input type="search">`: the skin draws the magnifying glass, the hint is "Search" and nothing more, and `aria-label` says what is searched. Tips such as `-word` go in `title` and in help.
- `.tb-seg` is a sunken track with a raised pill for the choice.
- Tables lose hard rules; notices, badges, empty states and progress bars use wells and soft tones.
- `.tb-modal`, `.pop`, `.tb-scrim`, the chat composer and suggestion chips get raised surfaces and soft shadows. The page behind a dialog is dimmed with `--scrim`, never with `--inverse`, which is cream in dark.

Screens then only need local polish (stat tiles, card lists, charts) on top.

## 1. Principles

1. **Shade, don't outline.** Separate things by surface level and shadow, never with a 1px border. Hairlines are allowed only inside a panel, faded at the ends, between rows.
2. **Three levels at most.** Canvas, then a raised panel, then something raised inside it (a hovered row, a tooltip, the selected segment). Never stack a fourth.
3. **One emphasis tile.** Each screen may have one inverse tile (dark in light mode, light in dark mode) for the single most important number. Not two.
4. **Pictures for things, lines for controls.** Accounts, debts, goals, bills and categories get a duotone icon or logo on a tinted medallion. Buttons and menus use regular line icons.
5. **Generous space.** 18-20px between panels, 18-20px padding inside them, 16-18px corner radius. Big numbers are big (24-30px), labels are quiet.
6. **Motion confirms, never decorates.** Rows lift 1px on hover, groups slide open, bars fill. All of it stops under reduced motion.

## 2. Tokens (tokens.json 0.3)

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--canvas` | #f1ede4 | #1a1917 | The page behind panels |
| `--raised` | #fffdf9 | #262421 | Panels, cards, tiles, the sidebar |
| `--raised-2` | #ffffff | #2f2d29 | Raised inside raised: hovered or opened rows, selected segment, tooltips, the top of a panel's gradient |
| `--sunken` | #e9e3d6 | #100f0e | Wells: segmented-control track, bar tracks, sliders, opened-row detail, the account footer, empty states |
| `--inverse` / `--on-inverse` | #24211c / #f7f3ea | #efe7d6 / #1c1c1c | The one emphasis tile |
| `--sheen` | white top highlight | very faint | Always the first `box-shadow` of anything raised |
| `--well` | soft inset | deeper inset | The shadow of a sunken well |
| `--elev-1` | resting | | Panels and tiles at rest |
| `--elev-2` | hover, open | | Lifted rows, tooltips, the inverse tile |
| `--elev-3` | dragging | | Something being dragged, popovers |
| `--warn` | #9a5a12 | #e2a15b | Behind, at risk |

`--sunken` has to be plainly darker than `--canvas`, since a side sheet is `--canvas` and its text boxes are wells. `scripts/test-contrast.mjs` holds both themes to the same step.

Recipes:

```css
.panel   { background: linear-gradient(180deg, var(--raised-2), var(--raised) 80px); border-radius: 18px; box-shadow: var(--sheen), var(--elev-1); }
.lifted  { background: var(--raised-2); box-shadow: var(--sheen), var(--elev-2); transform: translateY(-1px); }
.well    { background: var(--sunken); box-shadow: var(--well); border-radius: 10px; }
.inverse { background: radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--inverse) 82%, #fff), var(--inverse));
           --ink: var(--on-inverse); --body: var(--on-inverse); box-shadow: var(--elev-2); }
```

The screen itself sits on `--canvas`. Design 1's `--paper`, `--surface` and `--line` stay for screens not yet moved.

## 3. Shapes and type

| Thing | Radius | Padding |
| --- | --- | --- |
| Panel, stat tile, sidebar | 18px | 18-20px |
| Card-list group | 16px | 20px sides |
| Row inside a panel | 12px | 10px 12px |
| Medallion 40px / 56px | 11px / 14px | |
| Icon tile 36px | 11px | |
| Segmented control | 12px track, 9px thumb | 3px |
| Buttons | 12px | 9px 16px |

Type: screen title 22px/600, -0.02em. Panel title 15px/600, sentence case (never uppercase). Stat value 24-30px/600 tabular. Row title 13.5px/550. Details 12px muted. Notes under amounts 11.5px.

## 4. Components

- **Stat tile**: icon tile (duotone, toned), big value, label, one note line in a tone. Four in a row at the top of a screen. The first or last may be the inverse tile.
  Code: `svelte/TbStatTiles.svelte` (`tiles: StatTile[]` with `key, icon, tone, value, label, note, noteTone, inverse, onclick, action`), styles in `css/tiles.css` (`.tb-stat-tiles`, `.tb-stat-tile`). A tile with `onclick` is a button and shows its `action` word in the corner.
- **Panel**: title left, one quiet link or segmented control right ("Recurring ›", "1M 1Y 5Y All").
- **Panel heading** (`svelte/TbPanelHead.svelte`, `.tb-phead` in `css/tiles.css`): duotone icon tile, `h2` title, one muted line under it, a `tools` snippet on the right.
- **Segmented control**: sunken track, raised white thumb with `--sheen, --elev-1`, icon + word.
- **Primary button**: gold, top-lit gradient (`accent` mixed with white at the top), soft gold glow below. One per screen.
- **Icon tile** (`.tb-icon-tile`, `docs/ICONS.md`): tinted square, duotone icon in the tone colour.
- **Medallion**: 40px (56px large) square with the tone's gradient, inner top highlight and a coloured drop shadow; white duotone icon, logo on a white tile, or initials.
- **Chip** (`.tb-chip`): soft tint of its tone, no border, dot first.
- **Progress bar** (`.tb-cards-bar`): 7px sunken well, glossy fill with a faint glow, striped segment past 100%.
- **Card list** (`TbCardList`, `docs/CARDS.md`): grouped raised panels with header totals; rows lie flat and lift on hover; opening shows detail in a sunken well in place.
- **Charts**: gradient area fading to nothing, 2.5px line with a soft drop shadow, dashed gridlines in `--grid`, a floating raised tooltip with value and date, a hollow dot on the line. Stacked areas get a 1px `--raised` gap between layers.
- **Sidebar**: a raised panel on the canvas. The active item is raised (`--raised-2`, `--elev-1`) with its icon in duotone gold. The account footer is a sunken well.

![Goals, pay down](design-2/goals-paydown-light.webp)
![Goals, save up, dark](design-2/goals-saveup-dark.webp)
![Loans card list](design-2/loans-light.webp)
![Accounts card list, dark](design-2/accounts-dark.webp)

## 5. Icons

Phosphor, bundled offline (`docs/ICONS.md`). Regular weight for controls, duotone for things. `iconFor(kind)` gives the same picture for the same meaning across apps.

## 6. Data entry

One way to add and edit things, approved 2026-12-17; full rules in `docs/DATA-ENTRY.md`.

- **Blank row** at the top of a list for simple items: type, `Tab`, `Enter` adds it and opens a fresh blank row. Its cells line up with the list's columns; click a row after adding it for details.
- **Side sheet** from the right for anything with many fields, and for opening one thing in full.
- **Picker dialog** only to choose what kind of thing to add; it hands off to the sheet.
- **In place** for single fields and for screens that are forms.
- **Import ▾** (statement, scan, bank) at the top of each list screen, never inside a sheet.
- Everything autosaves (about 0.6 s). "Save" only appears on Export buttons.

![Blank row](design-2/data-entry-blank-row-light.webp)
![Side sheet, dark](design-2/data-entry-sheet-dark.webp)

## 6a. Empty states and hints

Howard, 2026-12-17: every action an empty state or hint names must be a working link. "Import a statement, connect a bank, or add one by hand" makes all three phrases links, not only the last.

- Put the link on the words themselves, inside the sentence: `<TbGoLink to="Documents">Import a statement</TbGoLink>`. No separate "Go" button beside text that already names the action.
- Targets are the app's own names: a screen ("Documents"), a settings tab ("Settings > Family"), or an add flow ("Add account"). The app calls `setGoHandler(fn)` once at start; without one, `goTo` fires a `tb:navigate` event on `window`.
- An empty list keeps its header and puts its message and links in one row (`docs/LIST.md`).
- Guard it with a sweep test: `unlinkedActions(source, phrases)` from `js/tb-go.js` returns the action phrases in a file that aren't inside a link. Golden's `emptyActions.test.ts` runs it over every screen.

Code: `js/tb-go.js` (+ `.d.ts`; tests `scripts/test-go.mjs`), `svelte/TbGoLink.svelte` (with `svelte/tb-go.js`). It renders `button.link.tb-link`, which `design2.css` keeps flat.

## 6b. Onboarding

Staged setup with section answers and a reveal after each stage: `docs/ONBOARDING.md`.

## 7. Moving a screen to 2.0

1. Put the screen on `--canvas`.
2. Replace bordered `--surface` boxes with panels (`--raised`, `--sheen`, `--elev-1`, 18px), and remove the borders.
3. Lists of typed things become `TbCardList`. Tables of many same-shape rows stay `TbList`, inside a panel.
4. Swap hand-drawn icons for `TbIcon`.
5. Add stat tiles for the screen's headline numbers, with at most one inverse tile.
6. Move its data entry to the blank row, side sheet, picker or in place (section 6), and remove Save buttons.
7. Check light and dark, and reduced motion.

## 8. Rollout

| App | Status |
| --- | --- |
| Golden | Tokens, card list and icons vendored (Golden PR 392). Mockups for Overview and Goals are approved for build; Overview being implemented. Other screens are being mocked up. |
| CeeVee | After Golden |
| Backer | After Golden |
