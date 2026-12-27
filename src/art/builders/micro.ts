import { circle, ellipse, line, ngon, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/** Atoms: a soft electron cloud with its chemical symbol; ions show a charge. */
export const atom = ({ t = 'C', style = 'atom' }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  if (style === 'nucleus') {
    const pts: Pt[] = [];
    for (let q = 0; q < 400 && pts.length < 40; q++) { const a = r() * 6.283; const d = Math.sqrt(r()) * 395; const p: Pt = [500 + d * Math.cos(a), 500 + d * Math.sin(a)]; if (!pts.some((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < 145)) pts.push(p); }
    s.push(['p', circle(500, 500, 500), '', 0.3], ...pts.map((p): Shape => ['p', circle(p[0], p[1], 92)]), ...pts.map((p): Shape => ['k', circle(p[0], p[1], 92), 9]));
  } else {
    s.push(['p', circle(500, 500, 500), '', 0.36], ['p', circle(500, 500, 400), '', 0.4], ['p', circle(500, 500, 290)]);
    range(46).forEach(() => { const a = r() * 6.283; const d = 300 + r() * 185; s.push(['p', circle(500 + d * Math.cos(a), 500 + d * Math.sin(a), 6 + r() * 7), '', 0.8]); });
    s.push(['t', String(t), 500, 500 + (t.length > 2 ? 66 : 92), t.length > 2 ? 190 : 260, 'cut']);
  }
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

/** Molecules from atom lists: `at` = [x, y, radius][] in any unit, `b` = bonds [i, j][]. */
export const molecule = ({ at = [[0, 0, 1], [0.8, 0.5, 0.6], [-0.8, 0.5, 0.6]], b = [], style = 'fill' }: P): Art => {
  const A = at as [number, number, number][];
  const x0 = Math.min(...A.map((p) => p[0] - p[2]));
  const x1 = Math.max(...A.map((p) => p[0] + p[2]));
  const y0 = Math.min(...A.map((p) => p[1] - p[2]));
  const y1 = Math.max(...A.map((p) => p[1] + p[2]));
  const k = 1000 / Math.max(x1 - x0, y1 - y0);
  const s: Shape[] = [];
  const X = (x: number) => (x - x0) * k;
  const Y = (y: number) => (y - y0) * k;
  for (const [i, j] of b as Pt[]) s.push(['s', line(X(A[i][0]), Y(A[i][1]), X(A[j][0]), Y(A[j][1])), Math.min(A[i][2], A[j][2]) * k * 0.4]);
  A.forEach(([x, y, r], i) => { s.push(['p', circle(X(x), Y(y), r * k)]); if (style === 'fill' && i) s.push(['k', circle(X(x), Y(y), r * k), Math.max(6, r * k * 0.09)]); });
  // "centres" measures from the middle of the leftmost atom to the middle of the rightmost one.
  const cx = A.map((p) => (p[0] - x0) / (x1 - x0));
  return { w: (x1 - x0) * k, h: (y1 - y0) * k, s, m: ['x', 0, 1], ms: { centres: ['x', Math.min(...cx), Math.max(...cx)] } };
};

/** Folded proteins and other molecular machines as lumpy blobs. */
export const protein = ({ a = 0.8, lobes = 4, style = 'glob' }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = W * a;
  const s: Shape[] = [];
  if (style === 'antibody') { for (const d of [-1, 1]) s.push(['p', rect(500 + d * 72 - 58, H * 0.46, 116, H * 0.54, 56)], ['s', `M${500 + d * 72} ${H * 0.5}L${500 + d * 385} ${H * 0.13}`, 112], ['s', `M${500 + d * 190} ${H * 0.56}L${500 + d * 455} ${H * 0.24}`, 78]); s.push(['p', circle(45, H * 0.24, 45)], ['p', circle(955, H * 0.24, 45)], ['k', `${line(460, H * 0.6, 540, H * 0.6)}${line(460, H * 0.67, 540, H * 0.67)}`, 9]); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'helix') { const n = 3; const amp = H * 0.435; const f = (x: number, p: number) => H / 2 + amp * Math.sin((x / W) * Math.PI * 2 * n + p); const path = (p: number) => smooth(range(49).map((i): Pt => { const x = H * 0.065 + (i * (W - H * 0.13)) / 48; return [x, f(x, p)]; }), false); range(33).forEach((i) => { const x = ((i + 0.5) * W) / 33; s.push(['s', line(x, f(x, 0), x, f(x, 2.4)), 8, 0.55]); }); s.push(['s', path(0), H * 0.13], ['s', path(2.4), H * 0.13]); return { w: W, h: H, s, ms: { width: ['y', 0, 1], diameter: ['y', 0, 1], length: ['x', 0, 1] } }; }
  if (style === 'ring') { range(lobes).forEach((i) => { const t = (i / lobes) * 6.283; s.push(['p', circle(500 + 330 * Math.cos(t), 500 + 330 * Math.sin(t), 170)], ['k', circle(500 + 330 * Math.cos(t), 500 + 330 * Math.sin(t), 170), 10]); }); s.push(['c', circle(500, 500, 150), 1]); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  if (style === 'tube') { s.push(['p', rect(0, 0, W, H, H * 0.08)]); const c = Math.max(6, Math.round(W / (H * 0.3))); range(c).forEach((i) => range(3).forEach((j) => s.push(['k', ellipse(((i + 0.5) * W) / c, (H * (j + 0.5)) / 3, W / c / 2.1, H / 6.4), 5]))); return { w: W, h: H, s, ms: { width: ['y', 0, 1], diameter: ['y', 0, 1], length: ['x', 0, 1] } }; }
  range(lobes).forEach((i) => { const x = W * (0.23 + (0.54 * (i % 2)) + (r() - 0.5) * 0.04); const y = H * (lobes > 2 ? 0.27 + 0.46 * Math.floor(i / 2) : 0.5); s.push(['p', ellipse(x, Math.min(H * 0.74, y), W * 0.27 - (i ? 6 : 0), H * 0.29, r() * 40)]); });
  range(lobes * 5).forEach(() => { const x = W * (0.12 + r() * 0.7); const y = H * (0.12 + r() * 0.7); s.push(['k', `M${x} ${y}q${40 + r() * 60} ${-60 + r() * 120} ${90 + r() * 60} ${-20 + r() * 40}`, 11]); });
  s.push(['p', circle(12, H / 2, 12)], ['p', circle(W - 12, H / 2, 12)]);
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Viruses: icosahedral | spiky | rod | bullet | filament | phage | brick. */
export const virus = ({ style = 'icosahedral', a = 0.3, spikes = 18 }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  if (style === 'icosahedral') { s.push(['p', ngon(500, 500, 500, 6, 0)], ['k', poly([[500 + 290, 500 - 168], [500 - 290, 500 - 168], [500, 500 + 334]]), 12], ...[[0, 1], [60, 0], [120, 0], [180, 1], [240, 0], [300, 0]].map(([d]): Shape => { const t = (d * Math.PI) / 180; const near = [[290, -168], [-290, -168], [0, 334]].sort((p, q) => Math.hypot(p[0] - 500 * Math.cos(t), p[1] - 500 * Math.sin(t)) - Math.hypot(q[0] - 500 * Math.cos(t), q[1] - 500 * Math.sin(t)))[0]; return ['k', line(500 + 500 * Math.cos(t), 500 + 500 * Math.sin(t), 500 + near[0], 500 + near[1]), 10]; })); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  if (style === 'spiky') { range(spikes).forEach((i) => { const t = (i / spikes) * 6.283; s.push(['s', line(500 + 370 * Math.cos(t), 500 + 370 * Math.sin(t), 500 + 465 * Math.cos(t), 500 + 465 * Math.sin(t)), 20], ['p', circle(500 + 468 * Math.cos(t), 500 + 468 * Math.sin(t), 32)]); }); s.push(['p', circle(500, 500, 385)], ['k', circle(500, 500, 330), 12]); range(9).forEach(() => { const t = r() * 6.283; const q = r() * 250; s.push(['c', circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 16 + r() * 20), 0.7]); }); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  const W = 1000;
  const H = Math.max(14, a * W);
  if (style === 'rod') { s.push(['p', rect(0, 0, W, H, H * 0.12)]); const c = Math.round(W / (H * 0.32)); range(c).forEach((i) => s.push(['k', line((i * W) / c, 0, ((i + 0.5) * W) / c, H), 5])); }
  else if (style === 'bullet') s.push(['p', `M0 0H${W - H / 2}A${H / 2} ${H / 2} 0 0 1 ${W - H / 2} ${H}H0z`], ...range(Math.round(W / 60)).map((i): Shape => ['k', line(30 + i * 60, H * 0.1, 30 + i * 60, H * 0.9), 7]));
  else if (style === 'filament') s.push(['s', `M${H * 0.12} ${H * 0.72}C${W * 0.2} ${-H * 0.3} ${W * 0.34} ${H * 1.3} ${W * 0.52} ${H * 0.5}S${W * 0.84} ${-H * 0.2} ${W - H * 0.12} ${H * 0.4}`, Math.max(16, H * 0.2)]);
  else if (style === 'brick') s.push(['p', rect(0, 0, W, H, H * 0.24)], ['k', smooth([[W * 0.16, H * 0.3], [W * 0.5, H * 0.42], [W * 0.84, H * 0.3], [W * 0.86, H * 0.7], [W * 0.5, H * 0.58], [W * 0.14, H * 0.7]]), 16]);
  else if (style === 'phage') { const w = 440; return { w, h: 1000, m: ['y', 0, 1], s: [['p', poly([[w / 2, 0], [w * 0.86, 110], [w * 0.86, 330], [w / 2, 450], [w * 0.14, 330], [w * 0.14, 110]])], ['k', poly([[w / 2, 0], [w * 0.86, 330], [w * 0.14, 330]]), 8], ['p', rect(w / 2 - 38, 440, 76, 400)], ...range(12).map((i): Shape => ['k', line(w / 2 - 38, 476 + i * 30, w / 2 + 38, 476 + i * 30), 6]), ['p', rect(w / 2 - 66, 836, 132, 30)], ...[-1, 1].map((d): Shape => ['s', `M${w / 2 + d * 50} 850L${w / 2 + d * 130} 640L${w / 2 + d * 212} 994`, 13]), ...[-1, 1].map((d): Shape => ['s', `M${w / 2 + d * 26} 850L${w / 2 + d * 56} 690L${w / 2 + d * 100} 994`, 11])] }; }
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Bacteria and archaea: rod | coccus | spiral | vibrio | filament | square | cluster. */
export const bacteria = ({ style = 'rod', a = 0.35, flagella = 0 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = Math.max(30, a * W);
  const s: Shape[] = [];
  if (style === 'coccus') { s.push(['p', circle(500, 500, 500)], ['k', circle(500, 500, 430), 14], ['c', smooth([[330, 420], [520, 340], [680, 460], [620, 640], [420, 660]]), 0.45]); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  if (style === 'spiral') { s.push(['s', smooth(range(41).map((i): Pt => [H * 0.13 + ((W - H * 0.26) * i) / 40, H / 2 + H * 0.36 * Math.sin((i / 40) * Math.PI * 2 * Math.max(2, Math.round(W / H / 1.6)))]), false), H * 0.25]); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'vibrio') { s.push(['s', `M${H * 0.24} ${H * 0.76}Q${W * 0.45} ${-H * 0.2} ${W - H * 0.24} ${H * 0.62}`, H * 0.46]); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'filament') { const c = Math.max(5, Math.min(40, Math.round(W / (H * 1.1)))); range(c).forEach((i) => s.push(['p', rect((i * W) / c + 1.5, 0, W / c - 3, H, H * 0.3)])); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'square') { s.push(['p', rect(0, 0, W, W, 30)], ...range(16).map((i): Shape => ['c', circle(150 + (i % 4) * 230 + r() * 40, 150 + Math.floor(i / 4) * 230 + r() * 40, 34 + r() * 26), 0.6])); return { w: W, h: W, s, m: ['x', 0, 1] }; }
  const pad = flagella ? H * 0.5 : 0;
  const T = H + pad * 2;
  if (flagella) range(flagella).forEach((i) => { const x = W * (0.2 + (0.6 * i) / Math.max(1, flagella - 1)); const d = i % 2 ? 1 : -1; const y = T / 2 + (d * H) / 2; s.push(['s', `M${x} ${y}q${40} ${d * pad * 0.3} 0 ${d * pad * 0.5}t10 ${d * pad * 0.42}`, 8, 0.7]); });
  s.push(['p', rect(0, pad, W, H, H / 2)], ['k', rect(H * 0.1, pad + H * 0.1, W - H * 0.2, H * 0.8, H * 0.4), H * 0.035], ['c', smooth([[W * 0.3, pad + H * 0.45], [W * 0.45, pad + H * 0.3], [W * 0.62, pad + H * 0.42], [W * 0.72, pad + H * 0.58], [W * 0.52, pad + H * 0.7], [W * 0.36, pad + H * 0.64]]), 0.45]);
  return { w: W, h: T, s, ms: { length: ['x', 0, 1], width: ['y', pad / T, 1 - pad / T] } };
};

/** Cells and single-celled life. */
export const cell = ({ style = 'round', a = 1 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = W * a;
  const s: Shape[] = [];
  const m: Art['m'] = ['x', 0, 1];
  if (style === 'red') { s.push(['p', circle(500, 500, 500)], ['c', circle(500, 500, 290), 0.32], ['c', circle(500, 500, 190), 0.34]); return { w: 1000, h: 1000, s, m }; }
  if (style === 'neuron') { const arms = 7; range(arms).forEach((i) => { const t = (i / arms) * 6.283 + 0.2; const e: Pt = [500 + 490 * Math.cos(t), 500 + 490 * Math.sin(t)]; s.push(['s', `M500 500Q${500 + 260 * Math.cos(t + 0.35)} ${500 + 260 * Math.sin(t + 0.35)} ${e[0]} ${e[1]}`, 34], ['s', `M${500 + 280 * Math.cos(t + 0.14)} ${500 + 280 * Math.sin(t + 0.14)}L${500 + 450 * Math.cos(t + 0.42)} ${500 + 450 * Math.sin(t + 0.42)}`, 17]); }); s.push(['p', smooth(range(arms * 2).map((i): Pt => { const t = (i / (arms * 2)) * 6.283 + 0.2; const q = i % 2 ? 135 : 215; return [500 + q * Math.cos(t), 500 + q * Math.sin(t)]; }))], ['c', circle(500, 500, 62), 1]); return { w: 1000, h: 1000, s, m: ['x', 0.3, 0.7] }; }
  if (style === 'sperm') { const h = 90; return { w: W, h, m, s: [['p', ellipse(W * 0.955, h / 2, W * 0.045, h * 0.3)], ['p', rect(W * 0.8, h * 0.42, W * 0.12, h * 0.16)], ['s', smooth(range(25).map((i): Pt => [(W * 0.81 * i) / 24, h / 2 + h * 0.36 * Math.sin(i / 1.9) * (1 - i / 30)]), false), 7]] }; }
  if (style === 'amoeba') { const p: Pt[] = range(15).map((i) => { const t = (i / 15) * 6.283; const q = i % 3 === 0 ? 1 : 0.55 + r() * 0.2; return [500 + 500 * q * Math.cos(t), H / 2 + (H / 2) * q * Math.sin(t)]; }); p.push([500, H / 2]); p.pop(); s.push(['p', smooth(p, true, 0.2)], ['c', circle(520, H * 0.52, 70), 0.8], ...range(7).map((): Shape => ['c', circle(500 + (r() - 0.5) * 420, H / 2 + (r() - 0.5) * H * 0.42, 14 + r() * 22), 0.6])); return { w: W, h: H, s, m }; }
  if (style === 'slipper') { s.push(['p', smooth([[0, H * 0.5], [W * 0.06, H * 0.16], [W * 0.3, 0], [W * 0.62, H * 0.12], [W * 0.92, H * 0.2], [W, H * 0.52], [W * 0.9, H * 0.86], [W * 0.6, H], [W * 0.25, H * 0.94], [W * 0.05, H * 0.8]])], ['k', `M${W * 0.36} ${H * 0.16}Q${W * 0.5} ${H * 0.62} ${W * 0.64} ${H * 0.6}`, H * 0.07], ['c', ellipse(W * 0.44, H * 0.7, W * 0.09, H * 0.13), 0.85], ['c', circle(W * 0.14, H * 0.5, H * 0.1), 0.8], ['c', circle(W * 0.84, H * 0.5, H * 0.1), 0.8]); range(34).forEach((i) => { const t = (i / 34) * 6.283; s.push(['s', line(W / 2 + W * 0.47 * Math.cos(t), H / 2 + H * 0.44 * Math.sin(t), W / 2 + W * 0.495 * Math.cos(t), H / 2 + H * 0.5 * Math.sin(t)), 6]); }); return { w: W, h: H, s, m }; }
  if (style === 'diatom') { s.push(['p', circle(500, 500, 500)], ...range(24).map((i): Shape => { const t = (i / 24) * 6.283; return ['k', line(500 + 190 * Math.cos(t), 500 + 190 * Math.sin(t), 500 + 440 * Math.cos(t), 500 + 440 * Math.sin(t)), 10]; }), ['k', circle(500, 500, 455), 12], ['k', circle(500, 500, 170), 12], ...range(9).map((i): Shape => { const t = (i / 9) * 6.283; return ['c', circle(500 + 95 * Math.cos(t), 500 + 95 * Math.sin(t), 20), 1]; })); return { w: 1000, h: 1000, s, m }; }
  if (style === 'pennate') { s.push(['p', `M0 ${H / 2}Q${W * 0.2} 0 ${W / 2} 0T${W} ${H / 2}Q${W * 0.8} ${H} ${W / 2} ${H}T0 ${H / 2}z`], ['k', line(W * 0.05, H / 2, W * 0.95, H / 2), H * 0.05], ...range(26).map((i): Shape => ['k', line(W * (0.12 + i * 0.0304), H * 0.14, W * (0.12 + i * 0.0304), H * 0.86), 4])); return { w: W, h: H, s, m }; }
  if (style === 'yeast') { s.push(['p', ellipse(400, H * 0.56, 400, H * 0.44)], ['p', ellipse(845, H * 0.26, 155, H * 0.2)], ['c', circle(330, H * 0.56, H * 0.15), 0.7], ['c', circle(530, H * 0.62, H * 0.08), 0.8]); return { w: W, h: H, s, m: ['x', 0, 0.8] }; }
  if (style === 'pollen') { range(26).forEach((i) => { const t = (i / 26) * 6.283; s.push(['p', poly([[500 + 400 * Math.cos(t - 0.09), 500 + 400 * Math.sin(t - 0.09)], [500 + 500 * Math.cos(t), 500 + 500 * Math.sin(t)], [500 + 400 * Math.cos(t + 0.09), 500 + 400 * Math.sin(t + 0.09)]])]); }); s.push(['p', circle(500, 500, 425)], ...range(16).map((): Shape => { const t = r() * 6.283; const q = r() ** 0.6 * 330; return ['c', circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 24), 0.6]; })); return { w: 1000, h: 1000, s, m }; }
  if (style === 'volvox') { s.push(['p', circle(500, 500, 500), '', 0.4], ['s', circle(500, 500, 488), 24], ...range(130).map((): Shape => { const t = r() * 6.283; const q = Math.sqrt(r()) * 470; return ['p', circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 9)]; }), ...[[400, 420, 105], [610, 600, 120], [630, 350, 80]].map(([x, y, q]): Shape => ['p', circle(x, y, q)])); return { w: 1000, h: 1000, s, m }; }
  if (style === 'plant') { s.push(['p', rect(0, 0, W, H, 40)], ['c', rect(28, 28, W - 56, H - 56, 28), 0.82], ['p', rect(W * 0.2, H * 0.22, W * 0.5, H * 0.56, 70), '', 0.35], ['p', circle(W * 0.84, H * 0.36, Math.min(W, H) * 0.09)], ...range(12).map((i): Shape => ['p', ellipse(i % 2 ? W * (0.1 + i * 0.07) : W * 0.09, i % 2 ? H * (i % 4 === 1 ? 0.11 : 0.89) : H * (0.18 + i * 0.065), 34, 19, i * 25)])); return { w: W, h: H, s, m }; }
  if (style === 'mito') { s.push(['p', rect(0, 0, W, H, H / 2)], ['k', `M${W * 0.07} ${H / 2}${range(8).map((i) => `C${W * (0.1 + i * 0.105)} ${H * (i % 2 ? 0.05 : 0.95)} ${W * (0.15 + i * 0.105)} ${H * (i % 2 ? 0.05 : 0.95)} ${W * (0.18 + i * 0.105)} ${H / 2}`).join('')}`, H * 0.07], ['k', rect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84, H * 0.42), H * 0.035]); return { w: W, h: H, s, m }; }
  if (style === 'fibre') { s.push(['p', rect(0, 0, W, H, H * 0.1)], ...range(Math.round(W / (H * 0.34))).map((i): Shape => ['k', line(H * (0.2 + i * 0.34), 0, H * (0.2 + i * 0.34), H), H * 0.06])); return { w: W, h: H, s, ms: { width: ['y', 0, 1], diameter: ['y', 0, 1], length: ['x', 0, 1] } }; }
  const pts: Pt[] = range(16).map((i) => { const t = (i / 16) * 6.283; const q = i % 8 === 0 ? 1 : 0.94 + r() * 0.06; return [500 + 500 * q * Math.cos(t), H / 2 + (H / 2) * q * Math.sin(t)]; });
  s.push(['p', smooth(pts)]);
  if (style === 'white') s.push(['c', circle(400, H * 0.42, 130), 0.8], ['c', circle(570, H * 0.4, 110), 0.8], ['c', circle(520, H * 0.6, 125), 0.8]);
  else if (style === 'egg') s.push(['k', circle(500, H / 2, 395), 24], ['c', circle(560, H * 0.45, 90), 0.8], ['p', circle(560, H * 0.45, 32)]);
  else if (style === 'fat') s.push(['c', circle(480, H * 0.5, 410), 0.55], ['c', ellipse(905, H * 0.62, 40, 90, 10), 1]);
  else s.push(['c', circle(540, H * 0.47, 160), 0.75], ['p', circle(575, H * 0.45, 56)], ...range(12).map((): Shape => { const t = r() * 6.283; const q = 250 + r() * 160; return ['c', ellipse(500 + q * Math.cos(t), H / 2 + q * a * Math.sin(t), 34, 15, r() * 180), 0.55]; }));
  return { w: W, h: H, s, m };
};

/** One wavelength of light, radio or sound. */
export const wave = ({ a = 0.42 }: P): Art => {
  const W = 1000;
  const H = a * W;
  const y = H / 2;
  const A = H / 2 - 16;
  return { w: W, h: H, m: ['x', 0, 1], s: [['s', line(0, y, W, y), 4, 0.4], ['s', `M0 ${y}C${W * 0.091} ${y - A * 0.571 * 1.02} ${W * 0.159} ${y - A} ${W * 0.25} ${y - A}S${W * 0.409} ${y - A * 0.571} ${W * 0.5} ${y}S${W * 0.659} ${y + A} ${W * 0.75} ${y + A}S${W * 0.909} ${y + A * 0.571} ${W} ${y}`, 30], ['s', `${line(2, 0, 2, H)}${line(W - 2, 0, W - 2, H)}`, 4, 0.6]] };
};

/** Crystals and grains seen under a microscope. */
export const grain = ({ style = 'sand', a = 0.85 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = a * W;
  const s: Shape[] = [];
  if (style === 'salt') { s.push(['p', rect(0, 0, W, H, 18)], ...[0.12, 0.24, 0.36].map((q): Shape => ['k', rect(W * q, H * q, W * (1 - 2 * q), H * (1 - 2 * q)), 9])); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'snow') { range(6).forEach((i) => { const t = (i / 6) * 6.283; const [c, d] = [Math.cos(t), Math.sin(t)]; s.push(['s', line(500, 500, 500 + 494 * c, 500 + 494 * d), 30]); for (const q of [0.4, 0.62, 0.82]) for (const e of [-1, 1]) { const u = t + (e * Math.PI) / 3; const l = 190 * (1.15 - q); s.push(['s', line(500 + 500 * q * c, 500 + 500 * q * d, 500 + 500 * q * c + l * Math.cos(u), 500 + 500 * q * d + l * Math.sin(u)), 21]); } }); s.push(['p', ngon(500, 500, 100, 6)]); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  const n = style === 'gem' ? 7 : 10;
  const pts: Pt[] = range(n).map((i) => { const t = (i / n) * 6.283; const q = i === 0 || (n % 2 === 0 && i === n / 2) ? 1 : 0.8 + r() * 0.2; return [W / 2 + (W / 2) * q * Math.cos(t), H / 2 + (H / 2) * q * Math.sin(t)]; });
  s.push(['p', style === 'dust' ? smooth(pts) : poly(pts)]);
  const c: Pt = [W * (0.4 + r() * 0.2), H * (0.4 + r() * 0.2)];
  range(n).filter((i) => i % 3 === 0).forEach((i) => s.push(['k', line(c[0], c[1], pts[i][0], pts[i][1]), 9]));
  return { w: W, h: H, s, m: ['x', style === 'dust' ? 0 : Math.min(...pts.map((p) => p[0])) / W, Math.max(...pts.map((p) => p[0])) / W] };
};
