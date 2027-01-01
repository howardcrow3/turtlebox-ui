<!-- Turtlebox slider (docs/SLIDER.md): try a value between two ends and see what it does. Always with its
     name, the value in words and a notch where the saved value is. Svelte 5. Needs TbIcon.svelte,
     TbEstimate.svelte and css/slider.css. -->
<script lang="ts">
  import TbIcon from './TbIcon.svelte';
  import TbEstimate from './TbEstimate.svelte';

  let {
    label, value, min, max, step = 1, text, mark, set, auto = false, changed, onundo,
    foot = '', effect = '', estimate = '', estimateOf = '', onestimate, nudge, page, disabled = false, testid = 'slider',
  }: {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    /** The value in words: "$107,400", "At 67". Also read out. */
    text: string;
    /** The saved value: a small notch, and the gold line runs from it. */
    mark?: number;
    set: (value: number) => void;
    /** The app works this one out until it is moved: a green knob, and "worked out" by the name. */
    auto?: boolean;
    /** Show the value as changed, with the way back. Left out, it is when value and mark differ. */
    changed?: boolean;
    onundo?: () => void;
    /** Under it on the left: the years or ages it covers. On the right: what one more step would do. */
    foot?: string;
    effect?: string;
    /** Why it rests on the app's estimate; shows the estimate mark until the value is moved. */
    estimate?: string;
    /** What is estimated, where that isn't the slider's own value. */
    estimateOf?: string;
    onestimate?: () => void;
    /** What an arrow key and Page Up or Down move it by, when the pointer moves in finer steps. */
    nudge?: number;
    page?: number;
    disabled?: boolean;
    testid?: string;
  } = $props();

  const id = $props.id();
  const moved = $derived(changed ?? (mark !== undefined && mark !== value));
  // The knob is 18px wide and stays inside the track, so its middle runs from 9px to 9px before the end.
  const at = (x: number) => `calc(9px + (100% - 18px) * ${max > min ? (Math.max(min, Math.min(max, x)) - min) / (max - min) : 0})`;
  function back() {
    onundo?.();
    // The arrow goes away with the change: the keyboard stays on the slider.
    document.getElementById(id)?.focus();
  }
  function keys(e: KeyboardEvent) {
    const n = nudge ?? step;
    const p = page ?? n * 10;
    const by = ({ ArrowLeft: -n, ArrowDown: -n, ArrowRight: n, ArrowUp: n, PageUp: p, PageDown: -p } as Record<string, number>)[e.key];
    if (!by || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    set(Math.max(min, Math.min(max, value + by)));
  }
</script>

<div class="tb-slider" class:moved class:auto data-testid={testid}>
  <span class="tb-slider-top">
    <label for={id}>{label}</label>
    {#if auto}<small aria-hidden="true">worked out</small>{/if}
    {#if moved && onundo}<button type="button" title="Put it back" aria-label={`Put ${label} back`} onclick={back}><TbIcon name="arrow-counter-clockwise" size={13} /></button>{/if}
    <span class="tb-slider-value" aria-hidden="true">{text}</span>
  </span>
  <span class="tb-slider-track" style:--tb-slider-from={at(Math.min(value, mark ?? value))} style:--tb-slider-to={at(Math.max(value, mark ?? value))}>
    {#if mark !== undefined}<i style:left={at(mark)}></i>{/if}
    <input {id} type="range" {min} {max} {step} {disabled} {value} aria-valuetext={auto ? `${text}, worked out` : text} aria-describedby={`${id}-foot`} onkeydown={keys} oninput={(e) => set(+e.currentTarget.value)} />
  </span>
  <span class="tb-slider-foot" id={`${id}-foot`}>
    {#if foot}<span>{foot}</span>{/if}
    {#if estimate && !moved}<TbEstimate why={estimate} of={estimateOf || label} onclick={onestimate} />{/if}
    {#if effect}<span class="tb-slider-effect">{effect}</span>{/if}
  </span>
</div>
