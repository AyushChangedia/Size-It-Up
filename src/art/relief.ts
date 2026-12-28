/**
 * Turns a flat, coloured drawing into something that looks solid: it is inflated like a balloon,
 * lit from the top left and covered with fur, scales, bark, brushed metal and so on.
 * Everything here works on plain pixel arrays, so it needs no browser and always gives the same picture.
 */

export type RGB = [number, number, number];

/** How the texture of a material is made. */
type Weave = 'grain' | 'coat' | 'strands' | 'fibres' | 'bumps' | 'pebbles' | 'scallops' | 'courses' | 'cloth' | 'swirl' | 'none';

/** Surface properties of one material. */
interface Finish {
  weave: Weave;
  /** strength of the texture, 0–1 */
  grain: number;
  /** size of the texture, 1 = usual */
  size?: number;
  /** strength and tightness of the highlight */
  gloss?: number;
  tight?: number;
  /** how much of the surroundings it mirrors */
  mirror?: number;
  /** thickness relative to the drawing's size; left out = fully round */
  thick?: number;
  /** shines by itself, so no shadows fall on it */
  lamp?: boolean;
  /** see-through towards the edge and where the texture is thin, 0–1 */
  airy?: number;
  /** relief of the bumps */
  deep?: number;
  /** direction of the fibres, if it is always the same */
  run?: 'x' | 'y';
}

export const MATERIALS = {
  plain: { weave: 'grain', grain: 0.05, gloss: 0.1, tight: 20 },
  // animals and people
  fur: { weave: 'coat', grain: 0.3, size: 0.62, gloss: 0.05, tight: 8 },
  hair: { weave: 'coat', grain: 0.36, size: 1.05, gloss: 0.08, tight: 10 },
  wool: { weave: 'bumps', grain: 0.4, size: 0.75, deep: 0.5 },
  skin: { weave: 'grain', grain: 0.09, gloss: 0.14, tight: 12 },
  hide: { weave: 'bumps', grain: 0.26, deep: 0.3, gloss: 0.08, tight: 10 },
  wet: { weave: 'grain', grain: 0.1, gloss: 0.5, tight: 36, mirror: 0.05 },
  scales: { weave: 'scallops', grain: 0.3, gloss: 0.3, tight: 24 },
  reptile: { weave: 'pebbles', grain: 0.4, gloss: 0.14, tight: 16 },
  feathers: { weave: 'coat', grain: 0.27, size: 1.15, gloss: 0.1, tight: 12 },
  chitin: { weave: 'grain', grain: 0.1, gloss: 0.6, tight: 34, mirror: 0.1 },
  shell: { weave: 'fibres', grain: 0.2, gloss: 0.3, tight: 28, mirror: 0.04 },
  bone: { weave: 'grain', grain: 0.14, gloss: 0.14, tight: 16 },
  // plants and food
  wood: { weave: 'fibres', grain: 0.3, gloss: 0.12, tight: 16, thick: 0.05 },
  bark: { weave: 'fibres', grain: 0.6, size: 1.4, deep: 1 },
  leaf: { weave: 'bumps', grain: 0.42, size: 0.8, deep: 0.42, gloss: 0.05, tight: 12 },
  blade: { weave: 'fibres', grain: 0.2, gloss: 0.16, tight: 14 },
  petal: { weave: 'fibres', grain: 0.14, gloss: 0.06, tight: 14, thick: 0.08 },
  fruit: { weave: 'grain', grain: 0.12, gloss: 0.45, tight: 30, mirror: 0.03 },
  crumb: { weave: 'bumps', grain: 0.3, deep: 0.4, gloss: 0.05, tight: 10, thick: 0.16 },
  // building and earth
  stone: { weave: 'bumps', grain: 0.28, deep: 0.35, thick: 0.05 },
  marble: { weave: 'grain', grain: 0.12, gloss: 0.16, tight: 18, thick: 0.06 },
  rock: { weave: 'bumps', grain: 0.46, deep: 0.6 },
  sand: { weave: 'bumps', grain: 0.26, deep: 0.3 },
  brick: { weave: 'courses', grain: 0.4, thick: 0.03 },
  blocks: { weave: 'courses', grain: 0.36, size: 2, thick: 0.04 },
  concrete: { weave: 'bumps', grain: 0.17, deep: 0.12, thick: 0.03 },
  plaster: { weave: 'grain', grain: 0.12, thick: 0.03 },
  tiles: { weave: 'scallops', grain: 0.35, gloss: 0.12, tight: 20, thick: 0.05 },
  thatch: { weave: 'strands', grain: 0.6, size: 1.5 },
  turf: { weave: 'strands', grain: 0.18, size: 0.45, thick: 0.004, run: 'y' },
  land: { weave: 'bumps', grain: 0.4, deep: 0.27, thick: 0.012 },
  sea: { weave: 'bumps', grain: 0.16, deep: 0.25, gloss: 0.1, tight: 14, thick: 0.012 },
  // made by people
  metal: { weave: 'fibres', grain: 0.14, gloss: 0.4, tight: 26, mirror: 0.32, thick: 0.06 },
  chrome: { weave: 'grain', grain: 0.02, gloss: 0.7, tight: 50, mirror: 0.75, thick: 0.12 },
  gold: { weave: 'grain', grain: 0.06, gloss: 0.6, tight: 30, mirror: 0.5, thick: 0.08 },
  paint: { weave: 'grain', grain: 0.03, gloss: 0.5, tight: 40, mirror: 0.14, thick: 0.07 },
  plastic: { weave: 'grain', grain: 0.03, gloss: 0.32, tight: 26, mirror: 0.04, thick: 0.05 },
  rubber: { weave: 'grain', grain: 0.1, gloss: 0.12, tight: 10, thick: 0.08 },
  glass: { weave: 'grain', grain: 0.02, gloss: 0.8, tight: 60, mirror: 0.3, thick: 0.1 },
  screen: { weave: 'grain', grain: 0, gloss: 0.12, tight: 40, mirror: 0.06, thick: 0 },
  paper: { weave: 'grain', grain: 0.07, thick: 0.005 },
  cloth: { weave: 'cloth', grain: 0.2, thick: 0.1 },
  leather: { weave: 'pebbles', grain: 0.2, gloss: 0.22, tight: 16, thick: 0.14 },
  // weather and light
  ice: { weave: 'bumps', grain: 0.24, deep: 0.5, gloss: 0.6, tight: 40, mirror: 0.1 },
  snow: { weave: 'bumps', grain: 0.14, deep: 0.3, gloss: 0.08, tight: 12 },
  water: { weave: 'fibres', grain: 0.3, gloss: 0.4, tight: 30, mirror: 0.1 },
  cloud: { weave: 'bumps', grain: 0.15, size: 3.6, deep: 0.25, airy: 0.4 },
  fire: { weave: 'fibres', grain: 0.5, size: 2, lamp: true, airy: 0.5 },
  lamp: { weave: 'none', grain: 0, lamp: true },
  // space
  gas: { weave: 'swirl', grain: 0.2 },
  sun: { weave: 'bumps', grain: 0.45, deep: 0, lamp: true },
  moon: { weave: 'bumps', grain: 0.34, deep: 0.2 },
  mist: { weave: 'bumps', grain: 0.7, size: 2.4, deep: 0, lamp: true, airy: 0.8 },
  // under the microscope
  cell: { weave: 'bumps', grain: 0.2, deep: 0.16, gloss: 0.32, tight: 22 },
  atom: { weave: 'grain', grain: 0, gloss: 0.5, tight: 34, mirror: 0.06 },
} satisfies Record<string, Finish>;
export type Material = keyof typeof MATERIALS;

