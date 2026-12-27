import { circle, ellipse, line, poly, rect, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/**
 * Aircraft from above, nose to the right, metres.
 * `sweep` in degrees, `eng` engines per wing, `tail`: 'std' | 'v' | 'none', `kind`: 'jet' | 'prop' | 'delta' | 'fighter' | 'flying'.
 */
export const plane = ({ len = 70.7, span = 64.4, sweep = 35, eng = 2, kind = 'jet', wide = 0.092 }: P): Art => {
  const k = 1000 / Math.max(len, span);
  const L = len * k;
  const S = span * k;
  const c = S / 2;
  const f = (L * wide) / 2;
  const s: Shape[] = [];
  const wing = (root: number, chordR: number, chordT: number, half: number, sw: number): void => {
    const dx = Math.tan((sw * Math.PI) / 180) * half;
    for (const d of [-1, 1]) s.push(['p', poly([[root, c + d * f * 0.4], [root - dx, c + d * half], [root - dx - chordT, c + d * half], [root - chordR, c + d * f * 0.4]])]);
  };
  if (kind === 'flying') {
    s.push(['p', poly([[L, c], [L * 0.28, 0], [L * 0.08, S * 0.03], [L * 0.36, S * 0.26], [L * 0.12, S * 0.39], [0, c], [L * 0.12, S * 0.61], [L * 0.36, S * 0.74], [L * 0.08, S * 0.97], [L * 0.28, S]])], ['k', ellipse(L * 0.74, c, L * 0.09, S * 0.03), 6]);
    return { w: L, h: S, s, ms: { length: ['x', 0, 1], wingspan: ['y', 0, 1] } };
  }
  s.push(['p', `M${L} ${c}Q${L * 0.985} ${c - f} ${L * 0.9} ${c - f}H${L * 0.24}Q${L * 0.1} ${c - f} 0 ${c}Q${L * 0.1} ${c + f} ${L * 0.24} ${c + f}H${L * 0.9}Q${L * 0.985} ${c + f} ${L} ${c}z`]);
  if (kind === 'jet') {
    wing(L * 0.66, L * 0.24, L * 0.045, c, sweep);
    wing(L * 0.13, L * 0.1, L * 0.035, S * 0.17, sweep);
    range(eng).forEach((i) => { const y = c * (0.33 + i * 0.3); const x = L * 0.66 - Math.tan((sweep * Math.PI) / 180) * y + L * 0.02; for (const d of [-1, 1]) s.push(['p', rect(x - L * 0.045, c + d * y - f * 0.42, L * 0.075, f * 0.84, f * 0.3)]); });
  } else if (kind === 'prop') {
    wing(L * 0.74, L * 0.2, L * 0.13, c, sweep);
    wing(L * 0.14, L * 0.12, L * 0.09, S * 0.18, sweep * 0.5);
    if (eng) range(eng).forEach((i) => { const y = c * (0.3 + i * 0.27); for (const d of [-1, 1]) s.push(['p', rect(L * 0.66, c + d * y - f * 0.4, L * 0.14, f * 0.8, f * 0.3)], ['p', ellipse(L * 0.81, c + d * y, L * 0.006, S * 0.05)]); });
    else s.push(['p', ellipse(L * 0.995, c, L * 0.007, S * 0.085)]);
  } else if (kind === 'delta') {
    for (const d of [-1, 1]) s.push(['p', smooth([[L * 0.72, c], [L * 0.55, c + d * c * 0.24], [L * 0.32, c + d * c * 0.62], [L * 0.14, c + d * c * 0.98], [L * 0.09, c + d * c * 0.98], [L * 0.1, c]], true, 0.1)]);
  } else if (kind === 'fighter') {
    wing(L * 0.6, L * 0.34, L * 0.09, c, sweep);
    wing(L * 0.17, L * 0.15, L * 0.06, S * 0.27, sweep);
    for (const d of [-1, 1]) s.push(['p', poly([[L * 0.24, c + d * f * 0.8], [L * 0.1, c + d * f * 1.7], [L * 0.05, c + d * f * 1.7], [L * 0.09, c + d * f * 0.6]])]);
    s.push(['c', ellipse(L * 0.8, c, L * 0.06, f * 0.42), 1]);
  } else if (kind === 'glider') {
    wing(L * 0.68, L * 0.13, L * 0.05, c, 2);
    wing(L * 0.08, L * 0.07, L * 0.04, S * 0.09, 6);
  }
  return { w: L, h: S, s, ms: { length: ['x', 0, 1], wingspan: ['y', 0, 1] } };
};

/** Ships side-on, bow to the right; `air` is height above water ÷ length. */
export const ship = ({ type = 'container', len = 400, air = 0.18 }: P): Art => {
  const W = 1000;
  const A = Math.max(60, air * W);
  const hull = Math.max(26, A * 0.36);
  const H = A;
  const y = H - hull;
  const s: Shape[] = [];
  const base = (x0 = 0) => `M${x0} ${y}L${W * 0.99} ${y - hull * 0.12}Q${W * 0.975} ${H * 0.95} ${W * 0.95} ${H}H${W * 0.03}Q${W * 0.005} ${H} ${x0} ${y}z`;
  if (type === 'container') {
    s.push(['p', base()]);
    const cols = 18;
    range(cols).forEach((i) => { if (i === 3 || i === 13) return; const n = i > 15 ? 3 : 5; const x = W * (0.03 + i * 0.05); const u = (y * 0.86) / 5; range(n).forEach((j) => s.push(['p', rect(x, y - (j + 1) * u + 1.5, W * 0.047, u - 2)])); });
    s.push(['p', rect(W * 0.685, H * 0.02, W * 0.038, y)], ['p', rect(W * 0.185, H * 0.02, W * 0.03, y)]);
  } else if (type === 'tanker') s.push(['p', base()], ['p', rect(W * 0.05, 0, W * 0.09, y)], ['p', rect(W * 0.16, y * 0.3, W * 0.03, y * 0.7)], ['p', rect(W * 0.2, y * 0.84, W * 0.72, y * 0.05)], ...range(6).map((i): Shape => ['p', rect(W * (0.3 + i * 0.1), y * 0.6, W * 0.006, y * 0.4)]));
  else if (type === 'cruise') { s.push(['p', base()]); range(5).forEach((i) => s.push(['p', rect(W * (0.05 + i * 0.012), y - ((i + 1) * y * 0.78) / 5, W * (0.84 - i * 0.05), (y * 0.78) / 5 + 0.5)])); range(5).forEach((i) => s.push(['k', `M${W * 0.08} ${y - (i + 0.5) * y * 0.156}H${W * (0.86 - i * 0.04)}`, 3])); s.push(['p', poly([[W * 0.26, y * 0.24], [W * 0.28, 0], [W * 0.36, 0], [W * 0.37, y * 0.24]])], ['p', rect(W * 0.72, y * 0.05, W * 0.005, y * 0.2)]); }
  else if (type === 'liner') { s.push(['p', base()]); range(3).forEach((i) => s.push(['p', rect(W * (0.13 + i * 0.03), y - ((i + 1) * y * 0.4) / 3, W * (0.7 - i * 0.06), (y * 0.4) / 3 + 0.5)])); range(4).forEach((i) => s.push(['p', poly([[W * (0.27 + i * 0.12), y * 0.62], [W * (0.262 + i * 0.12), y * 0.16], [W * (0.302 + i * 0.12), y * 0.16], [W * (0.31 + i * 0.12), y * 0.62]])])); s.push(['s', `M${W * 0.12} ${y}V${y * 0.02}M${W * 0.85} ${y}V${y * 0.02}`, 4], ['s', `M${W * 0.02} ${y}L${W * 0.12} ${y * 0.03}L${W * 0.85} ${y * 0.03}L${W * 0.98} ${y}`, 1.5]); range(24).forEach((i) => s.push(['c', circle(W * (0.08 + i * 0.036), y + hull * 0.3, 2.6), 1])); }
  else if (type === 'carrier') s.push(['p', `M0 ${y}H${W}L${W * 0.96} ${y + hull * 0.36}Q${W * 0.95} ${H} ${W * 0.93} ${H}H${W * 0.04}Q${W * 0.02} ${H} ${W * 0.01} ${y + hull * 0.4}z`], ['p', poly([[W * 0.37, y], [W * 0.37, y * 0.42], [W * 0.4, y * 0.42], [W * 0.41, y * 0.2], [W * 0.45, y * 0.2], [W * 0.45, y * 0.5], [W * 0.48, y * 0.5], [W * 0.48, y]])], ['p', rect(W * 0.426, 0, W * 0.008, y * 0.3)], ...[0.1, 0.2, 0.62, 0.72, 0.82].map((x): Shape => ['p', poly([[W * x, y], [W * (x + 0.005), y * 0.9], [W * (x + 0.015), y * 0.88], [W * (x + 0.012), y * 0.78], [W * (x + 0.02), y * 0.78], [W * (x + 0.026), y * 0.9], [W * (x + 0.05), y * 0.96], [W * (x + 0.05), y]])]));
  else if (type === 'warship' || type === 'battleship') { s.push(['p', base()], ['p', poly([[W * 0.3, y], [W * 0.32, y * 0.62], [W * 0.44, y * 0.62], [W * 0.46, y * 0.22], [W * 0.54, y * 0.22], [W * 0.56, y * 0.55], [W * 0.66, y * 0.55], [W * 0.69, y]])], ['s', `M${W * 0.5} ${y * 0.3}V0`, 7], ['p', poly([[W * 0.36, y * 0.65], [W * 0.355, y * 0.3], [W * 0.4, y * 0.3], [W * 0.405, y * 0.65]])]); for (const [x, d] of (type === 'battleship' ? [[0.18, -1], [0.74, 1], [0.82, 1]] : [[0.8, 1]]) as Pt[]) s.push(['p', rect(W * x - W * 0.03, y * 0.8, W * 0.06, y * 0.22, 4)], ['s', line(W * x, y * 0.86, W * (x + d * 0.085), y * 0.76), 5]); }
  else if (type === 'yacht') { s.push(['p', base()]); range(3).forEach((i) => s.push(['p', poly([[W * (0.1 + i * 0.07), y - (i * y * 0.7) / 3], [W * (0.12 + i * 0.07), y - ((i + 1) * y * 0.7) / 3], [W * (0.7 - i * 0.09), y - ((i + 1) * y * 0.7) / 3], [W * (0.78 - i * 0.09), y - (i * y * 0.7) / 3]])])); range(3).forEach((i) => s.push(['k', `M${W * (0.16 + i * 0.07)} ${y - (i + 0.5) * y * 0.233}H${W * (0.7 - i * 0.09)}`, 5])); s.push(['s', `M${W * 0.4} ${y * 0.3}L${W * 0.38} 0`, 6]); }
  else if (type === 'sail' || type === 'tall') { const n = type === 'tall' ? 3 : 1; s.push(['p', `M${W * 0.02} ${H * 0.86}H${W * 0.84}L${W} ${H * 0.8}Q${W * 0.86} ${H} ${W * 0.74} ${H}H${W * 0.12}Q${W * 0.03} ${H} ${W * 0.02} ${H * 0.86}z`]); if (n === 1) s.push(['s', `M${W * 0.5} ${H * 0.87}V0`, 9], ['p', poly([[W * 0.485, H * 0.02], [W * 0.485, H * 0.82], [W * 0.1, H * 0.82]])], ['p', poly([[W * 0.52, H * 0.08], [W * 0.92, H * 0.8], [W * 0.52, H * 0.8]])]); else range(3).forEach((i) => { const x = W * (0.2 + i * 0.25); s.push(['s', line(x, H * 0.87, x, H * (i === 1 ? 0 : 0.06)), 8]); range(4).forEach((j) => { const q = W * (0.055 + j * 0.018); const t = H * (0.08 + j * 0.19 + (i === 1 ? -0.03 : 0.02)); s.push(['p', `M${x - q} ${t}H${x + q}Q${x + q * 1.3} ${t + H * 0.08} ${x + q * 1.1} ${t + H * 0.165}H${x - q * 1.1}Q${x - q * 0.8} ${t + H * 0.08} ${x - q} ${t}z`]); }); }); if (n === 3) s.push(['s', line(W * 0.84, H * 0.86, W, H * 0.68), 7]); }
  else if (type === 'submarine') { const m = H * 0.66; s.push(['p', `M0 ${m}Q${W * 0.1} ${H * 0.4} ${W * 0.26} ${H * 0.4}H${W * 0.86}Q${W} ${H * 0.42} ${W} ${H * 0.7}Q${W} ${H} ${W * 0.86} ${H}H${W * 0.26}Q${W * 0.1} ${H * 0.98} 0 ${m}z`], ['p', `M${W * 0.62} ${H * 0.42}V${H * 0.12}Q${W * 0.63} ${H * 0.08} ${W * 0.66} ${H * 0.08}H${W * 0.73}Q${W * 0.75} ${H * 0.1} ${W * 0.755} ${H * 0.42}z`], ['p', poly([[W * 0.03, H * 0.62], [W * 0.05, H * 0.22], [W * 0.09, H * 0.22], [W * 0.13, H * 0.5]])], ['s', line(W * 0.69, 0, W * 0.69, H * 0.12), 5], ['s', line(W * 0.008, H * 0.42, W * 0.008, H * 0.94), 9]); }
  else if (type === 'longship') s.push(['p', `M0 ${H * 0.36}Q${W * 0.03} ${H * 0.68} ${W * 0.16} ${H * 0.72}H${W * 0.84}Q${W * 0.97} ${H * 0.68} ${W} ${H * 0.36}Q${W * 0.99} ${H} ${W * 0.8} ${H}H${W * 0.2}Q${W * 0.01} ${H} 0 ${H * 0.36}z`], ['s', line(W * 0.5, H * 0.74, W * 0.5, 0), 9], ['p', `M${W * 0.33} ${H * 0.06}H${W * 0.67}Q${W * 0.7} ${H * 0.34} ${W * 0.67} ${H * 0.6}H${W * 0.33}Q${W * 0.36} ${H * 0.34} ${W * 0.33} ${H * 0.06}z`], ...range(9).map((i): Shape => ['k', circle(W * (0.18 + i * 0.08), H * 0.78, H * 0.05), 4]));
  else if (type === 'canoe') s.push(['p', `M0 0Q${W * 0.04} ${H * 0.45} ${W * 0.2} ${H * 0.45}H${W * 0.8}Q${W * 0.96} ${H * 0.45} ${W} 0Q${W} ${H} ${W * 0.84} ${H}H${W * 0.16}Q0 ${H} 0 0z`]);
  else if (type === 'top') { const h2 = Math.max(40, len) ; return { w: W, h: h2, s: [['p', `M${W} ${h2 / 2}Q${W * 0.86} 0 ${W * 0.62} 0H0V${h2}H${W * 0.62}Q${W * 0.86} ${h2} ${W} ${h2 / 2}z`]] }; }
  else s.push(['p', base()], ['p', rect(W * 0.12, y * 0.3, W * 0.2, y * 0.7)]);
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1] } };
};

