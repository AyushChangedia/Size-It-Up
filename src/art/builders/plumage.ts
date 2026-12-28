/** What the bird recipes share: feathers, folded wings, legs, eyes and patches of colour. */
import { circle, poly, seeded, smooth, through, type Pt } from '../path';
import type { Shape } from '../types';

export type P = Record<string, any>;
export const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const curve = (a: Pt, c: Pt, b: Pt, t: number): Pt => lerp(lerp(a, c, t), lerp(c, b, t), t);
export const xy = ([x, y]: Pt): string => `${x.toFixed(1)} ${y.toFixed(1)}`;
export const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
export const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];

interface Feather { slim?: number; bend?: number; from?: number; blunt?: number }
/** Outline of a feather from its quill to its tip, `w` wide: `slim` = width of the outer half, `bend` = how far it curves aside, `from` = where to begin. */
export const vane = (a: Pt, b: Pt, w: number, { slim = 1, bend = 0, from = 0, blunt = 0.9 }: Feather = {}): string => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy) || 1;
  const end = Math.min(0.42, (w * slim * blunt) / l);
  const at = (t: number, q: number): string => { const s = (q * w) / 2 + bend * Math.sin(Math.PI * Math.min(1, t)); return xy([a[0] + dx * t - (dy / l) * s, a[1] + dy * t + (dx / l) * s]); };
  const side = (q: number): string[] => [at(from + (1 - from) * 0.16, q * 0.9), at(from + (1 - from) * 0.4, q), at(Math.max(from + 0.02, 0.58 - end * 0.3), q * (1 + slim) * 0.5), at(1 - end, q * slim)];
  const [r, s] = [side(1), side(-1)];
  return `M${at(from, 0.7)}C${r[0]} ${r[0]} ${r[1]}C${r[2]} ${r[2]} ${r[3]}C${at(1 - end * 0.35, slim)} ${at(1, slim * 0.55)} ${at(1, 0)}C${at(1, -slim * 0.55)} ${at(1 - end * 0.35, -slim)} ${s[3]}C${s[2]} ${s[2]} ${s[1]}C${s[0]} ${s[0]} ${at(from, -0.7)}z`;
};
/** A feather that lies on others: a fine groove around it, its colour, a tip or an edge of another one, bars across it, a paler shaft. */
export const feather = (a: Pt, b: Pt, w: number, tone: string, o: Feather & { gap?: number; bars?: number; tip?: [string, number]; edge?: string; shaft?: number } = {}): Shape[] => {
  const d = vane(a, b, w, o);
  const s: Shape[] = [['k', d, o.gap ?? 2.4], on(d, o.tip ? o.tip[0] : tone)];
  if (o.tip) s.push(on(vane(a, lerp(a, b, 1 - o.tip[1]), w * 1.02, o), tone));
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy) || 1;
  const across = (t: number, q: number): Pt => { const c = (q * w * 0.62) + (o.bend ?? 0) * Math.sin(Math.PI * t); return [a[0] + dx * t - (dy / l) * c, a[1] + dy * t + (dx / l) * c]; };
  if (o.edge) s.push(['k', vane(a, b, w * 0.86, { ...o, from: 0.3 }), w * 0.09, o.edge]);
  for (const i of range(o.bars ?? 0)) { const t = 0.94 - (i * 0.66) / (o.bars ?? 1); const h = 0.27 / (o.bars ?? 1); s.push(inlay(poly([across(t, -1), across(t - h * 0.4, 0), across(t, 1), across(t - h, 1), across(t - h * 1.4, 0), across(t - h, -1)]), 'barring', 0.85)); }
  if (o.shaft) s.push(['k', `M${xy(across(0.2, 0))}L${xy(across(0.95, 0))}`, o.shaft, 'tint']);
  return s;
};
/** A shape set off by a groove. */
export const near = (d: string, tone: string): Shape[] => [['k', d, 2], on(d, tone)];

/** [name of the part, outline, strength]: a patch of colour that fades out at its edge; "!" after the name = with a hard edge */
export type Mark = [string, string, number?];
/** How the feathers of a folded wing are marked. */
export interface Wing {
  /** pale edges: 1 = on the quills, 2 = on all feathers */
  edges?: number;
  wingbar?: 'median' | 'greater' | 'both' | 'pigeon';
  /** small dots of the colour "edging" on the coverts */
  dots?: number;
  /** bars across the long quills */
  wingbars?: number;
  /** another colour at the tips of the primaries, and how much of them */
  tips?: [string, number];
}

