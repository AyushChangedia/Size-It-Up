/** Everything that is measured along its course: rivers, walls, roads, railways, mountain ranges, cables and the like. */
import { circle, ellipse, line, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
type Random = () => number;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
/** A piece made of something else, such as "leaf" or "metal" (see TONES in look.ts): on top of everything, or only where the drawing is. */
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
const stain = (x: number, y: number, a: number, b: number, tone: string, alpha: number): Shape => ['g', x, y, a, [[0, alpha], [0.5, alpha * 0.65], [1, 0]], tone, b, true];
const W = 1000;
const done = (h: number, s: Shape[]): Art => ({ w: W, h, s, m: ['x', 0, 1] });

/** A line that winds gently across a picture of height H. */
const winding = (r: Random, H = 150) => {
  const p = r() * 6;
  const q = 1 + r() * 0.6;
  return (x: number) => H / 2 + 30 * Math.sin((x / W) * 9 * q + p) + 12 * Math.sin((x / W) * 23 + p * 2);
};
/** Points along a line, `n` steps, shifted down by `d`. */
const along = (mid: (x: number) => number, n: number, d: number | ((x: number) => number) = 0, from = 0, to = W): Pt[] => range(n + 1).map((i): Pt => { const x = from + ((to - from) * i) / n; return [x, mid(x) + (typeof d === 'number' ? d : d(x))]; });
/** The ground between two uneven edges on both sides of a line. */
const strip = (mid: (x: number) => number, r: Random, up: number, down: number, rough: number, n = 90): string => poly([...along(mid, n, () => -up - rough * r()), ...along(mid, n, () => down + rough * r()).reverse()]);

/** Rivers from their first stream to the mouth, with the land beside them; `broad` = the same width all along. */
const river = (r: Random, { broad = 0 }: P): Art => {
  const H = 210;
  const [p, q] = [r() * 6, 1 + r() * 0.6];
  const mid = (x: number) => H / 2 + 26 * Math.sin((x / W) * 9 * q + p) + 11 * Math.sin((x / W) * 23 + p * 2) + 6 * Math.sin((x / W) * 57 + p * 3) + 2.6 * Math.sin((x / W) * 121 + p * 5);
  const wide = (x: number) => broad || 1.8 + 11.5 * (x / W) ** 0.8;
  const s: Shape[] = [['p', strip(mid, r, 50, 50, 10), '', 0.4, 'banks'], ['p', strip(mid, r, 43, 43, 9), '', 1, 'banks']];
  range(80).forEach(() => { const x = r() * W; s.push(stain(x, mid(x) + (r() - 0.5) * 88, 12 + 30 * r(), 7 + 12 * r(), r() < 0.62 ? 'fringe' : 'bank', 0.3 + 0.3 * r())); });
  for (const [d, alpha] of [[13, 0.4], [7, 0.45]]) s.push(inlay(strip((x) => mid(x), r, (broad || 6) + d - 6, (broad || 6) + d - 6, 9, 170), 'fringe', alpha));
  // Side streams run downhill to join the main one
  if (!broad) [0.13, 0.24, 0.35, 0.46, 0.57, 0.69, 0.82].forEach((t, i) => {
    const [x1, side, back] = [t * W, (i + (p > 3 ? 1 : 0)) % 2 ? 1 : -1, 58 + 60 * r()];
    const pts = range(9).map((k): Pt => { const u = k / 8; const x = x1 - back * (1 - u); return [x, mid(x) + side * 49 * (1 - u) ** 1.15 + (k && k < 8 ? (r() - 0.5) * 5 : 0)]; });
    s.push(['k', smooth(pts, false), 2.2 + 3.2 * t, 'self']);
  });
  s.push(inlay(smooth([...along(mid, 110, (x) => -wide(x) * (1 + 0.16 * Math.sin(x * 0.081 + p))), ...along(mid, 110, (x) => wide(x) * (1 + 0.16 * Math.sin(x * 0.067 + p * 2))).reverse()], true, 0.16), 'self'));
  if (!broad) range(9).forEach(() => { const x = W * (0.45 + 0.54 * r()); s.push(inlay(ellipse(x, mid(x) + (r() - 0.5) * wide(x), 5 + 7 * r(), 1.5 + 1.6 * r(), (Math.atan((mid(x + 5) - mid(x - 5)) / 10) * 180) / Math.PI), 'bank', 0.75)); });
  return done(H, s);
};

/** A canyon from above: step after step of coloured rock down to a thin river. */
const canyon = (r: Random): Art => {
  const H = 260;
  const p = r() * 6;
  const mid = (x: number) => H / 2 + 20 * Math.sin((x / W) * 9 + p) + 10 * Math.sin((x / W) * 25 + p * 2) + 5 * Math.sin((x / W) * 61 + p);
  const phase = range(8).map(() => r() * 6.283);
  // Side canyons cut into every step at the same places
  const cut = (x: number, k: number) => 1 + 0.34 * Math.sin(x * 0.043 + phase[k]) + 0.24 * Math.sin(x * 0.101 + phase[k + 1]) + 0.16 * Math.sin(x * 0.223 + phase[k + 2]);
  const step = (d: number): string => poly([...along(mid, 240, (x) => -Math.max(5, d * cut(x, 0) + (r() - 0.5) * 4)), ...along(mid, 240, (x) => Math.max(5, d * cut(x, 3) + (r() - 0.5) * 4)).reverse()]);
  const s: Shape[] = [['p', strip(mid, r, 88, 88, 11), '', 0.4, 'banks'], ['p', strip(mid, r, 80, 80, 10), '', 1, 'banks']];
  range(60).forEach(() => { const x = r() * W; s.push(stain(x, mid(x) + (r() < 0.5 ? -1 : 1) * (56 + 30 * r()), 14 + 26 * r(), 8 + 10 * r(), 'fringe', 0.4)); });
  ['#c98d5e', '#a9573a', '#d09a6c', '#8f4433', '#b8704a', '#7d3f30', '#9a6a50', '#5f3a30'].forEach((tone, i) => { const d = 47 - i * 5.2; s.push(inlay(step(d + 2.4), 'shade', 0.34), inlay(step(d), tone, 0.94)); });
  s.push(['k', smooth(along(mid, 90, 0), false), 5.4, 'self']);
  return done(H, s);
};

/** A wall that follows the hills, with towers; `low` = without battlements, as in northern England. */
const wall = (r: Random, { low = false }: P): Art => {
  const H = 196;
  const [p, q] = [r() * 6, 1 + r() * 0.5];
  const mid = (x: number) => 96 + 25 * Math.sin((x / W) * 9 * q + p) + 9 * Math.sin((x / W) * 21 + p * 2);
  const [up, down] = low ? [9, 13] : [15, 17];
  const s: Shape[] = [on(poly([...along(mid, 80, down - 8), ...along(mid, 120, () => down + 24 + 12 * r()).reverse()]), 'banks')];
  range(90).forEach(() => { const x = r() * W; s.push(stain(x, mid(x) + down + 4 + 26 * r(), 9 + 16 * r(), 5 + 7 * r(), 'fringe', 0.6)); });
  s.push(['p', poly([...along(mid, 100, -up), ...along(mid, 100, down).reverse()])]);
  if (!low) range(125).forEach((i) => { const x = i * 8; const [a, b] = [mid(x) - up, mid(x + 5) - up]; s.push(['p', poly([[x, a - 7], [x + 5, b - 7], [x + 5, b + 1], [x, a + 1]])]); });
  s.push(['k', smooth(along(mid, 100, 4 - up), false), 1.6, 'shade']);
  // Bushes in front of the foot
  range(46).forEach(() => { const x = 13 + r() * (W - 26); s.push(on(ellipse(x, mid(x) + down + 1, 4 + 8 * r(), 2.5 + 3.5 * r()), 'fringe')); });
  range(low ? 5 : 7).forEach((i) => {
    const x = low ? 90 + i * 205 : 62 + i * 146;
    const [y, a, t] = [mid(x), low ? 15 : 20, low ? 11 : 27];
    s.push(['p', poly([[x - a - 1.5, y + down + 3], [x - a, y - up - t], [x + a, y - up - t], [x + a + 1.5, y + down + 3]])]);
    if (low) s.push(inlay(rect(x - 3.5, y - 4, 7, 16, 3), 'dark'));
    else { s.push(...range(4).map((k): Shape => ['p', rect(x - a + k * (2 * a - 7) / 3, y - up - t - 8, 7, 9)]), ['k', `M${x - a} ${y - up - t + 5}H${x + a}`, 2, 'shade'], ...[-10, 0, 10].map((d): Shape => inlay(`M${x + d - 2.6} ${y - up - t + 21}V${y - up - t + 14}A2.6 3 0 0 1 ${x + d + 2.6} ${y - up - t + 14}V${y - up - t + 21}z`, 'dark'))); }
  });
  return done(H, s);
};

/** The Berlin Wall: concrete slabs side by side, a pipe on top, paint on the western face. */
const slabs = (r: Random): Art => {
  const [n, H] = [46, 88];
  const w = W / n;
  const top = 12;
  const s: Shape[] = [on(poly([[0, H - 8], ...range(41).map((i): Pt => [i * 25, H - 7 - 3 * r()]), [W, H], [0, H]]), 'ground')];
  s.push(...range(n).map((i): Shape => ['p', rect(i * w, top, w, H - top - 5)]));
  const tones = ['red', 'yellow', 'blue', 'green', 'white', 'pink', 'turquoise', 'orange', 'purple', 'dark'];
  // Faces, letters, hearts: loops of spray paint
  range(34).forEach((i) => { const [x, y, z] = [8 + (i * W) / 34.5 + 9 * r(), 48 + (r() - 0.5) * 22, 8 + 9 * r()]; const tone = tones[Math.floor(r() * 10)]; if (r() < 0.55) s.push(inlay(smooth(range(8).map((k): Pt => { const t = (k / 8) * 6.283; const q = z * (0.75 + 0.5 * r()); return [x + 1.35 * q * Math.cos(t), y + q * Math.sin(t)]; })), tone, 0.75)); s.push(['k', smooth(range(7).map((k): Pt => [x + (k - 3) * z * 0.42, y + (r() - 0.5) * z * 2]), false), 2.4 + 1.6 * r(), tones[Math.floor(r() * 10)]]); });
  s.push(...range(n - 1).map((i): Shape => ['k', line((i + 1) * w, top, (i + 1) * w, H - 6), 1.1, 'shade']), ['p', rect(0, 4, W, 13, 6.5), '', 1, 'pipe'], ...range(19).map((i): Shape => ['k', line(26 + i * 52, 4, 26 + i * 52, 17), 1.2, 'shade']));
  return done(H, s);
};

/** An oil pipeline above frozen ground, in zigzags on its trestles. */
const pipeline = (r: Random): Art => {
  const H = 170;
  const bends: Pt[] = [[8.5, 70], [90, 52], [205, 92], [330, 50], [450, 90], [575, 48], [700, 88], [820, 50], [925, 84], [991.5, 66]];
  const at = (x0: number) => { const x = Math.max(8.5, Math.min(991.5, x0)); const i = Math.max(1, bends.findIndex(([a]) => a >= x)); const [[a, b], [c, d]] = [bends[i - 1], bends[i]]; return b + ((d - b) * (x - a)) / (c - a); };
  const s: Shape[] = [on(strip(at, r, -22, 62, 9), 'ground')];
  range(70).forEach(() => { const x = r() * W; s.push(stain(x, at(x) + 32 + 32 * r(), 10 + 20 * r(), 4 + 5 * r(), r() < 0.6 ? 'fringe' : 'bank', 0.5)); });
  // Small spruces
  range(30).map((): Pt => { const x = 12 + r() * 976; return [x, at(x) + 40 + 26 * r()]; }).sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { const z = 15 + 9 * r(); s.push(on(poly([[x, y - z], [x + z * 0.2, y - z * 0.45], [x + z * 0.12, y - z * 0.45], [x + z * 0.28, y], [x - z * 0.28, y], [x - z * 0.12, y - z * 0.45], [x - z * 0.2, y - z * 0.45]]), 'woods')); });
  range(26).forEach((i) => { const x = 20 + i * 38.4; const y = at(x); s.push(['s', `M${x - 11} ${y - 13}V${y + 40}M${x + 11} ${y - 13}V${y + 40}`, 3.6, 1, 'mast'], ['s', `M${x - 11} ${y + 13}H${x + 11}`, 4.4, 1, 'mast']); });
  s.push(['s', poly(bends, false), 17], ...range(38).map((i): Shape => { const x = 24 + i * 25.4; const y = at(x); const k = (at(x + 1) - at(x - 1)) / 2; const q = Math.hypot(1, k); return ['k', line(x + (8.5 * k) / q, y - 8.5 / q, x - (8.5 * k) / q, y + 8.5 / q), 1.3, 'shade']; }));
  return done(H, s);
};

