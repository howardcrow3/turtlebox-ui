// Split button: which item the keyboard moves to in its open menu (docs/SPLIT-BUTTON.md).
// DOM-free, so every app shares it and it is tested by scripts/test-split-button.mjs.

/** The item `key` moves to from item `at` among `labels`, or -1 when the key isn't a move.
 *  Arrows wrap; a letter goes to the next item that starts with it. */
export function menuMove(key, at, labels) {
  const n = labels.length;
  if (!n) return -1;
  if (key === 'ArrowDown') return (at + 1) % n;
  if (key === 'ArrowUp') return at <= 0 ? n - 1 : at - 1;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  if (key.length !== 1 || key === ' ') return -1;
  const k = key.toLowerCase();
  for (let i = 1; i <= n; i++) {
    const j = (Math.max(at, -1) + i) % n;
    if (labels[j].toLowerCase().startsWith(k)) return j;
  }
  return -1;
}

/** Which edge of the button the menu lines up with: its right edge, unless that would push the menu
 *  past the left end of the room there is. All in pixels from the same origin. */
export function menuSide(buttonRight, menuWidth, roomLeft) {
  return buttonRight - menuWidth < roomLeft ? 'start' : 'end';
}