/** A pattern laid over the base colour. What `size` means depends on the pattern. */
export interface Mark {
  kind: 'belly' | 'back' | 'deep' | 'stripes' | 'bands' | 'rings' | 'belts' | 'clouds' | 'spots' | 'rosettes' | 'patches' | 'blotches' | 'mottle' | 'peaks' | 'floors';
  color: RGB;
  size?: number;
  strength?: number;
}

/** One surface of a drawing: most have one, a tree has two. */
export interface Part {
  material: Material;
  /** colour of the seams within this part, usually its base colour */
  color: RGB;
  marks: Mark[];
  gloss?: number;
  grain?: number;
  thick?: number;
  scale?: number;
  /** strength of the relief compared with the material's own, 1 = the same */
  bump?: number;
  /** direction of grain and fibres: lengthwise, upright or along the shape */
  run?: 'x' | 'y' | 'along';
}

/** A drawing as pixels: flat colours, and for every pixel the part it belongs to. */
export interface Layer {
  w: number;
  h: number;
  /** not premultiplied */
  rgba: Uint8ClampedArray;
  /** number of the part each pixel belongs to; left out for a single part */
  parts?: Uint8Array;
  /** red = strength of the grooves drawn into the surface */
  grooves?: Uint8ClampedArray;
  /** which way the balls of a cluster face (red = across, green = down, blue = towards us); clear where there is none */
  balls?: Uint8ClampedArray;
}

// ---- noise ----------------------------------------------------------------------------------

const BITS = 9;
const TILE = 1 << BITS;
const MASK = TILE - 1;
const hash = (x: number, y: number, s: number): number => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = Math.imul(h ^ (h >>> 16), 668265263);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};

/** Squares of ready-made texture whose edges fit together, kept because most drawings use the same few. */
const tiles = new Map<string, Float32Array>();
const kept = (key: string, make: () => Float32Array): Float32Array => {
  let t = tiles.get(key);
  if (t) tiles.delete(key);
  else {
    t = make();
    if (tiles.size >= 26) tiles.delete(tiles.keys().next().value as string);
  }
  tiles.set(key, t);
  return t;
};
/** Grains per tile for grains about `cell` pixels wide, in steps of √2 so that tiles can be shared. */
const count = (cell: number): number => Math.max(2, Math.min(TILE / 2, Math.round(2 ** (Math.round(Math.log2(TILE / Math.max(1, cell)) * 2) / 2))));

/** Smooth gradient noise, about −1…1. */
function noise(cell: number, seed: number): Float32Array {
  const n = count(cell);
  return kept(`n${n}/${seed}`, () => {
    const gx = new Float32Array(n * n);
    const gy = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) { const a = hash(i, n, seed) * 6.2832; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
    const out = new Float32Array(TILE * TILE);
    const at = new Int32Array(TILE);
    const to = new Int32Array(TILE);
    const f = new Float32Array(TILE);
    const s = new Float32Array(TILE);
    for (let i = 0; i < TILE; i++) { const p = (i * n) / TILE; at[i] = Math.floor(p); f[i] = p - at[i]; to[i] = (at[i] + 1) % n; s[i] = f[i] ** 3 * (f[i] * (f[i] * 6 - 15) + 10); }
    for (let y = 0; y < TILE; y++) {
      const r0 = at[y] * n;
      const r1 = to[y] * n;
      const fy = f[y];
      const sy = s[y];
      for (let x = 0; x < TILE; x++) {
        const fx = f[x];
        const [a, b, c, d] = [r0 + at[x], r0 + to[x], r1 + at[x], r1 + to[x]];
        const p = gx[a] * fx + gy[a] * fy;
        const q = gx[b] * (fx - 1) + gy[b] * fy;
        const u = gx[c] * fx + gy[c] * (fy - 1);
        const v = gx[d] * (fx - 1) + gy[d] * (fy - 1);
        const t = p + (q - p) * s[x];
        out[(y << BITS) | x] = (t + (u + (v - u) * s[x] - t) * sy) * 1.5;
      }
    }
    return out;
  });
}

/** The same noise for painting: a value for every pixel of a picture. */
export function cloudy(cell: number, seed: number): (x: number, y: number) => number {
  const t = noise(cell, seed);
  return (x, y) => t[((y & MASK) << BITS) | (x & MASK)];
}

/** Random speckles for fur and grain: every grain has its own brightness. */
function speckle(cell: number, seed: number): Float32Array {
  const n = count(cell);
  return kept(`s${n}/${seed}`, () => {
    const out = new Float32Array(TILE * TILE);
    for (let y = 0; y < TILE; y++) {
      const py = (y * n) / TILE;
      const y0 = Math.floor(py);
      const v = py - y0;
      for (let x = 0; x < TILE; x++) {
        const px = (x * n) / TILE;
        const x0 = Math.floor(px);
        const u = px - x0;
        const [x1, y1] = [(x0 + 1) % n, (y0 + 1) % n];
        const a = hash(x0, y0, seed) * (1 - u) + hash(x1, y0, seed) * u;
        const b = hash(x0, y1, seed) * (1 - u) + hash(x1, y1, seed) * u;
        out[(y << BITS) | x] = (a * (1 - v) + b * v) * 2 - 1;
      }
    }
    return out;
  });
}

