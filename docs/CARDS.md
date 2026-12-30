# Card list and depth (v0.11)

One pattern for every list of typed things a person owns or owes: accounts (Net worth, Investments, Banks), loans, goals. A plain table is for many rows of the same shape (transactions, jobs, files: use the List, `docs/LIST.md`). A card list is for a few dozen things that each deserve a picture, a status and a bar.


A card's title goes on to a second line before it is cut, so two accounts whose names differ only at the end can be told apart.

## Depth tokens (tokens.json 0.3)

Depth comes from layered shades and very soft shadows, never hard outlines (Howard's reference, 2026-12-17). Use these on any screen, not just card lists.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--canvas` | #f1ede4 | #1a1917 | The page behind raised things |
| `--raised` | #fffdf9 | #262421 | A card or panel |
| `--raised-2` | #ffffff | #2f2d29 | A card on a card, a hovered or opened row |
| `--sunken` | #e9e3d6 | #1d1c1a | Wells: bar tracks, opened-row detail, empty states |
| `--inverse`, `--on-inverse` | dark tile | light tile | The one emphasis tile on a screen |
| `--sheen` | top highlight | faint | Put first in any raised `box-shadow` |
| `--well` | inset | inset | The shadow of a sunken well |
| `--elev-1` / `-2` / `-3` | soft | deeper | Resting card / hover and open / dragged or popover |
| `--warn` | #9a5a12 | #e2a15b | Behind, at risk |

Rules: a raised thing is `background: var(--raised); box-shadow: var(--sheen), var(--elev-1); border-radius: 16px` and has no border. Lift on hover with `--elev-2` and at most 1px of `translateY`. Never stack more than two raised levels. Use `--inverse` at most once per screen.

## Files

| File | What |
| --- | --- |
| `js/tb-cards.js` (+ `.d.ts`) | Logic with no DOM: tones, progress segments, initials and steady hues, grouping, reorder, remembered state, labels, spark paths. Tested by `node scripts/test-cards.mjs`. |
| `css/cards.css` | The look. Tokens only. Classes start with `tb-cards` or `tb-card`; `tb-chip` is the status chip. |
| `svelte/TbCardList.svelte` | Svelte 5 component (Golden). Copy it with `tb-cards.js` and `tb-cards.d.ts` into one folder. |

## Anatomy

- **Group**: raised panel. Header: chevron (collapsible), colour dot, title, count ("3 accounts"), optional note with a tone ("↑ $2,140 (4.6%)"), header tools snippet, total on the right. Optional header bar (`group.progress`). `group.inverse` makes it the dark emphasis tile.
- **Card** (one row): medallion (logo `image`, `lead` snippet for an illustration, or initials on a steady colour), title with optional `badge`, a details line that starts with the status `chip` then dot-separated facts, optional `spark`, actions (22-26px icon buttons, `tb-hover` hides them until hover or focus), amount with a note under it, then an optional full-width progress bar with a label.
- **Right edge**: the amount is always last, so every amount ends exactly under the group total, whatever actions each row has. Actions go to its left. The open arrow shows on hover in the card's right padding and takes no room. Rows of a group share their columns (subgrid), so actions and sparklines line up too.
- **Open**: with a `detail` snippet, clicking a card or pressing Enter opens its detail in place, in a sunken well. Without one, `onopen(item)` gets the item. One stretched button covers the card, so the whole card is a target and actions stay separate buttons.
- **Sizes**: `size="large"` makes the medallion 56px for illustrated goals.
- **Reorder groups**: `reorder` shows a grip on group hover; drag it, or use the arrow keys on it. The list remembers the order under `storageKey`, with the closed groups. When the app keeps the order itself (in its database, shared with other screens), take `onorder(keys)` and give `groups` back in that order: the list then stores no order of its own.
- **Reorder cards**: `reorderItems` with `onitemorder(group, keys)` does the same for the cards of a group, with a grip in the card's left padding. A card can't be dragged into another group, and a group of one has no grip.
- **How a move behaves**: a line shows where it will land and nothing shifts until it is let go. The window scrolls near its top and bottom edge, and Esc cancels. The new order shows at once; if `onorder` or `onitemorder` returns a promise that fails, the list goes back, and the app says why. Dragging uses pointer events, never HTML drag and drop, which app windows (Tauri) can swallow. Test it in a real browser: jsdom can't tell that a grip is covered by something else.
- **States**: `loading` shows three skeleton cards. No groups shows a sunken empty panel with `emptyTitle`, `emptyBody` and the `empty` snippet (a button). An empty group keeps its header and shows `emptyText`.

## Tones

`neutral`, `accent` (gold), `ok`, `warn`, `danger`, `info`. Progress defaults to accent, and ok once it reaches 1. Values above 1 draw the part past the target as a striped segment: ok (green) by default, or the bar's own tone when it is warn or danger (a budget that went over).

## Accessibility

Region labelled by `label`; each group is a labelled section with a list. The card button's name reads the whole row ("Visa, 22.99% APR, $1,200.00 owed, Pay first"). Bars are `role="progressbar"` with `aria-valuetext`. Group toggles have `aria-expanded`. Grips are buttons named "Move Visa"; a move with the arrow keys keeps the focus and is read out ("Visa, 2 of 5"). Motion is dropped under `prefers-reduced-motion`.
