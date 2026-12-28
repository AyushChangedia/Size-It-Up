import * as fishes from './builders/fishes';
import * as air from './builders/air';
import * as birds from './builders/birds';
import * as cars from './builders/cars';
import * as sea from './builders/sea';
import * as flat from './builders/flat';
import * as micro from './builders/micro';
import * as courses from './builders/courses';
import * as nature from './builders/nature';
import * as space from './builders/space';
import * as structures from './builders/structures';
import * as gadgets from './builders/gadgets';
import * as heavens from './builders/heavens';
import * as tiny from './builders/tiny';
import * as vehicles from './builders/vehicles';
import type { Art, ArtRef, Shape, Span } from './types';

export type { Art, ArtRef, Params, Shape, Span } from './types';

type Builder = (params: Record<string, any>, id: string) => Art;

/** Every drawing recipe that can be named in the data as {"k": "<name>", …}. */
export const builders: Record<string, Builder> = {};
for (const file of [flat, structures, vehicles, space, micro, nature, courses, fishes, tiny, heavens, gadgets, cars, air, sea, birds]) {
  for (const [name, build] of Object.entries(file)) {
    if (name in builders) throw new Error(`two drawing recipes are called "${name}"`);
    builders[name] = build as unknown as Builder;
  }
}

interface Glyph {
  w: number;
  h: number;
  s: unknown[];
  by?: string;
  m?: Span;
  ms?: Record<string, Span>;
}
/** Hand-drawn silhouettes. Loaded with the data to keep the program small. */
export type Glyphs = Record<string, Glyph>;
let glyphs: Glyphs = {};
export const setGlyphs = (all: Glyphs): void => {
  glyphs = all;
  cache.clear();
};

/**
 * Outlines of real places: [width, height, path], longest side 1000. Two more
 * numbers mark the stretch of the map that the published size covers, a list
 * of zones says where there is desert, forest or ice, and scattered islands
 * come with the sea around them.
 * Loaded separately from the program.
 */
export type GeoOutline = [w: number, h: number, path: string, from?: number | null, to?: number | null, zones?: Record<string, string> | null, sea?: string];
let geo: Record<string, GeoOutline> = {};
export const setGeo = (outlines: Record<string, GeoOutline>): void => {
  geo = outlines;
  cache.clear();
};

const cache = new Map<string, Art>();
const FALLBACK: Art = { w: 1000, h: 1000, s: [['p', 'M500 0A500 500 0 1 1 499 0z']] };

/** Shapes of silhouettes are stored a little shorter; soft stains as centre, half width, strength, name, half height. */
const unpack = (one: unknown): Shape => {
  const [kind, ...rest] = one as [string, ...any[]];
  if (kind === 'g') {
    const [x, y, rx, a, tone, ry] = rest;
    return ['g', x, y, rx, [[0, a], [0.25, a * 0.86], [1, 0]], tone, ry, true];
  }
  const [d, x, a, tone] = rest;
  return (kind === 'p' ? ['p', d, x === 'e' ? 'e' : '', a ?? undefined, tone] : [kind, d, x ?? undefined, a ?? undefined, tone]) as Shape;
};

export type Dimension = 'length' | 'height' | 'width' | 'diameter' | 'depth' | 'wingspan';

export function resolveArt(ref: ArtRef, id: string): Art {
  const key = typeof ref === 'string' ? ref.split(':')[0] : `${id}|${JSON.stringify(ref)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let art: Art;
  if (typeof ref === 'string') {
    const g = glyphs[key];
    art = g ? { ...g, s: g.s.map(unpack) } : FALLBACK;
  } else if (ref.k === 'geo') {
    const o = geo[ref.id as string];
    art = o ? { w: o[0], h: o[1], s: [...(o[6] ? [['p', o[6], '', 1, 'open-sea'], ['k', o[2], 26, 'shallows']] as Shape[] : []), ['p', o[2], 'e'], ...Object.entries(o[5] ?? {}).map(([zone, d]): Shape => ['c', d, 1, zone])] } : FALLBACK;
  } else {
    const build = builders[ref.k];
    art = build ? build(ref, id) : FALLBACK;
  }
  cache.set(key, art);
  return art;
}

export const hasArt = (ref: ArtRef): boolean => (typeof ref === 'string' ? ref.split(':')[0] in glyphs : ref.k === 'geo' ? (ref.id as string) in geo : ref.k in builders);

/** Which stretch of the drawing the measurement describes. */
export function measuredSpan(art: Art, ref: ArtRef, dimension: Dimension): Span {
  if (typeof ref !== 'string' && ref.k === 'geo') {
    const o = geo[ref.id as string];
    return [ref.ax as 'x' | 'y', o?.[3] ?? 0, o?.[4] ?? 1];
  }
  const name = typeof ref === 'string' ? ref.split(':')[1] : ref.span;
  if (name && art.ms?.[name as string]) return art.ms[name as string];
  if (typeof ref !== 'string' && ref.ax) return [ref.ax as 'x' | 'y', 0, 1];
  if (art.ms?.[dimension]) return art.ms[dimension];
  // Heights are upright and widths lie flat. A length may run either way, e.g. an egg standing on its end.
  const axis = dimension === 'height' || dimension === 'depth' ? 'y' : 'x';
  if (art.m && (art.m[0] === axis || dimension === 'length' || dimension === 'wingspan')) return art.m;
  return [axis, 0, 1];
}

/** Longest side of a drawing, counted in measured stretches: 1 for a tower, 10 for a wide rock known by its height. */
export function reach(ref: ArtRef, id: string, dimension: Dimension): number {
  const art = resolveArt(ref, id);
  const [axis, a, b] = measuredSpan(art, ref, dimension);
  return Math.max(art.w, art.h) / (Math.abs(b - a) * (axis === 'x' ? art.w : art.h));
}