/** A canal from above between its banks; `ships` sail on it. */
const canal = (r: Random, { ships = 3, rocky = false }: P): Art => {
  const H = 150;
  const mid = () => H / 2;
  const s: Shape[] = [['p', strip(mid, r, 60, 60, 10), '', 0.4, 'banks'], ['p', strip(mid, r, 52, 52, 9), '', 1, 'banks']];
  range(80).forEach(() => { const d = (r() < 0.5 ? -1 : 1) * (30 + 26 * r()); s.push(stain(r() * W, H / 2 + d, 12 + 28 * r(), 5 + 9 * r(), r() < 0.5 ? 'fringe' : 'bank', 0.45)); });
  s.push(inlay(strip(mid, r, 25, 25, 3, 140), rocky ? 'shade' : 'bank', rocky ? 0.5 : 1), inlay(strip(mid, r, 21, 21, 1.4, 140), 'self'));
  range(30).forEach(() => s.push(stain(r() * W, H / 2 + (r() - 0.5) * 34, 20 + 40 * r(), 2 + 4 * r(), 'deep', 0.28)));
  range(ships).forEach((i) => {
    const x = (W * (i + 0.5)) / ships + (r() - 0.5) * 60;
    const l = 92;
    const [y, b] = [H / 2 + (i % 2 ? 1 : -1) * (ships > 1 ? 3 : 0), 7.4];
    s.push(...range(4).map((k): Shape => stain(x - l / 2 - 14 - k * 22, y, 26, 9 + k * 2, 'foam', 0.34 - k * 0.07)), on(poly([[x - l / 2, y - b + 1.5], [x - l / 2 + 3, y - b], [x + l * 0.36, y - b], [x + l / 2, y], [x + l * 0.36, y + b], [x - l / 2 + 3, y + b], [x - l / 2, y + b - 1.5]]), 'hull'));
    range(11).forEach((k) => { if (k !== 2) range(4).forEach((j) => s.push(on(rect(x - l / 2 + 7 + k * 6.4, y - b + 1.6 + j * 3, 5.8, 2.6), ['red', 'blue', 'white', 'orange', 'green', 'silver', 'rust'][Math.floor(r() * 7)]))); });
    s.push(on(rect(x - l / 2 + 7 + 12.6, y - b + 0.6, 5.8, 2 * b - 1.2, 1), 'white'));
  });
  return done(H, s);
};

