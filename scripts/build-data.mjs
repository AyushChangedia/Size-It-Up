// Merges the hand-written data files, checks every entry and writes what the game loads.
//   data/objects/*.json  → src/generated/objects.json  (with sizes in metres and masses in kilograms)
//   data/geo/*.json      → src/generated/geo.json      (outlines of places with their climate zones, or the sea around scattered islands)
//   data/looks.json      → src/generated/looks.json    (colours and materials)
//   sources, concepts, surprises → src/generated/extra.json
// Run with `npm run data`; dev, build and test run it on their own.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seaAround } from './geo/water.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const problems = [];
const bad = (where, what) => problems.push(`${where}: ${what}`);

// Units and categories have one home, the game engine. These two tables are read from it.
const table = (file, name) => {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  const body = text.match(new RegExp(`export const ${name}[^=]*= \\{([\\s\\S]*?)\\};`))?.[1];
  if (!body) throw new Error(`${name} not found in ${file}`);
  const AU = 149_597_870_700;
  const LIGHT_YEAR = 9_460_730_472_580_800;
  return new Function('AU', 'LIGHT_YEAR', `return {${body}}`)(AU, LIGHT_YEAR);
};
const TO_METERS = table('src/engine/units.ts', 'TO_METERS');
const TO_KG = table('src/engine/units.ts', 'TO_KG');
const CATEGORIES = [...fs.readFileSync(path.join(root, 'src/engine/modes.ts'), 'utf8').matchAll(/\{ id: '(\w+)', name: '[^']+', hint:/g)].map((m) => m[1]);
const DIMENSIONS = new Set(['length', 'height', 'width', 'diameter', 'depth', 'wingspan']);

const drawings = read('src/art/glyphs.json');
const glyphs = new Set(Object.keys(drawings));
const builders = new Set(['geo']);
for (const f of fs.readdirSync(path.join(root, 'src/art/builders'))) for (const m of fs.readFileSync(path.join(root, 'src/art/builders', f), 'utf8').matchAll(/export (?:function|const) (\w+)/g)) builders.add(m[1]);

const geo = read('data/geo/outlines.json');
for (const [id, zones] of Object.entries(read('data/geo/climate.json'))) {
  if (!geo[id]) bad(`climate.json "${id}"`, 'there is no such outline');
  else geo[id] = [...geo[id].slice(0, 3), geo[id][3] ?? null, geo[id][4] ?? null, zones];
}
// Scattered islands get the sea around them. Climate zones reach across the coast, so these places go without.
for (const [id, o] of Object.entries(geo)) {
  const sea = seaAround(o);
  if (sea) geo[id] = [...o.slice(0, 3), o[3] ?? null, o[4] ?? null, null, sea];
}
const looks = read('data/looks.json');
const sources = read('data/sources.json');
const sourceIds = new Set(sources.map((s) => s.id));

/** Same short code as src/engine/history.ts: two ids must never share one. */
const code = (id) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
};
const clean = (x) => Number(x.toPrecision(12));

const objects = [];
const ids = new Map();
const names = new Map();
const codes = new Map();
const order = (f) => CATEGORIES.indexOf(f.replace('.json', ''));
for (const file of fs.readdirSync(path.join(root, 'data/objects')).filter((f) => f.endsWith('.json')).sort((a, b) => order(a) - order(b))) {
  for (const o of read(`data/objects/${file}`)) {
    const at = `${file} "${o.id}"`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(o.id ?? '')) bad(at, 'the id may only use a-z, 0-9 and single hyphens');
    if (ids.has(o.id)) bad(at, `the id is already used in ${ids.get(o.id)}`);
    ids.set(o.id, file);
    const name = (o.name ?? '').toLowerCase();
    if (!name) bad(at, 'has no name');
    if (names.has(name)) bad(at, `the name "${o.name}" is already used by "${names.get(name)}"`);
    names.set(name, o.id);
    const c = code(o.id);
    if (codes.has(c)) bad(at, `its history code collides with "${codes.get(c)}"; choose another id`);
    codes.set(c, o.id);
    if (!CATEGORIES.includes(o.category)) bad(at, `unknown category "${o.category}"`);
    if (!o.group) bad(at, 'has no group');
    if (!DIMENSIONS.has(o.dimension)) bad(at, `unknown dimension "${o.dimension}"`);
    if (!(o.value > 0)) bad(at, 'needs a value above zero');
    if (!(o.unit in TO_METERS)) bad(at, `unknown unit "${o.unit}"`);
    if (!o.measured) bad(at, 'does not say what was measured');
    if (typeof o.approx !== 'boolean') bad(at, 'needs approx: true or false');
    if (o.range && !(o.range[0] <= o.value && o.value <= o.range[1] && o.range[0] < o.range[1])) bad(at, `the range ${o.range} does not contain ${o.value}`);
    if (!o.description || o.description.length > 170) bad(at, 'needs a description of up to 170 characters');
    if (!Array.isArray(o.source) || !o.source.length) bad(at, 'has no source');
    for (const s of o.source ?? []) if (!sourceIds.has(s)) bad(at, `unknown source "${s}"`);
    if (![1, 2, 3].includes(o.familiarity)) bad(at, 'familiarity must be 1, 2 or 3');
    if (typeof o.art === 'string') {
      if (!glyphs.has(o.art.split(':')[0])) bad(at, `unknown drawing "${o.art}"`);
    } else if (!builders.has(o.art?.k)) bad(at, `unknown drawing recipe "${o.art?.k}"`);
    else if (o.art.k === 'geo' && !(o.art.id in geo)) bad(at, `no outline "${o.art.id}" in data/geo`);
    if (o.mass && !(o.mass.unit in TO_KG && o.mass.value > 0)) bad(at, `unusable mass ${JSON.stringify(o.mass)}`);
    objects.push({ ...o, meters: clean(o.value * (TO_METERS[o.unit] ?? NaN)), ...(o.mass ? { kg: clean(o.mass.value * (TO_KG[o.mass.unit] ?? NaN)) } : {}) });
  }
}

