<!-- Turtlebox menu (Design 2.0, docs/MENU.md): a button that opens a short list of actions. Put
     role="menuitem" (or "menuitemcheckbox") buttons inside. Full keyboard: arrows, Home, End, letters, Esc.
     Svelte 5. Copy this file, TbIcon.svelte (with tb-icon.js, tb-icons.js) and tb-split-button.js into
     one folder, with css/menu.css. -->
<script lang="ts">
  import { tick, type Snippet } from 'svelte';
  import TbIcon from './TbIcon.svelte';
  import { menuMove, menuSide } from './tb-split-button.js';

  let {
    label = 'More',
    icon = '',
    children,
    testid = '',
  }: {
    /** What the button says, and what a screen reader calls the menu. */
    label?: string;
    /** An icon before the words. Without one, an arrow after them says there is a menu. */
    icon?: string;
    children: Snippet;
    testid?: string;
  } = $props();

  const id = $props.id();
  let open = $state(false);
  let side = $state<'start' | 'end'>('end');
  let root = $state<HTMLElement | null>(null);
  let button = $state<HTMLButtonElement | null>(null);
  let menu = $state<HTMLElement | null>(null);
  const choices = () => [...(menu?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]') ?? [])].filter((b) => !b.disabled);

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
    choices().at(at === 'first' ? 0 : -1)?.focus();
  }
  function hide(back = false) {
    open = false;
    if (back) button?.focus();
  }
  function onButtonKey(e: KeyboardEvent) {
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
    const to = menuMove(e.key, all.indexOf(document.activeElement as HTMLButtonElement), all.map((b) => (b.textContent ?? '').trim()));
    if (to < 0) return;
    e.preventDefault();
    all[to]?.focus();
  }
  function onMenuClick(e: MouseEvent) {
    // A tick stays in sight; every other choice closes the menu. Focus goes back to the button
    // unless what the choice opened has already taken it.
    if ((e.target as HTMLElement).closest('[role="menuitem"]')) hide(!!menu?.contains(document.activeElement) || document.activeElement === document.body);
  }
</script>

<svelte:window onpointerdown={(e) => { if (open && !root?.contains(e.target as Node)) hide(); }} />

<div class="tb-menu" bind:this={root}>
  <button
    type="button"
    class="tb-menu-btn"
    aria-haspopup="menu"
    aria-expanded={open}
    aria-controls={open ? id : undefined}
    bind:this={button}
    onclick={() => (open ? hide() : show('first'))}
    onkeydown={onButtonKey}
    data-testid={testid || undefined}>{#if icon}<TbIcon name={icon} size={13} />{/if}{label}{#if !icon}<TbIcon name="caret-down" size={12} />{/if}</button>
  {#if open}
    <!-- The buttons inside take the click from mouse and keyboard alike. -->
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <div class="tb-menu-list" {id} role="menu" tabindex="-1" aria-label={label} data-side={side} bind:this={menu} onkeydown={onMenuKey} onclick={onMenuClick}>
      {@render children()}
    </div>
  {/if}
</div>