/** A stretch of open sea with the wake of a ship that has just crossed it. */
const crossing = (r: Random): Art => {
  const H = 150;
  const mid = () => H / 2;
  const s: Shape[] = [['p', strip(mid, r, 56, 56, 12), '', 0.45], ['p', strip(mid, r, 46, 46, 11)]];
  range(60).forEach(() => s.push(stain(r() * W, H / 2 + (r() - 0.5) * 90, 16 + 40 * r(), 3 + 6 * r(), r() < 0.5 ? 'deep' : 'foam', 0.2)));
  const y = H / 2;
  range(46).forEach((i) => { const t = i / 45; s.push(stain(930 - t * 920, y + (r() - 0.5) * 6, 22, 5 + 9 * t ** 0.6, 'foam', 0.75 * (1 - t) ** 0.7 + 0.12)); });
  for (const d of [-1, 1]) range(3).forEach((k) => s.push(['k', smooth(range(16).map((i): Pt => { const t = i / 15; return [945 - t * (560 - k * 130), y + d * (5 + (38 - k * 9) * t ** 0.8) + 1.4 * Math.sin(i * 2 + k)]; }), false), 1.6 - k * 0.3, 'foam']));
  s.push(on(`M902 ${y - 9}H962Q988 ${y - 6} 1000 ${y}Q988 ${y + 6} 962 ${y + 9}H902Q898 ${y} 902 ${y - 9}z`, 'white'), inlay(`M906 ${y - 6}H960Q978 ${y - 4} 988 ${y}Q978 ${y + 4} 960 ${y + 6}H906z`, 'mast', 0.9), on(rect(918, y - 5, 30, 10, 2), 'white'), inlay(rect(941, y - 4, 4, 8, 1), 'glass'), on(ellipse(926, y, 4, 2.6), 'red'));
  return done(H, s);
};

