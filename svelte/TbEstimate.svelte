<!-- Turtlebox estimate mark (docs/ESTIMATE.md): says that the figure beside it is the app's own estimate,
     not something the person gave or a document says. With `onclick` it is the way to the place where a
     better figure goes in. Inside a row or card that opens that place itself, leave `onclick` out.
     Svelte 5. Needs TbIcon.svelte and css/estimate.css. -->
<script lang="ts">
  import TbIcon from './TbIcon.svelte';

  let {
    why = '',
    of = '',
    action = 'Make it more precise',
    onclick,
    testid = 'estimate',
  }: {
    /** One short sentence on what the estimate comes from: "From your pay, as if earned for 35 years." */
    why?: string;
    /** What is estimated, for a screen reader: "Social Security". */
    of?: string;
    /** What clicking does, said after the reason. */
    action?: string;
    onclick?: () => void;
    testid?: string;
  } = $props();

  // Read out where the mark is not a button: a hover title alone isn't.
  const aside = $derived(`${of ? ` of ${of}` : ''}${why ? `. ${why}` : ''}`);
  const words = $derived([why, onclick ? action : ''].filter(Boolean).join(' '));
  const label = $derived(`Estimate${of ? ` of ${of}` : ''}${words ? `. ${words}` : ''}`);
  /** The mark can sit in a row or a label that does something of its own when clicked. */
  function press(e: MouseEvent) {
    e.stopPropagation();
    e.preventDefault();
    onclick?.();
  }
</script>

{#if onclick}
  <button type="button" class="tb-estimate" title={words} aria-label={label} onclick={press} data-testid={testid}><TbIcon name="approximate-equals" size={12} />Estimate</button>
{:else}
  <span class="tb-estimate" title={words || undefined} data-testid={testid}><TbIcon name="approximate-equals" size={12} />Estimate{#if aside}<span class="tb-estimate-why">{aside}</span>{/if}</span>
{/if}
