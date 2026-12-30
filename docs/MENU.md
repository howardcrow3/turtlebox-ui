# Menu

A button that opens a short list of actions: a screen's less-used actions ("More"), or ready-made things to add ("Add a stage").

## Rules

- Use it for actions a person needs now and then. The usual action has its own button; other ways to the same result go in a split button (`SPLIT-BUTTON.md`).
- Up to about ten choices, each a short verb phrase or the thing's name. Group with a quiet heading (`.grp`) or a line (`<hr />`) when there are more than five.
- An icon and a few words of help belong on every choice or on none.
- A choice that opens something to fill in opens the side sheet, not a second menu.
- Choosing closes the menu. Only a tick (`menuitemcheckbox`) leaves it open, so the change can be seen.

## Keyboard and screen readers

- One tab stop. Enter, Space or Down opens it on the first choice, Up on the last.
- Arrows go round, Home and End jump, a letter goes to the next choice starting with it. Choices that are off are skipped.
- Esc closes only the menu and puts focus back on the button. Tab closes it. After a choice, focus goes back to the button unless what it opened took it.
- `role="menu"`, `aria-haspopup`, `aria-expanded` and `aria-controls` are set. Each choice is a `<button role="menuitem">`.

## Code

| File | What |
| --- | --- |
| `svelte/TbMenu.svelte` | `label`, `icon` (instead of the arrow), `children`, `testid`. Lines up with the button's right edge, or its left when there's no room. |
| `css/menu.css` | The look, light and dark. Plain-HTML apps use the classes documented at its top. |
| `js/tb-split-button.js` | The keyboard moves, shared with the split button. |

```svelte
<TbMenu>
  <div class="grp">Export</div>
  <button type="button" role="menuitem" onclick={csv}>Export CSV</button>
</TbMenu>
```
