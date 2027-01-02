# Data entry (Design 2.0)

One way to add and edit things in every Turtlebox app. Howard approved it on 2026-12-17 for Golden, then CeeVee and Backer. It replaces the mix of centred form dialogs, inline panels above lists, cards that expand with a Save button and page forms with "Save and run" buttons.

Proposal with mockups: https://claude.ai/artifact/27ox6X9fooo4CJa2o6Rwhu

## The rule

Ask what the person is doing. The answer picks the surface, and nothing else gets its own style.

| The person is... | Surface |
| --- | --- |
| Adding a simple item to a list (a cash purchase, a holding, a planned event, a check-in, a budget line) | **Blank row** at the top of the list |
| Adding a thing with many fields or math, or opening one thing to see and change all of it (account, debt, mortgage, goal, rule, category, transaction details) | **Side sheet** |
| Choosing what kind of thing to add, or agreeing to something before going on | **Picker dialog** |
| Changing one field in a list, or filling a screen that is itself a form (Family) | **In place** |

In one line: **whatever you open to edit or add opens in the side sheet on the right**, never below or inside a list, in a fold-out, or in a centred window. (Howard, 2026-12-30, after finding editors that still opened under their lists.) What stays in place: the blank row, a single field in a list, a screen that is itself a form, an arrangement you drag, and details that are only for reading.

Trying things out is not entering them: sliders beside a chart change only what is on the screen, and their bar has the one button that saves (`SLIDER.md`).

## Blank row

![Blank row](design-2/data-entry-blank-row-light.webp)

- The first row of the list is always an empty row. Idle, it is quiet: "+ New transaction: type a payee" with an `N` key hint. In an empty list it is the first thing shown, beside Import and Connect.
- Click it or press `N`, then type. The first field autocompletes from past entries and shows what it will fill in ("Groceries · usually $38").
- Everything else gets a sensible default: today, the account used last, the usual category. `Tab` moves between cells.
- `Enter` adds the row (this is the explicit accept for a new item), flashes it green with Undo for a moment, and leaves a fresh blank row focused. `Esc` clears it.
- Its cells line up exactly with the columns below: same widths, the date and amount text in the same place as the rows' text, the payee after an empty logo slot. Cells are plain text on a thin accent underline (thicker on the focused cell), not wells.
- No extra buttons on the blank row. Details come after entry: click the added row (any row) to open its side sheet for split, receipt and tags.
- Use it for 2 to 4 fields with good defaults. Anything longer uses the sheet.

## Side sheet

![Side sheet](design-2/data-entry-sheet-light.webp)

- Slides in from the right, about 420px wide, 12px from the window edges, `--canvas` background, `--sheen, --elev-3`, 20px radius. The screen beside it stays visible and usable, and updates live.
- Header: icon tile, the thing's name as the title (a "New mortgage" placeholder until it has one), a one-line subtitle, the save status tag, and ✕. `Esc` closes.
- Common fields first, Advanced folded at the bottom, Delete in the footer.
- Three widths: 420px; `wide` (600px) for a long form or a form with two columns; `wide="table"` (860px) for a table that is edited, such as a column for each stage of life. Nothing inside may be wider than the sheet; a table that can grow scrolls sideways on its own, and a row of figures goes on two lines. Size a row by the sheet, not with `@media`: the window can be wide while the sheet is not.
- One at a time. A sheet opened from the screen takes the place of the one there. A sheet opened from inside a sheet goes on top of it, and `Esc` or ✕ closes only the one on top. `alone={false}` is for a panel that is read beside others, such as help: it neither closes another sheet nor is closed by one.
- An app keeps the sheet at the end of `<body>`, so no card or scrolling part of the screen can cut it off. Typing in it then never reaches a form it was opened from, so autosave handlers go on an element inside the sheet.
- It opens from the screen's **+ Add** button (a new item) and from clicking any row (that item). One form per kind of thing, wherever it is opened from.
- A sheet may offer a document for that one item (Upload mortgage statement). Bulk import never lives in a sheet.

## Import

Import a statement, Scan and Connect a bank sit in one **Import ▾** button at the top of each list screen, beside + Add. Imports bring in many lines at once, so they belong to the screen, not to a row or a sheet. Empty states link to the same button.

Where a statement can create the thing itself (a debt, a loan, an account), the **+ Add** button is a split button (`docs/SPLIT-BUTTON.md`) whose arrow offers **Upload a statement**. The files go through the app's normal import.

## Picker dialog

![Picker](design-2/data-entry-picker-light.webp)

