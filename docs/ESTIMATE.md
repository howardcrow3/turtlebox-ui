# Estimate mark

A small gold pill, "≈ Estimate", beside a figure the app worked out or filled in itself. The owner, 2026-12-31: "generally we need a good UX indicator that something is an estimate so I can see that and make it more precise, something obvious but not intrusive".

## Rules

- **Use the estimate, don't ask first.** When there is enough to go by, the figure goes in by itself with the mark. A figure the person gave is never replaced, and giving one takes the mark away.
- **One word: "Estimate".** Not "assumed", "guess", "approximate" or "for now" on some screens. It also marks a starting value the app picked for a figure (a yearly growth rate, an age).
- **The mark leads to the fix.** Clicking it opens the place where a better figure goes in, with the cursor there when there is one box. Inside a card or row that opens that place itself, the mark is not a button.
- **Say why in one sentence** (`why`): what it comes from, such as "From your pay, as if earned for 35 years". It shows on hover and is read out.
- **Only the figure it is about.** Put it on the estimated input, where a person can do something about it, not on every total that uses it. A screen where everything is a projection says so once.
- **Nothing marks a real figure.** No "Yours" or "Actual" beside it: no mark means it came from the person or a document. The line under it can say which.
- A fact about the person that the app had to fill in (their state, how they file) is marked too. A preference (which account to spend first) is not.
- Where only plain text fits (a line of facts in `TbCardList`), write "(estimate)" after the figure. The row must open the place to fix it.
- A card or row with its own `aria-label` says "estimate" in it, because the label replaces the mark inside.
- Not on a gold background (`--accent-soft`): the pill would vanish.
- Never colour alone: the word and the sign carry it.

## Code

`svelte/TbEstimate.svelte` and `css/estimate.css`:

```svelte
<TbEstimate of="Social Security" why="From your pay, as if earned for 35 years." onclick={() => open('ss')} />
```
