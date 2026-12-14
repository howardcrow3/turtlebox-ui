/* Turtlebox downloads motion: makes a running download obvious (docs/DOWNLOADS.md, "Motion").
 * Dependency-free ES module, browser only. Pairs with css/downloads.css and js/tb-downloads.js.
 *   const stop = bindDownloadsButton(button, downloads);   // ring, arrow and percentage follow the store
 *   flyToDownloads(clickedElement);                        // an arrow flies from the click to the button
 * Reduced motion: nothing flies, glows, bobs or turns; the ring and the percentage still show. */
import { overallProgress, percent } from './tb-downloads.js';

const ARROW = '<path d="M8 2v8M4.5 7 8 10.5 11.5 7M3 13.5h10"/>';
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Keep the toolbar button in step with the store. Idle: the plain download glyph. Active: ring,
 * bobbing arrow and percentage. Apps that draw the button themselves (Svelte) can copy the markup
 * from here and use `overallProgress` for the number. Returns an unsubscribe function.
 */
export function bindDownloadsButton(button, downloads) {
  let shown = null;
  return downloads.subscribe((items) => {
    const o = overallProgress(items);
    const pct = percent(o.progress, 1);
    const active = o.active > 0;
    button.dataset.active = String(active);
    button.dataset.determinate = String(o.determinate);
    button.setAttribute('aria-label', `Downloads, ${o.active} active${active && o.determinate ? `, ${pct}%` : ''}`);
    if (active !== shown) {
      shown = active;
      button.innerHTML = active
        ? `<svg class="tb-dl-ring" viewBox="0 0 36 36" aria-hidden="true"><circle class="tb-dl-track" cx="18" cy="18" r="15"/><circle class="tb-dl-fill" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="0 100"/></svg><svg class="tb-dl-arrow" viewBox="0 0 16 16" aria-hidden="true">${ARROW}</svg><span class="tb-dl-pct"></span>`
        : `<svg viewBox="0 0 16 16" aria-hidden="true">${ARROW}</svg>`;
    }
    if (active) {
      if (o.determinate) button.querySelector('.tb-dl-fill').setAttribute('stroke-dasharray', `${pct} 100`);
      button.querySelector('.tb-dl-pct').textContent = o.determinate ? `${pct}%` : '';
    }
  });
}

/**
 * When a download starts, fly a small arrow from where the person pressed (an element) to the
 * Downloads button, then give the button a quick pop. Call it right after `downloads.update(...)`.
 * The button may not exist yet, so it is looked up two frames later (`.tb-dl-btn`, or pass `button`).
 */
export function flyToDownloads(from, button) {
  if (typeof document === 'undefined' || typeof document.body.animate !== 'function' || reduced()) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const a = from?.getBoundingClientRect?.();
    const sx = a ? a.left + a.width / 2 : innerWidth / 2;
    const sy = a ? a.top + a.height / 2 : innerHeight / 2;
    const target = button || document.querySelector('.tb-dl-btn');
    const b = target?.getBoundingClientRect();
    const tx = b ? b.left + b.width / 2 : innerWidth - 40;
    const ty = b ? b.top + b.height / 2 : 26;
    const el = document.createElement('div');
    el.className = 'tb-fly';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 16 16">${ARROW}</svg>`;
    document.body.appendChild(el);
    const dx = tx - sx, dy = ty - sy;
    // Rise a little, then arc toward the button while shrinking.
    const anim = el.animate([
      { transform: `translate(${sx - 14}px, ${sy - 14}px) scale(1.4)`, opacity: 0 },
      { transform: `translate(${sx - 14}px, ${sy - 38}px) scale(1.5)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${sx + dx * 0.6 - 14}px, ${sy + dy * 0.3 - 54}px) scale(1)`, opacity: 1, offset: 0.65 },
      { transform: `translate(${tx - 14}px, ${ty - 14}px) scale(0.5)`, opacity: 0.9 },
    ], { duration: 800, easing: 'cubic-bezier(.4,0,.2,1)' });
    anim.onfinish = anim.oncancel = () => {
      el.remove();
      target?.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 });
    };
  }));
}
