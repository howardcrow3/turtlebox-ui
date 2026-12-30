<!-- Turtlebox split button (Design 2.0, docs/SPLIT-BUTTON.md). The main half does the usual thing; the
     arrow opens a menu with the other ways to do it. Full keyboard: arrows, Home, End, letters, Esc.
     Svelte 5. Copy this file, TbIcon.svelte (with tb-icon.js, tb-icons.js) and tb-split-button.js into
     one folder, with css/split-button.css. -->
<script lang="ts">
  import { tick } from 'svelte';
  import TbIcon from './TbIcon.svelte';
  import { menuMove, menuSide, type SplitItem } from './tb-split-button.js';

  let {
    label,
    onclick,
    items,
    more = `More ways: ${label.replace(/^\+\s*/, '')}`,
    primary = false,
    disabled = false,
    testid = '',
  }: {
    /** What the main half says and does, as if there were no arrow. */
    label: string;
    onclick: () => void;
    items: SplitItem[];
    /** What a screen reader calls the arrow and its menu. */
    more?: string;
    primary?: boolean;
    disabled?: boolean;
    /** Test id of the main half; the arrow is `<testid>-more`. */
    testid?: string;
  } = $props();

  const id = $props.id();
  let open = $state(false);
  let side = $state<'start' | 'end'>('end');
  let root = $state<HTMLElement | null>(null);
  let arrow = $state<HTMLButtonElement | null>(null);
  let menu = $state<HTMLElement | null>(null);
  const choices = () => [...(menu?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];

  /** Where the room for the menu starts: the nearest thing around it that cuts off what sticks out. */
  function roomLeft(): number {
    for (let el = root?.parentElement; el; el = el.parentElement) {
      if (getComputedStyle(el).overflowX !== 'visible') return Math.max(0, el.getBoundingClientRect().left);
    }
    return 0;
  }
  async function show(at: 'first' | 'last') {
    side = 'end';
    open = true;
    await tick();
    if (root && menu) side = menuSide(root.getBoundingClientRect().right, menu.offsetWidth, roomLeft());
    const all = choices();
    all[at === 'first' ? 0 : all.length - 1]?.focus();
  }
  function hide(back = false) {
    open = false;
    if (back) arrow?.focus();
  }
  function onArrowKey(e: KeyboardEvent) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    void show(e.key === 'ArrowDown' ? 'first' : 'last');
  }
  function onMenuKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      // Esc closes the menu only, not a sheet or dialog around it.
      e.preventDefault();
      e.stopPropagation();
      return hide(true);
    }
    if (e.key === 'Tab') return hide(true);
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const all = choices();
    const to = menuMove(e.key, all.indexOf(document.activeElement as HTMLElement), items.map((i) => i.label));
    if (to < 0) return;
    e.preventDefault();
    all[to]?.focus();
  }
  function pick(item: SplitItem) {
    // Focus goes back first, so a dialog the choice opens can take it from there.
    hide(true);
    item.onpick();
  }
</script>

<svelte:window onpointerdown={(e) => { if (open && !root?.contains(e.target as Node)) hide(); }} />

<span class="tb-split" class:primary bind:this={root}>
  <button type="button" class="tb-split-main" class:primary {disabled} {onclick} data-testid={testid || undefined}>{label}</button>
  <button
    type="button"
    class="tb-split-more"
    class:primary
    {disabled}
    aria-label={more}
    title={more}
    aria-haspopup="menu"
    aria-expanded={open}
    aria-controls={open ? id : undefined}
    bind:this={arrow}
    onclick={() => (open ? hide() : show('first'))}
    onkeydown={onArrowKey}
    data-testid={testid ? `${testid}-more` : undefined}><TbIcon name="caret-down" size={13} /></button>
  {#if open}
    <div class="tb-split-menu" {id} role="menu" tabindex="-1" aria-label={more} data-side={side} bind:this={menu} onkeydown={onMenuKey}>
      {#each items as item (item.label)}
        <button type="button" role="menuitem" tabindex="-1" onclick={() => pick(item)} data-testid={item.testid}>
          {#if item.icon}<TbIcon name={item.icon} size={16} />{/if}
          <span><b>{item.label}</b>{#if item.hint}<small>{item.hint}</small>{/if}</span>
        </button>
      {/each}
    </div>
  {/if}
</span>