/** A chain of coral reefs from the air: pale turquoise rims, green and sandy inside, in deep blue water. */
const reef = (r: Random): Art => {
  const H = 200;
  const mid = (x: number) => H / 2 + 18 * Math.sin(x * 0.006 + 1) + 8 * Math.sin(x * 0.017);
  const s: Shape[] = [['p', strip(mid, r, 68, 68, 12), '', 0.45, 'sea-ball'], ['p', strip(mid, r, 58, 58, 11), '', 1, 'sea-ball']];
  range(50).forEach(() => { const x = r() * W; s.push(stain(x, mid(x) + (r() - 0.5) * 110, 20 + 40 * r(), 10 + 14 * r(), 'lagoon', 0.24)); });
  const placed: [number, number, number][] = [];
  const blob = (x: number, y: number, a: number, b: number, turn: number): ((k: number) => string) => { const e = range(13).map(() => 0.68 + 0.5 * r()); return (k) => smooth(e.map((q, i): Pt => { const t = (i / 13) * 6.283; const [u, v] = [a * q * k * Math.cos(t), b * q * k * Math.sin(t)]; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]; }), true, 0.15); };
  for (let t = 0; t < 900 && placed.length < 92; t++) {
    const [x, a] = [r() * W, 7 + 21 * r() ** 1.7];
    const y = mid(x) + (r() - 0.5) * 84;
    if (placed.some(([u, v, q]) => Math.hypot(u - x, v - y) < q + a * 1.05 + 3)) continue;
    placed.push([x, y, a]);
    const shape = blob(x, y, a, a * (0.45 + 0.35 * r()), (r() - 0.35) * 1.6);
    s.push(stain(x, y, a * 1.7, a * 1.2, 'lagoon', 0.5), inlay(shape(1.12), 'lagoon', 0.6), inlay(shape(0.94), 'foam', 0.75), inlay(shape(0.84), 'lagoon', 0.95), inlay(shape(0.58), r() < 0.5 ? 'coral3' : 'bank', 0.75));
  }
  return done(H, s);
};

/** A flash of lightning: a channel broken again and again, with side branches that die out. */
const lightning = (r: Random): Art => {
  const H = 330;
  const jag = (a: Pt, b: Pt, rough: number, n: number): Pt[] => { let pts = [a, b]; for (let k = 0, q = rough; k < n; k++, q *= 0.56) pts = pts.flatMap(([x, y], i): Pt[] => { const next = pts[i + 1]; return next ? [[x, y], [(x + next[0]) / 2 + (r() - 0.5) * q * 0.7, (y + next[1]) / 2 + (r() - 0.5) * q]] : [[x, y]]; }); return pts; };
  const main = jag([4, H * 0.42], [W - 4, H * 0.56], 150, 7).map(([x, y]): Pt => [Math.max(4, Math.min(W - 4, x)), Math.max(24, Math.min(H - 24, y))]);
  const s: Shape[] = main.filter((_, i) => i % 4 === 2).map(([x, y]): Shape => { const z = Math.min(46, x, W - x, y, H - y); return ['g', x, y, Math.max(6, z), [[0, 0.3], [0.4, 0.12], [1, 0]], 'glow2']; });
  const branch = (from: Pt, long: number, lean: number, wide: number, deep: number) => {
    const end: Pt = [Math.max(6, Math.min(W - 6, from[0] + long * Math.cos(lean))), Math.max(6, Math.min(H - 6, from[1] + long * Math.sin(lean)))];
    const pts = jag(from, end, long * 0.34, 5).map(([x, y]): Pt => [Math.max(3, Math.min(W - 3, x)), Math.max(3, Math.min(H - 3, y))]);
    const half = Math.floor(pts.length / 2);
    s.push(['s', poly(pts.slice(0, half + 1), false), wide, 0.85], ['s', poly(pts.slice(half), false), wide * 0.6, 0.7]);
    if (deep) range(2).forEach(() => branch(pts[6 + Math.floor(r() * (pts.length - 10))], long * (0.35 + 0.25 * r()), lean + (r() - 0.5) * 1.5, wide * 0.55, deep - 1));
  };
  range(15).forEach((i) => branch(main[6 + Math.floor((i + r() * 0.7) * ((main.length - 24) / 15))], 60 + 95 * r(), (i % 2 ? 1 : -1) * (0.45 + 0.75 * r()), 3.2, 2));
  s.push(['s', poly(main, false), 7.4], ['s', poly(main, false), 3, 1, 'white']);
  return done(H, s);
};