/** Pebbles packed side by side: 0 in the joints, up to 1 in the middle. The fraction of ids is kept in `idsOf`. */
function pebbles(cell: number, seed: number): Float32Array {
  const n = count(cell);
  return kept(`p${n}/${seed}`, () => {
    const out = new Float32Array(TILE * TILE);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const px = (x * n) / TILE;
      const py = (y * n) / TILE;
      const x0 = Math.floor(px);
      const y0 = Math.floor(py);
      let best = 9;
      let next = 9;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
        const [cx, cy] = [(x0 + u + n) % n, (y0 + v + n) % n];
        const dx = x0 + u + 0.1 + hash(cx, cy, seed) * 0.8 - px;
        const dy = y0 + v + 0.1 + hash(cx, cy, seed + 5) * 0.8 - py;
        const d = dx * dx + dy * dy;
        if (d < best) { next = best; best = d; } else if (d < next) next = d;
      }
      out[(y << BITS) | x] = Math.sqrt(next) - Math.sqrt(best);
    }
    return out;
  });
}

// ---- filters --------------------------------------------------------------------------------

/** Box blur, twice over by default: close enough to a soft brush. */
function blur(src: Float32Array, w: number, h: number, r: number, times = 2): Float32Array {
  const a = Float32Array.from(src);
  if (r < 1) return a;
  const b = new Float32Array(src.length);
  const sum = new Float32Array(w);
  const k = 1 / (2 * r + 1);
  for (let t = 0; t < times; t++) {
    for (let y = 0; y < h; y++) {
      const o = y * w;
      let s = 0;
      for (let x = 0; x < Math.min(r, w); x++) s += a[o + x];
      for (let x = 0; x < w; x++) {
        if (x + r < w) s += a[o + x + r];
        b[o + x] = s * k;
        if (x - r >= 0) s -= a[o + x - r];
      }
    }
    sum.fill(0);
    for (let y = 0; y < Math.min(r, h); y++) for (let x = 0; x < w; x++) sum[x] += b[y * w + x];
    for (let y = 0; y < h; y++) {
      const o = y * w;
      if (y + r < h) { const q = o + r * w; for (let x = 0; x < w; x++) sum[x] += b[q + x]; }
      for (let x = 0; x < w; x++) a[o + x] = sum[x] * k;
      if (y - r >= 0) { const q = o - r * w; for (let x = 0; x < w; x++) sum[x] -= b[q + x]; }
    }
  }
  return a;
}

// ---- volume ---------------------------------------------------------------------------------

interface Form {
  w: number;
  h: number;
  /** pixels per cell */
  f: number;
  /** slope and height: together the direction in which the surface faces */
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  /** direction in which limbs and bodies run, as cosine and sine of twice the angle */
  u: Float32Array;
  v: Float32Array;
}

/** Inflates the outline, see-through parts included, on a coarse grid. The height solves ∇²h = −1 with h = 0 at the edge; its root makes a disc a perfect ball and a bar a tube. */
function inflate(mask: Float32Array, W: number, H: number, cells: number): Form {
  const f = Math.max(1, Math.max(W, H) / cells);
  const w = Math.ceil(W / f) + 3;
  const h = Math.ceil(H / f) + 3;
  const n = w * h;
  const sum = new Float32Array(n);
  const area = new Float32Array(n);
  for (let y = 0; y < H; y++) {
    const row = (Math.floor(y / f) + 1) * w + 1;
    for (let x = 0; x < W; x++) { const i = row + Math.floor(x / f); sum[i] += Math.min(1, mask[y * W + x] * 4); area[i]++; }
  }
  const inside = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (area[i] && sum[i] / area[i] > 0.45) inside[i] = 1;
  const z = new Float32Array(n);
  const span = Math.min(w, h);
  const over = 2 / (1 + Math.sin(3.1416 / Math.max(6, span)));
  for (let t = Math.min(190, 20 + span * 1.5); t > 0; t--) {
    for (let odd = 0; odd < 2; odd++) for (let y = 1; y < h - 1; y++) {
      for (let i = y * w + 1 + ((y + odd) & 1), end = y * w + w - 1; i < end; i += 2) if (inside[i]) z[i] += over * ((z[i - 1] + z[i + 1] + z[i - w] + z[i + w] + 1) * 0.25 - z[i]);
    }
  }
  const [gx, gy, gz, u, v] = [0, 1, 2, 3, 4].map(() => new Float32Array(n));
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!inside[i]) continue;
    gx[i] = z[i - 1] - z[i + 1];
    gy[i] = z[i - w] - z[i + w];
    gz[i] = Math.sqrt(4 * Math.max(0, z[i]));
    // Lines of equal height run along limbs and bodies; twice the angle makes both directions the same.
    u[i] = gy[i] * gy[i] - gx[i] * gx[i];
    v[i] = -2 * gx[i] * gy[i];
  }
  // Carry the slopes two cells beyond the outline, so that enlarging them does not blur the edge.
  for (let pass = 0; pass < 2; pass++) {
    const had = inside.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (had[i]) continue;
      let k = 0;
      for (let d = 0; d < 4; d++) {
        const j = d === 0 ? i - 1 : d === 1 ? i + 1 : d === 2 ? i - w : i + w;
        if (!had[j]) continue;
        k++;
        gx[i] += gx[j]; gy[i] += gy[j]; gz[i] += gz[j] * 0.6;
      }
      if (k) { gx[i] /= k; gy[i] /= k; gz[i] /= k; inside[i] = 1; }
    }
  }
  const r = Math.max(1, Math.round(span * 0.05));
  return { w, h, f, x: gx, y: gy, z: gz, u: blur(u, w, h, r), v: blur(v, w, h, r) };
}

