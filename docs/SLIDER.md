# Slider

For trying things out: move a value between two sensible ends and watch a chart or a result follow. From the owner, 2026-12-31: "would be great to have some sliders on here to change topline assumptions", on the right side of the page.

## Rules

- **Only for trying.** A slider changes what is on the screen, not what is saved. Nothing is saved until the person keeps it, and "Put it back" undoes it all. A value that is simply entered stays a box that saves as you type (`DATA-ENTRY.md`).
- **The value in words, always.** "$107,400", "At 67", "2041": on the right of the name, and read out.
- **A notch marks the saved value**, and the gold line runs from it to the knob, so a change shows as a length. A changed one has an arrow that puts it back on its own.
- **Say what one more step does** under it on the right ("A year later: +$5,500 a year"). Work it out after the slider stops, and leave it empty until it is known.
- **Green means the app works it out.** Its name says "worked out" too, and that is read out, so it never rests on color. Moving it sets it, and it turns gold.
- **Arrow keys take a useful step** (`nudge`, `page`), even where dragging is finer.
- **An estimate mark** (`estimate`) shows until the value is moved: a figure the person gave is not an estimate. Name what is estimated with `estimateOf` where it isn't the slider's own value.
- **Sensible ends.** Give the range a person could mean, and widen it to hold the saved value.
- **Quick while it moves.** The result follows within about a tenth of a second: a rough answer while dragging, the full one when it stops.
- **Where they go.** In a column on the right of what they change, always there, that scrolls on its own. Where the page is too narrow for that, an "Adjust" button with the number of changes opens them in the side sheet (`alone={false}`), and the chart stays in view.
- **The bar below them** (`.tb-try`) stays in view: how many changes are being tried, the button that keeps them, one that makes something new of them where that fits, and "Put it back". It is the one place with a button that saves, because these are changes that have not been made yet. Its message is one `role="status"` that stays on the page, and after a button in it the keyboard goes to the bar (`tabindex="-1"`), since the button may be gone.
- A single setting that is a choice between two or three things is a segmented control, not a slider.

## Code

`svelte/TbSlider.svelte` and `css/slider.css`:

```svelte
<TbSlider label="Maya stops working" value={age} mark={plan.age} min={55} max={75} text={String(born + age)}
  foot={`At ${age}`} effect="A year later: +$5,500 a year" set={(a) => (age = a)} onundo={() => (age = plan.age)} />
```
