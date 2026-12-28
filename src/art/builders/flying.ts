/** Birds on the wing. */
import { circle, ellipse, poly, seeded, smooth, through, type Pt } from '../path';
import type { Art, Shape } from '../types';
import { curve, feather, inlay, lerp, near, on, range, type Mark, type P } from './plumage';

interface Soaring {
  /** bill tip to tail tip, and all other measures, as shares of the wingspan */
  len: number;
  /** from the bill tip to the line through the shoulders */
  at: number;
  /** depth of the wing at the body and at the wrist */
  root: number;
  hand: number;
  /** wrist: how far out (1 = wing tip) and how far forward */
  wrist: [number, number];
  /** how far the wing tip lies behind the shoulder */
  tip: number;
  /** control point for the trailing edge of the hand: how far out, how far back */
  out: [number, number];
  /** width of the outer primaries as a share of the space they have: under 1 they stand apart like fingers */
  finger?: number;
  /** half width of the body */
  trunk: number;
  /** half width and centre of the head, measured from the bill tip; half width of the neck */
  head: [number, number, number];
  bill: { w: number; hook?: boolean; knob?: boolean; black?: number };
  /** length, half width at the end, shape */
  tail: [number, number, 'round' | 'square' | 'wedge' | 'fork' | 'point' | 'streamers'];
  legs?: number;
  bars?: number;
  /** black tips of the secondaries, white bar on the coverts … */
  secondaries?: [string, number];
  coverBar?: boolean;
  /** the hand is as dark as "tips" */
  dark?: boolean;
  /** everything outside the arm belongs to the inner wing's colour */
  panel?: boolean;
  spots?: number;
  extra?: 'owl' | 'tufts' | 'ruff' | 'crest' | 'mask' | 'cap' | 'pouch' | 'helmet' | 'swallow';
}
const EAGLE: Soaring = { len: 0.41, at: 0.125, root: 0.15, hand: 0.158, wrist: [0.42, 0.022], tip: 0.012, out: [0.88, 0.155], finger: 0.5, trunk: 0.04, head: [0.02, 0.05, 0.026], bill: { w: 0.013, hook: true }, tail: [0.165, 0.062, 'round'] };
const SOARING: Record<string, Soaring> = {
  eagle: EAGLE,
  'bald-eagle': { ...EAGLE, len: 0.42, wrist: [0.42, 0.012], hand: 0.15, head: [0.022, 0.052, 0.028], bill: { w: 0.017, hook: true }, tail: [0.15, 0.06, 'round'] },
  'sea-eagle': { ...EAGLE, len: 0.385, at: 0.13, root: 0.152, hand: 0.158, wrist: [0.44, 0.012], tip: 0.02, out: [0.94, 0.165], head: [0.021, 0.054, 0.027], bill: { w: 0.018, hook: true }, tail: [0.1, 0.055, 'wedge'] },
  harpy: { ...EAGLE, len: 0.49, at: 0.14, root: 0.18, hand: 0.19, wrist: [0.42, 0.018], tip: 0.05, out: [0.95, 0.19], finger: 0.56, trunk: 0.048, head: [0.03, 0.062, 0.03], bill: { w: 0.018, hook: true }, tail: [0.215, 0.052, 'round'], bars: 4, extra: 'crest' },
  vulture: { ...EAGLE, len: 0.4, at: 0.125, root: 0.148, hand: 0.178, wrist: [0.4, 0.012], tip: 0.022, out: [0.93, 0.175], finger: 0.46, trunk: 0.044, head: [0.0125, 0.045, 0.014], bill: { w: 0.011, hook: true }, tail: [0.115, 0.05, 'square'], extra: 'ruff' },
  condor: { ...EAGLE, len: 0.42, at: 0.13, root: 0.15, hand: 0.158, wrist: [0.4, 0.01], tip: 0.004, out: [0.97, 0.18], finger: 0.44, trunk: 0.046, head: [0.0135, 0.048, 0.014], bill: { w: 0.012, hook: true }, tail: [0.14, 0.05, 'square'], dark: true, extra: 'ruff' },
  osprey: { ...EAGLE, len: 0.36, at: 0.115, root: 0.112, hand: 0.118, wrist: [0.4, 0.035], tip: 0.05, out: [0.88, 0.125], finger: 0.52, trunk: 0.032, head: [0.0195, 0.046, 0.022], bill: { w: 0.011, hook: true }, tail: [0.13, 0.05, 'square'], bars: 3, extra: 'mask' },
  kite: { ...EAGLE, len: 0.35, at: 0.09, root: 0.105, hand: 0.13, wrist: [0.38, 0.03], tip: 0.045, out: [0.88, 0.13], finger: 0.5, trunk: 0.026, head: [0.016, 0.036, 0.019], bill: { w: 0.009, hook: true }, tail: [0.185, 0.058, 'fork'], dark: true },
  falcon: { len: 0.41, at: 0.12, root: 0.145, hand: 0.15, wrist: [0.36, 0.04], tip: 0.085, out: [0.66, 0.135], trunk: 0.046, head: [0.029, 0.052, 0.036], bill: { w: 0.013, hook: true }, tail: [0.165, 0.042, 'square'], bars: 5, dark: true, extra: 'helmet' },
  kestrel: { len: 0.45, at: 0.115, root: 0.122, hand: 0.132, wrist: [0.35, 0.03], tip: 0.07, out: [0.7, 0.125], trunk: 0.036, head: [0.025, 0.046, 0.03], bill: { w: 0.01, hook: true }, tail: [0.22, 0.042, 'round'], dark: true, spots: 26 },
  owl: { len: 0.41, at: 0.115, root: 0.17, hand: 0.178, wrist: [0.4, 0.012], tip: 0.05, out: [0.97, 0.185], finger: 0.84, trunk: 0.052, head: [0.052, 0.058, 0.05], bill: { w: 0 }, tail: [0.13, 0.062, 'round'], bars: 5, extra: 'owl' },
  'eagle-owl': { len: 0.4, at: 0.115, root: 0.165, hand: 0.175, wrist: [0.4, 0.014], tip: 0.045, out: [0.96, 0.18], finger: 0.8, trunk: 0.054, head: [0.05, 0.058, 0.05], bill: { w: 0 }, tail: [0.13, 0.062, 'round'], bars: 5, extra: 'tufts' },
  albatross: { len: 0.4, at: 0.165, root: 0.068, hand: 0.062, wrist: [0.5, 0.018], tip: 0.03, out: [0.76, 0.05], trunk: 0.04, head: [0.0185, 0.072, 0.022], bill: { w: 0.011, hook: true }, tail: [0.07, 0.03, 'round'], secondaries: ['tips', 0.45], dark: true },
  gannet: { len: 0.52, at: 0.215, root: 0.092, hand: 0.092, wrist: [0.45, 0.032], tip: 0.055, out: [0.72, 0.09], trunk: 0.038, head: [0.0175, 0.085, 0.02], bill: { w: 0.012 }, tail: [0.13, 0.024, 'point'], dark: true },
  tern: { len: 0.48, at: 0.115, root: 0.105, hand: 0.098, wrist: [0.37, 0.038], tip: 0.06, out: [0.64, 0.085], trunk: 0.026, head: [0.0195, 0.06, 0.021], bill: { w: 0.009 }, tail: [0.24, 0.052, 'streamers'], extra: 'cap' },
  frigatebird: { len: 0.44, at: 0.155, root: 0.088, hand: 0.092, wrist: [0.4, 0.055], tip: 0.065, out: [0.68, 0.085], trunk: 0.032, head: [0.016, 0.066, 0.018], bill: { w: 0.009, hook: true }, tail: [0.2, 0.05, 'streamers'], coverBar: true, extra: 'pouch' },
  pelican: { len: 0.55, at: 0.265, root: 0.128, hand: 0.135, wrist: [0.42, 0.018], tip: 0.022, out: [0.9, 0.135], finger: 0.58, trunk: 0.055, head: [0.021, 0.165, 0.03], bill: { w: 0.019 }, tail: [0.055, 0.042, 'round'], secondaries: ['remiges', 0] },
  marabou: { len: 0.44, at: 0.185, root: 0.15, hand: 0.155, wrist: [0.42, 0.014], tip: 0.022, out: [0.92, 0.155], finger: 0.52, trunk: 0.05, head: [0.0165, 0.118, 0.022], bill: { w: 0.017 }, tail: [0.09, 0.045, 'square'], legs: 0.14, coverBar: true },
  heron: { len: 0.48, at: 0.172, root: 0.155, hand: 0.165, wrist: [0.42, 0.012], tip: 0.055, out: [0.93, 0.17], finger: 0.62, trunk: 0.04, head: [0.0165, 0.103, 0.021], bill: { w: 0.012 }, tail: [0.09, 0.042, 'square'], legs: 0.13 },
  swan: { len: 0.68, at: 0.42, root: 0.135, hand: 0.14, wrist: [0.42, 0.016], tip: 0.03, out: [0.88, 0.14], finger: 0.62, trunk: 0.062, head: [0.0165, 0.062, 0.0145], bill: { w: 0.012, knob: true }, tail: [0.07, 0.04, 'wedge'] },
  swallow: { len: 0.54, at: 0.13, root: 0.14, hand: 0.118, wrist: [0.27, 0.035], tip: 0.115, out: [0.6, 0.12], trunk: 0.044, head: [0.034, 0.05, 0.04], bill: { w: 0.012 }, tail: [0.29, 0.06, 'streamers'], extra: 'swallow' },
};

