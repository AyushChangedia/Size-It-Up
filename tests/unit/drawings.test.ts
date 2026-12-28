import { beforeAll, describe, expect, it } from 'vitest';
import { bbox, parsePath } from '../../scripts/art/path.mjs';
import { measuredSpan, resolveArt, type Art } from '../../src/art';
import authored from '../../src/art/glyphs.json';
import { loadData } from '../../src/data/load';
import type { Dataset, GameObject } from '../../src/engine/types';

let data: Dataset;
beforeAll(async () => {
  data = await loadData();
});

type Box = [left: number, top: number, right: number, bottom: number];
const boxes = new Map<Art, Box>();
/** Outline of everything that is really painted: glows and faint veils do not count, except for galaxies, which have no hard edge. */
function ink(art: Art, faintest = 0.15): Box {
  let box = boxes.get(art);
  if (box) return box;
  box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const s of art.s) {
    if (s[0] !== 'p' && s[0] !== 's') continue;
    if (s[0] === 'p' && ((s[3] as number | undefined) ?? 1) <= faintest) continue;
    const half = s[0] === 's' ? (s[2] as number) / 2 : 0;
    const [x0, y0, x1, y1] = bbox(parsePath(s[1] as string)) as Box;
    box = [Math.min(box[0], x0 - half), Math.min(box[1], y0 - half), Math.max(box[2], x1 + half), Math.max(box[3], y1 + half)];
  }
  boxes.set(art, box);
  return box;
}
const isGalaxy = (o: GameObject): boolean => typeof o.art !== 'string' && o.art.k === 'galaxy';
const inkOf = (o: GameObject): Box => ink(resolveArt(o.art, o.id), isGalaxy(o) ? 0.05 : undefined);
const percent = (v: number): string => `${(v * 100).toFixed(1)} %`;

describe('true size', () => {
  it('means that the drawing fills the stretch its number describes', () => {
    const wrong = data.objects.flatMap((o) => {
      const art = resolveArt(o.art, o.id);
      const [axis, from, to] = measuredSpan(art, o.art, o.dimension);
      if (from !== 0 || to !== 1) return [];
      const [x0, y0, x1, y1] = inkOf(o);
      const off = (axis === 'x' ? (x1 - x0) / art.w : (y1 - y0) / art.h) - 1;
      return Math.abs(off) > (isGalaxy(o) ? 0.03 : 0.01) ? [`${o.id}: ${percent(off)}`] : [];
    });
    expect(wrong).toEqual([]);
  });

  it('holds for a part, too: every measured stretch lies inside the drawing', () => {
    const wrong = data.objects.flatMap((o) => {
      const art = resolveArt(o.art, o.id);
      const [axis, from, to, curve] = measuredSpan(art, o.art, o.dimension);
      if (curve) return [];
      const [x0, y0, x1, y1] = inkOf(o);
      const [a, b] = axis === 'x' ? [x0 / art.w, x1 / art.w] : [y0 / art.h, y1 / art.h];
      const allowed = isGalaxy(o) ? 0.02 : 0.01 * (to - from);
      return from < a - allowed || to > b + allowed ? [`${o.id}: ${percent(from)}–${percent(to)} of ${percent(a)}–${percent(b)}`] : [];
    });
    expect(wrong).toEqual([]);
  });

  it('follows the curve of a claw or a tusk that is measured along it', () => {
    const curved = data.objects.flatMap((o) => {
      const art = resolveArt(o.art, o.id);
      const [axis, from, to, curve] = measuredSpan(art, o.art, o.dimension);
      return curve ? [{ o, art, axis, stretch: to - from, curve }] : [];
    });
    expect(curved.map(({ o }) => o.id)).toEqual(expect.arrayContaining(['woolly-mammoths-tusk', 'african-elephants-tusk', 'velociraptors-sickle-claw']));
    for (const { o, art, axis, stretch, curve } of curved) {
      expect(o.measured, `${o.id} says so`).toMatch(/along the /i);
      const length = curve.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot((x - curve[i][0]) * art.w, (y - curve[i][1]) * art.h), 0) / (axis === 'x' ? art.w : art.h);
      expect(length / stretch, `${o.id} is as long as its curve`).toBeCloseTo(1, 2);
      const [x0, y0, x1, y1] = inkOf(o);
      for (const [x, y] of curve) expect(x * art.w >= x0 - 12 && x * art.w <= x1 + 12 && y * art.h >= y0 - 12 && y * art.h <= y1 + 12, `${o.id}: the curve lies on the drawing`).toBe(true);
    }
  });

  it('is not spoilt by parts that stick out of the picture', () => {
    const wrong = data.objects.flatMap((o) => {
      const art = resolveArt(o.art, o.id);
      const [x0, y0, x1, y1] = inkOf(o);
      const out = Math.max(-x0, -y0, x1 - art.w, y1 - art.h) / Math.max(art.w, art.h);
      return out > 0.012 ? [`${o.id}: ${percent(out)}`] : [];
    });
    expect(wrong).toEqual([]);
  });
});

describe('the drawings', () => {
  it('are all in use', () => {
    const names = Object.keys(authored);
    const used = new Set(data.objects.flatMap((o) => (typeof o.art === 'string' ? [o.art.split(':')[0]] : [])));
    expect(names.filter((n) => !used.has(n))).toEqual([]);
    expect(names.length).toBeGreaterThan(900);
  });

  it('are never too thin to be seen on a phone, not even a thread', () => {
    const thin = data.objects.flatMap((o) => {
      const { w, h, s } = resolveArt(o.art, o.id);
      const long = Math.max(w, h);
      const strokes = s.map((one) => (one[0] === 's' ? (one[2] as number) : 0));
      const solid = s.some((one) => one[0] !== 's' && one[0] !== 'k') ? Math.min(w, h) : Math.max(0, ...strokes);
      return solid < long * 0.0049 ? [`${o.id}: ${((solid / long) * 100).toFixed(2)}%`] : [];
    });
    expect(thin).toEqual([]);
  });

  it('come out the same every time', () => {
    // Craters, stars and leaves are scattered at random, but from the name of the object.
    for (const id of ['the-moon', 'milky-way', 'mount-everest', 'coronavirus', 'english-oak']) {
      const o = data.byId.get(id);
      if (!o || typeof o.art === 'string') continue;
      const twin = { ...o.art, fresh: 1 };
      expect(resolveArt(twin, id).s, id).toEqual(resolveArt(o.art, id).s);
    }
  });
});
