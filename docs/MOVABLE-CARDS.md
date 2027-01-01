# Movable cards

A page's own cards, one above the other, in the order the person dragged them into. Shared 2027-01-01, because a second screen needed it: Golden's Budget (Income, Expenses) had it first, then Payments.

## Rules

- For two to about six large cards that each stand alone, where which one matters most differs from person to person. Start them in the order most people want.
- Things inside a card (accounts, goals, rows) are not this: the card list moves those (`CARDS.md`).
- Headline tiles, filters and the page title stay put above the cards.
- The grip (six dots) is the first thing in the card's heading, and the only part that drags. The rest of the card still clicks, selects and scrolls.
- A page with one card showing has no grip.
- The order is kept on this computer, by itself. There is no "arrange" mode and no Save.
- A card that isn't showing right now keeps its place for when it comes back.

## Dragging and keyboard

- While dragging, the card fades and a gold line shows where it will land. It lands past a neighbor once the pointer is a little way over it, so a tall card doesn't have to be crossed. The page scrolls near the top and bottom of the window. Esc puts the card back.
- With the grip focused, Up and Down move the card one place. Focus stays on the grip, the page follows it, and the new place is spoken ("Expenses, 1 of 2").
- With reduced motion the cards change places without sliding.

## Code

| File | What |
| --- | --- |
| `svelte/TbMovableCards.svelte` | `order`, `titles`, `onorder`, `testid`, and a `card` snippet that gets the card's key and the grip to put in its heading. |
| `css/movable-cards.css` | The stack, the grip and the landing line. |
| `js/tb-movable-cards.js` (+ `.d.ts`) | `readCards` and `keepCards` (remembered order), `withHidden`, `moveCard`, `landing`. Tests: `scripts/test-movable-cards.mjs`. |

```svelte
<script>
  let order = $state(readCards('app.page.cards', ['income', 'expenses']));
</script>

<TbMovableCards {order} titles={{ income: 'Income', expenses: 'Expenses' }}
                onorder={(o) => keepCards('app.page.cards', (order = o))}>
  {#snippet card(key, grip)}
    <div class="tb-panel"><header>{@render grip()}<h2>…</h2></header>…</div>
  {/snippet}
</TbMovableCards>
```

When some cards can be hidden, pass the showing ones as `order` and keep `withHidden(all, o)`.
