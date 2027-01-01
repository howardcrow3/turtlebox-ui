// Movable cards: the order of a page's cards, and where a dragged one lands (docs/MOVABLE-CARDS.md).
// DOM-free apart from localStorage, and tested by scripts/test-movable-cards.mjs.

/** The order kept under `key` on this computer. A card added since goes to the end; one that is gone is dropped. */
export function readCards(key, usual) {
  try {
    const kept = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (Array.isArray(kept)) {
      const known = usual.filter((k) => kept.includes(k)).sort((a, b) => kept.indexOf(a) - kept.indexOf(b));
      return [...known, ...usual.filter((k) => !known.includes(k))];
    }
  } catch { /* the usual order */ }
  return [...usual];
}

export function keepCards(key, order) {
  try { localStorage.setItem(key, JSON.stringify(order)); } catch { /* not remembered */ }
}

/** The whole order after the cards on screen were rearranged: one that isn't shown now keeps its place. */
export function withHidden(all, shown) {
  const next = [...shown];
  return all.map((k) => (shown.includes(k) ? next.shift() : k));
}

/** Moves a card to a place, 0 being the top. The same list when nothing would change. */
export function moveCard(order, key, to) {
  const rest = order.filter((k) => k !== key);
  const at = Math.max(0, Math.min(rest.length, to));
  return order.indexOf(key) === at ? order : [...rest.slice(0, at), key, ...rest.slice(at)];
}

/** Where a card would land with the pointer at `y`: past another card once it is over its nearer
 *  edge by a little, so a tall one doesn't have to be crossed. */
export function landing(order, key, y, boxes) {
  const from = order.indexOf(key);
  return order.filter((k, i) => {
    const b = boxes[k];
    if (k === key || !b) return false;
    const inside = Math.min(60, (b.bottom - b.top) / 2);
    return i < from ? y >= b.bottom - inside : y > b.top + inside;
  }).length;
}
