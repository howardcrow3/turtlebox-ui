# Icons (v0.12)

Every app uses one icon family: **Phosphor** (MIT, phosphoricons.com), bundled offline so nothing is fetched. Two weights:

- **Regular** for controls: toolbar buttons, row actions, menus, nav. 16px in controls, 14px in 26px icon buttons.
- **Duotone** for things: account, loan and goal medallions, dashboard tiles, empty states. The tint layer (20% fill) gives the soft depth that matches the depth tokens in `docs/CARDS.md`.

Do not mix in hand-drawn icons for something Phosphor has. Original illustrations (Golden's add-picker art, goal art) are still fine for large pictures.

## Files

| File | What |
| --- | --- |
| `icons/names.txt` | The bundled set (224 icons). Add a name and run `node scripts/build-icons.mjs` (needs `npm install`). |
| `js/tb-icons.js` | Generated path data, regular and duotone. Do not edit. |
| `js/tb-icon.js` (+ `.d.ts`) | `iconFor(kind)` (one meaning, one picture: savings is piggy-bank, mortgage is house-line), `iconPaths`, `iconSvg` for plain-DOM apps. Tested by `scripts/test-icons.mjs`. |
| `svelte/TbIcon.svelte` | `<TbIcon name="bank" weight="duotone" size={20} label="Bank" />`. Without `label` it is hidden from screen readers (use it beside words). |
| `css/icons.css` | `.tb-icon`, the duotone tint (`--tb-icon-duo`), white icons on card medallions, `.tb-icon-tile` (tinted square, set `data-tone`). |

Copy `TbIcon.svelte`, `tb-icon.js`, `tb-icon.d.ts` and `tb-icons.js` into one folder of the app, and load `css/icons.css`.

## Meanings

Use `iconFor` instead of picking per screen, so the same thing always looks the same. Add a meaning to `MEANINGS` when a new kind appears. An icon alone never carries meaning: it always sits beside a word, or has a `label`.