/** Trains, trams, metros side-on; `a` = height ÷ length. */
export const train = ({ type = 'highspeed', cars = 8, a = 0.02 }: P): Art => {
  const W = 1000;
  const H = Math.max(9, a * W);
  const s: Shape[] = [];
  if (type === 'steam') {
    const w = H * 0.34;
    s.push(['p', rect(W * 0.34, H * 0.22, W * 0.6, H * 0.4, H * 0.06)], ['p', rect(W * 0.1, H * 0.06, W * 0.24, H * 0.62)], ['p', rect(W * 0.06, H * 0.02, W * 0.3, H * 0.07)], ['p', poly([[W * 0.84, H * 0.24], [W * 0.82, 0], [W * 0.92, 0], [W * 0.9, H * 0.24]])], ['p', rect(W * 0.54, H * 0.09, W * 0.07, H * 0.15, H * 0.05)], ['c', rect(W * 0.15, H * 0.14, W * 0.12, H * 0.2), 1], ['p', poly([[W * 0.92, H * 0.66], [W, H * 0.96], [W * 0.88, H * 0.96], [W * 0.88, H * 0.62]])], ['p', rect(W * 0.08, H * 0.6, W * 0.86, H * 0.09)]);
    range(4).forEach((i) => s.push(['p', circle(W * (0.2 + i * 0.16), H - w / 2, w / 2)], ['k', circle(W * (0.2 + i * 0.16), H - w / 2, w * 0.32), w * 0.09]));
    s.push(['p', circle(W * 0.85, H - w * 0.28, w * 0.28)]);
    return { w: W, h: H, s, m: ['x', 0, 1] };
  }
  const q = W / cars;
  const g = Math.max(1, Math.min(4, q * 0.015));
  range(cars).forEach((i) => {
    const x = i * q;
    const nose = type === 'highspeed' ? Math.min(q * 0.42, H * 3) : type === 'freight' ? 0 : Math.min(q * 0.06, H * 0.4);
    const body = H * 0.86;
    if (type === 'freight' && i < cars - 1) s.push(['p', rect(x + g, H * 0.72, q - 2 * g, H * 0.14)], ['p', rect(x + g * 2, i % 3 ? H * 0.12 : H * 0.36, (q - 4 * g) * 0.49, i % 3 ? H * 0.6 : H * 0.36)], ['p', rect(x + g * 2 + (q - 4 * g) * 0.51, i % 2 ? H * 0.12 : H * 0.36, (q - 4 * g) * 0.49, i % 2 ? H * 0.6 : H * 0.36)]);
    else if (i === 0 && cars > 1 && type !== 'freight') s.push(['p', `M${q - g} 0H${x + nose}Q${x + nose * 0.3} ${H * 0.1} ${x} ${body * 0.86}V${body}H${q - g}z`]);
    else if (i === cars - 1) s.push(['p', `M${x + g} 0H${W - nose}Q${W - nose * 0.3} ${H * 0.1} ${W} ${body * 0.86}V${body}H${x + g}z`]);
    else s.push(['p', rect(x + g, 0, q - 2 * g, body)]);
    if (type !== 'freight') s.push(['c', rect(x + (i === 0 ? nose : g * 3), H * 0.2, q - (i === 0 || i === cars - 1 ? nose + g * 3 : g * 6), H * 0.24), 0.95]);
    for (const f of [0.17, 0.83]) s.push(['p', rect(x + q * f - q * 0.07, H * 0.86, q * 0.14, H * 0.14, H * 0.06)]);
  });
  return { w: W, h: H, s, m: ['x', 0, 1], ms: { height: ['y', 0, 1], length: ['x', 0, 1] } };
};

