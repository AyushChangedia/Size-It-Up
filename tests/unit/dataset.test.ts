import { beforeAll, describe, expect, it } from 'vitest';
import { hasArt, measuredSpan, resolveArt } from '../../src/art';
import { loadData } from '../../src/data/load';
import { extent } from '../../src/engine/camera';
import { CATEGORIES } from '../../src/engine/modes';
import type { Dataset, GameObject } from '../../src/engine/types';
import { TO_KG, TO_METERS } from '../../src/engine/units';

let data: Dataset;
beforeAll(async () => {
  data = await loadData();
});
const get = (id: string): GameObject => {
  const o = data.byId.get(id);
  if (!o) throw new Error(`no object "${id}"`);
  return o;
};
const each = (check: (o: GameObject) => string | false | undefined): string[] => data.objects.flatMap((o) => { const p = check(o); return p ? [`${o.id}: ${p}`] : []; });

describe('the collection', () => {
  it('holds thousands of different things in twelve categories', () => {
    expect(data.objects.length).toBeGreaterThan(3000);
    expect(new Set(data.objects.map((o) => o.id)).size).toBe(data.objects.length);
    expect(new Set(data.objects.map((o) => o.name.toLowerCase())).size).toBe(data.objects.length);
    for (const c of CATEGORIES) expect(data.objects.filter((o) => o.category === c.id).length, c.name).toBeGreaterThanOrEqual(70);
  });

  it('converts every size and mass from its published figure', () => {
    expect(each((o) => Math.abs(o.meters / (o.value * TO_METERS[o.unit]) - 1) > 1e-9 && 'wrong size in metres')).toEqual([]);
    expect(each((o) => o.mass && Math.abs((o.kg ?? 0) / (o.mass.value * TO_KG[o.mass.unit]) - 1) > 1e-9 && 'wrong mass')).toEqual([]);
  });

  it('spans everything from an atomic nucleus to the observable universe', () => {
    const sizes = data.objects.map((o) => o.meters);
    expect(Math.min(...sizes)).toBeLessThan(1e-14);
    expect(Math.max(...sizes)).toBeGreaterThan(8e26);
  });

  it('names a source, a measurement and a fact for everything', () => {
    expect(each((o) => (!o.source.every((s) => data.sources.has(s)) || !o.source.length) && 'source')).toEqual([]);
    expect(each((o) => (!o.measured || !/[.!?"”)]$/.test(o.description)) && 'text')).toEqual([]);
  });

  it('keeps descriptions unique', () => {
    const seen = new Map<string, string>();
    const twice = each((o) => { const other = seen.get(o.description); seen.set(o.description, o.id); return other && `same text as ${other}`; });
    expect(twice).toEqual([]);
  });

  it('marks varying sizes as approximate', () => {
    expect(each((o) => o.range && !o.approx && 'has a range but is not marked as approximate')).toEqual([]);
  });
});

describe('drawings', () => {
  it('exist for everything and have a sane shape', () => {
    const problems = each((o) => {
      if (!hasArt(o.art)) return 'no drawing';
      const art = resolveArt(o.art, o.id);
      if (!(art.w > 0 && art.h > 0) || !art.s.length) return 'empty drawing';
      const [axis, a, b, curve] = measuredSpan(art, o.art, o.dimension);
      if (axis !== 'x' && axis !== 'y') return 'no axis';
      if (!(a >= -0.02 && (b <= 1.02 || curve) && b - a > 0.02)) return `span ${a}–${b}`; // along a curve it can be longer than the drawing is wide
      const { w, h } = extent({ art, span: [axis, a, b] }, o.meters);
      if (!(w > 0 && h > 0 && Number.isFinite(w / h))) return 'no extent';
      if (JSON.stringify(art.s).match(/NaN|undefined|Infinity/)) return 'broken path';
      return undefined;
    });
    expect(problems).toEqual([]);
  });
  it('are measured along the right axis', () => {
    // Heights and depths are vertical unless the drawing says otherwise (a lying glyph names its own span).
    const odd = each((o) => {
      const [axis] = measuredSpan(resolveArt(o.art, o.id), o.art, o.dimension);
      return (o.dimension === 'height' || o.dimension === 'depth') && axis !== 'y' && `${o.dimension} along ${axis}`;
    });
    expect(odd).toEqual([]);
  });
});

/** Well-known figures, typed in independently of the data files. */
describe('spot checks against well-known figures', () => {
  const known: [id: string, metres: number, within: number][] = [
    ['us-quarter', 0.02426, 0.001], ['1-euro-coin', 0.02325, 0.001], ['sheet-of-a4-paper', 0.297, 0.001], ['credit-card', 0.0856, 0.001], ['golf-ball', 0.04267, 0.001], ['basketball', 0.243, 0.03],
    ['tennis-court', 23.77, 0.001], ['football-goal', 7.32, 0.001], ['eiffel-tower', 330, 0.001], ['burj-khalifa', 828, 0.001], ['mount-everest', 8849, 0.001], ['challenger-deep', 10935, 0.01],
    ['airbus-a380', 72.72, 0.002], ['titanic', 269.1, 0.001], ['saturn-v', 110.6, 0.002], ['international-space-station', 109, 0.01], ['golden-gate-bridge', 2737, 0.001],
    ['earth', 12_742_000, 0.001], ['the-moon', 3_474_800, 0.001], ['mars', 6_779_000, 0.001], ['jupiter', 139_820_000, 0.001], ['the-sun', 1.3914e9, 0.003],
    ['milky-way', 9.46e20, 0.2], ['observable-universe', 8.8e26, 0.02], ['red-blood-cell', 7.5e-6, 0.1], ['width-of-the-dna-double-helix', 2e-9, 0.02], ['proton', 1.68e-15, 0.03],
    ['blue-whale', 25, 0.2], ['giraffe', 5, 0.15], ['tyrannosaurus-rex', 12.3, 0.05], ['nile', 6_650_000, 0.01], ['great-wall-of-china', 21_196_000, 0.001],
    ['australia', 4_000_000, 0.1], ['italy', 1_185_000, 0.05], ['chile', 4_270_000, 0.02], ['great-britain', 966_000, 0.02], ['sicily', 280_000, 0.12], ['lake-baikal', 636_000, 0.01],
  ];
  it.each(known)('%s', (id, metres, within) => expect(Math.abs(get(id).meters / metres - 1)).toBeLessThanOrEqual(within));
});