/** A thing turned on a lathe, such as a bottle: where its axis is, and how thick it is and how fast that changes at every step along it. */
interface Lathe { axis: number; r: Float32Array; d: Float32Array }
function lathe(body: Float32Array, w: number, h: number, upright: boolean): Lathe {
  const [n, m] = upright ? [h, w] : [w, h];
  const full = upright ? (i: number, j: number) => body[i * w + j] : (i: number, j: number) => body[j * w + i];
  // The widest stretch of each slice leaves handles and spouts aside; its middle is on the axis in most of them.
  const slices: { mid: number; wide: number }[] = [];
  for (let i = 0; i < n; i++) {
    let [wide, from, mid] = [0, -1, 0];
    for (let j = 0; j <= m; j++) {
      if (j < m && full(i, j) > 0.5) { if (from < 0) from = j; } else if (from >= 0) { if (j - from > wide) { wide = j - from; mid = (from + j) / 2; } from = -1; }
    }
    if (wide) slices.push({ mid, wide });
  }
  slices.sort((a, b) => a.mid - b.mid);
  let half = slices.reduce((t, q) => t + q.wide, 0) / 2;
  const axis = slices.find((q) => (half -= q.wide) <= 0)?.mid ?? m / 2;
  const c = Math.min(m - 1, Math.floor(axis));
  const r = new Float32Array(n);
  const handles = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (full(i, c) < 0.5) continue;
    // Adding up the cover of every pixel gives the edge finer than a pixel.
    let [left, right, a, b] = [axis - c, c + 1 - axis, c - 1, c + 1];
    for (; a >= 0 && full(i, a) > 0.02; a--) left += full(i, a);
    for (; b < m && full(i, b) > 0.02; b++) right += full(i, b);
    r[i] = Math.max(0.5, Math.min(left, right));
    for (; a >= 0 && !handles[i]; a--) if (full(i, a) > 0.5) handles[i] = 1;
    for (; b < m && !handles[i]; b++) if (full(i, b) > 0.5) handles[i] = 1;
  }
  // Where two handles join the body it would seem to have a collar.
  const reach = Math.round(n * 0.07);
  if (reach && handles.includes(1)) {
    const over = (from: Float32Array, pick: (...v: number[]) => number) => from.map((_, i) => pick(...from.subarray(Math.max(0, i - reach), i + reach + 1)));
    const plain = over(over(r, Math.min), Math.max);
    for (let i = 0; i < n; i++) if (handles[i]) for (const step of [-1, 1]) for (let j = i + step; j >= 0 && j < n && !handles[j] && plain[j] && r[j] > plain[j] * 1.05; j += step) r[j] = plain[j];
  }
  const even = blur(r, n, 1, Math.max(1, Math.round(n * 0.006)));
  const d = Float32Array.from(r, (_, i) => Math.max(-1.6, Math.min(1.6, (even[Math.min(n - 1, i + 1)] - even[Math.max(0, i - 1)]) / 2)));
  return { axis, r, d };
}

// ---- light ----------------------------------------------------------------------------------

const unit = (x: number, y: number, z: number): RGB => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const [KX, KY, KZ] = unit(-0.5, -0.66, 0.62);
const [HX, HY, HZ] = unit(KX, KY, KZ + 1);
const toLinear = Float32Array.from({ length: 256 }, (_, i) => (i <= 10 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4));
const FINE = 4095;
/** Linear light back to screen values, with a soft shoulder so that bright spots keep their colour. */
const toScreen = Uint8ClampedArray.from({ length: FINE + 1 }, (_, i) => {
  const v = (i / FINE) * 2;
  const c = v < 0.6 ? v : 0.6 + 0.4 * (1 - Math.exp(-(v - 0.6) / 0.4));
  return Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));
});
const ramp = (a: number, b: number, x: number): number => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
/** Brightness of a studio as polished metal mirrors it, by how far the surface faces up (0) or down (255). */
const ROOM = Float32Array.from({ length: FINE + 1 }, (_, i) => { const y = (i / FINE) * 2 - 1; return 0.2 + 0.95 * ramp(0.12, -0.32, y) * (1 - 0.55 * ramp(-0.5, -0.95, y)) + 0.35 * ramp(0.35, 0.8, y); });

export interface ReliefOptions {
  /** round about an axis that is upright (y) or lies along the picture (x) */
  turned?: 'x' | 'y';
  /** width of the gaps between the pieces of a drawing that close to dark seams, as a share of its size */
  seam?: number;
}

/** Numbers the separate pieces of a drawing. The arrays have a frame of one pixel. */
function pieces(solid: Uint8Array, W: number): Int32Array {
  const id = new Int32Array(solid.length);
  const root: number[] = [0];
  const find = (a: number): number => { while (root[a] !== a) a = root[a] = root[root[a]]; return a; };
  for (let i = W; i < solid.length; i++) {
    if (!solid[i]) continue;
    const [a, b] = [id[i - 1], id[i - W]];
    if (a && b && a !== b) { const [p, q] = [find(a), find(b)]; root[Math.max(p, q)] = Math.min(p, q); }
    if (a || b) id[i] = a || b;
    else { id[i] = root.length; root.push(root.length); }
  }
  for (let i = 0; i < id.length; i++) if (id[i]) id[i] = find(id[i]);
  return id;
}

/**
 * Closes the gaps between the pieces of a drawing: every place with something solid on both sides, at most `gap` pixels apart.
 * Notches such as the one between two legs stay open. Returns how much of each pixel is covered, and for each pixel the nearest one with a colour.
 */
function close(full: Float32Array, w: number, h: number, gap: number): { body: Float32Array; from?: (i: number) => number } {
  if (gap < 1.5) return { body: full };
  // The nearest solid pixel, found by passing it on from neighbour to neighbour.
  const W = w + 2;
  const n = W * (h + 2);
  const FAR = 9999;
  const solid = new Uint8Array(n);
  const dx = new Int16Array(n).fill(FAR);
  const dy = new Int16Array(n).fill(FAR);
  for (let y = 0; y < h; y++) for (let x = 0, i = (y + 1) * W + 1, o = y * w; x < w; x++, i++, o++) if (full[o] > 0.5) { solid[i] = 1; dx[i] = dy[i] = 0; }
  const most = gap * 1.3 + 1;
  const reach = (most / 2 + 1) ** 2;
  const ask = (i: number, j: number, x: number, y: number): void => {
    if (dx[j] === FAR) return;
    const [u, v] = [dx[j] + x, dy[j] + y];
    const d = u * u + v * v;
    if (d <= reach && d < dx[i] * dx[i] + dy[i] * dy[i]) { dx[i] = u; dy[i] = v; }
  };
  for (let y = 1; y <= h; y++) {
    const o = y * W;
    for (let i = o + 1; i <= o + w; i++) if (!solid[i]) { ask(i, i - 1, -1, 0); ask(i, i - W - 1, -1, -1); ask(i, i - W, 0, -1); ask(i, i - W + 1, 1, -1); }
    for (let i = o + w; i > o; i--) if (!solid[i]) ask(i, i + 1, 1, 0);
  }
  for (let y = h; y > 0; y--) {
    const o = y * W;
    for (let i = o + w; i > o; i--) if (!solid[i]) { ask(i, i + 1, 1, 0); ask(i, i + W + 1, 1, 1); ask(i, i + W, 0, 1); ask(i, i + W - 1, -1, 1); }
    for (let i = o + 1; i <= o + w; i++) if (!solid[i]) ask(i, i - 1, -1, 0);
  }
  const id = pieces(solid, W);
  const far = (i: number): number => (dx[i] === FAR ? FAR : Math.sqrt(dx[i] * dx[i] + dy[i] * dy[i]));
  /** The same between the pixels. */
  const between = (x: number, y: number): number => {
    const [x0, y0] = [Math.floor(x), Math.floor(y)];
    const [u, v, i] = [x - x0, y - y0, y0 * W + x0];
    return (far(i) * (1 - u) + far(i + 1) * u) * (1 - v) + (far(i + W) * (1 - u) + far(i + W + 1) * u) * v;
  };
  const sure = new Float32Array(w * h);
  const open = new Float32Array(w * h);
  let some = false;
  for (let y = 1; y <= h; y++) for (let x = 1, i = y * W + 1, o = (y - 1) * w; x <= w; x++, i++, o++) {
    if (solid[i]) continue;
    open[o] = 1;
    if (dx[i] === FAR) continue;
    // From the nearest edge straight across: is there another one?
    const d = far(i);
    const [u, v] = [-dx[i] / d, -dy[i] / d];
    for (let t = Math.max(1, d - 0.5); t + d <= most;) {
      const [qx, qy] = [Math.round(x + u * t), Math.round(y + v * t)];
      if (qx < 1 || qy < 1 || qx > w || qy > h) break;
      const q = qy * W + qx;
      if (solid[q]) {
        // The wider the gap, the less it counts. Within one piece only a slit counts, whose sides run side by side: halfway across both are equally far.
        const half = (t + d) / 2;
        sure[o] = ramp(gap * 1.3, gap * 0.9, t + d);
        if (id[q] === id[i + dy[i] * W + dx[i]]) sure[o] *= ramp(0.76, 0.96, (between(x + u * (half - d), y + v * (half - d)) + 0.5) / half);
        if (sure[o] > 0) some = true;
        break;
      }
      const next = far(q);
      if (next === FAR) break;
      t += Math.max(1, next - 0.6);
    }
  }
  if (!some) return { body: full };
  // The places around a pixel decide together, which gives the seams clean ends.
  const body = Float32Array.from(full);
  const r = Math.max(1, Math.round(gap / 7));
  const [yes, all] = [blur(sure, w, h, r), blur(open, w, h, r)];
  for (let o = 0; o < body.length; o++) if (yes[o] > 0 && open[o]) body[o] = Math.max(full[o], ramp(0.36, 0.52, yes[o] / all[o]));
  return { body, from: (o) => { const i = (Math.floor(o / w) + 1) * W + (o % w) + 1; return dx[i] === FAR ? o : o + dy[i] * w + dx[i]; } };
}

