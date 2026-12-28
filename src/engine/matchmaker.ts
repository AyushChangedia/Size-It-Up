import type { History } from './history';
import { pick, shuffle, weighted, type Rng } from './rng';
import type { GameObject, Surprise } from './types';

/** How far apart two things are, in powers of ten. */
export type Gap = 'near' | 'close' | 'mid' | 'far' | 'vast' | 'extreme';
export const GAPS: Record<Gap, [min: number, max: number]> = {
  near: [0, 0.13],
  close: [0.1, 0.6],
  mid: [0.6, 1.5],
  far: [1.5, 3],
  vast: [3, 7],
  extreme: [5, 60],
};
export const EXTREME_RATIO = 1e5;

export interface Pair {
  /** shown at its real size */
  reference: GameObject;
  /** resized by the player */
  target: GameObject;
  why?: string;
}
export type Match = { ok: true; pair: Pair } | { ok: false; reason: 'session' | 'history' };

export interface MatchRequest {
  pool: readonly GameObject[];
  /** object ids already shown in this session */
  used: ReadonlySet<string>;
  history: History;
  rng: Rng;
  gap: Gap;
  /** smallest and largest gap the mode allows when the wished-for gap is not available */
  bounds?: [number, number];
  /** categories of the latest objects, newest last */
  recent?: readonly string[];
  /** size used for comparison; Weigh-In passes a mass-based size */
  sizeOf?: (o: GameObject) => number;
  /** hand-picked pairs to prefer */
  curated?: readonly Surprise[];
  /** how well known the two must be together, 2–6: a rare find is paired with something everybody knows */
  known?: number;
}

const FAMILIAR = [0, 0.42, 0.85, 1.15];