/**
 * Rockets in true proportions. `st`: stages bottom-up as [diameter, height] in
 * metres, `boost`: strap-ons as [diameter, height, count], `nose`: 'ogive' | 'capsule' | 'blunt'.
 */
export const rocket = ({ h = 110.6, st = [[10.1, 42], [10.1, 24.9], [6.6, 17.8]], boost, nose = 'ogive', fins = 0, legs = 0 }: P): Art => {
  const H = 1000;
  const k = H / h;
  const maxD = Math.max(...(st as Pt[]).map((q) => q[0])) + (boost ? boost[0] * 2 : 0) + (fins ? fins * 2 : 0) + (legs ? legs * 2 : 0);
  const W = maxD * k;
  const c = W / 2;
  const s: Shape[] = [];
  let y = H;
  const nz = H * 0.012;
  const d0 = st[0][0] * k;
  s.push(['p', poly([[c - d0 * 0.2, H - nz], [c + d0 * 0.2, H - nz], [c + d0 * 0.3, H], [c - d0 * 0.3, H]])]);
  y -= nz;
  (st as Pt[]).forEach(([d, q], i) => {
    const r = (d * k) / 2;
    const top = y - q * k;
    const next = (st as Pt[])[i + 1];
    s.push(['p', rect(c - r, top, r * 2, q * k + 0.5)]);
    if (next && next[0] !== d) { const r2 = (next[0] * k) / 2; const t = Math.abs(r - r2) * 1.5; s.push(['p', poly([[c - r, top + 0.5], [c - r2, top - t], [c + r2, top - t], [c + r, top + 0.5]])]); y = top - t; } else y = top;
    if (next) s.push(['k', line(c - r, y, c + r, y), 4]);
    if (i === 0) s.push(['c', rect(c - r, top + q * k * 0.16, r * 0.9, q * k * 0.1), 0.9]);
  });
  const last = ((st as Pt[]).at(-1)?.[0] ?? 3) * k;
  const r = last / 2;
  const n = Math.max(0, y);
  if (nose === 'capsule') s.push(['p', poly([[c - r, y + 0.5], [c - r * 0.35, y - Math.min(n * 0.45, r * 1.6)], [c - r * 0.12, y - Math.min(n * 0.5, r * 1.9)], [c - r * 0.1, 0], [c + r * 0.1, 0], [c + r * 0.12, y - Math.min(n * 0.5, r * 1.9)], [c + r * 0.35, y - Math.min(n * 0.45, r * 1.6)], [c + r, y + 0.5]])]);
  else if (nose === 'blunt') s.push(['p', `M${c - r} ${y + 0.5}Q${c - r} 0 ${c} 0Q${c + r} 0 ${c + r} ${y + 0.5}z`]);
  else s.push(['p', `M${c - r} ${y + 0.5}Q${c - r * 0.9} ${y - n * 0.55} ${c} 0Q${c + r * 0.9} ${y - n * 0.55} ${c + r} ${y + 0.5}z`]);
  if (boost) { const [d, q] = boost as Pt; const b = d * k; const t = H - q * k; for (const x of [c - d0 / 2 - b - 1, c + d0 / 2 + 1]) s.push(['p', `M${x} ${H - nz}V${t + b * 1.4}Q${x + b * 0.1} ${t + b * 0.3} ${x + b / 2} ${t}Q${x + b * 0.9} ${t + b * 0.3} ${x + b} ${t + b * 1.4}V${H - nz}z`], ['p', poly([[x + b * 0.25, H - nz], [x + b * 0.75, H - nz], [x + b * 0.9, H], [x + b * 0.1, H]])]); }
  if (fins) { const q = fins * k; for (const d of [-1, 1]) s.push(['p', poly([[c + (d * d0) / 2, H * 0.86], [c + d * (d0 / 2 + q), H * 0.95], [c + d * (d0 / 2 + q), H], [c + (d * d0) / 2, H * 0.97]])]); }
  if (legs) for (const d of [-1, 1]) s.push(['p', poly([[c + (d * d0) / 2, H * 0.8], [c + d * (d0 / 2 + legs * k), H], [c + d * (d0 / 2 + legs * k * 0.8), H], [c + (d * d0) / 2, H * 0.9]])]);
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/** Road vehicles side-on with true length : height. */
export const car = ({ len = 4.3, h = 1.5, type = 'hatch' }: P): Art => {
  const W = 1000;
  const H = (h / len) * W;
  const s: Shape[] = [];
  const wheels = (xs: number[], r: number) => xs.forEach((x) => s.push(['c', circle(W * x, H - r, r * 1.16), 1], ['p', circle(W * x, H - r, r)], ['c', circle(W * x, H - r, r * 0.45), 1]));
  const r = H * 0.23;
  if (type === 'truck' || type === 'semi') {
    const q = H * 0.13;
    s.push(['p', rect(0, H * 0.02, W * 0.8, H * 0.74)], ['p', `M${W * 0.83} ${H * 0.86}V${H * 0.16}Q${W * 0.84} ${H * 0.08} ${W * 0.9} ${H * 0.1}H${W * 0.965}Q${W * 0.985} ${H * 0.4} ${W} ${H * 0.52}V${H * 0.86}z`], ['c', poly([[W * 0.93, H * 0.18], [W * 0.965, H * 0.18], [W * 0.982, H * 0.44], [W * 0.93, H * 0.44]]), 1], ['p', rect(W * 0.02, H * 0.78, W * 0.96, H * 0.06)]);
    wheels([0.07, 0.14, 0.21, 0.74, 0.8, 0.945], q);
  } else if (type === 'bus') { s.push(['p', rect(0, 0, W, H * 0.9, H * 0.08)], ['c', rect(W * 0.03, H * 0.16, W * 0.84, H * 0.3, H * 0.03), 0.95], ['c', rect(W * 0.9, H * 0.16, W * 0.08, H * 0.42, H * 0.03), 0.95], ...range(7).map((i): Shape => ['p', rect(W * (0.13 + i * 0.105), H * 0.15, W * 0.01, H * 0.32)])); wheels([0.2, 0.8], H * 0.15); }
  else if (type === 'doubledecker') { s.push(['p', rect(0, 0, W, H * 0.92, H * 0.06)], ['c', rect(W * 0.04, H * 0.1, W * 0.92, H * 0.2, H * 0.02), 0.95], ['c', rect(W * 0.2, H * 0.46, W * 0.76, H * 0.2, H * 0.02), 0.95], ...range(6).map((i): Shape => ['p', rect(W * (0.16 + i * 0.135), H * 0.09, W * 0.012, H * 0.22)])); wheels([0.2, 0.8], H * 0.115); }
  else if (type === 'f1') { s.push(['p', poly([[W * 0.1, H * 0.62], [W * 0.38, H * 0.36], [W * 0.42, H * 0.04], [W * 0.47, H * 0.1], [W * 0.52, H * 0.4], [W * 0.62, H * 0.44], [W * 0.95, H * 0.68], [W, H * 0.78], [W * 0.98, H * 0.86], [W * 0.1, H * 0.86]])], ['p', rect(0, H * 0.02, W * 0.09, H * 0.1)], ['p', rect(W * 0.02, H * 0.06, W * 0.025, H * 0.7)], ['p', rect(W * 0.9, H * 0.84, W * 0.1, H * 0.06)], ['s', `M${W * 0.48} ${H * 0.36}Q${W * 0.55} ${H * 0.2} ${W * 0.62} ${H * 0.45}`, 9]); wheels([0.14, 0.8], H * 0.37); }
  else {
    const shape: Record<string, Pt[]> = {
      hatch: [[0.01, 0.5], [0.05, 0.12], [0.12, 0.02], [0.5, 0], [0.62, 0.1], [0.74, 0.4], [0.96, 0.52], [1, 0.66], [0.99, 0.84], [0, 0.84]],
      sedan: [[0, 0.46], [0.16, 0.38], [0.3, 0.04], [0.52, 0], [0.62, 0.08], [0.74, 0.38], [0.96, 0.5], [1, 0.64], [0.99, 0.84], [0.01, 0.84]],
      suv: [[0, 0.42], [0.03, 0.08], [0.1, 0], [0.55, 0], [0.63, 0.08], [0.72, 0.36], [0.97, 0.42], [1, 0.56], [0.99, 0.82], [0, 0.82]],
      sports: [[0, 0.4], [0.1, 0.34], [0.28, 0.08], [0.44, 0], [0.56, 0.06], [0.7, 0.4], [0.94, 0.58], [1, 0.72], [0.99, 0.86], [0.01, 0.86]],
      van: [[0, 0.06], [0.02, 0], [0.68, 0], [0.78, 0.06], [0.88, 0.42], [0.98, 0.52], [1, 0.62], [0.99, 0.86], [0, 0.86]],
      pickup: [[0, 0.46], [0.4, 0.46], [0.42, 0.04], [0.47, 0], [0.66, 0], [0.76, 0.4], [0.97, 0.46], [1, 0.58], [0.99, 0.82], [0, 0.82]],
      micro: [[0.02, 0.5], [0.06, 0.08], [0.2, 0], [0.55, 0], [0.74, 0.1], [0.9, 0.46], [1, 0.58], [0.99, 0.82], [0.01, 0.82]],
      limo: [[0, 0.46], [0.08, 0.36], [0.14, 0.04], [0.72, 0], [0.78, 0.06], [0.84, 0.36], [0.97, 0.48], [1, 0.62], [0.99, 0.84], [0.01, 0.84]],
    };
    const p = (shape[type] ?? shape.hatch).map(([x, y]): Pt => [x * W, y * H]);
    s.push(['p', smooth(p, true, 0.07)]);
    const win: Record<string, Pt[]> = { hatch: [[0.1, 0.42], [0.15, 0.1], [0.49, 0.08], [0.58, 0.14], [0.68, 0.42]], sedan: [[0.22, 0.4], [0.33, 0.11], [0.51, 0.08], [0.59, 0.13], [0.69, 0.4]], suv: [[0.07, 0.38], [0.1, 0.1], [0.54, 0.09], [0.6, 0.14], [0.67, 0.38]], sports: [[0.3, 0.36], [0.38, 0.12], [0.45, 0.09], [0.54, 0.14], [0.63, 0.4]], van: [[0.6, 0.42], [0.6, 0.1], [0.72, 0.1], [0.81, 0.42]], pickup: [[0.46, 0.4], [0.485, 0.1], [0.64, 0.09], [0.71, 0.4]], micro: [[0.14, 0.42], [0.18, 0.12], [0.55, 0.1], [0.7, 0.18], [0.82, 0.44]], limo: [[0.12, 0.4], [0.16, 0.11], [0.71, 0.08], [0.76, 0.12], [0.8, 0.4]] };
    const q = (win[type] ?? win.hatch).map(([x, y]): Pt => [x * W, y * H]);
    s.push(['c', poly(q), 0.95]);
    if (type !== 'van' && type !== 'pickup') s.push(['p', rect(W * 0.38, H * 0.05, W * 0.016, H * 0.4)]);
    if (type === 'limo') s.push(['p', rect(W * 0.55, H * 0.05, W * 0.01, H * 0.4)]);
    wheels(type === 'limo' ? [0.13, 0.86] : [0.2, 0.8], r);
  }
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1] } };
};

export const airship = ({ a = 0.17, style = 'zeppelin' }: P): Art => {
  const W = 1000;
  const H = a * W * 1.12;
  const c = H * 0.47;
  return { w: W, h: H, s: [['p', ellipse(W * 0.5, c, W * 0.5, H * 0.45)], ['p', poly([[W * 0.03, 0], [W * 0.1, 0], [W * 0.2, c], [W * 0.1, H * 0.94], [W * 0.03, H * 0.94], [W * 0.05, c]])], ['p', rect(W * (style === 'zeppelin' ? 0.8 : 0.45), H * 0.88, W * 0.1, H * 0.12, H * 0.04)], ...[0.22, 0.36, 0.5, 0.64, 0.78].map((x): Shape => ['k', `M${W * x} ${c - H * 0.44 * Math.sqrt(1 - ((x - 0.5) / 0.5) ** 2)}V${c + H * 0.44 * Math.sqrt(1 - ((x - 0.5) / 0.5) ** 2)}`, 3]), ['k', `M${W * 0.02} ${c}H${W * 0.98}`, 3]], m: ['x', 0, 1] };
};
