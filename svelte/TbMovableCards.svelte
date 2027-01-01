<!-- Turtlebox movable cards (Design 2.0, docs/MOVABLE-CARDS.md): a page's cards, one above the other, in
     the order the person dragged them into. Each card draws its own heading with the grip in it; the grip
     also moves the card with the arrow keys.
     Svelte 5. Copy this file, TbIcon.svelte (with tb-icon.js, tb-icons.js) and tb-movable-cards.js into
     one folder, with css/movable-cards.css. -->
<script lang="ts" generics="K extends string">
  import type { Snippet } from "svelte";
  import { flip } from "svelte/animate";
  import { landing, moveCard } from "./tb-movable-cards.js";
  import TbIcon from "./TbIcon.svelte";

  let { order, titles, card, onorder, testid = "" }: {
    /** The cards to show, in order. */
    order: K[];
    /** What each card is called, for its grip and for screen readers. */
    titles: Record<K, string>;
    /** One card, with the grip to put in its heading. */
    card: Snippet<[K, Snippet]>;
    /** The new order, to keep (keepCards) and pass back in `order`. */
    onorder: (order: K[]) => void;
    testid?: string;
  } = $props();

  const SLIDE = 180;
  let list = $state<HTMLElement | null>(null);
  let dragging = $state<K | null>(null);
  let to = $state(0);
  let said = $state("");
  const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** Where the line is drawn, from the top of the list: kept in the window when the card it goes past
   * ends below it. */
  let line = $state<number | null>(null);
  let pointerY = 0;
  let scroller: Element | null = null;

  const gripOf = (k: K) => list?.querySelector<HTMLElement>(`[data-card="${k}"] .tb-move-grip`);
  const boxOf = (k: K) => list?.querySelector<HTMLElement>(`[data-card="${k}"]`)?.getBoundingClientRect();
  function start(e: PointerEvent, k: K) {
    if (e.button > 0) return;
    dragging = k;
    to = order.indexOf(k);
    pointerY = e.clientY;
    scroller = list;
    while (scroller && !(scroller.scrollHeight > scroller.clientHeight && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement;
    scroller ??= document.scrollingElement;
    requestAnimationFrame(follow);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    e.preventDefault();
    (e.currentTarget as HTMLElement).focus({ preventScroll: true });
  }
  function over(e: PointerEvent) {
    pointerY = e.clientY;
    aim();
  }
  function aim() {
    if (!dragging) return;
    const boxes = Object.fromEntries(order.map((k) => [k, boxOf(k)])) as Partial<Record<K, DOMRect>>;
    const from = order.indexOf(dragging);
    to = landing(order, dragging, pointerY, boxes);
    const past = boxes[order[to]];
    if (to === from || !past || !list) return void (line = null);
    const y = to > from ? past.bottom + 11 : past.top - 11;
    line = Math.max(12, Math.min(window.innerHeight - 12, y)) - list.getBoundingClientRect().top;
  }
  /** Scrolls while the pointer is near the top or bottom, to reach places out of sight. */
  function follow() {
    if (!dragging) return;
    if (scroller) {
      const page = scroller === document.scrollingElement;
      const r = scroller.getBoundingClientRect();
      const by = pointerY < (page ? 0 : r.top) + 48 ? -10 : pointerY > (page ? window.innerHeight : r.bottom) - 48 ? 10 : 0;
      if (by) {
        scroller.scrollTop += by;
        aim();
      }
    }
    requestAnimationFrame(follow);
  }
  function end() {
    const k = dragging;
    stop();
    if (k) place(k, to);
  }
  function stop() {
    dragging = null;
    line = null;
  }
  function place(k: K, at: number) {
    const next = moveCard(order, k, at);
    if (next === order) return;
    onorder(next);
    said = `${titles[k]}, ${next.indexOf(k) + 1} of ${next.length}`;
    // The grip keeps the keyboard once the cards have changed places.
    queueMicrotask(() => gripOf(k)?.focus({ preventScroll: true }));
  }
  function key(e: KeyboardEvent, k: K) {
    if (e.key === "Escape" && dragging) {
      e.stopPropagation();
      stop();
      return;
    }
    const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    place(k, order.indexOf(k) + by);
    // A tall card can go past the window: once the cards have slid into place, the grip is in view.
    setTimeout(() => gripOf(k)?.scrollIntoView?.({ block: "nearest" }), reduce ? 0 : SLIDE + 40);
  }
</script>

<div class="tb-move" class:dragging={!!dragging} bind:this={list} data-testid={testid || undefined}>
  {#each order as k (k)}
    <section data-card={k} aria-label={titles[k]} class:lifted={dragging === k} animate:flip={{ duration: reduce ? 0 : SLIDE }}>
      {#snippet grip()}
        {#if order.length > 1}<button type="button" class="tb-move-grip" class:held={dragging === k} aria-label={`Move ${titles[k]}`} title="Drag to move this up or down, or use the up and down arrow keys" onpointerdown={(e) => start(e, k)} onpointermove={over} onpointerup={end} onpointercancel={stop} onkeydown={(e) => key(e, k)}><TbIcon name="dots-six-vertical" size={16} /></button>{/if}
      {/snippet}
      {@render card(k, grip)}
    </section>
  {/each}
  {#if line !== null}<span class="tb-move-lands" style={`top:${line}px`} data-testid="card-lands"></span>{/if}
  <p class="tb-move-said" aria-live="polite">{said}</p>
</div>