const concepts = read('data/concepts.json');
const conceptIds = new Set();
for (const c of concepts) {
  const at = `concepts.json "${c.id}"`;
  if (conceptIds.has(c.id)) bad(at, 'the id is used twice');
  conceptIds.add(c.id);
  if (!c.name || !c.question || !c.explanation) bad(at, 'needs a name, a question and an explanation');
  if (!Array.isArray(c.options) || c.options.length !== 4 || new Set(c.options).size !== 4) bad(at, 'needs four different options');
  if (!(Number.isInteger(c.answer) && c.answer >= 0 && c.answer < 4)) bad(at, 'the answer must be 0, 1, 2 or 3');
  if (!c.source?.length) bad(at, 'has no source');
  for (const s of c.source ?? []) if (!sourceIds.has(s)) bad(at, `unknown source "${s}"`);
}
const surprises = read('data/surprises.json');
const pairs = new Set();
for (const s of surprises) {
  const at = `surprises.json "${s.a}" and "${s.b}"`;
  for (const id of [s.a, s.b]) if (!ids.has(id)) bad(at, `there is no object "${id}"`);
  const key = [s.a, s.b].sort().join('|');
  if (pairs.has(key)) bad(at, 'the pair is listed twice');
  pairs.add(key);
  if (!s.why) bad(at, 'does not say why it is surprising');
}

const groups = new Set(objects.map((o) => `${o.category}/${o.group}`));
for (const c of CATEGORIES) if (!looks.categories[c]) bad('looks.json', `the category "${c}" has no look`);
for (const g of Object.keys(looks.groups)) if (!groups.has(g)) bad('looks.json', `there is no group "${g}"`);
for (const d of Object.keys(looks.drawings)) if (!glyphs.has(d)) bad('looks.json', `there is no drawing "${d}"`);
for (const r of Object.keys(looks.recipes)) if (!builders.has(r.split(':')[0])) bad('looks.json', `there is no recipe "${r}"`);

if (problems.length) {
  console.error(`${problems.length} problem${problems.length > 1 ? 's' : ''} in the data:\n  ${problems.slice(0, 60).join('\n  ')}`);
  process.exit(1);
}

const out = path.join(root, 'src/generated');
fs.mkdirSync(out, { recursive: true });
const write = (name, value) => {
  const text = JSON.stringify(value);
  const file = path.join(out, name);
  // Unchanged files are left alone so the dev server does not reload for nothing.
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text);
};
const count = Object.fromEntries(CATEGORIES.map((c) => [c, objects.filter((o) => o.category === c).length]));
write('objects.json', objects);
write('geo.json', geo);
// The library holds more drawings than the objects use; only the used ones are downloaded by players.
const drawn = new Set([...objects, ...concepts].filter((o) => typeof o.art === 'string').map((o) => o.art.split(':')[0]));
const used = (all) => Object.fromEntries(Object.entries(all).filter(([name]) => drawn.has(name)));
write('glyphs.json', used(drawings));
write('looks.json', { ...looks, drawings: used(looks.drawings) });
write('extra.json', { sources, concepts, surprises });
write('counts.json', { total: objects.length, concepts: concepts.length, categories: count });
console.log(`${objects.length} objects, ${concepts.length} trick questions, ${surprises.length} hand-picked pairs, ${sources.length} sources`);