/** Colours the gaps between the pieces of a drawing: the white line of a tennis ball, the stitches of a baseball. */
export function paintGaps({ w, h, rgba, parts: map }: Layer, seam: number, color: RGB, part: number): void {
  const full = new Float32Array(w * h);
  for (let i = 0; i < full.length; i++) full[i] = rgba[i * 4 + 3] / 255;
  const { body } = close(full, w, h, seam * Math.max(w, h));
  for (let i = 0, o = 0; i < full.length; i++, o += 4) {
    if (body[i] <= full[i]) continue;
    const a = full[i] / body[i];
    for (let c = 0; c < 3; c++) rgba[o + c] = rgba[o + c] * a + color[c] * (1 - a);
    rgba[o + 3] = Math.round(body[i] * 255);
    if (map && a < 0.5) map[i] = part;
  }
}

interface Texture {
  weave: Weave;
  material: Material;
  color: RGB;
  marks: Mark[];
  grain: number;
  gloss: number;
  mirror: number;
  thick: number;
  lamp: boolean;
  airy: number;
  deep: number;
  shine: Float32Array;
  /** brightness left in a seam */
  seam: number;
  /** pixels per texture unit */
  s: number;
  run: 'x' | 'y' | 'along';
  small: Float32Array;
  mid: Float32Array;
  wide: Float32Array;
  huge: Float32Array;
  special: Float32Array;
}

/**
 * Paints volume, light and texture over flat colours, in small steps so that a long picture never blocks the page.
 * Returns new pixels of the same size.
 */