/** Magnetic tape pulled off its reel: thin, glossy, twisting once. */
const tape = (r: Random): Art => {
  const H = 170;
  const mid = winding(r, H);
  const twist = (x: number) => 4 + 13 * Math.abs(Math.cos(((x - 180) / W) * 5.6));
  const s: Shape[] = [['p', smooth([...along(mid, 60, (x) => -twist(x), 90), ...along(mid, 60, (x) => twist(x), 90).reverse()], true, 0.16)], ['k', smooth(along(mid, 60, (x) => -twist(x) * 0.35, 100), false), 2.2, 'tint']];
  const y = Math.max(74, Math.min(H - 74, mid(74)));
  s.push(['p', circle(74, y, 74)], ...range(7).map((i): Shape => ['k', circle(74, y, 70 - i * 5), 1.3, i % 2 ? 'shade' : 'tint']), on(circle(74, y, 30), 'grey'), on(circle(74, y, 24), 'silver'), ...range(6).map((i): Shape => inlay(rect(71, y - 24, 6, 9, 2), 'dark') && inlay(circle(74 + 16 * Math.cos(i * 1.0472), y + 16 * Math.sin(i * 1.0472), 3.4), 'dark')), on(circle(74, y, 7), 'dark'));
  return done(H, s);
};

/** A paved road; `lanes` = 0 for old ones without markings, such as a Roman road. */
const road = (r: Random, { lanes = 1 }: P): Art => {
  const mid = winding(r);
  const s: Shape[] = [];
  if (!lanes) {
    s.push(on(strip(mid, r, 23, 23, 5), 'ground'), ['p', strip(mid, r, 15, 15, 1.5)], ...[-15, 15].flatMap((d) => range(84).map((i): Shape => { const x = 6 + i * 11.9; return on(ellipse(x, mid(x) + d, 5.4, 3, (Math.atan((mid(x + 5) - mid(x - 5)) / 10) * 180) / Math.PI), 'curb'); })));
    return done(150, s);
  }
  s.push(['s', smooth(along(mid, 20, 0, 15, W - 15), false), 30]);
  range(28).forEach((i) => { const x = (i + 0.3) * (W / 28); s.push(['k', line(x, mid(x), x + 16, mid(x + 16)), 3.4, 'line']); });
  for (const e of [-12, 12]) s.push(['k', smooth(along(mid, 40, e), false), 1.6, 'line']);
  return done(150, s);
};

/** A ploughed strip of field, furrow beside furrow. */
const furrows = (r: Random): Art => {
  const mid = () => 75;
  const s: Shape[] = [['p', strip(mid, r, 46, 46, 8)]];
  range(9).forEach((i) => { const y = 37 + i * 9.5; const wave = (d: number) => smooth(along(() => y + d, 70, () => (r() - 0.5) * 2.2), false); s.push(['k', wave(0), 3.6, 'shade'], ['k', wave(-3.6), 2, 'tint']); });
  range(60).forEach(() => s.push(inlay(ellipse(r() * W, 34 + 84 * r(), 2 + 4 * r(), 1.4 + 2 * r(), r() * 90), r() < 0.5 ? 'shade' : 'tint', 0.6)));
  return done(150, s);
};

/** A single track from above: sleepers in a bed of broken stone, two rails with bright tops. */
const rail = (r: Random): Art => {
  const mid = winding(r);
  const s: Shape[] = [['p', strip(mid, r, 23, 23, 4, 100)]];
  const lean = (x: number): Pt => { const k = (mid(x + 1) - mid(x - 1)) / 2; const q = Math.hypot(1, k); return [-k / q, 1 / q]; };
  range(77).forEach((i) => { const x = 6 + i * 13; const [u, v] = lean(x); const y = mid(x); s.push(inlay(poly([[x - 17 * u - 2.8 * v, y - 17 * v + 2.8 * u], [x - 17 * u + 2.8 * v, y - 17 * v - 2.8 * u], [x + 17 * u + 2.8 * v, y + 17 * v - 2.8 * u], [x + 17 * u - 2.8 * v, y + 17 * v + 2.8 * u]]), 'sleeper')); });
  for (const d of [-9.5, 9.5]) for (const [down, wide, tone] of [[1.6, 4.6, 'dark'], [0, 3.6, 'metal'], [-0.7, 1.2, 'white']] as const) s.push(['k', poly(range(101).map((i): Pt => { const x = i * 10; const [u, v] = lean(x); return [x + d * u, mid(x) + d * v + down]; }), false), wide, tone]);
  return done(150, s);
};

