// Builds src/art/glyphs.json from openly licensed icon sets plus our own drawings.
//
// Icon sets are only needed when you re-run this script, not to build the game:
//   npm i --no-save @iconify/json
//   ICON_SETS=node_modules/@iconify/json/json node scripts/art/extract-glyphs.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bbox, mul, parsePath, rotate, toCompact, transform } from './path.mjs';
import { drawings } from './drawings.mjs';
import { landmarks } from './landmarks.mjs';
import { things } from './things.mjs';
import { household } from './household.mjs';
import { people } from './people.mjs';
import { wild } from './wild.mjs';
import { wildlife } from './wildlife.mjs';
import { marvels } from './marvels.mjs';
import { bridges } from './bridges.mjs';
import { creatures } from './creatures.mjs';
import { critters } from './critters.mjs';
import { fauna } from './fauna.mjs';
import { flora } from './flora.mjs';
import { places } from './places.mjs';
import { products } from './products.mjs';
import { aircraft } from './aircraft.mjs';
import { trees } from './trees.mjs';
import { mammals } from './mammals.mjs';
import { winged } from './winged.mjs';
import { music } from './music.mjs';
import { goods } from './goods.mjs';
import { sights } from './sights.mjs';
import { growth } from './growth.mjs';
import { beasts } from './beasts.mjs';
import { hunters } from './hunters.mjs';
import { hides } from './hides.mjs';
import { deep } from './deep.mjs';
import { insects } from './insects.mjs';
import { bugs } from './bugs.mjs';
import { armour } from './armour.mjs';
import { slippery } from './slippery.mjs';
import { saurians } from './saurians.mjs';
import { titans } from './titans.mjs';
import { pterosaurs } from './pterosaurs.mjs';
import { crocs } from './crocs.mjs';
import { seadragons } from './seadragons.mjs';
import { hoofedOnes } from './hoofed.mjs';
import { pawedOnes } from './pawed.mjs';
import { crouchedOnes } from './crouched.mjs';
import { stoutOnes } from './stout.mjs';
import { climbers } from './climbers.mjs';
import { flies } from './flies.mjs';
import { skinwings } from './skinwings.mjs';
import { oldshells } from './oldshells.mjs';
import { trunkedOnes } from './trunked.mjs';
import { marsupials } from './marsupials.mjs';
import { remains } from './remains.mjs';
import { crawlers } from './crawlers.mjs';
import { drifters } from './drifters.mjs';
import { shores } from './shores.mjs';
import { pantry } from './pantry.mjs';
import { closeups } from './closeups.mjs';
import { worthies } from './worthies.mjs';
import { primates } from './primates.mjs';
import { furry } from './furry.mjs';
import { waterside } from './waterside.mjs';
import { skyscrapers } from './skyscrapers.mjs';
import { spans } from './spans.mjs';
import { names } from './names.mjs';
import { namePieces } from './pieces.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const setsDir = process.env.ICON_SETS || path.join(here, '../../node_modules/@iconify/json/json');
const map = JSON.parse(fs.readFileSync(path.join(here, 'glyph-map.json'), 'utf8'));
const SIZE = 1000;

const cache = {};
const loadSet = (s) => (cache[s] ??= JSON.parse(fs.readFileSync(path.join(setsDir, `${s}.json`), 'utf8')));

const attr = (tag, name) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];