/** A bird on spread wings, seen from above. */
export const soaring = ({ style = 'eagle', ...own }: P, id: string): Art => {
  const b: Soaring = { ...(SOARING[style] ?? EAGLE), ...own };
  const r = seeded(id);
  const K = 1000;
  const top = Math.max(0, (b.wrist[1] - b.at) * K + 6);
  const Y = top + b.at * K; // the line through the shoulders
  const L = b.len * K;
  const [trunk, headR, headY, neck] = [b.trunk * K, b.head[0] * K, top + b.head[1] * K, b.head[2] * K];
  const s: Shape[] = [];
  const both = (d: (x: (v: number) => number) => Shape[]): void => { for (const side of [-1, 1]) s.push(...d((v) => 500 + side * v)); };
  const tailLong = b.tail[0] * K;
  const base = top + L - tailLong;
  let bottom = top + L;
  if (b.legs) {
    bottom += b.legs * K * 0.45;
    both((x) => [['s', `M${x(trunk * 0.24)} ${(base - 6).toFixed(1)}L${x(trunk * 0.2)} ${(bottom - 34).toFixed(1)}`, 7, 1, 'tarsus'], ...[-7, 0, 7].map((d): Shape => ['s', `M${x(trunk * 0.2)} ${(bottom - 36).toFixed(1)}L${x(trunk * 0.2 + d)} ${(bottom - 2.5).toFixed(1)}`, 4, 1, 'tarsus'])]);
  }
  // Tail, the middle pair on top
  const half = b.tail[1] * K;
  const profile: Record<string, (u: number) => number> = { round: (u) => 1 - 0.12 * u * u, square: (u) => 1 - 0.03 * u * u, wedge: (u) => 1 - 0.34 * u ** 1.4, fork: (u) => 0.72 + 0.28 * u, point: (u) => 1 - 0.55 * u, streamers: (u) => 0.42 + 0.58 * u ** 3 };
  range(6).reverse().forEach((i) => both((x) => {
    const u = i / 5;
    const long = tailLong * profile[b.tail[2]](u);
    const w = (half / 5) * (b.tail[2] === 'streamers' ? 1.7 - 0.8 * u : 1.75);
    return feather([x(trunk * 0.2 * u), base - 26], [x(half * u + (i ? 0 : w * 0.12)), base + long], w, 'rectrices', { bars: b.bars, tip: style === 'kestrel' ? ['tips', 0.13] : undefined, slim: b.tail[2] === 'streamers' ? 1 - 0.6 * u : 1, gap: 2 });
  }));

  // Wings
  const [A, W, T]: Pt[] = [[trunk * 0.62, 0], [b.wrist[0] * 500, -b.wrist[1] * K], [500, b.tip * K]];
  const [Q0, Q1, C]: Pt[] = [[trunk * 0.6, b.root * K], [W[0] * 0.97, W[1] + b.hand * K], [b.out[0] * 500, b.out[1] * K]];
  const depth = b.hand * K;
  const n = Math.max(9, Math.round((Q1[0] - Q0[0]) / (depth * 0.13 + 7)));
  const fingers = b.finger !== undefined;
  const lead = (t: number): Pt => { const p = lerp(A, W, t); return [p[0], p[1] - Math.sin(Math.PI * t) * depth * 0.02]; }; // front edge of the arm
  const back = (t: number): Pt => curve(Q0, [(Q0[0] + Q1[0]) / 2, Math.max(Q0[1], Q1[1]) + depth * 0.045], Q1, t); // tips of the secondaries
  const primary = range(10).map((i): [Pt, Pt, number] => {
    const t = i / 9;
    const q = fingers ? t ** 0.92 : t ** 0.8;
    const tip = curve(Q1, C, T, q);
    const next = curve(Q1, C, T, fingers ? (t + 0.111) ** 0.92 : (t + 0.111) ** 0.8);
    const root: Pt = [W[0] + (T[0] - W[0]) * (0.01 + 0.4 * t), W[1] + (T[1] - W[1]) * 0.42 * t ** 1.6 + depth * (0.17 - 0.09 * t)];
    return [root, tip, Math.hypot(next[0] - tip[0], next[1] - tip[1])];
  });
  // Outline of the arm and hand in front of the quills
  const front: Pt[] = [...range(7).map((i) => lead(i / 6)), [W[0] + 12, W[1] + 1.4], ...[0.25, 0.5].map((t): Pt => { const p = lerp(W, T, t); return [p[0], p[1] - (T[1] - W[1]) * (fingers ? 0.08 : 0.16) * Math.sin(Math.PI * t) - (fingers ? 3 : 1)]; })];
  both((x) => {
    const at = ([u, v]: Pt): Pt => [x(u), Y + v];
    const flip = x(1) > 500 ? 1 : -1;
    const out: Shape[] = [];
    primary.map((q, i): [number, [Pt, Pt, number]] => [i, q]).reverse().forEach(([i, [from, tip, gap]]) => {
      const free = fingers && i > 3;
      const w = free ? Math.max(14, gap * 1.22) : Math.max(gap * 1.7, depth * 0.15);
      out.push(...feather(at(from), at(tip), w, b.dark || i > 9 ? 'tips' : 'remiges', { slim: free ? (b.finger ?? 1) : fingers ? 0.86 : i > 7 ? 0.62 : 0.84, bend: flip * (fingers ? (free ? -5 : -3) : -4), bars: b.bars, shaft: 0.9, gap: 2.2 }));
    });
    range(n).reverse().forEach((i) => {
      const t = (i + 0.5) / n;
      const w = ((Q1[0] - Q0[0]) / n) * 1.5;
      const p = lead(t);
      const tip = back(t);
      out.push(...feather(at([p[0] - 2, p[1] + depth * 0.26]), at([tip[0] + (r() - 0.5) * 2, tip[1] - r() * 4]), w, 'remiges', { bars: b.bars, tip: b.secondaries && b.secondaries[1] ? b.secondaries : undefined, shaft: 0.7, gap: 2 }));
    });
    const grip = lerp(W, T, 0.5);
    out.push(['p', smooth([[trunk * 0.5, 0], ...[0.35, 0.7, 1].map(lead), [grip[0], grip[1] - 1], [grip[0] - 4, grip[1] + depth * 0.12], [W[0] + (T[0] - W[0]) * 0.22, W[1] + (T[1] - W[1]) * 0.1 + depth * 0.34], ...[1, 0.6, 0.2].map((t): Pt => lerp(lead(t), back(t), 0.4))].map((q) => at(q as Pt)), true, 0.12), '', 1, b.dark ? 'tips' : 'tectrices']);
    // Greater and median coverts, then the small feathers along the front as one surface
    for (const [share, q, w, tone] of [[0.52, 1, 1.5, 'tectrices'], [0.34, 1.25, 1.6, 'median']] as const) {
      const m = Math.round(n * q);
      range(m).reverse().forEach((i) => { const t = (i + 0.5) / m; const p = lead(t); const to = lerp(p, back(t), share); out.push(...feather(at([p[0], p[1] + depth * 0.05]), at([to[0], to[1] + (r() - 0.5) * 3]), ((Q1[0] - Q0[0]) / m) * w, tone, { gap: 1.7, blunt: 1.2, ...(b.coverBar && share > 0.4 ? { tip: ['wingbar', 0.3] as [string, number] } : {}) })); });
      primary.map((v, i): [number, [Pt, Pt, number]] => [i, v]).reverse().forEach(([i, [from, tip]]) => { if (i > 8) return; const to = lerp(from, tip, share * 0.62); out.push(...feather(at([from[0], from[1] - 5]), at(to), depth * (0.13 - 0.03 * share), b.dark ? 'tips' : 'tectrices', { gap: 1.7, blunt: 1.2 })); });
    }
    const strip = (line: Pt[], deep: number, thin = deep): string => smooth([...line, ...[...line].reverse().map(([u, v], i): Pt => [u - 1, v + depth * (i ? deep : thin)])].map(at), true, 0.12);
    out.push(['p', strip(front.slice(6), 0.12, 0.04), '', 1, b.dark ? 'tips' : 'tectrices'], ['p', strip(front.slice(0, 8), 0.2, 0.12)], ...feather(at([W[0] - depth * 0.06, W[1] + depth * 0.06]), at([W[0] + depth * 0.4, W[1] + (T[1] - W[1]) * 0.1 + depth * 0.09]), depth * 0.09, b.dark ? 'tips' : 'tectrices', { gap: 1.6 }));
    range(Math.round(n * 1.6)).forEach((i) => { const t = (i + 0.5) / (n * 1.6); const p = lead(t); const [u, v] = at([p[0], p[1] + depth * (0.07 + 0.07 * (i % 2))]); out.push(['k', `M${(u - 7).toFixed(1)} ${v.toFixed(1)}q7 9 14 0`, 1, 'far']); });
    range(b.spots ?? 0).forEach(() => { const t = r(); const p = lead(t); const [u, v] = at([p[0], p[1] + depth * (0.08 + 0.42 * r())]); out.push(inlay(ellipse(u, v, 4.2, 3), 'barring', 0.9)); });
    return out;
  });

  // Body
  const long = base - Y;
  const flank: Pt[] = [[neck, headY + headR * 0.6], [neck * 1.05, headY + (Y - headY) * 0.62], [trunk * 0.93, Y - long * 0.02], [trunk, Y + long * 0.24], [trunk * 0.86, Y + long * 0.56], [trunk * 0.5, Y + long * 0.95], [trunk * 0.24, base + 8]];
  const hull = smooth([...flank.map(([u, v]): Pt => [500 + u, v]), ...[...flank].reverse().map(([u, v]): Pt => [500 - u, v])], true, 0.15);
  s.push(['k', hull, 2.4], ['p', hull]);
  range(6).forEach((j) => range(5 + (j % 2)).forEach((i) => { const m = 5 + (j % 2); const w = (trunk * 1.5 * (1 - j * 0.06)) / m; const u = 500 + (i - (m - 1) / 2) * w; const v = Y + long * (0.04 + j * 0.12); s.push(['k', `M${(u - w / 2).toFixed(1)} ${v.toFixed(1)}q${(w / 2).toFixed(1)} ${(w * 0.9).toFixed(1)} ${w.toFixed(1)} 0`, 1.1, 'far']); }));
  range(b.spots ? 10 : 0).forEach(() => s.push(inlay(ellipse(500 + (r() - 0.5) * trunk * 1.3, Y + long * (0.05 + 0.6 * r()), 4.2, 3), 'barring', 0.9)));

  // Neck, head and bill
  const beak = headY - headR * 0.72;
  const billW = b.bill.w * K;
  const owl = b.extra === 'owl' || b.extra === 'tufts';
  if (b.extra === 'pouch') s.push(on(ellipse(500, headY + headR * 0.8, headR * 1.35, headR * 1.9), 'pouch'));
  if (billW) s.push(['k', `M${500 - billW} ${beak}Q${500 - billW * 0.8} ${top + (beak - top) * 0.35} 500 ${top}Q${500 + billW * 0.8} ${top + (beak - top) * 0.35} ${500 + billW} ${beak}z`, 2], on(`M${500 - billW} ${beak + 3}Q${500 - billW * 0.86} ${top + (beak - top) * 0.3} 500 ${top}Q${500 + billW * 0.86} ${top + (beak - top) * 0.3} ${500 + billW} ${beak + 3}z`, 'rostrum'), ['k', `M500 ${top + 3}V${beak}`, 1.4, 'tint']);
  if (b.bill.hook) s.push(inlay(circle(500, top + 1, billW * 0.55), 'nail2', 0.9));
  if (b.extra === 'crest' || b.extra === 'tufts') both((x) => feather([x(headR * 0.45), headY], [x(headR * (b.extra === 'tufts' ? 1.25 : 1.15)), headY + headR * (b.extra === 'tufts' ? -1.28 : 2.1)], headR * 0.62, b.extra === 'tufts' ? 'barring' : 'crestfeather', { blunt: 1.4, slim: 0.6 }));
  const skull = smooth([[500, headY - headR * 1.12], [500 + headR * 0.72, headY - headR * 0.78], [500 + headR, headY + headR * 0.1], [500 + Math.max(neck * 1.02, headR * 0.7), headY + headR * 1.05], [500, headY + headR * 1.5], [500 - Math.max(neck * 1.02, headR * 0.7), headY + headR * 1.05], [500 - headR, headY + headR * 0.1], [500 - headR * 0.72, headY - headR * 0.78]]);
  if (b.extra === 'ruff') s.push(...range(13).flatMap((i) => { const a = Math.PI * (0.02 + (0.96 * i) / 12); const q = trunk * 0.78; const from: Pt = [500 + q * 0.45 * Math.cos(a), Y - long * 0.12 + q * 0.2 * Math.sin(a)]; return feather(from, [500 + q * Math.cos(a), Y - long * 0.13 + q * 0.62 * Math.sin(a)], q * 0.34, 'ruff', { gap: 1.4, blunt: 1.3 }); }));
  s.push(['k', skull, 1.6, 'shade'], on(skull, 'pileum'));
  if (style === 'swan') s.push(on(smooth([...flank.slice(0, 2), [neck * 1.2, Y - 34] as Pt].map(([u, v]): Pt => [500 + u, v]).concat([[500 + trunk * 0.5, Y + 4], [500 - trunk * 0.5, Y + 4]], [[neck * 1.2, Y - 34] as Pt, ...flank.slice(0, 2).reverse()].map(([u, v]): Pt => [500 - u, v])), true, 0.14), 'pileum'));
  if (b.bill.knob) s.push(on(poly([[500 - billW, beak + 5], [500, headY + 2], [500 + billW, beak + 5], [500 + billW * 0.8, beak - 9], [500 - billW * 0.8, beak - 9]]), 'dark'));
  if (b.extra === 'mask') both((x) => [inlay(smooth([[x(headR * 0.5), headY - headR * 0.8], [x(headR * 1.2), headY - headR * 0.3], [x(headR * 1.2), headY + headR * 1.2], [x(headR * 0.62), headY + headR * 1.4], [x(headR * 0.66), headY]]), 'loral')]);
  if (b.extra === 'helmet') both((x) => [inlay(ellipse(x(headR * 0.95), headY + headR * 0.6, headR * 0.17, headR * 0.44, x(1) > 500 ? -12 : 12), 'auricular', 0.9)]);
  if (b.extra === 'cap') s.push(inlay(smooth([[500 - headR * 0.8, headY - headR], [500 + headR * 0.8, headY - headR], [500 + headR * 0.86, headY + headR * 0.4], [500, headY + headR * 1.35], [500 - headR * 0.86, headY + headR * 0.4]]), 'dark'));
  if (b.extra === 'swallow') s.push(inlay(ellipse(500, headY - headR * 0.95, headR * 0.7, headR * 0.45), 'gular'));
  if (owl) {
    const face = headR * 0.86;
    both((x) => [on(ellipse(x(face * 0.44), headY + face * 0.06, face * 0.52, face * 0.72, x(1) > 500 ? -14 : 14), 'auricular'), ['k', ellipse(x(face * 0.44), headY + face * 0.06, face * 0.52, face * 0.72, x(1) > 500 ? -14 : 14), 2.2, 'barring'], on(circle(x(face * 0.42), headY - face * 0.02, face * 0.25), 'eyering'), on(circle(x(face * 0.42), headY - face * 0.02, face * 0.15), 'dark'), on(circle(x(face * 0.42) - face * 0.05, headY - face * 0.09, face * 0.045), 'gleam')]);
    s.push(on(`M${500 - face * 0.13} ${headY + face * 0.12}Q500 ${headY} ${500 + face * 0.13} ${headY + face * 0.12}Q${500 + face * 0.07} ${headY + face * 0.42} 500 ${headY + face * 0.5}Q${500 - face * 0.07} ${headY + face * 0.42} ${500 - face * 0.13} ${headY + face * 0.12}z`, 'rostrum'));
  } else both((x) => [on(circle(x(headR * 0.8), headY - headR * 0.32, Math.max(1.8, headR * 0.13)), 'dark')]);

  const H = Math.max(bottom, Y + Math.max(b.root, b.hand - b.wrist[1], b.out[1] * 0.8, b.tip) * K + 8) + 1;
  return { w: K, h: H, s, m: ['x', 0, 1], ms: { wingspan: ['x', 0, 1], length: ['y', top / H, (top + L) / H] } };
};