export function* reliefSteps({ w, h, rgba, parts: map, grooves, balls }: Layer, parts: Part[], { seam = 0.02, turned }: ReliefOptions = {}): Generator<void, Uint8ClampedArray<ArrayBuffer>> {
  const n = w * h;
  const size = Math.max(w, h);
  const full = new Float32Array(n);
  const solid = new Float32Array(n);
  for (let i = 0, o = 3; i < n; i++, o += 4) {
    full[i] = rgba[o] / 255;
    solid[i] = grooves ? full[i] * (1 - grooves[o - 3] / 255) : full[i];
  }
  const edges: number[] = [];
  if (map) {
    // Where a window or a wheel meets the body there is a fine joint; fur simply runs into skin.
    const hard = parts.map((p) => MATERIALS[p.material].weave !== 'none' && 'thick' in MATERIALS[p.material]);
    for (let y = 1; y < h; y++) for (let x = 1, i = y * w + 1; x < w; x++, i++) {
      const p = map[i];
      if ((p !== map[i - 1] && (hard[p] || hard[map[i - 1]]) && full[i - 1] > 0.5) || (p !== map[i - w] && (hard[p] || hard[map[i - w]]) && full[i - w] > 0.5)) solid[i] *= 0.55;
      // Beside a coat with patches or stripes the mixed colours of the edge would show as a row of light dots: the two sides are mixed once they are painted.
      const q = p !== map[i - 1] ? map[i - 1] : p !== map[i - w] ? map[i - w] : p !== map[i + 1] ? map[i + 1] : map[i + w] ?? p;
      if (q === p || full[i] < 0.9 || !(parts[p].marks.length || parts[q]?.marks.length)) continue;
      for (let c = 0; c < 3; c++) rgba[i * 4 + c] = parts[p].color[c];
      edges.push(i);
    }
  }
  const { body, from } = close(full, w, h, seam * size);
  if (from) for (let i = 0, o = 0; i < n; i++, o += 4) {
    // A seam continues whatever is next to it, only darker.
    if (body[i] <= full[i]) continue;
    const j = from(i) * 4;
    for (let c = 0; c < 3; c++) rgba[o + c] = rgba[o + c] * full[i] + rgba[j + c] * (1 - full[i]);
    if (map && full[i] < 0.5) map[i] = map[j / 4];
  }
  yield;
  const form = inflate(body, w, h, Math.min(150, Math.max(24, Math.round(size / 3))));
  yield;
  const fine = blur(solid, w, h, Math.max(1, Math.round(size * 0.005)));
  yield;
  const bevel = size * 0.006;
  const spun = turned && lathe(body, w, h, turned === 'y');

  const px = size / 100;
  const looks: Texture[] = [];
  for (const p of parts) {
    const m: Finish = MATERIALS[p.material];
    const s = px * (m.size ?? 1) * (p.scale ?? 1);
    // Strands thinner than a pixel cannot be drawn: on small pictures they fade instead of turning into thick ones.
    const thin = m.weave === 'coat' || m.weave === 'strands' || m.weave === 'fibres' ? Math.min(1, (s * 0.3) ** 0.7) : m.weave === 'bumps' ? Math.min(1, (s * 0.55) ** 0.5) : 1;
    const tight = m.tight ?? 10;
    const gloss = p.gloss ?? m.gloss ?? 0;
    looks.push({
      weave: m.weave, material: p.material, color: p.color, marks: p.marks, s,
      grain: (p.grain ?? m.grain) * thin, gloss, mirror: m.mirror ?? 0, thick: p.thick ?? m.thick ?? 9, lamp: !!m.lamp, airy: m.airy ?? 0, deep: (m.deep ?? 0) * (p.bump ?? 1),
      seam: 'thick' in m || m.weave === 'none' ? 0.17 : 0.3,
      shine: Float32Array.from({ length: FINE + 1 }, (_, i) => (i / FINE) ** tight * gloss),
      run: p.run ?? m.run ?? (m.weave === 'fibres' ? (w >= h ? 'x' : 'y') : 'along'),
      small: speckle(Math.max(1, s * 0.3), 3), mid: noise(Math.max(2, s * 2.2), 5), wide: noise(Math.max(4, s * 7), 7), huge: noise(Math.max(8, px * 24), 11),
      special: m.weave === 'pebbles' ? pebbles(Math.max(3, s * 1.5), 13) : noise(Math.max(1.5, s * 1), 19),
    });
    yield;
  }

  const out = new Uint8ClampedArray(n * 4);
  const { f, w: fw } = form;
  // One row of the coarse grid at a time, already mixed between its two neighbours.
  const [rx, ry, rz, ru, rv] = [0, 1, 2, 3, 4].map(() => new Float32Array(fw));
  let work = 0;
  for (let y = 0; y < h; y++) {
    const fy = (y + 0.5) / f + 0.5;
    const iy = Math.floor(fy);
    const ty = fy - iy;
    for (let i = 0, q = iy * fw; i < fw; i++, q++) {
      rx[i] = form.x[q] + (form.x[q + fw] - form.x[q]) * ty;
      ry[i] = form.y[q] + (form.y[q + fw] - form.y[q]) * ty;
      rz[i] = form.z[q] + (form.z[q + fw] - form.z[q]) * ty;
      ru[i] = form.u[q] + (form.u[q + fw] - form.u[q]) * ty;
      rv[i] = form.v[q] + (form.v[q + fw] - form.v[q]) * ty;
    }
    const rowAt = (y & MASK) << BITS;
    const rowUp = ((y - 1) & MASK) << BITS;
    const rowDown = ((y + 1) & MASK) << BITS;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const cover = body[i];
      if (cover < 0.004) continue;
      work++;
      const o = i * 4;
      const t = looks[map ? map[i] : 0] ?? looks[0];

      // --- the way the surface faces
      const fx = (x + 0.5) / f + 0.5;
      const ix = Math.floor(fx);
      const tx = fx - ix;
      let nx = rx[ix] + (rx[ix + 1] - rx[ix]) * tx;
      let ny = ry[ix] + (ry[ix + 1] - ry[ix]) * tx;
      let nz = rz[ix] + (rz[ix + 1] - rz[ix]) * tx;
      const nz0 = nz;
      let high = (nz * f) / size;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (len > 0) { nx /= len; ny /= len; nz /= len; } else nz = 1;
      if (balls && balls[o + 3] > 127) { nx = balls[o] / 127.5 - 1; ny = balls[o + 1] / 127.5 - 1; nz = balls[o + 2] / 255; high = nz; }
      const down = ny;
      if (t.thick < 9) {
        const keep = 1 - (t.thick <= 0 ? 1 : ramp(t.thick * 0.35, t.thick, high)) * 0.9;
        nx *= keep; ny *= keep;
      }
      if (spun) {
        const [i0, j0] = turned === 'y' ? [y, x] : [x, y];
        const side = (j0 + 0.5 - spun.axis) / (spun.r[i0] || 1);
        if (spun.r[i0] && side > -1 && side < 1) {
          const slope = -spun.d[i0];
          const long = Math.sqrt(1 + slope * slope);
          [nx, ny] = turned === 'y' ? [side / long, slope / long] : [slope / long, side / long];
          nz = Math.sqrt(1 - side * side) / long;
        }
      }
      nx += ((x ? fine[i - 1] : 0) - (x < w - 1 ? fine[i + 1] : 0)) * bevel;
      ny += ((y ? fine[i - w] : 0) - (y < h - 1 ? fine[i + w] : 0)) * bevel;

      // --- texture: `tone` lightens and darkens, `bx` and `by` tilt the surface
      const at = rowAt | (x & MASK);
      const small = t.small[at];
      const mid = t.mid[at];
      const wide = t.wide[at];
      const g = t.grain;
      let tone = 0;
      let bx = 0;
      let by = 0;
      let cu = 1;
      let cv = 0;
      let curl = 0;
      if (t.run === 'along' || t.marks.length) {
        // Half the doubled angle, without trigonometry; a small bias lets fur on round shapes run lengthwise.
        // The coat of a thick body lies along the body too, instead of circling round it like the rings of a tree.
        const lie = t.weave === 'coat' ? nz0 * nz0 * ramp(0.05, 0.13, high) * 1.4 : 0;
        const u = ru[ix] + (ru[ix + 1] - ru[ix]) * tx + 0.03 + lie;
        const v = rv[ix] + (rv[ix + 1] - rv[ix]) * tx;
        const l = Math.sqrt(u * u + v * v) || 1;
        cu = Math.sqrt(Math.max(0, (1 + u / l) / 2));
        cv = Math.sqrt(Math.max(0, (1 - u / l) / 2)) * (v < 0 ? -1 : 1);
      }
      const across = cv * cv;
      switch (t.weave) {
        case 'coat': {
          // Short fine hairs in soft tufts. Dark gaps between them stay shallow, light tips stand out.
          let [du, dv] = [cu, cv];
          if (t.run === 'x') { du = 1; dv = mid * 0.1; } else if (t.run === 'y') { du = mid * 0.1; dv = 1; } else { const a = wide * 0.5 + mid * 0.25; du = cu - cv * a; dv = cv + cu * a; }
          const step = Math.max(0.8, t.s * 0.34);
          let sum = small;
          for (let j = 1; j <= 4; j++) {
            const dx = Math.round(du * step * j);
            const dy = Math.round(dv * step * j);
            sum += t.small[(((y + dy) & MASK) << BITS) | ((x + dx) & MASK)] + t.small[(((y - dy) & MASK) << BITS) | ((x - dx) & MASK)];
          }
          sum *= 0.37;
          tone = ((sum > 0 ? sum * 0.95 : sum * 0.7) + mid * 0.3 + wide * 0.3) * g;
          const tilt = (sum * 0.45 + mid * 0.4) * g;
          bx = -dv * tilt;
          by = du * tilt;
          break;
        }
        case 'strands': case 'fibres': {
          let [du, dv] = [cu, cv];
          if (t.run === 'x') { du = 1; dv = mid * 0.06; } else if (t.run === 'y') { du = mid * 0.06; dv = 1; } else { const a = wide * 0.4; du = cu - cv * a; dv = cv + cu * a; }
          const reach = t.weave === 'fibres' ? 7 : 4;
          const step = Math.max(1, t.s * (t.weave === 'fibres' ? 0.6 : 0.34));
          let sum = small;
          for (let j = 1; j <= reach; j++) {
            const dx = Math.round(du * step * j);
            const dy = Math.round(dv * step * j);
            sum += t.small[(((y + dy) & MASK) << BITS) | ((x + dx) & MASK)] + t.small[(((y - dy) & MASK) << BITS) | ((x - dx) & MASK)];
          }
          sum = (sum / Math.sqrt(2 * reach + 1)) * 1.1;
          tone = (sum * 1.05 + mid * 0.25 + wide * 0.35) * g;
          const tilt = sum * g * (t.weave === 'fibres' ? t.deep * 0.7 : 0.35);
          bx = -dv * tilt;
          by = du * tilt;
          break;
        }
        case 'bumps': {
          const left = rowAt | ((x - 1) & MASK);
          const right = rowAt | ((x + 1) & MASK);
          const up = rowUp | (x & MASK);
          const below = rowDown | (x & MASK);
          const k = t.deep * g * t.s;
          const { special, mid: M, wide: W } = t;
          bx = ((W[left] - W[right]) * 3.4 + (M[left] - M[right]) * 1.5 + (special[left] - special[right]) * 0.5) * k;
          by = ((W[up] - W[below]) * 3.4 + (M[up] - M[below]) * 1.5 + (special[up] - special[below]) * 0.5) * k;
          tone = (special[at] * 0.35 + small * 0.25 + mid * 0.4 + wide * 0.45) * g;
          break;
        }
        case 'pebbles': {
          const p = t.special[at];
          tone = ((p < 0.16 ? (p - 0.16) * 4 : (p - 0.16) * 0.5) + wide * 0.4 + mid * 0.2) * g;
          bx = (t.special[rowAt | ((x - 1) & MASK)] - t.special[rowAt | ((x + 1) & MASK)]) * g * t.s * 0.5;
          by = (t.special[rowUp | (x & MASK)] - t.special[rowDown | (x & MASK)]) * g * t.s * 0.5;
          break;
        }
        case 'scallops': {
          const c = Math.max(3, t.s * 1.7);
          const row = Math.floor(y / (c * 0.6));
          const sx = (x / c + (row & 1) * 0.5) % 1;
          const sy = y / (c * 0.6) - row;
          const d = Math.hypot(sx - 0.5, sy * 0.62);
          tone = ((d > 0.5 ? -0.75 : 0.45 - d) + wide * 0.4 + small * 0.12) * g;
          break;
        }
        case 'courses': {
          const bw = Math.max(5, t.s * 3);
          const bh = Math.max(3, t.s * 1.15);
          const row = Math.floor(y / bh);
          const c = x / bw + (row & 1) * 0.5;
          const sx = c - Math.floor(c);
          const sy = y / bh - row;
          const joint = Math.min(sx * bw, (1 - sx) * bw, sy * bh, (1 - sy) * bh) / Math.max(0.8, t.s * 0.17);
          tone = ((joint < 1 ? joint - 1 : (hash(Math.floor(c), row, 3) - 0.5) * 0.8) + small * 0.3 + wide * 0.4) * g;
          break;
        }
        case 'cloth': {
          const c = 3.1416 / Math.max(1.5, t.s * 0.42);
          tone = (Math.sin(x * c) * Math.sin(y * c) * 0.6 + wide * 0.45 + small * 0.2) * g;
          break;
        }
        case 'swirl': {
          // Clouds of a gas planet, drawn out sideways and curled a little.
          const lift = Math.round(t.huge[at] * t.s * 3);
          const row = ((y + lift) & MASK) << BITS;
          const far = ((y * 2 + lift) & MASK) << BITS;
          const q = (x >> 2) & MASK;
          const e = (x & 3) / 4;
          const { mid: M, wide: W } = t;
          curl = M[row | q] + (M[row | ((q + 1) & MASK)] - M[row | q]) * e;
          tone = (curl * 0.8 + (W[far | q] + (W[far | ((q + 1) & MASK)] - W[far | q]) * e) * 0.7 + mid * 0.25) * g;
          break;
        }
        case 'grain': tone = (small * 0.45 + mid * 0.3 + wide * 0.5) * g; break;
      }

      // --- flat colour and its markings
      let r = toLinear[rgba[o]];
      let gr = toLinear[rgba[o + 1]];
      let b = toLinear[rgba[o + 2]];
      for (let k = 0; k < t.marks.length; k++) {
        const m = t.marks[k];
        let q = 0;
        switch (m.kind) {
          case 'belly': q = ramp(0.1, 0.7, down + wide * 0.15 + small * 0.05); break;
          case 'back': q = ramp(-0.05, -0.7, down + wide * 0.15 + small * 0.05); break;
          case 'deep': q = ramp(0, m.size ?? 0.12, high + wide * 0.02); break;
          case 'peaks': q = ramp(0.15, 0.75, wide * 0.7 + mid * 0.35 + t.huge[at] * 0.5); break;
          case 'mottle': q = ramp(0, 0.5, wide * 0.8 + mid * 0.6); break;
          case 'blotches': q = ramp(0.1, 0.17, t.huge[at] + wide * 0.35); break;
          case 'stripes': {
            // Upright on a lying body, level on standing legs.
            const c = 3.1416 / (size * (m.size ?? 0.03));
            const bend = wide * 1.5 + mid * 0.5;
            const s1 = Math.sin((x + y * 0.12) * c + bend);
            const s2 = Math.sin(y * c + bend);
            q = ramp(0.2, 0.45, s1 + (s2 - s1) * ramp(0.35, 0.65, across)) * ramp(0.75, 0.2, down);
            break;
          }
          case 'bands': q = ramp(-0.12, 0.12, Math.sin((x / w) * (m.size ?? 6) * 6.2832 + wide * 0.2)); break;
          case 'rings': q = ramp(-0.12, 0.12, Math.sin((y / h) * (m.size ?? 6) * 6.2832 + wide * 0.2)); break;
          case 'belts': {
            // Uneven belts around a gas planet: `size` is about how many.
            const v = ((y / h) * (m.size ?? 5) + curl * 0.06 + t.huge[at] * 0.1) * 6.2832;
            q = ramp(-0.25, 0.45, Math.sin(v) * 0.7 + Math.sin(v * 1.71 + 1.3) * 0.5 + wide * 0.25);
            break;
          }
          case 'clouds': q = ramp(0.05, 0.6, t.huge[at] * 0.8 + wide * 0.75 + mid * 0.45); break;
          case 'floors': {
            const c = Math.max(2, size * (m.size ?? 0.025));
            const u = (x / c) % 1;
            const v = (y / c) % 1;
            q = u > 0.2 && u < 0.8 && v > 0.22 && v < 0.8 ? 0.55 + 0.45 * hash(Math.floor(x / c), Math.floor(y / c), 9) : 0;
            break;
          }
          default: {
            // One dot in every cell of a jittered grid.
            const c = size * (m.size ?? 0.05);
            const gx = Math.floor(x / c);
            const gy = Math.floor(y / c);
            let best = 9;
            let next = 9;
            let id = 0;
            for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
              const e = hash(gx + u, gy + v, 17);
              const dx = gx + u + 0.15 + e * 0.7 - x / c;
              const dy = gy + v + 0.15 + hash(gx + u, gy + v, 29) * 0.7 - y / c;
              const d = dx * dx + dy * dy;
              if (d < best) { next = best; best = d; id = e; } else if (d < next) next = d;
            }
            best = Math.sqrt(best);
            if (m.kind === 'patches') q = ramp(0.06, 0.13, Math.sqrt(next) - best + mid * 0.03);
            else {
              const rad = 0.24 + id * 0.12 + mid * 0.06;
              q = ramp(rad + 0.05, rad - 0.05, best);
              if (m.kind === 'rosettes') q *= ramp(rad * 0.4, rad * 0.6, best + small * 0.04);
            }
          }
        }
        q *= m.strength ?? 1;
        r += (toLinear[m.color[0]] - r) * q;
        gr += (toLinear[m.color[1]] - gr) * q;
        b += (toLinear[m.color[2]] - b) * q;
      }

      // --- light
      nx += bx; ny += by;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= l; ny /= l; nz /= l;
      const lit = nx * KX + ny * KY + nz * KZ;
      const depth = Math.max(0.1, 1 + tone * 1.3);
      let R: number;
      let G: number;
      let B: number;
      if (t.lamp) {
        const q = (0.7 + 0.42 * nz) * depth;
        R = r * q; G = gr * q; B = b * q;
      } else {
        const shade = (0.1 + 0.15 * (0.5 - ny * 0.5) + 1.02 * (lit > 0 ? lit : 0)) * depth * (1 - t.mirror * 0.7);
        const half = nx * HX + ny * HY + nz * HZ;
        const shine = half > 0 ? t.shine[Math.min(FINE, Math.round(half * FINE))] : 0;
        const e = 1 - nz;
        const back = e * e * e * (0.05 + 0.11 * Math.max(0, nx * 0.8 + ny * 0.3));
        const seen = t.mirror ? ROOM[Math.max(0, Math.min(FINE, Math.round(((turned === 'y' ? nx * 0.85 + ny * 0.5 : ny) + 1) * 0.5 * FINE)))] * t.mirror : 0;
        R = r * (shade + seen * 0.85 + shine * 0.3 + back * 1.5) + seen * 0.3 + shine * 0.7 + back * 0.8;
        G = gr * (shade + seen * 0.85 + shine * 0.3 + back * 1.5) + seen * 0.3 + shine * 0.7 + back * 0.9;
        B = b * (shade + seen * 0.85 + shine * 0.3 + back * 1.5) + seen * 0.3 + shine * 0.7 + back * 1.1;
      }
      // Seams and grooves lie in the shade.
      const open = solid[i] / cover;
      if (open < 1) { const d = open + (1 - open) * t.seam; R *= d; G *= d; B *= d; }
      let alpha = cover;
      if (t.airy) alpha *= 1 - t.airy * (1 - ramp(-0.05, 0.75, high * 9 + (wide * 0.6 + mid * 0.4) * 0.7));
      out[o] = toScreen[R > 2 ? FINE : R < 0 ? 0 : (R * FINE * 0.5) | 0];
      out[o + 1] = toScreen[G > 2 ? FINE : G < 0 ? 0 : (G * FINE * 0.5) | 0];
      out[o + 2] = toScreen[B > 2 ? FINE : B < 0 ? 0 : (B * FINE * 0.5) | 0];
      out[o + 3] = Math.round(alpha * 255);
    }
    if (work > 24000) { work = 0; yield; }
  }
  blend(out, w, edges);
  expose(out);
  return out;
}

