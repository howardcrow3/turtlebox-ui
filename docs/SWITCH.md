# Switch

The one control for anything that is on or off. Howard, 2026-12-30: "all the toggles should not be a separate checkbox, it should be a slider toggle".

## Rules

- **On or off is a switch.** Settings, and yes or no options in a form.
- **Picking from a list stays a checkbox**: choosing rows, accounts, charts or suggestions, and ticking things off in a table.
- **Agreeing to something stays a checkbox** (terms of use).
- A setting that takes effect at once goes on its own line: its words on the left, the switch at the right edge (`.tb-switch-row`). The whole line can be clicked.
- Beside words in a form, the switch comes first.
- Don't add an "On" or "Off" badge beside a switch. People press the badge.
- If turning it on fails, put the reason next to the switch and slide it back.
- Words say what happens when it's on ("Show company logos"). In hints write "turn this on" or "turn this off", never "tick".

## Code

`css/switch.css`, and plain HTML: `<input type="checkbox" role="switch">`. It is still a checkbox to the browser, so Space, forms, `checked`, `change` events and Svelte's `bind:checked` work as before. Screen readers say "switch, on". In tests, find it with `getByRole("switch")`.
