// Words must be readable (WCAG AA, 4.5:1) on every ground they can sit on, light and dark.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { color } = JSON.parse(readFileSync(new URL("../tokens/tokens.json", import.meta.url), "utf8"));
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const WORDS = ["ink", "body", "muted", "link"];
const GROUNDS = ["paper", "sidebar", "surface", "hover", "selected", "canvas", "raised", "raised-2", "sunken"];
const low = [];
for (const theme of ["light", "dark"])
  for (const w of WORDS)
    for (const g of GROUNDS) {
      const r = ratio(color[theme][w], color[theme][g]);
      if (r < 4.5) low.push(`${theme}: ${w} on ${g} is ${r.toFixed(2)}:1`);
    }
assert.deepEqual(low, []);
// A well (an empty text box, a track) must be plainly darker than what it is cut into, a side sheet included.
for (const theme of ["light", "dark"])
  for (const g of ["canvas", "raised", "raised-2"]) {
    const c = color[theme];
    assert.ok(lum(c.sunken) < lum(c[g]) && ratio(c.sunken, c[g]) >= 1.08, `${theme}: sunken on ${g} is ${ratio(c.sunken, c[g]).toFixed(3)}:1`);
  }
// A table row under the pointer shows on a panel, in both themes.
const css = readFileSync(new URL("../css/design2.css", import.meta.url), "utf8");
const share = Number(/tbody tr:hover td \{ background: color-mix\(in srgb, var\(--ink\) (\d+)%, var\(--raised\)\)/.exec(css)?.[1]) / 100;
for (const theme of ["light", "dark"]) {
  const { ink, raised } = color[theme];
  const hover = "#" + [1, 3, 5].map((i) => Math.round(parseInt(ink.slice(i, i + 2), 16) * share + parseInt(raised.slice(i, i + 2), 16) * (1 - share)).toString(16).padStart(2, "0")).join("");
  assert.ok(ratio(hover, raised) >= 1.05, `${theme}: a hovered row is ${ratio(hover, raised).toFixed(3)}:1 on a panel`);
}
// The page behind a dialog is dimmed, never lightened.
assert.match(css, /\n\.tb-scrim \{ background: var\(--scrim\);/);
for (const theme of ["light", "dark"]) {
  const [r, g, b] = color[theme].scrim.match(/\d+/g).map(Number);
  assert.ok(Math.max(r, g, b) < 40, `${theme}: the scrim is ${color[theme].scrim}`);
}
console.log("contrast: words are at least 4.5:1 on every ground");