/** Hummingbirds hover: a needle bill, a round head on a full breast and two narrow blades of long primaries. */
const HOVERING: Record<string, { bill: number; tail: number; form?: 'fork' | 'square'; marks: Mark[] }> = {
  ruby: { bill: 20, tail: 29, form: 'fork', marks: [['pectoral', '72,-23 66,-26 58,-22 46,-17 34,-16 34,-11 56,-7 70,-14'], ['gular!', '82,-31.6 77,-31.4 72,-29.6 68.6,-25.6 68.6,-20.6 74,-24.6 80,-27']] },
  bee: { bill: 17, tail: 26, form: 'square', marks: [['pectoral', '72,-23 66,-26 58,-22 46,-17 34,-16 34,-11 56,-7 70,-14'], ['gular!', '83,-33 79,-40 73,-43 66.6,-40 65.4,-34 68,-28.6 65,-22 61.6,-16.6 67,-17.8 71.6,-23 80,-27']] },
  giant: { bill: 17, tail: 33, form: 'fork', marks: [['pectoral', '82,-29 74,-28 66,-26 56,-21 44,-16 33,-16 34,-10 56,-7 72,-15']] },
};
export const hovering = ({ style = 'ruby' }: P): Art => {
  const b = HOVERING[style] ?? HOVERING.ruby;
  const K = 10;
  const Y = 81;
  // The head and body are drawn for a bill of 20 and a tail of 30 and stretched between them
  const [front, rear] = [100 - b.bill, b.tail + 3];
  const X = (x: number) => (x > 80 ? front + ((x - 80) * b.bill) / 20 : x < 33 ? (x * rear) / 33 : rear + ((x - 33) * (front - rear)) / 47);
  const at = ([x, y]: Pt): Pt => [X(x) * K, (y + Y) * K];
  const s: Shape[] = [];
  // Ten primaries and six short secondaries end along the hind edge of the blade
  const wing = (from: Pt, to: Pt, bulge: Pt, end: Pt, quills: string, coverts: string): void => {
    const [A, T, B, Q] = [from, to, bulge, end].map(at);
    range(16).reverse().forEach((i) => {
      const tip = curve(T, B, Q, (i / 15) ** 1.12);
      const root = lerp(A, T, Math.max(0.02, 0.2 - i * 0.02));
      s.push(...feather(root, tip, 46 - i * 0.9, quills, { slim: 0.62, blunt: i < 3 ? 1.9 : 1.4, bend: 12 - i * 1.4, shaft: 1, gap: 1.8 }));
    });
    for (const [reach, n, w] of [[0.5, 10, 44], [0.34, 8, 46], [0.2, 6, 48]] as const) range(n).reverse().forEach((i) => s.push(...feather(A, lerp(A, curve(T, B, Q, i / (n - 1)), reach * (i < 2 ? 0.86 : 1)), w, coverts, { gap: 1.5, blunt: 1.2 })));
  };
  wing([63, -34], [73, -79], [46, -66], [55, -39], 'far', 'far');
  const [tx, ty] = [0, -5];
  range(5).forEach((i) => { const u = (4 - i) / 4; const cut = b.form === 'fork' ? 0.2 * (1 - u) : 0.04 * u; s.push(...feather(at([38, -18 + u * 2]), at([tx + 36 * cut, ty + u * 5.4 - (1 - u) * 2.6 - 9 * cut * 0.3]), 38, 'rectrices', { shaft: 1, blunt: 1, gap: 2.2 })); });
  const hull = through('80.6,-32.4 78.4,-37.4 73.6,-40.6 68.4,-39.4 64.6,-35.8 60,-34.4 54,-33 47,-29.4 40,-24.6 33.6,-20 31,-16.4 35.6,-13.8 43,-11.6 52,-10.2 60,-11.6 66,-15.4 69.6,-20.4 73,-24.8 77.6,-27.2 80.4,-29.8', (x, y) => at([x, y]));
  s.push(['k', hull, 2], ['p', hull]);
  for (const [name, d] of b.marks) {
    const hard = name.endsWith('!');
    const q = d.split(' ').map((v) => v.split(',').map(Number) as Pt);
    const [mx, my] = [0, 1].map((k) => q.reduce((sum, v) => sum + v[k], 0) / q.length);
    for (const [size, a] of hard ? [[1.04, 0.5], [0.98, 0.9]] : [[1.14, 0.24], [1.07, 0.36], [1, 0.5], [0.93, 0.62], [0.86, 0.9]]) s.push(inlay(smooth(q.map(([x, y]) => at([mx + (x - mx) * size, my + (y - my) * size]))), hard ? name.slice(0, -1) : name, a));
  }
  wing([60, -29], [25, -66], [24, -39], [43, -23.6], 'remiges', 'tectrices');
  s.push(['p', smooth([[66, -31], [62, -34.6], [56.6, -32.6], [54.6, -27.6], [57.4, -23.6], [63, -24.6]].map((q) => at(q as Pt)))]);
  s.push(...near(through('79.4,-33! 90,-32 100,-30.4! 90,-30.6 79.4,-30.1!', (x, y) => at([x, y])), 'rostrum'), ['k', through('79.6,-31.5! 90,-31.3 99,-30.5!', (x, y) => at([x, y]), false), 1]);
  const [ex, ey] = at([74.4, -34]);
  s.push(on(circle(ex, ey, 17), 'shade'), on(circle(ex, ey, 13.4), 'dark'), on(circle(ex - 4, ey - 5, 3.2), 'gleam'), inlay(circle(ex - 21, ey + 1, 4.4), 'gleam', 0.8));
  return { w: 100 * K, h: (Y + 1.4) * K, s, m: ['x', 0, 1] };
};
