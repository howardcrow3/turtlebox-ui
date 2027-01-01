<!-- Turtlebox side sheet (Design 2.0, docs/DATA-ENTRY.md "Side sheet"). One thing up close, sliding in
     from the right while the screen beside it stays usable. Title is the thing's name, the save state
     sits beside it, Esc or ✕ closes. Everything inside autosaves (tb-autosave.svelte.js); no Save button.
     Svelte 5. Copy this file, TbIcon.svelte (with tb-icon.js, tb-icons.js), tb-autosave.js and tb-sheet-focus.js
     into one folder, with css/sheet.css. -->
<script module lang="ts">
  /** Every sheet that is open, the newest last. */
  const open: { el: () => HTMLElement | null; close: () => void }[] = [];
  /** On a screen kept out of sight behind another. */
  const away = (el: HTMLElement | null) => Boolean(el?.closest('[inert]'));
  /** The sheets in sight when the person last clicked the screen: what that click opens takes their
   *  place. None after a click inside a sheet, since what it opens goes on top; and one on a screen
   *  that was out of sight stays, so going back shows it as it was left. */
  let replaced: typeof open = [];
  if (typeof window !== 'undefined')
    window.addEventListener('click', (e) => {
      replaced = (e.target as Element | null)?.closest?.('.tb-sheet') ? [] : open.filter((o) => !away(o.el()));
    }, true);
</script>

<script lang="ts">
  import { untrack, type Snippet } from 'svelte';
  import TbIcon from './TbIcon.svelte';
  import { saveStateText, type SaveState } from './tb-autosave.js';
  import { sheetFocus } from './tb-sheet-focus.js';

  let {
    title,
    sub = '',
    icon = '',
    saveState = 'idle',
    error = '',
    onretry,
    onclose,
    testid = 'side-sheet',
    wide = false,
    alone = true,
    children,
    footer,
  }: {
    /** The thing's name, or a placeholder such as "New mortgage" until it has one. */
    title: string;
    sub?: string;
    /** A TbIcon name for the tile beside the title. */
    icon?: string;
    saveState?: SaveState;
    error?: string;
    onretry?: () => void;
    onclose: () => void;
    testid?: string;
    /** 600px instead of 420, for a long form; "table" is 860px, for a table that is edited. */
    wide?: boolean | "table";
    /** Opening something else from the screen closes this one. Off for a panel read beside others, such as help. */
    alone?: boolean;
    children: Snippet;
    footer?: Snippet;
  } = $props();

  let el = $state<HTMLElement | null>(null);
  /** Leaves the box being typed in first: its change event saves it, and not every browser sends one for a box that goes away. */
  function shut() {
    const at = document.activeElement as HTMLElement | null;
    if (at && el?.contains(at)) at.blur();
    onclose();
  }
  // One thing at a time: a sheet opened from the screen takes the place of the one there, and a
  // sheet opened from a sheet goes on top of it. Esc closes only the one on top.
  $effect(() => {
    const me = { el: () => el, close: () => { if (alone) shut(); } };
    untrack(() => {
      if (alone) for (const o of replaced) if (open.includes(o)) o.close();
      replaced = [];
      open.push(me);
    });
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (away(el) || open.filter((o) => !away(o.el())).at(-1) !== me) return;
      // Esc inside an open suggestion list or menu belongs to that first.
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("[role='listbox'],[role='menu']")) return;
      e.preventDefault();
      shut();
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      open.splice(open.indexOf(me), 1);
    };
  });
  // The keyboard goes into the sheet when it opens, and back where it was when it closes.
  const focus = sheetFocus();
  $effect(() => {
    const sheet = el;
    if (!sheet) return;
    untrack(() => focus.enter(sheet));
    return () => focus.leave(sheet);
  });
</script>

<div class="tb-sheet" class:tb-wide={!!wide} class:tb-table={wide === "table"} role="dialog" tabindex="-1" aria-modal="false" aria-labelledby={`${testid}-title`} data-testid={testid} bind:this={el}>
  <header class="tb-sheet-head">
    {#if icon}<span class="tb-sheet-tile"><TbIcon name={icon} size={18} /></span>{/if}
    <div class="tb-sheet-title">
      <b id={`${testid}-title`}>{title}</b>
      {#if sub}<small>{sub}</small>{/if}
    </div>
    <span class="tb-save-tag" data-state={saveState} role="status" data-testid={`${testid}-state`}>{saveStateText(saveState)}</span>
    <button type="button" class="tb-sheet-x" aria-label="Close" onclick={shut}><TbIcon name="x" size={16} /></button>
  </header>
  {#if error}
    <p class="tb-sheet-err" role="alert">{error}{#if onretry && saveState === 'error'} <button type="button" class="link" onclick={onretry}>Try again</button>{/if}</p>
  {/if}
  <div class="tb-sheet-body">{@render children()}</div>
  {#if footer}<footer class="tb-sheet-foot">{@render footer()}</footer>{/if}
</div>
