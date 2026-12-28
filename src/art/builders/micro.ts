import { circle, ellipse, fit, line, ngon, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
/** A piece made of something else, such as "leaf" or "metal" (see TONES in look.ts): on top of everything, or only where the drawing is. */
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
/** Colours chemists give the elements in models. */
const ELEMENTS: Record<string, string> = {
  H: '#e6ebf0', He: '#cfeef2', Li: '#b77be0', C: '#646a72', N: '#4a6ee0', O: '#d8392f', F: '#8fd35a', Ne: '#9fd9ea', Na: '#9a66d8', Mg: '#7fc24a', Al: '#b9a7a5', Si: '#d6bd93', P: '#e88a2a', S: '#ecd23a',
  Cl: '#4bc04b', Ar: '#7cc6d8', K: '#8a55c8', Ca: '#6fbf5e', Ti: '#a9b0b6', Fe: '#cf6f3a', Cu: '#c8794a', Zn: '#8288ab', Ag: '#c3c9ce', Sn: '#7f9396', I: '#8d3fa7', Xe: '#53a5bc', Cs: '#7a4ab0', W: '#5f8fb5',
  Pt: '#c5c9d4', Au: '#e7bd35', Hg: '#a9aec0', Pb: '#6b707a', Rn: '#4f8fa3', U: '#4fae5a', Pu: '#5d8fd0',
};

/** Atoms: a soft electron cloud with its chemical symbol; ions show a charge. */
export const atom = ({ t = 'C', style = 'atom' }: P, id: string): Art => {
  const r = seeded(id);
  const color = ELEMENTS[t as string];
  const s: Shape[] = [];
  if (style === 'nucleus') {
    const pts: Pt[] = [];
    for (let q = 0; q < 400 && pts.length < 40; q++) { const a = r() * 6.283; const d = Math.sqrt(r()) * 395; const p: Pt = [500 + d * Math.cos(a), 500 + d * Math.sin(a)]; if (!pts.some((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < 145)) pts.push(p); }
    s.push(['p', circle(500, 500, 500), '', 0.22], ...pts.flatMap((p, i): Shape[] => [['k', circle(p[0], p[1], 92), 9], on(circle(p[0], p[1], 92), i % 5 < 2 ? 'proton' : 'neutron')]));
  } else {
    s.push(on(circle(500, 500, 500), color, 0.3), on(circle(500, 500, 400), color, 0.34), on(circle(500, 500, 290), color));
    range(46).forEach(() => { const a = r() * 6.283; const d = 300 + r() * 185; s.push(['p', circle(500 + d * Math.cos(a), 500 + d * Math.sin(a), 6 + r() * 7), '', 0.8, color]); });
    s.push(['t', String(t), 500, 500 + (t.length > 2 ? 66 : 92), t.length > 2 ? 190 : 260, 'cut']);
  }
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

/** Molecules from atom lists: `at` = [x, y, radius][] in any unit, `el` = their elements "O H H" (or colours), `b` = bonds [i, j][]. */
export const molecule = ({ at = [[0, 0, 1], [0.8, 0.5, 0.6], [-0.8, 0.5, 0.6]], el = 'C', b = [], style = 'fill', kin }: P): Art => {
  const kinds = (el as string).split(' ').map((e) => ELEMENTS[e] ?? e);
  const A = at as [number, number, number][];
  const x0 = Math.min(...A.map((p) => p[0] - p[2]));
  const x1 = Math.max(...A.map((p) => p[0] + p[2]));
  const y0 = Math.min(...A.map((p) => p[1] - p[2]));
  const y1 = Math.max(...A.map((p) => p[1] + p[2]));
  const k = 1000 / Math.max(x1 - x0, y1 - y0);
  const s: Shape[] = [];
  const X = (x: number) => (x - x0) * k;
  const Y = (y: number) => (y - y0) * k;
  for (const [i, j] of b as Pt[]) s.push(['s', line(X(A[i][0]), Y(A[i][1]), X(A[j][0]), Y(A[j][1])), Math.min(A[i][2], A[j][2]) * k * 0.4, 1, 'bond']);
  A.forEach(([x, y, r], i) => { if (style === 'fill' && i) s.push(['k', circle(X(x), Y(y), r * k), Math.max(6, r * k * 0.05)]); s.push(on(circle(X(x), Y(y), r * k), kinds[i % kinds.length])); });
  // `kin`: diameter of the ball the molecule behaves like when it meets others, around its middle; "centres" measures from the middle of the leftmost atom to the middle of the rightmost one.
  const cx = A.map((p) => (p[0] - x0) / (x1 - x0));
  return { w: (x1 - x0) * k, h: (y1 - y0) * k, s, m: kin ? ['x', 0.5 - kin / 2 / (x1 - x0), 0.5 + kin / 2 / (x1 - x0)] : ['x', 0, 1], ms: { centres: ['x', Math.min(...cx), Math.max(...cx)] } };
};

/** Molecular machines with a regular build: antibody | helix | ring | tube. */
export const protein = ({ a = 0.8, lobes = 8, style = 'ring' }: P): Art => {
  const W = 1000;
  const H = W * a;
  const s: Shape[] = [];
  if (style === 'antibody') { for (const d of [-1, 1]) s.push(['p', rect(500 + d * 72 - 58, H * 0.46, 116, H * 0.54, 56)], ['s', `M${500 + d * 72} ${H * 0.5}L${500 + d * 385} ${H * 0.13}`, 112], ['s', `M${500 + d * 190} ${H * 0.56}L${500 + d * 455} ${H * 0.24}`, 78, 1, 'light-chain']); s.push(on(circle(45, H * 0.24, 45), 'light-chain'), on(circle(955, H * 0.24, 45), 'light-chain'), ['k', `${line(460, H * 0.6, 540, H * 0.6)}${line(460, H * 0.67, 540, H * 0.67)}`, 9]); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'helix') { const n = 3; const amp = H * 0.435; const f = (x: number, p: number) => H / 2 + amp * Math.sin((x / W) * Math.PI * 2 * n + p); const path = (p: number) => smooth(range(49).map((i): Pt => { const x = H * 0.065 + (i * (W - H * 0.13)) / 48; return [x, f(x, p)]; }), false); range(33).forEach((i) => { const x = ((i + 0.5) * W) / 33; s.push(['s', line(x, f(x, 0), x, f(x, 2.4)), 8, 1, 'bond']); }); s.push(['s', path(0), H * 0.13], ['s', path(2.4), H * 0.13, 1, 'strand']); return { w: W, h: H, s, ms: { width: ['y', 0, 1], diameter: ['y', 0, 1], length: ['x', 0, 1] } }; }
  if (style === 'tube') { s.push(['p', rect(0, 0, W, H, H * 0.08)]); const c = Math.max(6, Math.round(W / (H * 0.3))); range(c).forEach((i) => range(3).forEach((j) => s.push(inlay(ellipse(((i + 0.5) * W) / c, (H * (j + 0.5)) / 3, W / c / 2.1, H / 6.4), (i + j) % 2 ? 'tint' : 'shade', 0.35), ['k', ellipse(((i + 0.5) * W) / c, (H * (j + 0.5)) / 3, W / c / 2.1, H / 6.4), 5]))); return { w: W, h: H, s, ms: { width: ['y', 0, 1], diameter: ['y', 0, 1], length: ['x', 0, 1] } }; }
  range(lobes).forEach((i) => { const t = (i / lobes) * 6.283; s.push(['p', circle(500 + 330 * Math.cos(t), 500 + 330 * Math.sin(t), 170)], ['k', circle(500 + 330 * Math.cos(t), 500 + 330 * Math.sin(t), 170), 10]); }); s.push(['c', circle(500, 500, 150), 1]);
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

/** Viruses: icosahedral | spiky | rod | bullet | filament | phage | brick. */
export const virus = ({ style = 'icosahedral', a = 0.3, spikes = 18, thick = 0.08 }: P): Art => {
  const s: Shape[] = [];
  if (style === 'icosahedral') { const c = 500 * Math.sin(Math.PI / 3); s.push(['p', ngon(500, c, 500, 6, 0)], ['k', poly([[500 + 290, c - 168], [500 - 290, c - 168], [500, c + 334]]), 12], ...[[0, 1], [60, 0], [120, 0], [180, 1], [240, 0], [300, 0]].map(([d]): Shape => { const t = (d * Math.PI) / 180; const near = [[290, -168], [-290, -168], [0, 334]].sort((p, q) => Math.hypot(p[0] - 500 * Math.cos(t), p[1] - 500 * Math.sin(t)) - Math.hypot(q[0] - 500 * Math.cos(t), q[1] - 500 * Math.sin(t)))[0]; return ['k', line(500 + 500 * Math.cos(t), c + 500 * Math.sin(t), 500 + near[0], c + near[1]), 10]; })); return { w: 1000, h: 2 * c, s, m: ['x', 0, 1] }; }
  if (style === 'spiky') { range(spikes).forEach((i) => { const t = (i / spikes) * 6.283; s.push(['s', line(500 + 370 * Math.cos(t), 500 + 370 * Math.sin(t), 500 + 465 * Math.cos(t), 500 + 465 * Math.sin(t)), 20, 1, 'spike'], on(circle(500 + 468 * Math.cos(t), 500 + 468 * Math.sin(t), 32), 'spike')); }); s.push(['p', circle(500, 500, 385)]); range(26).forEach((i) => { const t = i * 2.4; const q = 340 * Math.sqrt((i + 0.5) / 26); s.push(['k', circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 30), 7], on(circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 28), 'spike')); }); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  const W = 1000;
  const H = Math.max(14, a * W);
  if (style === 'rod') { s.push(['p', rect(0, 0, W, H, H * 0.12)]); const c = Math.round(W / (H * 0.32)); range(c).forEach((i) => s.push(['k', line((i * W) / c, 0, ((i + 0.5) * W) / c, H), 5])); }
  else if (style === 'bullet') s.push(['p', `M0 0H${W - H / 2}A${H / 2} ${H / 2} 0 0 1 ${W - H / 2} ${H}H0z`], ...range(Math.round(W / 60)).map((i): Shape => ['k', line(30 + i * 60, H * 0.1, 30 + i * 60, H * 0.9), 7]));
  else if (style === 'filament') { const q = (thick * W) / 2; s.push(['s', smooth(fit([...range(13), ...range(11).map((i) => 11 - i)].map((i): Pt => [i, Math.sin(i * 0.78) * (1 - i * 0.035)]), W - 2 * q, H - 2 * q).slice(0, 13).map(([x, y]): Pt => [x + q, y + q]), false), 2 * q]); }
  else if (style === 'brick') s.push(['p', rect(0, 0, W, H, H * 0.24)], ['k', smooth([[W * 0.16, H * 0.3], [W * 0.5, H * 0.42], [W * 0.84, H * 0.3], [W * 0.86, H * 0.7], [W * 0.5, H * 0.58], [W * 0.14, H * 0.7]]), 16]);
  else if (style === 'phage') { const w = 440; return { w, h: 1000, m: ['y', 0, 1], s: [['p', poly([[w / 2, 0], [w * 0.86, 110], [w * 0.86, 330], [w / 2, 450], [w * 0.14, 330], [w * 0.14, 110]])], ['k', poly([[w / 2, 0], [w * 0.86, 330], [w * 0.14, 330]]), 8], ['p', rect(w / 2 - 38, 440, 76, 400)], ...range(12).map((i): Shape => ['k', line(w / 2 - 38, 476 + i * 30, w / 2 + 38, 476 + i * 30), 6]), ['p', rect(w / 2 - 66, 836, 132, 30)], ...[-1, 1].map((d): Shape => ['s', `M${w / 2 + d * 50} 850L${w / 2 + d * 130} 640L${w / 2 + d * 212} 994`, 13]), ...[-1, 1].map((d): Shape => ['s', `M${w / 2 + d * 26} 850L${w / 2 + d * 56} 690L${w / 2 + d * 100} 994`, 11])] }; }
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Bacteria and archaea: rod | coccus | spiral | vibrio | filament | square | cluster. */
export const bacteria = ({ style = 'rod', a = 0.35, flagella = 0, turns, thick = 0.25 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = Math.max(30, a * W);
  const s: Shape[] = [];
  if (style === 'coccus') { s.push(['p', circle(500, 500, 500)], ['k', circle(500, 500, 430), 14], inlay(smooth([[330, 420], [520, 340], [680, 460], [620, 640], [420, 660]]), 'nucleoid', 0.6)); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  if (style === 'spiral') { const c = turns ?? Math.max(2, Math.round(W / H / 1.6)); const q = H * thick; const n = Math.max(40, c * 12); s.push(['s', smooth(range(n + 1).map((i): Pt => [q / 2 + ((W - q) * i) / n, H / 2 + ((H - q) / 2) * 0.96 * Math.sin((i / n) * Math.PI * 2 * c)]), false), q]); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'vibrio') { s.push(['s', `M${H * 0.23} ${H * 0.77}Q${W * 0.45} ${-H * 0.2} ${W - H * 0.23} ${H * 0.62}`, H * 0.46]); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'filament') { const c = Math.max(5, Math.min(40, Math.round(W / (H * 1.1)))); range(c).forEach((i) => s.push(['p', rect((i * W) / c + 1.5, 0, W / c - 3, H, H * 0.3)])); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  if (style === 'square') { s.push(['p', rect(0, 0, W, W, 30)], ...range(16).map((i): Shape => ['c', circle(150 + (i % 4) * 230 + r() * 40, 150 + Math.floor(i / 4) * 230 + r() * 40, 34 + r() * 26), 0.7, 'nucleoid'])); return { w: W, h: W, s, m: ['x', 0, 1] }; }
  const pad = flagella ? H * 0.5 : 0;
  const T = H + pad * 2;
  if (flagella) range(flagella).forEach((i) => { const x = W * (0.2 + (0.6 * i) / Math.max(1, flagella - 1)); const d = i % 2 ? 1 : -1; const y = T / 2 + (d * H) / 2; s.push(['s', `M${x} ${y}q${40} ${d * pad * 0.3} 0 ${d * pad * 0.5}t10 ${d * pad * 0.42}`, 8, 0.7]); });
  s.push(['p', rect(0, pad, W, H, H / 2)], ['k', rect(H * 0.1, pad + H * 0.1, W - H * 0.2, H * 0.8, H * 0.4), H * 0.035], ['c', smooth([[W * 0.3, pad + H * 0.45], [W * 0.45, pad + H * 0.3], [W * 0.62, pad + H * 0.42], [W * 0.72, pad + H * 0.58], [W * 0.52, pad + H * 0.7], [W * 0.36, pad + H * 0.64]]), 0.6, 'nucleoid']);
  return { w: W, h: T, s, ms: { length: ['x', 0, 1], width: ['y', pad / T, 1 - pad / T] } };
};

/** Cells and single-celled life. */
export const cell = ({ style = 'round', a = 1 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = W * a;
  const s: Shape[] = [];
  const m: Art['m'] = ['x', 0, 1];
  if (style === 'red') { s.push(['p', circle(500, 500, 500)]); return { w: 1000, h: 1000, s, m }; }
  if (style === 'neuron') { const arms = 7; range(arms).forEach((i) => { const t = (i / arms) * 6.283 + 0.2; const e: Pt = [500 + 480 * Math.cos(t), 500 + 480 * Math.sin(t)]; s.push(['s', `M500 500Q${500 + 260 * Math.cos(t + 0.35)} ${500 + 260 * Math.sin(t + 0.35)} ${e[0]} ${e[1]}`, 34], ['s', `M${500 + 280 * Math.cos(t + 0.14)} ${500 + 280 * Math.sin(t + 0.14)}L${500 + 450 * Math.cos(t + 0.42)} ${500 + 450 * Math.sin(t + 0.42)}`, 17]); }); s.push(['p', smooth(range(arms * 2).map((i): Pt => { const t = (i / (arms * 2)) * 6.283 + 0.2; const q = i % 2 ? 135 : 215; return [500 + q * Math.cos(t), 500 + q * Math.sin(t)]; }))], inlay(circle(500, 500, 72), 'nucleus'), inlay(circle(512, 490, 26), 'nucleolus')); return { w: 1000, h: 1000, s, m: ['x', 0.3, 0.7] }; }
  if (style === 'sperm') { const h = 90; return { w: W, h, m, s: [['p', ellipse(W * 0.955, h / 2, W * 0.045, h * 0.3)], ['p', rect(W * 0.8, h * 0.42, W * 0.12, h * 0.16)], ['s', smooth(range(25).map((i): Pt => [(W * 0.81 * i) / 24, h / 2 + h * 0.36 * Math.sin(i / 1.9) * (1 - i / 30)]), false), 7]] }; }
  if (style === 'amoeba') { const p: Pt[] = range(15).map((i) => { const t = (i / 15) * 6.283; const q = i % 3 === 0 ? 1 : 0.55 + r() * 0.2; return [q * Math.cos(t), q * Math.sin(t)]; }); s.push(['p', smooth(fit(p, W, H, 0.2), true, 0.2)], inlay(circle(520, H * 0.52, 70), 'nucleus', 0.85), ...range(7).map((): Shape => inlay(circle(500 + (r() - 0.5) * 420, H / 2 + (r() - 0.5) * H * 0.42, 14 + r() * 22), 'vacuole', 0.7))); return { w: W, h: H, s, m }; }
  if (style === 'slipper') { s.push(['p', smooth([[0, H * 0.5], [W * 0.06, H * 0.16], [W * 0.3, 0], [W * 0.62, H * 0.12], [W * 0.92, H * 0.2], [W, H * 0.52], [W * 0.9, H * 0.86], [W * 0.6, H], [W * 0.25, H * 0.94], [W * 0.05, H * 0.8]])], ['k', `M${W * 0.36} ${H * 0.16}Q${W * 0.5} ${H * 0.62} ${W * 0.64} ${H * 0.6}`, H * 0.07], inlay(ellipse(W * 0.44, H * 0.7, W * 0.09, H * 0.13), 'nucleus', 0.85), inlay(circle(W * 0.14, H * 0.5, H * 0.1), 'vacuole', 0.8), inlay(circle(W * 0.84, H * 0.5, H * 0.1), 'vacuole', 0.8)); range(34).forEach((i) => { const t = (i / 34) * 6.283; s.push(['s', line(W / 2 + W * 0.47 * Math.cos(t), H / 2 + H * 0.44 * Math.sin(t), W / 2 + W * 0.495 * Math.cos(t), H / 2 + H * 0.5 * Math.sin(t)), 6]); }); return { w: W, h: H, s, m }; }
  if (style === 'diatom') { s.push(['p', circle(500, 500, 500)], ...range(24).map((i): Shape => { const t = (i / 24) * 6.283; return ['k', line(500 + 190 * Math.cos(t), 500 + 190 * Math.sin(t), 500 + 440 * Math.cos(t), 500 + 440 * Math.sin(t)), 10]; }), ['k', circle(500, 500, 455), 12], ['k', circle(500, 500, 170), 12], ...range(9).map((i): Shape => { const t = (i / 9) * 6.283; return ['c', circle(500 + 95 * Math.cos(t), 500 + 95 * Math.sin(t), 20), 1]; })); return { w: 1000, h: 1000, s, m }; }
  if (style === 'pennate') { s.push(['p', `M0 ${H / 2}Q${W * 0.2} 0 ${W / 2} 0T${W} ${H / 2}Q${W * 0.8} ${H} ${W / 2} ${H}T0 ${H / 2}z`], ['k', line(W * 0.05, H / 2, W * 0.95, H / 2), H * 0.05], ...range(26).map((i): Shape => ['k', line(W * (0.12 + i * 0.0304), H * 0.14, W * (0.12 + i * 0.0304), H * 0.86), 4])); return { w: W, h: H, s, m }; }
  if (style === 'yeast') { s.push(['p', ellipse(400, H * 0.56, 400, H * 0.44)], ['p', ellipse(845, H * 0.26, 155, H * 0.2)], inlay(circle(330, H * 0.56, H * 0.15), 'vacuole', 0.7), inlay(circle(530, H * 0.62, H * 0.08), 'nucleus', 0.8)); return { w: W, h: H, s, m: ['x', 0, 0.8] }; }
  if (style === 'pollen') { range(26).forEach((i) => { const t = (i / 26) * 6.283; s.push(['p', poly([[500 + 400 * Math.cos(t - 0.09), 500 + 400 * Math.sin(t - 0.09)], [500 + 500 * Math.cos(t), 500 + 500 * Math.sin(t)], [500 + 400 * Math.cos(t + 0.09), 500 + 400 * Math.sin(t + 0.09)]])]); }); s.push(['p', circle(500, 500, 425)], ...range(30).flatMap((i): Shape[] => { const t = i * 2.4; const q = 380 * Math.sqrt((i + 0.5) / 30); const [x, y] = [500 + q * Math.cos(t), 500 + q * Math.sin(t)]; return [inlay(circle(x + 6, y + 6, 34), 'shade', 0.45), inlay(circle(x - 4, y - 4, 24), 'tint', 0.7)]; })); return { w: 1000, h: 1000, s, m }; }
  if (style === 'volvox') { s.push(['p', circle(500, 500, 500), '', 0.4], ['s', circle(500, 500, 488), 24], ...range(130).map((): Shape => { const t = r() * 6.283; const q = Math.sqrt(r()) * 470; return on(circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 9), 'dots'); }), ...[[400, 420, 105], [610, 600, 120], [630, 350, 80]].map(([x, y, q]): Shape => on(circle(x, y, q), 'daughter'))); return { w: 1000, h: 1000, s, m }; }
  if (style === 'plant') { s.push(['p', rect(0, 0, W, H, 40)], inlay(rect(28, 28, W - 56, H - 56, 28), 'cytoplasm'), inlay(rect(W * 0.2, H * 0.22, W * 0.5, H * 0.56, 70), 'vacuole', 0.8), on(circle(W * 0.84, H * 0.36, Math.min(W, H) * 0.09), 'nucleus'), ...range(12).map((i): Shape => on(ellipse(i % 2 ? W * (0.1 + i * 0.07) : W * 0.09, i % 2 ? H * (i % 4 === 1 ? 0.11 : 0.89) : H * (0.18 + i * 0.065), 34, 19, i * 25), 'chloroplast'))); return { w: W, h: H, s, m }; }
  if (style === 'mito') { s.push(['p', rect(0, 0, W, H, H / 2)], ['k', `M${W * 0.07} ${H / 2}${range(8).map((i) => `C${W * (0.1 + i * 0.105)} ${H * (i % 2 ? 0.05 : 0.95)} ${W * (0.15 + i * 0.105)} ${H * (i % 2 ? 0.05 : 0.95)} ${W * (0.18 + i * 0.105)} ${H / 2}`).join('')}`, H * 0.07], ['k', rect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84, H * 0.42), H * 0.035]); return { w: W, h: H, s, m }; }
  if (style === 'fibre') { s.push(['p', rect(0, 0, W, H, H * 0.1)], ...range(Math.round(W / (H * 0.34))).map((i): Shape => ['k', line(H * (0.2 + i * 0.34), 0, H * (0.2 + i * 0.34), H), H * 0.06])); return { w: W, h: H, s, ms: { width: ['y', 0, 1], diameter: ['y', 0, 1], length: ['x', 0, 1] } }; }
  // A flat cell of the skin: many-sided, folded, with a small nucleus.
  if (style === 'squame') {
    const p = fit(range(7).map((i): Pt => { const t = (i / 7) * 6.283 + r() * 0.3; const q = 0.86 + r() * 0.14; return [q * Math.cos(t), q * Math.sin(t)]; }), W, H, 0.09);
    s.push(['p', smooth(p, true, 0.09)], ...range(9).map((): Shape => { const t = r() * 6.283; const q = 210 + r() * 160; const u = t + 0.9 + r() * 0.8; return ['k', `M${500 + q * Math.cos(t)} ${H / 2 + q * a * Math.sin(t)}Q${500 + q * 0.8 * Math.cos((t + u) / 2)} ${H / 2 + q * 0.8 * a * Math.sin((t + u) / 2)} ${500 + q * Math.cos(u)} ${H / 2 + q * a * Math.sin(u)}`, 7, 'shade']; }), inlay(ellipse(520, H * 0.48, 92, 74, 20), 'nucleus'));
    return { w: W, h: H, s, m };
  }
  // A cell nucleus: pores all over and the darker nucleolus inside.
  if (style === 'nucleus') {
    s.push(['p', circle(500, 500, 500)], inlay(circle(590, 440, 150), 'nucleolus', 0.8), ...range(9).map((i): Shape => { const t = i * 2.4; const q = 120 + i * 32; return ['k', `M${500 + q * Math.cos(t)} ${500 + q * Math.sin(t)}q${60 * Math.cos(t + 1)} ${60 * Math.sin(t + 1)} ${110 * Math.cos(t + 1.8)} ${110 * Math.sin(t + 1.8)}`, 20, 'shade']; }), ...range(46).map((i): Shape => { const t = i * 2.39996; const q = 470 * Math.sqrt((i + 0.5) / 46); return inlay(circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 17 * Math.sqrt(1 - (q / 505) ** 2) + 3), 'pore'); }));
    return { w: 1000, h: 1000, s, m };
  }
  // A platelet: a small disc putting out feelers.
  if (style === 'platelet') {
    const p = fit(range(22).map((i): Pt => { const t = (i / 22) * 6.283; const q = i % 2 ? 0.74 + r() * 0.05 : 0.9 + r() * 0.1; return [q * Math.cos(t), q * Math.sin(t)]; }), W, H, 0.16);
    s.push(['p', smooth(p, true, 0.16)], ...range(16).map((i): Shape => { const t = i * 2.4; const q = 300 * Math.sqrt((i + 0.5) / 16); return inlay(circle(500 + q * Math.cos(t), H / 2 + q * Math.sin(t), 24 + r() * 16), 'organelle', 0.7); }));
    return { w: W, h: H, s, m };
  }
  // A taste bud: slender cells packed like the leaves of a bud around a pore.
  if (style === 'bud') {
    const w = 700;
    const half = (t: number) => (w / 2) * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.92)) ** 0.62;
    const rib = (q: number, a0 = 0, b0 = 1): Pt[] => range(21).map((i) => { const t = a0 + ((b0 - a0) * i) / 20; return [w / 2 + q * half(t), 1000 * t]; });
    s.push(['p', poly([...rib(-1), ...rib(1).reverse()])], ...range(6).map((i): Shape => ['k', smooth(rib(-0.72 + i * 0.288, 0.05, 0.97), false), 9, 'shade']), ...range(7).map((i): Shape => inlay(ellipse(w / 2 + (-0.86 + i * 0.287) * half(0.62 + (i % 2) * 0.08), 620 + (i % 2) * 80, 30, 58), 'nucleus')), inlay(ellipse(w / 2, 14, 60, 26), 'dark', 0.8));
    return { w, h: 1000, s, m: ['y', 0, 1] };
  }
  const pts: Pt[] = range(16).map((i) => { const t = (i / 16) * 6.283; const q = 0.94 + r() * 0.06; return [q * Math.cos(t), q * Math.sin(t)]; });
  s.push(['p', smooth(fit(pts, W, H))]);
  if (style === 'white') s.push(inlay(circle(400, H * 0.42, 130), 'nucleus'), inlay(circle(570, H * 0.4, 110), 'nucleus'), inlay(circle(520, H * 0.6, 125), 'nucleus'));
  else if (style === 'egg') s.push(['k', circle(500, H / 2, 395), 24], inlay(circle(560, H * 0.45, 90), 'nucleus'), inlay(circle(560, H * 0.45, 32), 'nucleolus'));
  else if (style === 'fat') s.push(inlay(circle(480, H * 0.5, 410), 'fat'), inlay(ellipse(925, H * 0.62, 30, 90, 10), 'nucleus'));
  else s.push(inlay(circle(540, H * 0.47, 160), 'nucleus'), inlay(circle(575, H * 0.45, 56), 'nucleolus'), ...range(12).map((): Shape => { const t = r() * 6.283; const q = 250 + r() * 160; return inlay(ellipse(500 + q * Math.cos(t), H / 2 + q * a * Math.sin(t), 34, 15, r() * 180), 'organelle', 0.7); }));
  return { w: W, h: H, s, m };
};

/** One wavelength of light, radio or sound. */
export const wave = ({ a = 0.42, style = 'light' }: P): Art => {
  const W = 1000;
  const H = a * W;
  if (style === 'sound') {
    // Sound is air that crowds together and thins out again: one wave reaches from crowd to crowd.
    const xs = range(49).map((i) => { const t = i / 48; return W * (t + 0.118 * Math.sin(2 * Math.PI * t)); });
    const s = xs.map((x, i): Shape => { const near = 0.5 + 0.5 * Math.cos((2 * Math.PI * i) / 48); return ['s', line(Math.min(W - 6, Math.max(6, x)), 8, Math.min(W - 6, Math.max(6, x)), H - 8), 5 + 6 * near, 0.45 + 0.55 * near]; });
    return { w: W, h: H, m: ['x', 0, 1], s };
  }
  const y = H / 2;
  const A = H / 2 - 16;
  // A ribbon of even thickness along the sine curve, cut off straight where one wave ends and the next begins
  const band = (d: number): Pt[] => range(73).map((i) => { const a = (i / 72) * 2 * Math.PI; return [(i * W) / 72, y - A * Math.sin(a) + d * 15 * Math.min(3, Math.hypot(1, ((A * 2 * Math.PI) / W) * Math.cos(a)))]; });
  return { w: W, h: H, m: ['x', 0, 1], s: [['s', line(0, y, W, y), 4, 0.35, 'line'], ['p', poly([...band(-1), ...band(1).reverse()])], ['s', `${line(2, 0, 2, H)}${line(W - 2, 0, W - 2, H)}`, 4, 0.6, 'line']] };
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
  const k = style === 'dust' ? 0.17 : 0;
  const pts = fit(range(n).map((i): Pt => { const t = (i / n) * 6.283; const q = 0.8 + r() * 0.2; return [q * Math.cos(t), q * Math.sin(t)]; }), W, H, k);
  s.push(['p', smooth(pts, true, k)]);
  const c: Pt = [W * (0.4 + r() * 0.2), H * (0.4 + r() * 0.2)];
  range(n).filter((i) => i % 3 === 0).forEach((i) => s.push(['k', line(c[0], c[1], pts[i][0], pts[i][1]), 9]));
  return { w: W, h: H, s, m: ['x', 0, 1] };
};
