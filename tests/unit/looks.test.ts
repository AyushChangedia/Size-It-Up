import { beforeAll, describe, expect, it } from 'vitest';
import { resolveArt } from '../../src/art';
import { readLook, toneSurface } from '../../src/art/look';
import { lookOf } from '../../src/art/looks';
import { MATERIALS, relief, type Layer, type Part } from '../../src/art/relief';
import { loadData } from '../../src/data/load';
import type { Dataset } from '../../src/engine/types';

let data: Dataset;
beforeAll(async () => {
  data = await loadData();
});

describe('looks', () => {
  it('are understood for every object and every piece of its drawing', () => {
    const problems = data.objects.flatMap((o) => {
      try {
        const look = lookOf(o);
        if (!(look.base.material in MATERIALS)) return [`${o.id}: ${look.base.material}`];
        for (const s of resolveArt(o.art, o.id).s) {
          const tone = s[0] === 'g' ? s[5] : s[0] === 'c' ? s[3] : s[0] === 't' ? undefined : s[0] === 'k' ? s[3] : s[4];
          if (tone) toneSurface(look, tone as string);
        }
        return [];
      } catch (e) {
        return [`${o.id}: ${(e as Error).message}`];
      }
    });
    expect(problems).toEqual([]);
  });

  it('give things colours of their own instead of one for all', () => {
    const colours = new Set(data.objects.map((o) => lookOf(o).base.color));
    expect(colours.size).toBeGreaterThan(700);
    expect(new Set(data.objects.map((o) => lookOf(o).base.material)).size).toBeGreaterThan(40);
  });

  it('build on each other', () => {
    const look = readLook('fur #a08060; belly #ffffff; eye: plain #000000', 'stripes #201008 1.2', '; turned y');
    expect(look.base).toEqual({ material: 'fur', color: '#a08060' });
    expect(look.marks.map((m) => m.kind)).toEqual(['belly', 'stripes']);
    expect(look.turned).toBe('y');
    // A colour alone keeps the coat, a new material starts afresh but keeps the names of the pieces.
    expect(readLook('fur #a08060; belly #ffffff', '#404040').marks).toHaveLength(1);
    expect(readLook('fur #a08060; belly #ffffff; eye: plain #000000', 'metal #404040')).toMatchObject({ marks: [], tones: { eye: { color: '#000000' } } });
  });

  it.each(['fur blue-ish', 'velvet', 'fur #a08060; sparkle 3', 'fur #a08060; top blue', 'fur #a08060; turned z', 'metal #808080; gloss high'])('refuse "%s"', (text) => expect(() => readLook(text)).toThrow());
});

/** Paints a drawing given as rows of characters, each `zoom` pixels wide: a dot is empty, a letter is one of the parts. */
function painted(rows: string[], parts: Part[], zoom: number, options?: Parameters<typeof relief>[2]): { at: (x: number, y: number) => number[]; px: Uint8ClampedArray; w: number; h: number; before: Uint8ClampedArray } {
  const [w, h] = [rows[0].length * zoom, rows.length * zoom];
  const layer: Layer = { w, h, rgba: new Uint8ClampedArray(w * h * 4), parts: new Uint8Array(w * h) };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[Math.floor(y / zoom)][Math.floor(x / zoom)];
    if (c === '.') continue;
    const p = c.charCodeAt(0) - 97;
    const i = y * w + x;
    (layer.parts as Uint8Array)[i] = p;
    layer.rgba.set([...parts[p].color, 255], i * 4);
  }
  const before = layer.rgba.slice();
  const px = relief(layer, parts, options);
  return { px, w, h, before, at: (x, y) => [...px.slice((y * w + x) * 4, (y * w + x) * 4 + 4)] };
}
const grey: Part = { material: 'plastic', color: [150, 150, 150], marks: [] };
const light = ([r, g, b]: number[]): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;

describe('painting', () => {
  it('never changes an outline', () => {
    for (const material of Object.keys(MATERIALS) as Part['material'][]) {
      if ('airy' in MATERIALS[material]) continue; // clouds have soft edges
      const { px, before } = painted(['........', '.aaaaaa.', '.aaaaaa.', '.aaaaaa.', '.aaaaaa.', '........'], [{ ...grey, material }], 12);
      const moved = px.findIndex((v, i) => i % 4 === 3 && v !== before[i]);
      expect(moved, material).toBe(-1);
    }
  });

  it('closes slits to dark seams but leaves wide openings alone', () => {
    const rows = ['aaaaaaaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaaaaaaa', 'aaaa.aaaaa.....aaaaa', 'aaaa.aaaaa.....aaaaa', 'aaaa.aaaaa.....aaaaa', 'aaaa.aaaaa.....aaaaa', 'aaaaaaaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaaaaaaa'];
    const shut = painted(rows, [grey], 8, { seam: 0.08 });
    expect(shut.at(4 * 8 + 4, 4 * 8)[3]).toBeGreaterThan(200);
    expect(light(shut.at(4 * 8 + 4, 4 * 8))).toBeLessThan(light(shut.at(2 * 8, 4 * 8)) * 0.6);
    expect(shut.at(12 * 8 + 4, 4 * 8)[3]).toBe(0);
    expect(painted(rows, [grey], 8, { seam: 0 }).at(4 * 8 + 4, 4 * 8)[3]).toBe(0);
  });

  it('is the same every time', () => {
    const rows = ['.aaaa.', 'aabbaa', 'aabbaa', '.aaaa.'];
    const parts: Part[] = [{ material: 'fur', color: [160, 120, 80], marks: [{ kind: 'stripes', color: [30, 20, 10] }] }, { material: 'metal', color: [180, 180, 190], marks: [] }];
    expect(painted(rows, parts, 16).px).toEqual(painted(rows, parts, 16).px);
  });

  it('keeps black things visible on the dark board', () => {
    const { px } = painted(['.aaaa.', 'aaaaaa', 'aaaaaa', '.aaaa.'], [{ ...grey, color: [12, 12, 14] }], 16);
    const shades = Array.from({ length: px.length / 4 }, (_, i) => light([px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]) * (px[i * 4 + 3] / 255)).sort((a, b) => b - a);
    // The board itself is about 15.
    expect(shades[Math.floor(shades.length * 0.1)]).toBeGreaterThan(30);
  });

  it('shades round things across their axis, handles aside', () => {
    const mug = ['aaaaaaaaaa....', 'aaaaaaaaaaaaa.', 'aaaaaaaaaa..aa', 'aaaaaaaaaa..aa', 'aaaaaaaaaaaaa.', 'aaaaaaaaaa....', 'aaaaaaaaaa....'];
    const { at } = painted(mug, [grey], 12, { turned: 'y', seam: 0 });
    const row = (y: number) => [10, 35, 60, 85, 110].map((x) => light(at(x, y)));
    const [, left, , right, edge] = row(40);
    expect(left).toBeGreaterThan(right);
    expect(right).toBeGreaterThan(edge);
    // The rows where the handle joins look like the rest of the mug.
    row(18).forEach((v, i) => expect(Math.abs(v - row(74)[i])).toBeLessThan(14));
  });
});