/** A folded wing seen from the side: primaries at the tip, then secondaries, the three broad tertials, two rows of coverts, the shoulder. */
export const folded = (S: Pt, W: Pt, up: number, down: number, b: Wing = {}): Shape[] => {
  const [dx, dy] = [W[0] - S[0], W[1] - S[1]];
  const l = Math.hypot(dx, dy);
  const [nx, ny] = [dy / l, -dx / l]; // towards the lower edge
  const width = (t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t)) ** 0.62) ** 0.8;
  const at = (t: number, q: number): Pt => { const w = q * (q < 0 ? up : down) * width(t); return [S[0] + dx * t + nx * w, S[1] + dy * t + ny * w]; };
  const deep = up + down;
  const o = { gap: 2.2, blunt: 1.1 };
  const s: Shape[] = [on(smooth([...range(9).map((i) => at(0.02 + i * 0.11, -1)), ...range(8).map((i) => at(0.84 - i * 0.11, 1))], true, 0.15), 'remiges')];
  range(6).reverse().forEach((i) => { const tip: Pt = [W[0] - (dx / l) * i * l * 0.052 - nx * i * deep * 0.045, W[1] - (dy / l) * i * l * 0.052 - ny * i * deep * 0.045]; s.push(...feather(at(0.42, 0.75 - 0.14 * i), tip, deep * 0.24, 'remiges', { ...o, slim: 0.72, blunt: 1.6, bars: b.wingbars && b.wingbars + 1, tip: b.tips, ...(b.edges ? { edge: 'edging' } : {}) })); });
  range(6).forEach((i) => s.push(...feather(at(0.26, 0.8 - 0.26 * i), at(0.63 + 0.03 * i, 0.96 - 0.23 * i), deep * 0.27, 'secondary', { ...o, bars: b.wingbars, ...(b.edges ? { edge: 'edging' } : {}), ...(b.wingbar === 'pigeon' ? { tip: ['barring', 0.2] as [string, number] } : {}) })));
  [[0.76, -0.22, 0.26, -0.1], [0.69, -0.5, 0.22, -0.4], [0.6, -0.78, 0.18, -0.7]].forEach(([t, q, t0, q0]) => s.push(...feather(at(t0, q0), at(t, q), deep * 0.34, 'secondary', { ...o, ...(b.edges ? { edge: 'edging' } : {}) })));
  for (const [t0, t1, n, w, tone] of [[0.1, 0.44, 8, 0.27, 'tectrices'], [0.04, 0.29, 7, 0.27, 'median'], [0.02, 0.18, 6, 0.27, 'shoulder']] as const) range(n).forEach((i) => {
    const q = 0.94 - (i * 1.7) / (n - 1);
    s.push(...feather(at(t0, q * 0.9), at(t1 + 0.035 * (i / n), q), deep * w, tone, { ...o, blunt: 1.3, ...(b.edges === 2 ? { edge: 'edging' } : {}), ...((b.wingbar === 'both' && tone !== 'shoulder') || (b.wingbar === 'median' && tone === 'median') || (b.wingbar === 'greater' && tone === 'tectrices') ? { tip: ['wingbar', tone === 'median' ? 0.16 : 0.12] as [string, number] } : b.wingbar === 'pigeon' && tone === 'tectrices' ? { tip: ['barring', 0.34] as [string, number] } : {}) }));
  });
  s.push(on(smooth([at(0.005, 0), at(0.03, -0.95), at(0.08, -0.9), at(0.105, 0), at(0.08, 0.92), at(0.03, 0.95)], true, 0.16), 'shoulder'));
  const r = seeded(`${S}`);
  range(b.dots ?? 0).forEach(() => { const [x, y] = at(0.14 + 0.3 * r(), 0.9 - 1.6 * r()); s.push(inlay(circle(x, y, deep * 0.028), 'edging', 0.9)); });
  return s;
};

/** Reads "x,y x,y" */
export const pairs = (d: string): Pt[] => d.trim().split(/\s+/).map((q) => q.replace('!', '').split(',').map(Number) as Pt);