/** "Titanic's side propeller" → "titanic": a thing should not meet its own parts by chance. */
const roots = new Map<string, string>();
export function rootOf(name: string): string {
  let r = roots.get(name);
  if (r === undefined) roots.set(name, (r = name.split(/[,(]|['’]s\b/)[0].trim().toLowerCase()));
  return r;
}

/**
 * Finds a comparison that was never shown on this device, made of two objects
 * that have not appeared in this session. Objects that were never seen come first.
 */
export function findMatch(req: MatchRequest): Match {
  const { pool, used, history, rng, recent = [], known = 4 } = req;
  const size = req.sizeOf ?? ((o: GameObject) => o.meters);
  const free = pool.filter((o) => !used.has(o.id));
  if (free.length < 2) return { ok: false, reason: 'session' };
  // "Ireland" and "Ireland, the island" are two entries, but in one game the second would feel like a repeat.
  const met = new Set(pool.filter((o) => used.has(o.id)).map((o) => rootOf(o.name)));
  const echoes = (o: GameObject) => met.has(rootOf(o.name));
  const [lo, hi] = req.bounds ?? [0, Infinity];
  const log = new Map(free.map((o) => [o.id, Math.log10(size(o))]));
  const gapOf = (a: GameObject, b: GameObject) => Math.abs((log.get(a.id) as number) - (log.get(b.id) as number));
  const allowed = (a: GameObject, b: GameObject) => a.id !== b.id && gapOf(a, b) >= lo && gapOf(a, b) <= hi && !history.hasPair(a.id, b.id);

  if (req.curated?.length) {
    const byId = new Map(free.map((o) => [o.id, o]));
    const options = shuffle(rng, req.curated).filter((s) => byId.has(s.a) && byId.has(s.b) && !history.hasPair(s.a, s.b));
    if (options.length) {
      const s = options.find((x) => !echoes(byId.get(x.a) as GameObject) && !echoes(byId.get(x.b) as GameObject)) ?? options[0];
      return { ok: true, pair: { ...orient(byId.get(s.a) as GameObject, byId.get(s.b) as GameObject, rng), why: s.why } };
    }
  }

  let least = Infinity;
  for (const o of free) least = Math.min(least, history.timesSeen(o.id));
  const fresh = (o: GameObject) => 0.06 ** Math.min(4, history.timesSeen(o.id) - least);
  const novelty = (o: GameObject) => {
    const at = recent.lastIndexOf(o.category);
    return at < 0 ? 1 : [0.18, 0.4, 0.6, 0.8][recent.length - 1 - at] ?? 1;
  };

  // Categories are drawn first so that a big category cannot crowd out a small one,
  // and big families inside a category (coins, countries) are toned down in the same way.
  const byCategory = new Map<string, GameObject[]>();
  const family = new Map<string, number>();
  for (const o of free) {
    const list = byCategory.get(o.category);
    if (list) list.push(o);
    else byCategory.set(o.category, [o]);
    family.set(o.category + o.group, (family.get(o.category + o.group) ?? 0) + 1);
  }
  const rarity = (o: GameObject) => (echoes(o) ? 1e-6 : 1) * FAMILIAR[o.familiarity] / Math.sqrt(family.get(o.category + o.group) ?? 1);
  const categories = [...byCategory.values()].map((list) => ({ list, weight: Math.min(1, list.reduce((n, o) => n + fresh(o), 0) / 12) * novelty(list[0]) }));

  const first = (): GameObject => {
    const c = weighted(rng, categories, (x) => x.weight) ?? pick(rng, categories);
    return weighted(rng, c.list, (o) => fresh(o) * rarity(o)) ?? pick(rng, c.list);
  };
  const partner = (a: GameObject, min: number, max: number, sameGroup: boolean): GameObject | undefined =>
    weighted(rng, free, (b) => {
      if (!allowed(a, b)) return 0;
      const g = gapOf(a, b);
      if (g < min || g > max || (!sameGroup && a.group === b.group)) return 0;
      if (!sameGroup && (a.familiarity + b.familiarity < known || rootOf(a.name) === rootOf(b.name))) return 0;
      const crowd = byCategory.get(b.category)?.length ?? 1;
      return fresh(b) * rarity(b) * novelty(b) * (a.category === b.category ? 0.35 : 1) / Math.sqrt(crowd);
    });

  const [min, max] = GAPS[req.gap];
  for (const [from, to, same, tries] of [[min, max, false, 24], [lo, hi, false, 24], [lo, hi, true, 24]] as [number, number, boolean, number][]) {
    for (let i = 0; i < tries; i++) {
      const a = first();
      const b = partner(a, from, to, same);
      if (b) return { ok: true, pair: orient(a, b, rng) };
    }
  }
  // Nearly everything was seen: look at every remaining combination before giving up.
  const list = shuffle(rng, free);
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (allowed(list[i], list[j])) return { ok: true, pair: orient(list[i], list[j], rng) };
  return { ok: false, reason: 'history' };
}

/** The better-known object is usually the yardstick, and an obscure one never is next to a famous one. */
function orient(a: GameObject, b: GameObject, rng: Rng): Pair {
  const more = Math.min(a.familiarity, b.familiarity) === 1 ? 1 : 0.88;
  const lead = a.familiarity === b.familiarity ? 0.5 : a.familiarity > b.familiarity ? more : 1 - more;
  return rng() < lead ? { reference: a, target: b } : { reference: b, target: a };
}

/** The mix of gaps for a whole game, so that every game has near misses and jaw-droppers. */
export function planGaps(rounds: number, rng: Rng): Gap[] {
  if (rounds === 5) {
    const plan: Gap[] = ['close', 'close', 'mid', rng() < 0.5 ? 'mid' : 'far', rng() < 0.5 ? 'far' : 'vast'];
    let order = shuffle(rng, plan);
    while (order[0] === 'vast') order = shuffle(rng, plan);
    return order;
  }
  const out: Gap[] = [];
  while (out.length < rounds) out.push(nextGap(out, rng));
  return out;
}

export function nextGap(before: readonly Gap[], rng: Rng): Gap {
  const [x, y] = before.slice(-2);
  const options: [Gap, number][] = [['close', 35], ['mid', 34], ['far', 19], ['vast', before.length ? 12 : 0]];
  const g = weighted(rng, options, ([id, w]) => (id === x && id === y ? 0 : id === x ? w * 0.6 : w));
  return g ? g[0] : 'mid';
}

/**
 * Where the adjustable shape starts: somewhere around the yardstick's size, never close to the answer.
 * `spread` tells how much longer its drawing is than the yardstick's when both measure the same. A wide
 * rock measured by its height starts lower than a tower, so that neither shape begins as a speck.
 */
export function startingGuess(reference: number, actual: number, rng: Rng, spread = 1): number {
  const s = Math.log10(spread);
  const middle = reference * 10 ** (Math.min(0, 0.2 - s) + Math.max(0, -0.05 - s));
  for (let i = 0; i < 60; i++) {
    const g = middle * 10 ** (-0.55 + rng() * 0.85);
    if (Math.abs(Math.log10(g / actual)) >= 0.17) return g;
  }
  return middle * (actual > middle ? 0.4 : 1.9);
}