/** A roller coaster from the side: the chain lift, the great drop and ever lower hills, on a forest of steel posts. */
const coaster = (): Art => {
  const h = 270;
  const turns: Pt[] = [[4, h - 14], [58, h - 14], [252, 10], [334, h - 26], [440, 62], [528, h - 30], [608, 106], [680, h - 30], [742, 150], [800, h - 27], [852, 178], [904, h - 25], [996, h - 14]];
  const height = (x: number): number => { const i = Math.max(1, turns.findIndex(([a]) => a >= x)); const [[a, b], [c, d]] = [turns[i - 1], turns[i]]; const t = (x - a) / (c - a); const wave = (1 - Math.cos(Math.PI * t)) / 2; return b + (d - b) * (i === 2 ? 0.8 * t + 0.2 * wave : wave); };
  const s: Shape[] = [];
  const posts = range(66).map((i) => 14 + i * 14.9).filter((x) => height(x) < h - 24);
  posts.forEach((x, i) => { const y = height(x); s.push(['s', line(x, y + 4, x, h - 3), 2.6, 1, 'mast']); const next = posts[i + 1]; if (next && next - x < 16) for (let q = h - 8; q > Math.max(y, height(next)) + 22; q -= 24) s.push(['s', `M${x} ${q}L${next} ${q - 22}M${x} ${q}H${next}`, 1.3, 1, 'mast']); });
  const track = poly(range(249).map((i): Pt => [4 + i * 4, height(4 + i * 4)]), false);
  s.push(['s', `M3 ${h - 3}H997`, 6, 1, 'ground'], ['s', track, 8], ['s', track, 2.2, 1, 'white']);
  // A train just over the top of the lift
  range(7).forEach((i) => { const x = 250 + i * 7.4; const y = height(x); s.push(['p', rect(x - 3.5, y - 11, 7, 8, 2), '', 1, 'yellow'], ['p', circle(x, y - 13, 2.2), '', 1, 'skin']); });
  return done(h, s);
};

/** A railway without wheels: a concrete beam on piers, and the train that floats along it. */
const guideway = (): Art => {
  const h = 120;
  const s: Shape[] = [...range(26).map((i): Shape => { const x = 8 + i * 38.4; return ['p', poly([[x, 72], [x + 24, 72], [x + 18, 80], [x + 17, h], [x + 7, h], [x + 6, 80]])]; }), ['p', rect(0, 52, W, 22, 2)], ['k', `M0 58H${W}`, 2.4, 'metal'], ...range(38).map((i): Shape => ['k', `M${(i + 1) * 25.6} 60V74`, 1.2])];
  s.push(on('M330 52C346 24 384 10 420 9H610C646 10 684 24 700 52C690 58 340 58 330 52z', 'white'), inlay('M372 26C388 18 402 15 414 14L416 28C400 28 384 28 366 30z', 'glass'), inlay('M658 26C642 18 628 15 616 14L614 28C630 28 646 28 664 30z', 'glass'), ...range(16).map((i) => inlay(rect(428 + i * 11, 17, 7.6, 9, 1.6), 'glass')), inlay('M338 42H692L698 48H332z', 'blue'), ['k', 'M484 10V54M546 10V54', 1.4]);
  return done(h, s);
};

/** A cable for the sea floor, stripped at the end: black sheath, steel wires, a copper tube, the glass fibres that carry the light. */
const cable = (r: Random): Art => {
  const mid = winding(r);
  const run = (from: number, to: number, d = 0) => smooth(along(mid, 30, d, from, to), false);
  const s: Shape[] = [...[-2.4, 0, 2.4].map((d, i): Shape => ['s', run(960, 998.6, d), 1.8, 1, ['yellow', 'turquoise', 'pink'][i]]), ['s', run(930, 978), 12, 1, 'copper'], ['s', run(880, 948), 24, 1, 'metal'], ...range(6).map((i): Shape => ['k', run(880, 948, -10 + i * 4), 0.9, 'dark']), ['s', run(17, 893), 34], ...[-8, 8].map((d): Shape => ['k', run(6, 890, d), 1.6, 'yellow'])];
  return done(150, s);
};

/** Peak after peak: rough flanks, snow in the gullies of the high ones, woods along the foot (`green` = how far up), the far sides in the shade. */
const ridge = (r: Random, { green = 0 }: P): Art => {
  const H = 150;
  const n = 15;
  const tops = range(n).map((i): Pt => [((i + 0.5 + (r() - 0.5) * 0.5) * W) / n, H * (i === 6 ? 0 : 0.03 + 0.4 * r() ** 1.4)]);
  const dips = range(n - 1).map((i): Pt => [(tops[i][0] + tops[i + 1][0]) / 2 + (r() - 0.5) * 14, H * (0.5 + 0.18 * r())]);
  const slope = ([a, b]: Pt, [c, d]: Pt): Pt[] => range(5).map((i): Pt => { const t = (i + 1) / 6; return [a + (c - a) * t + (r() - 0.5) * 3, b + (d - b) * t + (r() - 0.5) * 11]; });
  const right = tops.map((top, i) => slope(top, dips[i] ?? [W, H]));
  const s: Shape[] = [['p', poly([[0, H], ...tops.flatMap((top, i): Pt[] => [...(i ? [] : slope([0, H], top)), top, ...right[i], ...(i < n - 1 ? [dips[i], ...slope(dips[i], tops[i + 1])] : [])]), [W, H]].map(([x, y]): Pt => [x, Math.max(0, Math.min(H, y))]))]];
  tops.forEach(([x, y], i) => {
    if (y < H * 0.3) { const d = H * (0.24 + 0.1 * r()); s.push(inlay(poly([[x, y - 9], [x + d, y + d * 0.9], ...range(9).map((k): Pt => [x + d * (0.75 - (k * 1.5) / 8), y + d * (k % 2 ? 0.55 + 0.2 * r() : 0.95 + 0.35 * r())]), [x - d, y + d * 0.9]]), 'cap')); }
    s.push(['c', poly([[x, y - 5], ...right[i], dips[i] ?? [W, H], [(dips[i] ?? [W])[0] + 4, H + 5], [x + 9, H + 5], [x - 5, y + H * 0.46], [x + 5, y + H * 0.2]]), 0.24]);
  });
  const a = range(3).map(() => r() * 6.283);
  if (green) for (const [up, alpha] of [[0.07, 0.4], [0.035, 0.6], [0, 1]]) s.push(inlay(poly([...range(121).map((i): Pt => [(i * W) / 120, H * (1 - green - up + 0.045 * Math.sin(i * 0.35 + a[0]) + 0.03 * Math.sin(i * 0.93 + a[1]) + 0.05 * (r() - 0.5))]), [W, H], [0, H]]), 'woods', alpha));
  return done(H, s);
};

