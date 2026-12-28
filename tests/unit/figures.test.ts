import { beforeAll, describe, expect, it } from 'vitest';
import { loadData } from '../../src/data/load';
import type { Dataset } from '../../src/engine/types';
import { TO_METERS } from '../../src/engine/units';
import figures from './figures.json';

let data: Dataset;
beforeAll(async () => {
  data = await loadData();
});

/**
 * figures.json holds sizes that were typed a second time, without looking at the data files. Wherever the two disagreed,
 * the entry was checked again; lines that had measured something else (a bridge from end to end instead of its main span)
 * were left out. This catches slips such as a wrong unit or swapped digits. It cannot catch an error made both times.
 */
describe('sizes typed a second time', () => {
  /** How far the two may be apart: hardly at all for exact sizes, more for things that vary. */
  const EXACT = 0.016;
  const ROUGH = 0.251;

  it('agree with the collection', () => {
    const wrong: string[] = [];
    let compared = 0;
    for (const [unit, sizes] of Object.entries(figures)) {
      for (const [id, value] of Object.entries(sizes)) {
        const o = data.byId.get(id);
        if (!o) continue; // removed from the collection since
        compared += 1;
        const meters = value * TO_METERS[unit];
        const apart = Math.max(meters / o.meters, o.meters / meters) - 1;
        const usual = !!o.range && meters >= o.range[0] * TO_METERS[o.unit] * 0.999 && meters <= o.range[1] * TO_METERS[o.unit] * 1.001;
        if (apart > (o.approx ? ROUGH : EXACT) && !usual) wrong.push(`${id}: typed ${value} ${unit}, collection ${o.value} ${o.unit} (${o.measured})`);
      }
    }
    expect(wrong).toEqual([]);
    expect(compared).toBeGreaterThan(2400);
  });

  it('cover nearly everything outside geography', () => {
    // Geography was measured by a program from map data instead, see scripts/geo.
    const typed = new Set(Object.values(figures).flatMap((sizes) => Object.keys(sizes)));
    const others = data.objects.filter((o) => o.category !== 'geography');
    expect(others.filter((o) => typed.has(o.id)).length / others.length).toBeGreaterThan(0.95);
  });
});