export type Leg = { thigh: number; shank: number; toe: number; bare?: number; tibia?: string; skin?: string; toes?: number; claw?: number; web?: string };
/** Draws in percent of the measured stretch: `at` turns such a point into one of the picture. */
export const pen = (id: string, K: number, dx: number, dy: number) => {
  const s: Shape[] = [];
  const r = seeded(id);
  const at = ([x, y]: Pt): Pt => [(x + dx) * K, (y + dy) * K];
  const draw = (d: string, closed = true): string => through(d, (x, y) => at([x, y]), closed);
  const middle = (q: Pt[]): Pt => [0, 1].map((k) => q.reduce((sum, v) => sum + v[k], 0) / q.length) as Pt;
  const inside = (zone: Pt[], x: number, y: number) => zone.reduce((odd, [u, v], i) => { const [p, q] = zone[(i + 1) % zone.length]; return v > y !== q > y && x < ((p - u) * (y - v)) / (q - v) + u ? !odd : odd; }, false);
  return {
    s, r, at, draw,
    /** a solid part, set off by a groove */
    part: (d: string, tone?: string, groove = 2): void => { s.push(['k', draw(d), groove], ['p', draw(d), '', 1, tone]); },
    /** patches of colour on what has been drawn */
    paint: (marks: Mark[] = []): void => marks.forEach(([name, d, alpha = 1]) => {
      const hard = name.endsWith('!');
      const q = pairs(d);
      const [mx, my] = middle(q);
      for (const [size, a] of hard ? [[1, 1]] : [[1.14, 0.24], [1.07, 0.36], [1, 0.5], [0.93, 0.62], [0.86, 0.9]]) s.push(inlay(smooth(q.map(([x, y]) => at([mx + (x - mx) * size, my + (y - my) * size])), true, 0.17), hard ? name.slice(0, -1) : name, a * alpha));
    }),
    /** a feather between two points, `w` percent wide */
    quill: (a: Pt, b: Pt, w: number, tone: string, o: Parameters<typeof feather>[4] = {}): void => { s.push(...feather(at(a), at(b), w * K, tone, o)); },
    /** `n` points strewn evenly over an area, lowest first */
    strew: (area: string, n: number): Pt[] => {
      const zone = pairs(area);
      const [xs, ys] = [zone.map((q) => q[0]), zone.map((q) => q[1])];
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const step = Math.sqrt(((x1 - x0) * (y1 - y0) * 0.72) / n);
      return range(Math.ceil((y1 - y0) / step) + 1).flatMap((j) => range(Math.ceil((x1 - x0) / step) + 1).map((i): Pt => [x0 + (i + (j % 2) * 0.5 + (r() - 0.5) * 0.5) * step, y1 - (j + (r() - 0.5) * 0.4) * step])).filter(([x, y]) => inside(zone, x, y));
    },
    eye: ([ex, ey, er, kind]: [number, number, number, ('iris' | 'ring')?]): void => {
      const spot = (q: number, tone: string, x = 0, y = 0): Shape => on(circle(...at([ex + x * er, ey + y * er]), er * q * K), tone);
      if (kind) s.push(spot(kind === 'ring' ? 1.55 : 1.2, kind === 'ring' ? 'eyering' : 'dark'), spot(1, kind === 'ring' ? 'dark' : 'eyering'), spot(kind === 'ring' ? 0.5 : 0.52, 'dark'));
      else s.push(spot(1.3, 'shade'), spot(1, 'dark'));
      s.push(spot(0.24, 'gleam', -0.3, -0.36));
    },
    /** Thigh, the backward-pointing ankle that looks like a knee, shank and toes. */
    leg: (hip: Pt, ankle: Pt, foot: Pt, { thigh, shank, toe, bare = 0, tibia, skin = 'tarsus', toes = 3, claw = 1, web }: Leg): void => {
      const [dx, dy] = [ankle[0] - hip[0], ankle[1] - hip[1]];
      const l = Math.hypot(dx, dy);
      const side = (t: number, w: number, a = hip): Pt => at([a[0] + dx * t - (dy / l) * w, a[1] + dy * t + (dx / l) * w]);
      const [ax, ay] = ankle;
      const low: Pt = [foot[0], foot[1] - shank * 0.55];
      const h = shank / 2;
      // Toes first: the hind one, then those in front
      const nail = (from: Pt, to: Pt, w: number): void => { const n = lerp(from, to, 1.2); s.push(on(poly([at([to[0] - w * 0.35, to[1] - w * 0.42]), at([n[0], n[1] + w * 0.2]), at([to[0] - w * 0.35, to[1] + w * 0.42])]), 'nail2')); };
      const ground = foot[1] - shank * 0.3;
      if (web) s.push(on(poly([at([low[0] - h * 0.6, low[1]]), at([low[0] + toe, ground - shank * 0.1]), at([low[0] + toe * 0.7, ground]), at([low[0] - h, ground])]), web));
      if (toes > 2) { const to: Pt = [low[0] - toe * 0.4, ground - shank * 0.16]; if (claw) nail(low, to, shank * 0.5); s.push(['k', vane(at([low[0] + h, low[1]]), at(to), shank * 0.6 * K, { slim: 0.7 }), 1.4], on(vane(at([low[0] + h, low[1]]), at(to), shank * 0.6 * K, { slim: 0.7 }), skin)); }
      for (const [q, up, w] of (toes === 2 ? [[0.62, 0.36, 0.62], [1, 0.2, 1]] : [[0.84, 0.62, 0.58], [1, 0.28, 0.72], [0.72, 0.14, 0.62]]) as [number, number, number][]) {
        const to: Pt = [low[0] + toe * q, ground - shank * up * 0.62];
        if (claw) nail(low, to, shank * w * claw);
        const d = vane(at([low[0] - h * 0.4, low[1] + shank * 0.08]), at(to), shank * w * K, { slim: 0.74, blunt: 1 });
        s.push(['k', d, 1.5], on(d, skin));
        range(5).forEach((i) => { const p = lerp(low, to, 0.36 + i * 0.13); s.push(['k', `M${xy(at([p[0], p[1] - shank * 0.3]))}l${(shank * 0.08 * K).toFixed(1)} ${(shank * 0.5 * K).toFixed(1)}`, 0.9]); });
      }
      if (bare) { const d = poly([side(1 - bare - 0.12, h * 1.05), side(1, h * 1.02), side(1, -h * 1.02), side(1 - bare - 0.12, -h * 1.05)]); s.push(['k', d, 1.6], on(d, skin)); }
      const shin = smooth([side(0.72, h * 1.05), side(0.94, h * 1.12), at([ax - h * 1.3, ay + shank * 0.35]), at([lerp(ankle, low, 0.3)[0] - h * 0.9, lerp(ankle, low, 0.3)[1]]), at([lerp(ankle, low, 0.75)[0] - h * 0.84, lerp(ankle, low, 0.75)[1]]), at([low[0] - h * 1.1, low[1] + shank * 0.2]), at([low[0] + h * 1.2, low[1] + shank * 0.2]), at([lerp(ankle, low, 0.75)[0] + h * 0.84, lerp(ankle, low, 0.75)[1]]), at([lerp(ankle, low, 0.3)[0] + h * 0.9, lerp(ankle, low, 0.3)[1]]), at([ax + h * 1.25, ay + shank * 0.3]), side(0.94, -h * 1.05), side(0.72, -h * 1.05)], true, 0.14);
      s.push(['k', shin, 1.6], on(shin, skin));
      range(9).forEach((i) => { const p = lerp(ankle, low, 0.12 + i * 0.094); s.push(['k', `M${xy(at([p[0] - h * 0.2, p[1]]))}q${(h * 0.7 * K).toFixed(1)} ${(shank * 0.16 * K).toFixed(1)} ${(h * 1.3 * K).toFixed(1)} 0`, 0.9]); });
      const end = 1 - bare;
      const drum = smooth([side(-0.08, thigh * 0.3), side(0.1, thigh * 0.5), side(end * 0.45, thigh * 0.44), side(end * 0.8, Math.max(h * 1.25, thigh * 0.2)), side(end, h * 1.1), side(end, -h * 1.1), side(end * 0.8, -Math.max(h * 1.2, thigh * 0.17)), side(end * 0.45, -thigh * 0.38), side(0.1, -thigh * 0.5), side(-0.08, -thigh * 0.3)], true, 0.15);
      s.push(['k', drum, 1.6], ['p', drum, '', 1, tibia]);
    },
  };
};
export type Pen = ReturnType<typeof pen>;