/** Lines of an underground railway with their stations, as on a plan. */
const metro = (r: Random): Art => {
  const mid = winding(r);
  const tones = ['red', 'blue', 'yellow', 'green', 'purple', 'turquoise', 'grey'];
  const lane = (k: number, i: number) => 30 + mid(i * 25) + (k - 3) * 11 + 24 * Math.sin(i * 0.32 + k * 1.7) * Math.sin((Math.PI * i) / 40);
  const s: Shape[] = tones.map((tone, k): Shape => ['s', poly(range(41).map((i): Pt => [Math.max(4, Math.min(W - 4, i * 25)), lane(k, i)]), false), 8, 1, tone]);
  tones.forEach((_, k) => range(9).forEach((i) => { const at = 2 + i * 4 + (k % 4); if (at < 40) s.push(on(circle(at * 25, lane(k, at), 6.2), 'dark'), on(circle(at * 25, lane(k, at), 4), 'white')); }));
  return done(210, s);
};

/** Four strands of wire on wooden posts, over red sand. */
const fence = (r: Random): Art => {
  const mid = winding(r);
  return done(150, [on(smooth([...along(mid, 26, 8), ...along(mid, 26, 17).reverse()], true, 0.1), 'ground'), ...[-26, -14, -2].map((d): Shape => ['s', smooth(along(mid, 40, d, 2, W - 2), false), 2]), ...range(26).map((i): Shape => { const x = 6 + i * 39.5; return ['s', line(x, mid(x) - 34, x, mid(x) + 10), 6, 1, 'mast']; })]);
};

/** Bumper to bumper on both lanes, a lorry now and then. */
const jam = (r: Random): Art => {
  const mid = winding(r);
  const s: Shape[] = [['s', smooth(along(mid, 20, 0, 21, W - 21), false), 42], ['k', smooth(along(mid, 40, 0), false), 1.6, 'line'], ...[-19, 19].map((d): Shape => ['k', smooth(along(mid, 40, d), false), 1.2, 'line'])];
  [-9.5, 9.5].forEach((d, lane) => {
    let x = 7 + lane * 5;
    while (x < W - 30) {
      const lorry = r() < 0.17;
      const [l, b] = lorry ? [27, 5.4] : [13.5, 4.7];
      const [mx, k] = [x + l / 2, (mid(x + l) - mid(x)) / l];
      const [u, v] = [1 / Math.hypot(1, k), k / Math.hypot(1, k)];
      const y = mid(mx) + d;
      // u, v: along the lane; the second number of each corner is across it
      const box = (a: number, c: number, e: number, g: number): string => poly([[a, e], [c, e], [c, g], [a, g]].map(([p, q]): Pt => [mx + p * u - q * v, y + p * v + q * u]));
      const tone = ['white', 'red', 'car', 'silver', 'dark', 'blue', 'white', 'silver'][Math.floor(r() * 8)];
      if (lorry) s.push(on(box(-l / 2, l / 2 - 7, -b, b), r() < 0.6 ? 'white' : 'orange'), on(box(l / 2 - 6, l / 2, -b + 0.4, b - 0.4), tone), on(box(l / 2 - 2.4, l / 2 - 0.8, -b + 1.2, b - 1.2), 'glass'));
      else s.push(on(smooth([[-l / 2, -b + 1], [-l / 2 + 1.5, -b], [l / 2 - 2, -b], [l / 2, -b + 1.6], [l / 2, b - 1.6], [l / 2 - 2, b], [-l / 2 + 1.5, b], [-l / 2, b - 1]].map(([p, q]): Pt => [mx + p * u - q * v, y + p * v + q * u]), true, 0.1), tone), on(box(l * 0.1, l * 0.25, -b + 1, b - 1), 'glass'), on(box(-l * 0.36, -l * 0.26, -b + 1.2, b - 1.2), 'glass'));
      x += l + 2.4 + r() * 2.6;
    }
  });
  return done(150, s);
};

/** People holding hands. */
const chain = (r: Random): Art => {
  const mid = winding(r);
  return done(150, range(66).flatMap((i): Shape[] => { const x = 8 + i * 15.13; const y = mid(x); return [on(circle(x, y - 17, 5), 'skin'), ['s', line(x, y - 7, x, y + 16), 9, 1, ['yellow', 'green', 'red', 'blue', 'white', 'shirt'][i % 6]], ...(i ? [['s', `M${x - 15.13 + 3} ${mid(x - 15.13) - 6}Q${x - 7.6} ${y + 6} ${x - 3} ${y - 6}`, 2.6, 1, 'skin'] as Shape] : [])]; }));
};