/** Black things would vanish on the dark stage, so they are exposed a little longer, the way a photographer does it. */
function expose(px: Uint8ClampedArray): void {
  const LEAST = 0.085;
  const steps = new Uint32Array(1001);
  let n = 0;
  for (let o = 0; o < px.length; o += 4) if (px[o + 3] > 100) { steps[Math.floor((toLinear[px[o]] * 0.2126 + toLinear[px[o + 1]] * 0.7152 + toLinear[px[o + 2]] * 0.0722) * 1000)]++; n++; }
  let at = 1000;
  for (let left = n * 0.1; at > 0 && (left -= steps[at]) > 0;) at--;
  const bright = (at + 0.5) / 1000;
  if (!n || bright >= LEAST) return;
  const gain = Math.min(2.2, (LEAST / bright) ** 0.75);
  const lift = Uint8ClampedArray.from({ length: 256 }, (_, v) => toScreen[Math.min(FINE, Math.round(toLinear[v] * gain * FINE * 0.5))]);
  for (let o = 0; o < px.length; o += 4) for (let c = 0; c < 3; c++) px[o + c] = lift[px[o + c]];
}

/** Mixes the pixels along an edge with their neighbours. */
function blend(px: Uint8ClampedArray, w: number, edges: number[]): void {
  const mixed = edges.map((i) => {
    const sum = [0, 0, 0, 0];
    for (const [j, share] of [[i, 2], [i - 1, 1], [i + 1, 1], [i - w, 1], [i + w, 1]]) {
      if (!px[j * 4 + 3]) continue;
      for (let c = 0; c < 3; c++) sum[c] += px[j * 4 + c] * share;
      sum[3] += share;
    }
    return sum;
  });
  edges.forEach((i, n) => { for (let c = 0; c < 3; c++) px[i * 4 + c] = mixed[n][c] / mixed[n][3]; });
}

/** The same in one go. */
export function relief(layer: Layer, parts: Part[], options?: ReliefOptions): Uint8ClampedArray<ArrayBuffer> {
  const steps = reliefSteps(layer, parts, options);
  for (;;) { const s = steps.next(); if (s.done) return s.value; }
}
