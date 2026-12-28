/**
 * Every drawing with its name and its look, and an example of every recipe, ready to copy into data/objects.
 * Open it with `npm run drawings`. It paints with the game's own code, so it shows exactly what players see.
 */
import { resolveArt, setGeo, setGlyphs, type ArtRef } from '../../src/art';
import { hang } from '../../src/art/gallery';
import { lookOf, setLooks } from '../../src/art/looks';
import glyphs from '../../src/art/glyphs.json';
import geo from '../../src/generated/geo.json';
import looks from '../../src/generated/looks.json';
import objects from '../../src/generated/objects.json';
import type { GameObject } from '../../src/engine/types';

setGlyphs(glyphs as never);
setGeo(geo as never);
setLooks(looks as never);

const main = document.querySelector('main')!;
const cards: [HTMLElement, string][] = [];
const waiting: (() => void)[] = [];

function section(title: string, text: string): (ref: ArtRef, id: string, code: string, note: string, look: Parameters<typeof lookOf>[0]) => void {
  const [h, p, list] = ['h2', 'p', 'ul'].map((tag) => document.createElement(tag));
  h.textContent = title;
  p.textContent = text;
  main.append(h, p, list);
  return (ref, id, code, note, look) => {
    const li = document.createElement('li');
    const canvas = document.createElement('canvas');
    const [name, small] = ['code', 'small'].map((tag) => document.createElement(tag));
    name.textContent = code;
    small.textContent = note;
    li.append(canvas, name, small);
    list.append(li);
    cards.push([li, `${code} ${note}`.toLowerCase()]);
    waiting.push(() => hang(canvas, { art: resolveArt(ref, id), look: lookOf(look) }));
  };
}

const all = objects as unknown as GameObject[];
const drawing = section('Drawings', 'Use the name as "art". Names with a colon measure a part of the drawing, for example the shoulder height.');
for (const name of Object.keys(glyphs).sort()) {
  const user = all.find((o) => typeof o.art === 'string' && o.art.split(':')[0] === name);
  const spans = Object.keys((glyphs as unknown as Record<string, { ms?: object }>)[name].ms ?? {}).map((span) => `"${name}:${span}"`);
  drawing(name, name, `"${name}"`, spans.join(' '), user ?? { art: name });
}
const recipe = section('Recipes', 'One example of each. Copy it and change the numbers to the proportions of your object.');
const seen = new Set<string>();
for (const o of all) {
  if (typeof o.art === 'string' || o.art.k === 'geo') continue;
  const kind = [o.art.k, o.art.style, o.art.type, o.art.model].join(' ');
  if (seen.has(kind)) continue;
  seen.add(kind);
  recipe(o.art, o.id, JSON.stringify(o.art), o.name, o);
}
for (const start of waiting) start();

document.querySelector('input')!.addEventListener('input', (e) => {
  const q = (e.target as HTMLInputElement).value.toLowerCase();
  for (const [li, text] of cards) li.hidden = !text.includes(q);
});