- `svelte/TbDialog.svelte` draws it and looks after the keyboard: that starts in the dialog (`start`: the first tile, or the answer that changes nothing), Tab stays inside, Esc closes only the one on top, and closing it puts the keyboard back. Leave `onclose` out when there has to be an answer; `outside={false}` when a stray click shouldn't count as one.
- A dialog that covers the page but is drawn another way (Settings, the command palette) uses the same `dialogFocus` from `js/tb-sheet-focus.js`. The design check finds one that doesn't.
- Centred `.tb-modal`, small, holds tiles or a yes/no. Never a long form.
- Picking a tile closes it and opens that kind's side sheet.
- Other than tiles, it is for a question before going on: the terms, where AI runs, cloud consent, going back to a backup, a one-time tip. Drawn another way: Settings, camera scan, the command palette and Golden's Customize dashboard.

## In place

- The field itself becomes the editor: a list cell, a name, a row of a page form.
- "+ Add …" adds a row right where it will live. `Enter` or leaving the field keeps it; `Esc` puts it back.
- Screens that recalculate (a retirement plan, a survivor plan) rerun on their own a moment after the last change and show what moved. There is no "Save and run" button.

## Autosave

| State | What happens |
| --- | --- |
| Draft | A new item in a sheet exists only in the sheet until its required fields are valid (a transaction needs an amount, a payee and an account). Then it is created and the tag turns to Saved. |
| Saved | Every change saves itself: typing about 0.6 s after the last key, switches, pickers and dates at once. Closing the sheet or leaving the screen saves anything still waiting. Status tag: "Saving…", "✓ Saved", or the error with Retry. |
| Problem | A field that doesn't make sense gets a short note under it and is not saved. Every other field still saves. |
| Undo | Delete and closing an unfinished draft act at once, with an Undo toast for 8 seconds. Deleted items also go to Recently deleted. No "Are you sure?". |
| Export | "Save" appears only on buttons that write a file, and those are called Export (Export PDF, Export plan file). No other button says Save. |

Risky changes that can't be undone (erasing all data, sending something outside the app) still ask first.

## Code (v0.14)

| File | What |
| --- | --- |
| `js/tb-autosave.js` (+ `.d.ts`) | Framework-free `Autosave`: `schedule()` for typing, `schedule(true)` for choices, `flush()` on close, `draft()` for a new item that isn't valid yet, `pending`, `onchange(state, error)`. `save` resolving to `false` keeps a draft; throwing sets the error. `saveStateText(state)` gives the tag words. Tests: `scripts/test-autosave.mjs`. |
| `svelte/tb-autosave.svelte.js` | The same class for Svelte 5, with `state` and `error` as reactive state. Copy it with `svelte/tb-autosave.js` (a re-export of `js/tb-autosave.js`; in an app copy the real file under that name). |
| `svelte/TbSheet.svelte`, `css/sheet.css`, `js/tb-sheet-focus.js` | The side sheet: `title`, `sub`, `icon`, `saveState`, `error`, `onretry`, `onclose`, `testid`, `children`, `footer` snippet. `wide` and `alone` as above. Esc closes the top sheet unless a listbox or menu has focus; an `error` shows whenever there is one, with Try again when the save failed; the keyboard starts in the first field (or on the sheet when there is none in view) and goes back to where it was when the sheet closes (`js/tb-sheet-focus.js`). Plain-HTML apps use the `.tb-sheet` classes documented at the top of `css/sheet.css`. |
| `svelte/TbList.svelte` `newRow` | The blank row (`docs/LIST.md`). |

```svelte
<script>
  import TbSheet from './turtlebox/TbSheet.svelte';
  import { Autosave } from './turtlebox/tb-autosave.svelte.js';
  let debt = $state(load());
  const saver = new Autosave(() => saveDebt(debt));
</script>

<TbSheet title={debt.name || 'New loan'} icon="bank" saveState={saver.state} error={saver.error}
         onretry={() => saver.flush()} onclose={() => { saver.flush(); close(); }}>
  <label>Balance <input bind:value={debt.balance} oninput={() => saver.schedule()} /></label>
  <label>Kind <select bind:value={debt.kind} onchange={() => saver.schedule(true)}>…</select></label>
</TbSheet>
```

First used in Golden (Transactions, debts, goals, estate heirs, 2026-12-18).

## Checking an app

- No `<button>Save</button>` outside Export buttons.
- No hand-made `role="dialog"` outside the side sheet, the picker and the listed modals.
- No boxes to fill in inside a fold-out (`<details>`) or the part of a list that opens under a row.
- `js/tb-design-check.js` finds all three, in every app (`docs/PATTERNS.md`).
