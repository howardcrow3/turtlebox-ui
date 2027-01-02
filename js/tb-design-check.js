/**
 * Turtlebox design check: reads an app's screens as text and lists where they leave the shared patterns.
 * No dependencies and no browser, so it runs in a second, in any app's tests.
 *
 *   const found = checkDesign({ 'Loans.svelte': source, ... });          // [{ rule, file, line, text }]
 *   overBaseline(found, baseline);                                       // only what is new
 *
 * It finds what text can show. Whether a screen uses the right pattern is for the design master
 * (agents/turtlebox-ui-master.md) and docs/PATTERNS.md.
 */

export const RULES = {
  'save-button': 'Forms save as you type (tb-autosave). A button that writes a file says Export.',
  dialog: 'Open a form in the side sheet (TbSheet). A dialog is only for choosing a kind or agreeing to something.',
  'dialog-keys': 'A dialog that covers the page takes the keyboard and keeps it: use TbDialog, or its dialogFocus.',
  'inline-editor': 'What you open to edit goes in the side sheet (TbSheet), not in a fold-out or under a row.',
  'browser-box': "Don't use the browser's alert, confirm or prompt box. Act at once and offer Undo.",
  'raw-colour': 'Use a colour token (tokens.css). A colour written here is wrong in light or dark.',
  outline: 'Separate things by shade and shadow (--raised, --sheen, --elev-1), not a drawn outline.',
  capitals: 'Headings and labels are in sentence case.',
  'own-control': 'Use the shared control (.tb-seg, the shared switch) instead of drawing one here.',
  'own-menu': 'Use the shared menu (TbMenu) or split button (TbSplitButton). One drawn here tends to miss the arrow keys and Esc.',
  'search-hint': 'The hint in a search box is "Search" and nothing more.',
};

const blank = (s) => s.replace(/[^\n]/g, ' ');
/** The same text with everything outside (or inside) <style> blanked, so line numbers stay true. */
function split(source) {
  let css = '';
  let markup = '';
  let at = 0;
  for (const m of source.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/g)) {
    css += blank(source.slice(at, m.index)) + m[0];
    markup += source.slice(at, m.index) + blank(m[0]);
    at = m.index + m[0].length;
  }
  css += blank(source.slice(at));
  markup += source.slice(at);
  const uncomment = (s, re) => s.replace(re, blank);
  return { css: uncomment(css, /\/\*[\s\S]*?\*\//g), markup: uncomment(markup, /<!--[\s\S]*?-->/g) };
}

/** Every rule's matches in one Svelte or HTML file. */
export function checkFile(file, source) {
  const { css, markup } = split(source);
  const found = [];
  const add = (rule, index, text) => {
    const line = source.slice(0, index).split('\n').length;
    found.push({ rule, file, line, text: text.replace(/\s+/g, ' ').trim().slice(0, 90) });
  };

  for (const m of markup.matchAll(/<button\b(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^}]*\}|=>)*>([\s\S]*?)<\/button>/g)) {
    // "Save up" is a kind of goal, not a save.
    if (/\bSave\b/.test(m[1].replace(/Save up/g, ''))) add('save-button', m.index, m[1]);
  }
  for (const m of markup.matchAll(/role="dialog"|<(?:Tb)?Dialog\b/g)) add('dialog', m.index, m[0]);
  for (const m of markup.matchAll(/<\w+\b(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^}]*\})*aria-modal="true"(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^}]*\})*>/g)) {
    if (!/use:dialogFocus/.test(m[0])) add('dialog-keys', m.index, 'aria-modal="true"');
  }
  for (const m of markup.matchAll(/role="menu"/g)) add('own-menu', m.index, m[0]);
  // Boxes to fill in, inside a fold-out or the part of a list that opens under a row. Text can't see into
  // a component used there, so the design master still looks.
  const field = /<textarea\b|<select\b|<input\b(?![^>]*type="(?:search|checkbox|radio|range|file)")/;
  for (const m of markup.matchAll(/<details\b[\s\S]*?<\/details>|\{#snippet (?:detail|expand)\([\s\S]*?\{\/snippet\}/g)) {
    if (field.test(m[0])) add('inline-editor', m.index, m[0].split('\n')[0]);
  }
  for (const m of markup.matchAll(/(?<![\w.$])(?:window\.)?(?:alert|confirm|prompt)\((?=\s*["'`])/g)) add('browser-box', m.index, m[0]);
  for (const m of markup.matchAll(/<input\b[^\n]*type="search"[^\n]*/g)) {
    const hint = m[0].match(/placeholder="([^"]*)"/)?.[1];
    if (hint !== undefined && hint !== 'Search') add('search-hint', m.index, hint);
  }

  for (const m of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const selector = m[1].replace(/<style\b[^>]*>/, '').trim();
    const at = m.index + m[0].indexOf('{') + 1;
    // A mask's black is a shape, not a colour.
    const body = m[2].replace(/(?:-webkit-)?mask(?:-image)?:[^;]*/g, blank);
    for (const c of body.matchAll(/#[0-9a-f]{3,8}\b|\brgba?\([^)]*\)/gi)) {
      // Black and white see-through layers are light and shade, not colours.
      if (/^rgba?\(\s*(?:0[\s,]+0[\s,]+0|255[\s,]+255[\s,]+255)\s*[,/]/i.test(c[0])) continue;
      add('raw-colour', at + c.index, `${selector}: ${c[0]}`);
    }
    // A box with rounded corners and a line all round it. Lines between rows and table cells are fine.
    const line = body.match(/(?<![\w-])border:\s*[\d.]+px\s+solid\s+var\(--(?:line|muted|control)/);
    if (line && /border-radius/.test(body)) add('outline', at + line.index, selector);
    const caps = body.match(/text-transform:\s*uppercase/);
    // What a person types may be put in capitals (a ticker).
    if (caps && !/\binput\b/.test(selector)) add('capitals', at + caps.index, selector);
    // ".sw" is a switch only when it has a knob; elsewhere it is a colour swatch.
    const knob = selector === '.sw' && /\.sw(?: span)?::after|\.sw i\b/.test(css);
    if (knob || /^\.(?:seg|segmented|switch|toggle)$/.test(selector)) add('own-control', at, selector);
  }
  return found;
}

/** @param {Record<string, string>} files file name to source */
export function checkDesign(files) {
  return Object.entries(files).flatMap(([file, source]) => checkFile(file, source));
}

/** How many of each rule each file has: { rule: { file: count } }, sorted, ready to write as a baseline. */
export function countDesign(found) {
  const out = {};
  for (const rule of Object.keys(RULES)) {
    const files = {};
    for (const f of found.filter((x) => x.rule === rule).sort((a, b) => a.file.localeCompare(b.file))) files[f.file] = (files[f.file] ?? 0) + 1;
    if (Object.keys(files).length) out[rule] = files;
  }
  return out;
}

/**
 * What goes past the baseline: old places are let be, new ones are not. When a file has more of
 * something than its baseline, all of its places are listed, since text can't tell which is the new one.
 */
export function overBaseline(found, baseline = {}) {
  const now = countDesign(found);
  return found.filter((f) => now[f.rule][f.file] > (baseline[f.rule]?.[f.file] ?? 0));
}

/** One readable line for each finding, with what to do instead. */
export function explainDesign(found) {
  return found.map((f) => `${f.file}:${f.line} [${f.rule}] ${f.text}\n    ${RULES[f.rule]}`);
}