function shapesFromBody(body) {
  const shapes = [];
  const stack = [{ m: [1, 0, 0, 1, 0, 0], rule: undefined, fill: undefined, opacity: 1, stroke: undefined, sw: undefined }];
  for (const m of body.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    const [, close, tag, attrs, self] = m;
    if (close) {
      if (tag === 'g') stack.pop();
      continue;
    }
    const top = stack[stack.length - 1];
    const cur = { ...top };
    const tf = attr(attrs, 'transform');
    if (tf) {
      for (const t of tf.matchAll(/(\w+)\(([^)]*)\)/g)) {
        const v = t[2].split(/[\s,]+/).map(Number);
        let k = [1, 0, 0, 1, 0, 0];
        if (t[1] === 'translate') k = [1, 0, 0, 1, v[0], v[1] || 0];
        else if (t[1] === 'scale') k = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
        else if (t[1] === 'matrix') k = v;
        else if (t[1] === 'rotate') k = v.length > 1 ? mul(mul([1, 0, 0, 1, v[1], v[2]], rotate(v[0])), [1, 0, 0, 1, -v[1], -v[2]]) : rotate(v[0]);
        cur.m = mul(cur.m, k);
      }
    }
    for (const [k, n] of [['fill', 'fill'], ['rule', 'fill-rule'], ['stroke', 'stroke'], ['sw', 'stroke-width']]) {
      const v = attr(attrs, n);
      if (v !== undefined) cur[k] = v;
    }
    const op = attr(attrs, 'opacity') ?? attr(attrs, 'fill-opacity');
    if (op !== undefined) cur.opacity *= Number(op);
    if (tag === 'g') {
      if (!self) stack.push(cur);
      continue;
    }
    let d;
    const N = (k) => Number(attr(attrs, k) || 0);
    if (tag === 'path') d = attr(attrs, 'd');
    else if (tag === 'circle' || tag === 'ellipse') {
      const rx = tag === 'circle' ? N('r') : N('rx');
      const ry = tag === 'circle' ? N('r') : N('ry');
      d = `M${N('cx') - rx} ${N('cy')}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
    } else if (tag === 'rect') {
      const x = N('x'), y = N('y'), w = N('width'), h = N('height');
      const r = Math.min(N('rx') || N('ry'), w / 2, h / 2);
      d = r
        ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
        : `M${x} ${y}h${w}v${h}h${-w}z`;
    } else if (tag === 'polygon') d = `M${attr(attrs, 'points')}z`;
    if (!d) continue;
    const segs = transform(parsePath(d), cur.m);
    const isStroke = cur.stroke && cur.stroke !== 'none' && (cur.fill === 'none' || cur.fill === undefined);
    shapes.push({ segs, rule: cur.rule === 'evenodd' ? 'e' : undefined, stroke: isStroke ? Number(cur.sw || 1) : undefined, a: cur.opacity });
  }
  return shapes;
}

/** Solid strokes that follow each other and look the same become one: hundreds of bristles are then a single piece. */
function merged(list) {
  const out = [];
  for (const s of list) {
    const last = out.at(-1);
    const [kind, , ...how] = s;
    const solid = kind === 'k' || (kind === 's' && (s[3] ?? 1) === 1);
    if (solid && last?.[0] === kind && String(last.slice(2)) === String(how)) last[1] += s[1];
    else out.push([...s]);
  }
  return out;
}

/** Rotate / flip / crop / scale so that the longest side is SIZE units. */
function normalise(shapes, opt) {
  let m = [1, 0, 0, 1, 0, 0];
  if (opt.rot) m = mul(rotate(opt.rot), m);
  if (opt.flip) m = mul([-1, 0, 0, 1, 0, 0], m);
  if (opt.flipY) m = mul([1, 0, 0, -1, 0, 0], m);
  let list = shapes.map((s) => ({ ...s, segs: transform(s.segs, m) }));
  if (opt.only) list = list.filter((_, i) => opt.only.includes(i));
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const s of list) {
    if (s.kind === 'k' || s.kind === 'c' || s.kind === 'g') continue; // cut marks and stains never extend the silhouette
    const q = bbox(s.segs);
    const pad = (s.stroke || 0) / 2;
    b = [Math.min(b[0], q[0] - pad), Math.min(b[1], q[1] - pad), Math.max(b[2], q[2] + pad), Math.max(b[3], q[3] + pad)];
  }
  const w = b[2] - b[0];
  const h = b[3] - b[1];
  const k = SIZE / Math.max(w, h);
  return {
    w: Math.round(w * k),
    h: Math.round(h * k),
    k,
    b,
    s: list.map((s) => {
      if (s.kind === 'g') {
        const [x0, y0, x1, y1] = bbox(transform(s.segs, [k, 0, 0, k, -b[0] * k, -b[1] * k])).map(Math.round);
        return ['g', Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), Math.max(1, Math.round((x1 - x0) / 2)), s.alpha, s.tone, Math.max(1, Math.round((y1 - y0) / 2))];
      }
      const d = toCompact(transform(s.segs, [k, 0, 0, k, -b[0] * k, -b[1] * k]));
      if (s.kind === 'c') return ['c', d, ...(s.tone ? [s.alpha ?? 1, s.tone] : [])];
      if (s.kind === 'k') return ['k', d, +(s.stroke * k).toFixed(1), ...(s.tone ? [s.tone] : [])];
      if (s.stroke) return ['s', d, +(s.stroke * k).toFixed(1), ...(s.tone ? [s.alpha ?? 1, s.tone] : s.alpha ? [s.alpha] : [])];
      if (s.tone) return ['p', d, s.rule ?? '', s.alpha ?? 1, s.tone];
      return s.alpha ? ['p', d, '', s.alpha] : s.rule ? ['p', d, 'e'] : ['p', d];
    }),
  };
}

const out = {};
const problems = [];
for (const [id, spec] of Object.entries(map)) {
  if (id.startsWith('//')) continue;
  const [set, name, opt = {}] = spec;
  const S = loadSet(set);
  let icon = S.icons[name];
  if (!icon && S.aliases?.[name]) icon = S.icons[S.aliases[name].parent];
  if (!icon) {
    problems.push(`${id}: ${set}:${name} not found`);
    continue;
  }
  let shapes = shapesFromBody(icon.body);
  if (opt.sub) {
    // keep only some sub-paths (used to drop detached decoration such as steam)
    shapes = shapes.map((s) => {
      const parts = [];
      for (const seg of s.segs) {
        if (seg[0] === 'M') parts.push([]);
        parts[parts.length - 1].push(seg);
      }
      return { ...s, segs: parts.filter((_, i) => (opt.sub[0] < 0 ? !opt.sub.includes(-i - 1) : opt.sub.includes(i))).flat() };
    });
  }
  const g = normalise(shapes, opt);
  const rec = { w: g.w, h: g.h, s: g.s, by: set };
  if (opt.m) rec.m = opt.m; // measured span: [axis, from, to] as fractions of the box
  if (opt.sym) rec.y = 1; // symmetric: never mirrored
  out[id] = rec;
}
for (const [id, dr] of [drawings, landmarks, bridges, things, household, people, wild, wildlife, marvels, products, aircraft, creatures, critters, fauna, flora, trees, places, mammals, winged, music, goods, sights, growth, beasts, hunters, hides, deep, insects, bugs, armour, slippery, saurians, titans, pterosaurs, crocs, seadragons, hoofedOnes, pawedOnes, stoutOnes, crouchedOnes, climbers, flies, skinwings, oldshells, trunkedOnes, marsupials, remains, crawlers, drifters, shores, pantry, worthies, primates, furry, waterside, skyscrapers, closeups].flatMap(Object.entries)) {
  const g = normalise(dr.shapes.flat(4), dr);
  const rec = { w: g.w, h: g.h, s: g.s, by: 'own' };
  if (dr.m) rec.m = dr.m;
  if (dr.ms) rec.ms = dr.ms;
  // `at` gives the measured stretches in the units of the drawing itself: ['x', from, to], or ['along', points] for what is measured along a curve.
  if (dr.at) {
    const share = (v, i) => +((v - g.b[i]) / (g.b[i + 2] - g.b[i])).toFixed(4);
    rec.ms = Object.fromEntries(Object.entries(dr.at).map(([name, [axis, from, to]]) => {
      if (axis === 'along') return [name, ['x', 0, +(from.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - from[i][0], y - from[i][1]), 0) / (g.b[2] - g.b[0])).toFixed(4), from.map(([x, y]) => [share(x, 0), share(y, 1)])]];
      const i = axis === 'x' ? 0 : 1;
      return [name, [axis, share(from, i), share(to, i)]];
    }));
  }
  if (dr.sym) rec.y = 1;
  if (out[id]) problems.push(`${id}: defined twice`);
  out[id] = rec;
}
for (const [id, ms] of Object.entries(spans)) {
  if (out[id]) out[id].ms = ms;
  else problems.push(`span for unknown glyph ${id}`);
}
for (const [id, text] of Object.entries(names)) {
  if (!out[id]) { problems.push(`names for unknown glyph ${id}`); continue; }
  try { out[id] = namePieces(out[id], text); } catch (e) { problems.push(`${id}: ${e.message}`); }
}
for (const one of Object.values(out)) one.s = merged(one.s);
const file = path.join(here, '../../src/art/glyphs.json');
const broken = Object.keys(out).filter((name) => /NaN|undefined|Infinity/.test(JSON.stringify(out[name]))); if (broken.length) throw new Error(`Broken paths in ${broken.join(', ')}`);
fs.writeFileSync(file, `{\n${Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(`${Object.keys(out).length} glyphs, ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
if (problems.length) console.log('Problems:\n' + problems.join('\n'));
