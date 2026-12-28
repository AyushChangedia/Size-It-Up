// Writes drawings.html: every silhouette with its name and an example of every drawing recipe, ready to copy into data/objects.
// Run it with `npm run drawings`, then open the file in a browser.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

// Vite turns the game's own TypeScript into something Node can run, so the sheet shows exactly what players see.
const vite = await createServer({ root, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { resolveArt, setGlyphs } = await vite.ssrLoadModule('/src/art/index.ts');
const { ArtSvg } = await vite.ssrLoadModule('/src/art/ArtSvg.tsx');
const glyphs = read('src/art/glyphs.json');
setGlyphs(glyphs);

let n = 0;
const safe = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const card = (ref, id, code, note) => {
  const svg = renderToStaticMarkup(createElement(ArtSvg, { art: resolveArt(ref, id), ink: '#e6ff2b', paper: '#141618' }), { identifierPrefix: `d${n++}` });
  return `<li><div>${svg}</div><code>${safe(code)}</code>${note ? `<small>${safe(note)}</small>` : ''}</li>`;
};

const silhouettes = Object.keys(glyphs).sort().map((name) => {
  const spans = Object.keys(glyphs[name].ms ?? {}).map((span) => `"${name}:${span}"`);
  return card(name, name, `"${name}"`, spans.join(' '));
});
const recipes = new Map();
for (const o of read('src/generated/objects.json')) {
  if (typeof o.art === 'string' || o.art.k === 'geo') continue;
  const kind = `${o.art.k} ${o.art.style ?? o.art.type ?? ''}`;
  if (!recipes.has(kind)) recipes.set(kind, card(o.art, o.id, JSON.stringify(o.art), o.name));
}
await vite.close();

const section = (title, text, cards) => `<h2>${title}</h2><p>${text}</p><ul>${cards.join('')}</ul>`;
fs.writeFileSync(path.join(root, 'drawings.html'), `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Drawings</title>
<style>
  body { margin: 0; padding: 24px; background: #0d0f10; color: #f1f3ee; font: 15px/1.5 system-ui, sans-serif }
  input { position: sticky; top: 12px; z-index: 1; width: min(420px, 100%); box-sizing: border-box; padding: 10px 14px; border: 1px solid #2c3136; border-radius: 10px; background: #141618; color: inherit; font: inherit }
  h2 { margin: 32px 0 0 }
  p { margin: 4px 0 16px; color: #9aa19b }
  ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none }
  li { padding: 14px; border-radius: 12px; background: #141618; content-visibility: auto; contain-intrinsic-size: 190px }
  li[hidden] { display: none }
  div { height: 110px; display: grid; place-items: center }
  svg { max-width: 100%; max-height: 110px; width: 100%; height: 110px }
  code, small { display: block; margin-top: 8px; overflow-wrap: anywhere; font-size: 12px }
  small { color: #9aa19b }
</style>
<input type="search" placeholder="Search by name" aria-label="Search by name">
${section('Silhouettes', 'Use the name as <code style="display:inline">"art"</code>. Names with a colon measure a part of the drawing, for example the shoulder height.', silhouettes)}
${section('Recipes', 'One example of each. Copy it and change the numbers to the proportions of your object.', [...recipes.values()])}
<script>
  const cards = [...document.querySelectorAll('li')].map((li) => [li, li.textContent.toLowerCase()]);
  document.querySelector('input').addEventListener('input', (e) => { const q = e.target.value.toLowerCase(); for (const [li, text] of cards) li.hidden = !text.includes(q); });
</script>
</html>
`);
console.log(`drawings.html: ${silhouettes.length} silhouettes, ${recipes.size} recipes`);
