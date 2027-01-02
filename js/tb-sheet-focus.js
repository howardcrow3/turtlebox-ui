// The keyboard in a side sheet or a dialog: in it when it opens, back where it was when it closes
// (docs/DATA-ENTRY.md). Tested by scripts/test-sheet-focus.mjs.

const FIELDS = 'input:not([type="hidden"],[type="file"],:disabled),select:not(:disabled),textarea:not(:disabled)';

/** What had the keyboard before each sheet or dialog, the nearest first. */
const openers = new WeakMap();

/** The button pressed last with the mouse, until a key is used: Safari and Mac apps drawn by it don't give
 *  a clicked button the keyboard, so nothing else says what opened a sheet. */
let pressed = null;
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => (pressed = e.target.closest?.('button,a[href],summary') ?? null), true);
  document.addEventListener('keydown', () => (pressed = null), true);
}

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
  let at = document.activeElement;
  if (pressed?.isConnected && at?.contains(pressed)) at = pressed;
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

/** The dialogs that are open, the newest last. */
const open = [];

/** Whether a dialog is the one in front, leaving out those on a screen kept out of sight. */
export function onTop(dialog) {
  return open.filter((d) => !d.closest('[inert]')).at(-1) === dialog;
}

/** A Svelte action for a dialog that covers the page (aria-modal="true"): the keyboard starts at `first`,
 *  a selector (else the dialog), Tab stays inside, and closing it puts the keyboard back. TbDialog has it
 *  built in; this is for one that is drawn another way. */
export function dialogFocus(dialog, first = '') {
  if (!dialog.hasAttribute('tabindex')) dialog.tabIndex = -1;
  const focus = sheetFocus();
  if (!dialog.contains(document.activeElement)) ((first && dialog.querySelector(first)) || dialog).focus({ preventScroll: true });
  focus.enter(dialog);
  open.push(dialog);
  // Every step is taken here, not by the browser: Safari and Mac apps drawn by it pass over buttons, and
  // would go straight from a dialog of tiles to the page behind it.
  const tab = (e) => {
    // WebKit on Linux gives Shift+Tab no name, only its place on the keyboard.
    if ((e.key !== 'Tab' && e.code !== 'Tab') || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const at = document.activeElement;
    // Nothing has the keyboard once a button that was pressed is gone: Tab starts over in the dialog in front.
    const lost = at === document.body && onTop(dialog);
    if (!lost && !dialog.contains(at)) return;
    const all = stops(dialog);
    // Document order: 2 is before the keyboard, 4 after it.
    const ahead = lost ? [] : all.filter((s) => s !== at && at.compareDocumentPosition(s) & (e.shiftKey ? 2 : 4));
    const next = e.shiftKey ? (ahead.at(-1) ?? all.at(-1)) : (ahead[0] ?? all[0]);
    // A date or time has parts of its own to step through, unless the page behind is next.
    if (ahead.length && /^(date|time|month|week|datetime-local)$/.test(at.type)) return;
    e.preventDefault();
    // After a mouse click, WebKit would move the keyboard and show no mark of where it is.
    (next ?? dialog).focus({ focusVisible: true });
    if (next?.matches('input')) next.select();
  };
  document.addEventListener('keydown', tab);
  return {
    destroy() {
      document.removeEventListener('keydown', tab);
      open.splice(open.indexOf(dialog), 1);
      focus.leave(dialog);
    },
  };
}