/** A long heap of branches and mud with still water behind it. */
const beavers = (r: Random): Art => {
  const mid = winding(r);
  const top = along(mid, 40).map(([x, y]): Pt => [x, y - 10 - r() * 9]);
  const foot = along(mid, 40).reverse().map(([x, y]): Pt => [x, y + 12 + r() * 9]);
  return done(150, [on(smooth([...top.map(([x, y]): Pt => [x, y - 22]), ...[...top].reverse()], true, 0.1), 'water'), ['p', poly([...top, ...foot])], ...range(120).map((i): Shape => { const x = 14 + (i * (W - 28)) / 120; const y = mid(x) + (r() - 0.5) * 18; const t = (r() - 0.5) * 1.8; return ['s', line(x - 11 * Math.cos(t), y - 11 * Math.sin(t), x + 11 * Math.cos(t), y + 11 * Math.sin(t)), 3, 1, i % 3 ? 'mast' : 'trunk']; })]);
};

/** Ants on the march. */
const trail = (r: Random): Art => {
  const mid = winding(r);
  return done(150, range(150).flatMap((i): Shape[] => { const x = 7 + (i * (W - 14)) / 149; const y = mid(x) + (r() - 0.5) * 22; const lean = (r() - 0.5) * 50; return [['p', ellipse(x, y, 5.5, 2.6, lean)], ['p', circle(Math.min(W - 3, x + 6), y + 6 * Math.sin((lean * Math.PI) / 180), 2.2)]]; }));
};

/** Land slipping past itself: streams are broken off at the crack. */
const fault = (r: Random): Art => {
  const H = 150;
  const s: Shape[] = [['p', strip(() => H / 2, r, 58, 58, 9, 26)]];
  range(50).forEach(() => s.push(stain(r() * W, H / 2 + (r() - 0.5) * 120, 16 + 40 * r(), 8 + 12 * r(), r() < 0.5 ? 'fringe' : 'bank', 0.35)));
  range(9).forEach((i) => { const x = 60 + i * 108; const d = 16; s.push(['k', `M${x - 10} 4Q${x + 14} ${H * 0.25} ${x} ${H / 2}`, 4, 'water'], ['k', `M${x + d} ${H / 2}Q${x + d - 12} ${H * 0.75} ${x + d + 8} ${H - 4}`, 4, 'water']); });
  const crack: Pt[] = range(81).map((i) => [(i * W) / 80, H / 2 + (r() - 0.5) * 9]);
  range(34).forEach(() => { const [x, y] = crack[Math.floor(r() * 80)]; s.push(stain(x, y, 26, 10, 'shade', 0.4)); });
  s.push(inlay(poly([...crack.map(([x, y]): Pt => [x, y - 2.4 - 3 * r()]), ...[...crack].reverse().map(([x, y]): Pt => [x, y + 2.4 + 3 * r()])]), 'dark'));
  return done(H, s);
};

/** A strip of land with a sunken floor and long lakes. */
const rift = (r: Random): Art => {
  const H = 150;
  const scarp = (y: number): Pt[] => range(53).map((i) => [(i * W) / 52, y + 7 * Math.sin(i * 0.4 + y) + (r() - 0.5) * 9]);
  const [a, b] = [scarp(H * 0.33), scarp(H * 0.68)];
  const s: Shape[] = [['p', strip(() => H / 2, r, 58, 58, 9, 26)]];
  range(50).forEach(() => s.push(stain(r() * W, H / 2 + (r() < 0.5 ? -1 : 1) * (36 + 26 * r()), 16 + 40 * r(), 7 + 9 * r(), r() < 0.4 ? 'fringe' : 'bank', 0.35)));
  s.push(...[9, 5].map((d) => inlay(poly([...a.map(([x, y]): Pt => [x, y - d - 3 * r()]), ...[...b].reverse().map(([x, y]): Pt => [x, y + d + 3 * r()])]), 'shade', 0.5)), inlay(poly([...a, ...[...b].reverse()]), 'floor'));
  range(60).forEach(() => s.push(stain(r() * W, H * (0.4 + 0.2 * r()), 14 + 26 * r(), 5 + 7 * r(), 'fringe', 0.4)));
  range(10).forEach((i) => { const [x, y, l, t] = [58 + i * 98, H * (0.47 + 0.06 * (i % 2)), 26 + r() * 24, 5 + r() * 5]; s.push(inlay(smooth(range(12).map((k): Pt => { const u = (k / 12) * 6.283; const q = 0.75 + 0.4 * r(); return [x + l * q * Math.cos(u), y + t * q * Math.sin(u)]; })), 'water')); });
  return done(H, s);
};

/** A plain ribbon, for anything without a style of its own. */
const ribbon = (r: Random): Art => done(150, [['s', smooth(along(winding(r), 20, 0, 8, W - 8), false), 16]]);

const STYLES: Record<string, (r: Random, p: P) => Art> = { river, canyon, wall, slabs, pipeline, canal, crossing, reef, lightning, tape, road, furrows, rail, coaster, guideway, cable, range: ridge, metro, fence, jam, chain, dam: beavers, trail, fault, rift };

export const course = ({ style = 'river', ...p }: P, id: string): Art => (STYLES[style] ?? ribbon)(seeded(id), p);
