# Patterns

Look here before building or changing a screen. Find what the person is doing, use the pattern, and use its shared part instead of drawing one. The full rules are in the document named in the last column (turtlebox-ui `docs/`).

Written by `scripts/build-patterns.mjs` from `patterns/patterns.json`. Change that file, not this one.

| The person needs to... | Use | Shared part | Never | Rules |
| --- | --- | --- | --- | --- |
| Open one thing to see or change it, or add a thing with several fields (account, holding, loan, goal, rule) | **Side sheet from the right, saves as you type** | TbSheet.svelte, tb-autosave.svelte.js | A form that opens inside or below a list, a centred form, a fold-out ("Edit balances"), a page of its own | DATA-ENTRY.md |
| Add a simple item with 2 to 4 fields to a list | **Blank first row of the list; click the row afterwards for details in the side sheet** | TbList.svelte (newRow) | An "Add" form above or below the list | DATA-ENTRY.md |
| Change a single field in a list, or fill a screen that is itself a form (Family) | **The field becomes the editor where it is** | TbList.svelte (inline cells) | Two or more fields opening under a row: that is a side sheet | DATA-ENTRY.md |
| Choose what kind of thing to add, or agree to something before going on | **Small centred dialog with tiles or a yes/no, which then opens the side sheet** | TbDialog.svelte | Fields to fill in inside it, or one drawn by the screen (it loses the keyboard) | DATA-ENTRY.md |
| Anything is edited | **Saves by itself about 0.6 s after typing, at once for choices; Undo after a delete** | tb-autosave.svelte.js | A Save button (files say Export; the bar under trying sliders is the one exception, SLIDER.md), "Are you sure?" for something Undo covers, the browser's own alert or confirm box | DATA-ENTRY.md |
| Many rows of the same shape | **The shared list: sort, search, select, resize columns, keyboard** | TbList.svelte | A hand-made table that needs sorting, searching or selecting, other than rows whose figures pair up (below) | LIST.md |
| Things a person owns or owes, in groups with totals | **Card list: rows lift on hover, amounts end under the group total** | TbCardList.svelte | Outlined boxes, or a table for a handful of accounts | CARDS.md |
| Rows with a long name beside several figures, where the whole row opens something | **The name gets what the figures leave and wraps; figures pair up in two lines; columns drop out by the list's own width** | TbList.svelte, TbCardList.svelte, or a grid that follows LIST.md rule 16 | A row drawn as a button that keeps the button's one-line text, so a long name runs into the figures; a column for every figure | LIST.md |
| Put a page's own large cards in the order they care about | **A grip in each card's heading, to drag or move with the arrow keys; the order is remembered** | TbMovableCards.svelte, movable-cards.css | An "arrange" mode, a whole card that drags, or dragging drawn by the screen; rows and accounts inside a card are the card list's | MOVABLE-CARDS.md |
| A screen's headline numbers | **Up to four tiles in a row, at most one dark one** | TbStatTiles.svelte | A tile row drawn by the screen itself | DESIGN-2.md |
| A panel needs a title | **Icon tile, title, one quiet line, tools on the right** | TbPanelHead.svelte | Capital-letter headings | DESIGN-2.md |
| Switch between two to four views of the same thing | **Segmented control: a sunken track with a raised choice** | .tb-seg in extensions.css | The screen's own version of it | EXTENSIONS.md |
| Turn something on or off, or answer yes or no in a form | **A slider switch; a setting that takes effect at once has its own line** | switch.css (<input type="checkbox" role="switch">) | A checkbox, or an "On" badge beside it. Picking rows from a list and agreeing to terms stay checkboxes | SWITCH.md |
| There is one usual way and a few other ways to reach the same result | **Split button** | TbSplitButton.svelte | Two buttons side by side for the same result; unrelated actions in its menu | SPLIT-BUTTON.md |
| A screen has less-used actions, or a few ready-made things to add | **A button that opens a menu, with full keyboard** | TbMenu.svelte | A menu the screen draws itself; the screen's usual action hidden inside one | MENU.md |
| Choose a category, or filter by one | **The searchable category picker** | TbCategoryPicker.svelte | A plain drop-down of categories | CATEGORY-PICKER.md |
| A search box | **Magnifying glass and the hint "Search", nothing more** | `<input type="search">` | A long hint in the box | DESIGN-2.md |
| A list or screen has nothing in it yet, or a hint names an action | **The words that name the action are the link** | TbGoLink.svelte | Naming an action that can't be clicked | DESIGN-2.md |
| A figure is the app's own estimate or starting value, not something the person gave or a document says | **The estimate mark beside it: used without asking, and one click from the place to make it more precise** | TbEstimate.svelte, estimate.css | Asking first whether to use it; "assumed", "guess" or a pill of the screen's own; a "Yours" tag on real figures | ESTIMATE.md |
| Try different values and watch a chart or a result follow, before changing anything | **Sliders in a column on the right, always there (in the side sheet where the page is narrow), with a bar that keeps the changes or puts them back** | TbSlider.svelte, slider.css | A slider for a value that is simply entered; one without its value in words; one that saves as it moves; a slider drawn by the screen | SLIDER.md |
| A picture for a thing or a control | **Phosphor: duotone for things, regular for controls** | TbIcon.svelte | Hand-drawn icons or emoji | ICONS.md |
| A chart | **The chart kit, always with a scale and a tooltip** | tb-charts.js | Colours written into the screen | CHARTS.md |
| Something long downloads | **The Downloads button and panel** | tb-downloads.js | A progress box of the screen's own | DOWNLOADS.md |
| First setup, or coming back to a step left for later | **Stages with answers and a reveal after each** | TbSectionList.svelte, TbReveal.svelte and friends | One long form | ONBOARDING.md |
| Anything needs to stand apart from what is around it | **Shade and soft shadow: canvas, raised, raised-2, sunken** | tokens.css, design2.css | A drawn outline, or a colour written into the screen instead of a token | DESIGN-2.md |

## Nothing here fits?

First ask whether one of these fits with a small addition. If not, it is a new pattern: it goes into turtlebox-ui first (shared part, document, a row here, and a check when text can show it), then into the app. The `turtlebox-ui-master` agent does this.

## Checked automatically

`tb-design-check.js` reads every screen in the app's tests. Places that were there before are listed in the app's baseline and let be; a new one fails.

| Check | What to do instead |
| --- | --- |
| `save-button` | Forms save as you type (tb-autosave). A button that writes a file says Export. |
| `dialog` | Open a form in the side sheet (TbSheet). A dialog is only for choosing a kind or agreeing to something. |
| `dialog-keys` | A dialog that covers the page takes the keyboard and keeps it: use TbDialog, or its dialogFocus. |
| `inline-editor` | What you open to edit goes in the side sheet (TbSheet), not in a fold-out or under a row. |
| `browser-box` | Don't use the browser's alert, confirm or prompt box. Act at once and offer Undo. |
| `raw-colour` | Use a colour token (tokens.css). A colour written here is wrong in light or dark. |
| `outline` | Separate things by shade and shadow (--raised, --sheen, --elev-1), not a drawn outline. |
| `capitals` | Headings and labels are in sentence case. |
| `own-control` | Use the shared control (.tb-seg, the shared switch) instead of drawing one here. |
| `own-menu` | Use the shared menu (TbMenu) or split button (TbSplitButton). One drawn here tends to miss the arrow keys and Esc. |
| `search-hint` | The hint in a search box is "Search" and nothing more. |
