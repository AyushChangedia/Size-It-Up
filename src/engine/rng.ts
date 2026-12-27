export type Rng = () => number;

/** Unpredictable numbers from the browser's cryptographic generator. */
export const cryptoRng: Rng = () => {
  const c = globalThis.crypto;
  if (!c?.getRandomValues) return Math.random();
  const a = new Uint32Array(2);
  c.getRandomValues(a);
  return (a[0] * 2 ** 21 + (a[1] >>> 11)) / 2 ** 53;
};

/** Repeatable numbers for tests. */
export const seededRng = (seed: number): Rng => {
  let h = seed >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const pick = <T>(rng: Rng, list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

export function weighted<T>(rng: Rng, list: readonly T[], weight: (item: T) => number): T | undefined {
  let total = 0;
  const w = list.map((x) => {
    const v = Math.max(0, weight(x));
    total += v;
    return v;
  });
  if (!(total > 0)) return undefined;
  let r = rng() * total;
  for (let i = 0; i < list.length; i++) {
    r -= w[i];
    if (r < 0) return list[i];
  }
  return list[w.findLastIndex((v) => v > 0)];
}

export function shuffle<T>(rng: Rng, list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
