# Extensions for Golden (v0.3)

`css/extensions.css` adds the pieces Golden needed that v0.2 did not have. They use role tokens only and follow the same rules as the rest of the framework: Inter, compact sizes, gold as a fill never text, borders for structure.

| Class | Use |
| --- | --- |
| `.tb-seg` | Segmented control for one choice from a few (week, month, quarter, year). Buttons with `aria-pressed`. |
| `.tb-field`, `.tb-fields` | Label above a control with help or error text; an auto-fill grid of fields. |
| `.tb-notice` (`ok`, `warn`, `danger`) | A message inside a screen. Pair colour with words. |
| `.tb-badge` (`accent`, `ok`, `danger`) | Short status label, such as Trial, Licensed, Approximate. |
| `.tb-empty` | What is missing and the one action that fixes it. |
| `.tb-progress` | Determinate bar, set with `--v` from 0 to 1. |
| `.tb-progress.tb-indeterminate` | Moving bar for long work with no known total. |
| `.tb-spinner` | Ring spinner that takes the text colour and size of its parent. |
| `button[aria-busy="true"]` | The button doing the work: stays vivid (gold, or soft gold for `.ghost`) with a spinner before the label, even when disabled. Idle neighbours dim as usual. Label should end in an ellipsis, e.g. Writing… |
| `.tb-busy` | Status line with a spinner: `<div class="tb-busy"><span class="tb-spinner"></span>Reading…</div>`. |
| `.tb-dots` | Three pulsing dots for a chat reply in progress. |
| `.tb-data` | Dense data table for screens, numbers right-aligned and tabular. |
| `.tb-thread`, `.tb-msg-u`, `.tb-msg-a` | Conversation column: question as a bubble, answer as plain text. |
| `.tb-composer`, `.tb-send` | One rounded input bar with a send button, inside a form. |
| `.tb-sugs`, `.tb-sug` | Suggestion chips under the composer. |
| `.tb-scrim`, `.tb-modal`, `.tb-mtabs`, `.tb-mbody`, `.tb-mhead`, `.tb-mpanel`, `.tb-xbtn` | Settings modal: tabs down the left (`role="tablist"`, `aria-selected`), one panel on the right. Opens from the account button at the bottom of the sidebar. |
| `.tb-section` | Titled group with the group-label heading. |

Golden also uses `css/charts.css` and `js/tb-charts.js` unchanged.

## Rules added

- Numbers are tabular and right-aligned in tables.
- A choice of 2 to 5 short options is a segmented control, not a row of separate buttons.
- Screens group content in sections with a group label, not in a stack of cards. Use a card (`.cardx`) only for a self-contained tool or a headline number.
- A question and answer screen is a thread, not a stack of cards: the bubble is the question, the answer is plain text, tools and detail sit under it.
- Estimates and approximations get a `.tb-badge` or a `.tb-notice.warn` with words, never colour alone.

## shell.css: shell only

`components.css` uses short global names (`.row`, `.bar`, `.chip`, `.col`, `.list`, `.toggle`) that collide with an existing app's own screens. `css/shell.css` is generated from it by `scripts/build-shell.py` and keeps only the app shell (`.side`, `.wm`, `.nav`, `.acct`, `.av`, `.pop`, `.recent`). Golden loads tokens, base, shell, extensions and charts, and styles bare `button`, `input` and `select` elements itself to match. New apps should use `components.css` and the prefixed names planned for 1.0.
