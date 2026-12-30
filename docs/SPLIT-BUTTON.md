# Split button

One button for the usual action, with an arrow that opens the other ways to do the same thing. First used by Golden's Add buttons: "+ Add debt" opens the picker, and its arrow offers **Upload a statement** (Howard, 2026-12-29).

## Rules

- The main half does exactly what it did before it had an arrow. Nobody has to open the menu to do the usual thing.
- The menu holds other ways to reach the **same** result, two to four of them. Unrelated actions go in a More menu.
- Only offer a way that works for that thing. A statement can add a debt or an account, not a goal or a budget.
- List the main action in the menu too, in its own words ("Type it in"), so the menu is a full answer to "how can I add this?".
- Each choice is a short verb phrase with an icon, and a hint of a few words only when it helps.
- The two halves share one shadow and one height, with a short line between them.

## Keyboard and screen readers

- Two tab stops: the main half, and the arrow (named "More ways: Add debt").
- On the arrow, Enter, Space or Down opens the menu on its first choice, Up on its last.
- In the menu, arrows go round, Home and End jump, a letter goes to the next choice starting with it. Esc closes only the menu and puts focus back on the arrow. Tab closes it and moves on.
- `role="menu"` and `menuitem`, `aria-haspopup`, `aria-expanded` and `aria-controls` are set.

## Code

| File | What |
| --- | --- |
| `svelte/TbSplitButton.svelte` | `label`, `onclick`, `items` (`label`, `hint`, `icon`, `testid`, `onpick`), `more`, `primary`, `disabled`, `testid`. The menu lines up with the button's right edge, or its left when there's no room. |
| `css/split-button.css` | The look, light and dark. Plain-HTML apps use the classes documented at its top. |
| `js/tb-split-button.js` (+ `.d.ts`) | Keyboard moves and the side the menu opens on, without the DOM. Tests: `scripts/test-split-button.mjs`. |

```svelte
<TbSplitButton primary label="+ Add debt" onclick={openPicker} items={[
  { label: 'Upload a statement', hint: 'PDF, CSV or a photo', icon: 'upload-simple', onpick: chooseFiles },
  { label: 'Type it in', icon: 'pencil-simple', onpick: openPicker },
]} />
```
