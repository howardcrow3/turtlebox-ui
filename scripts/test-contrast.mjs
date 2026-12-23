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
console.log("contrast: words are at least 4.5:1 on every ground");
