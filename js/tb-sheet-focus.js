// The keyboard in a side sheet or a dialog: in it when it opens, back where it was when it closes
// (docs/DATA-ENTRY.md). Tested by scripts/test-sheet-focus.mjs.

const FIELDS = 'input:not([type="hidden"],[type="file"],:disabled),select:not(:disabled),textarea:not(:disabled)';

/** What had the keyboard before each sheet or dialog, the nearest first. */
const openers = new WeakMap();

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
  const at = document.activeElement;
  // What was clicked may be gone by then, such as a tile in a dialog that opened this: then back to what opened that.
  const back = at && at !== document.body ? [at, ...(openers.get(at.closest('[role="dialog"]')) ?? [])] : [];
  return {
    enter(sheet) {
      openers.set(sheet, back);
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
      back.find((b) => b.isConnected && !sheet.contains(b))?.focus({ preventScroll: true });
    },
  };
}

/** What Tab stops at in a dialog, in order. */
function stops(dialog) {
  return [...dialog.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')].filter((e) => {
    if (e.disabled || e.type === 'hidden' || e.tabIndex < 0 || e.checkVisibility?.() === false) return false;
    // Tab stops once in a set of choices: at the chosen one.
    return e.type !== 'radio' || e.checked || !e.name || ![...dialog.querySelectorAll('input[type="radio"]:checked')].some((r) => r.name === e.name);
  });
}

/** A Svelte action for a dialog that covers the page (aria-modal="true"): the keyboard starts at `first`,
 *  a selector (else the first field, else the dialog), Tab stays inside, and closing it puts the keyboard back. */
export function dialogFocus(dialog, first = '') {
  if (!dialog.hasAttribute('tabindex')) dialog.tabIndex = -1;
  const focus = sheetFocus();
  if (first && !dialog.contains(document.activeElement)) dialog.querySelector(first)?.focus({ preventScroll: true });
  focus.enter(dialog);
  const tab = (e) => {
    if (e.key !== 'Tab' || e.defaultPrevented) return;
    const all = stops(dialog);
    const at = document.activeElement;
    const end = e.shiftKey ? all[0] : all.at(-1);
    if (at !== end && !(e.shiftKey && at === dialog)) return;
    e.preventDefault();
    (e.shiftKey ? all.at(-1) : all[0])?.focus();
  };
  dialog.addEventListener('keydown', tab);
  return {
    destroy() {
      dialog.removeEventListener('keydown', tab);
      focus.leave(dialog);
    },
  };
}
