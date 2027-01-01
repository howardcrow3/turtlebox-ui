// The keyboard in a side sheet: in its first field when it opens, back where it was when it closes
// (docs/DATA-ENTRY.md). Tested by scripts/test-sheet-focus.mjs.

const FIELDS = 'input:not([type="hidden"],[type="file"],:disabled),select:not(:disabled),textarea:not(:disabled)';

/** The sheet's first field, or the sheet itself when it has none in view: a field further down would
 *  scroll the heading away, or be typed in out of sight. */
function firstField(sheet) {
  let field = [...sheet.querySelectorAll(FIELDS)].find((f) => f.checkVisibility?.() !== false);
  if (field?.type === 'radio' && field.name)
    field = [...sheet.querySelectorAll('input[type="radio"]:checked')].find((r) => r.name === field.name) ?? field;
  if (!field) return sheet;
  const f = field.getBoundingClientRect();
  const s = sheet.getBoundingClientRect();
  return f.top >= s.top && f.bottom <= s.bottom ? field : sheet;
}

/** Call while the sheet is being made, before it is on the page. `enter(sheet)` once it is there,
 *  `leave(sheet)` just before it goes. */
export function sheetFocus() {
  const from = document.activeElement;
  return {
    enter(sheet) {
      // Something in the sheet may have taken the keyboard for itself.
      const own = sheet.contains(document.activeElement) ? document.activeElement : null;
      // An app may move the sheet to the end of the page in this same turn, and an element that is moved loses the keyboard.
      queueMicrotask(() => {
        if (!sheet.isConnected || sheet.contains(document.activeElement)) return;
        (own?.isConnected ? own : firstField(sheet)).focus({ preventScroll: true });
      });
    },
    leave(sheet) {
      const at = document.activeElement;
      // Someone who has gone on to something else stays there.
      if (at && at !== document.body && !sheet.contains(at)) return;
      if (from && from !== document.body && from.isConnected) from.focus({ preventScroll: true });
    },
  };
}
