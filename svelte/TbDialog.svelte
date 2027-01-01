<!-- Turtlebox dialog (docs/DATA-ENTRY.md "Picker dialog"). A small box in the middle that covers the page: to
     choose what kind of thing to add, or to agree to something before going on. Anything to fill in goes
     in the side sheet. It looks after the keyboard by itself: that starts in the dialog, Tab stays in it,
     Esc closes it (only the one on top), and closing it puts the keyboard back.
     Svelte 5. Copy this file and tb-sheet-focus.js into one folder, with css/extensions.css and css/design2.css. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { dialogFocus, onTop } from './tb-sheet-focus.js';

  let {
    labelledby,
    onclose,
    start = '',
    outside = true,
    width = 460,
    layer = 55,
    testid = '',
    children,
  }: {
    /** The id of its heading. */
    labelledby: string;
    /** Esc and a click beside it call this. Leave it out when there has to be an answer. */
    onclose?: () => void;
    /** Where the keyboard starts, as a selector: the first tile, or the answer that changes nothing. The dialog itself when left out. */
    start?: string;
    /** Off for a question to agree to, where a stray click shouldn't count as an answer. */
    outside?: boolean;
    /** In px. */
    width?: number;
    /** Its z-index. Over a side sheet (61) it is opened from: 70. */
    layer?: number;
    testid?: string;
    /** Its heading and the rest, with its own padding. */
    children: Snippet;
  } = $props();

  let el = $state<HTMLElement | null>(null);
  // Caught on the way down and kept, so one press closes one thing.
  function key(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !onclose || !el || !onTop(el)) return;
    // A panel read beside it, such as help, closes itself.
    if ((e.target as Element | null)?.closest?.('.tb-sheet')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    onclose();
  }
</script>

<svelte:window onkeydowncapture={key} />

<div class="tb-scrim" style:z-index={layer} role="presentation" onclick={(e) => { if (outside && e.target === e.currentTarget) onclose?.(); }}>
  <div class="tb-modal tb-dialog" style:--tb-dialog-width={`${width}px`} role="dialog" aria-modal="true" aria-labelledby={labelledby} tabindex="-1" data-testid={testid || undefined} bind:this={el} use:dialogFocus={start}>
    {@render children()}
  </div>
</div>
