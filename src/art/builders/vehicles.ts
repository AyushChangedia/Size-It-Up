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

/** Trains, trams, metros side-on; `a` = height ÷ length. `type`: 'highspeed' | 'metro' | 'tram' | 'freight' | 'coach'
 * | 'steam' with `loco`: the engine's share of the length, `coupled`: sets of driving axles, `lead` / `trail` / tender `axles`, `driver`: driving wheel ÷ height. */
export const train = ({ type = 'highspeed', cars = 8, a = 0.02, loco = 0.62, coupled = [3], lead = 2, trail = 1, axles = 4, driver = 0.5 }: P): Art => {
  const W = 1000;
  const H = Math.max(9, a * W);
  const s: Shape[] = [];
  if (type === 'steam') {
    const q = W * (1 - loco);
    const L = W - q;
    const rim = (x: number, r: number, spokes: number): void => {
      s.push(['k', circle(x, H - r, r), H * 0.035], ['p', circle(x, H - r, r)], ['k', circle(x, H - r, r * 0.78), H * 0.02], ...range(spokes).map((i): Shape => ['k', line(x, H - r, x + r * 0.78 * Math.cos((i / spokes) * 6.283), H - r + r * 0.78 * Math.sin((i / spokes) * 6.283)), H * 0.014]));
    };
    // tender
    s.push(['p', poly([[H * 0.05, H * 0.24], [H * 0.16, H * 0.17], [q - H * 0.2, H * 0.17], [q - H * 0.08, H * 0.3], [q - H * 0.08, H * 0.74], [H * 0.05, H * 0.74]])], ['p', rect(0, H * 0.72, q - H * 0.03, H * 0.09)]);
    const small = H * 0.125;
    range(axles).forEach((i) => s.push(['k', circle(q * (0.12 + (0.74 * i) / (axles - 1)), H - small, small), H * 0.03], ['p', circle(q * (0.12 + (0.74 * i) / (axles - 1)), H - small, small)], ['k', circle(q * (0.12 + (0.74 * i) / (axles - 1)), H - small, small * 0.5), H * 0.02]));
    // cab, boiler, smokebox, chimney and domes
    const cab = H * 0.62;
    s.push(['p', rect(q, H * 0.13, cab, H * 0.56)], ['p', rect(q - H * 0.12, H * 0.08, cab + H * 0.2, H * 0.06, H * 0.02)], ['c', rect(q + cab * 0.2, H * 0.21, cab * 0.55, H * 0.19), 0.95]);
    s.push(['p', poly([[q + cab, H * 0.16], [q + cab + L * 0.3, H * 0.19], [W - H * 0.52, H * 0.22], [W - H * 0.2, H * 0.22], [W - H * 0.16, H * 0.28], [W - H * 0.16, H * 0.55], [W - H * 0.2, H * 0.6], [q + cab, H * 0.62]])], ['k', line(W - H * 0.62, H * 0.2, W - H * 0.62, H * 0.6), H * 0.02], ['p', poly([[W - H * 0.5, H * 0.23], [W - H * 0.47, H * 0.06], [W - H * 0.52, 0], [W - H * 0.24, 0], [W - H * 0.29, H * 0.06], [W - H * 0.26, H * 0.23]])], ['p', rect(q + cab + L * 0.17, H * 0.1, H * 0.26, H * 0.14, H * 0.07)], ['p', rect(q + cab + L * 0.36, H * 0.12, H * 0.2, H * 0.12, H * 0.06)]);
    range(4).forEach((i) => s.push(['k', line(q + cab + L * (0.06 + i * 0.115), H * 0.2, q + cab + L * (0.06 + i * 0.115), H * 0.58), H * 0.014]));
    s.push(['p', rect(q, H * 0.62, L - H * 0.02, H * 0.05)], ['p', rect(W - H * 0.12, H * 0.6, H * 0.12, H * 0.16)], ['p', rect(q, H * 0.66, L - H * 0.1, H * 0.12)]);
    // wheels from the front: leading, coupled sets, trailing
    let x = W - H * 0.16;
    range(lead).forEach(() => { x -= small * 1.1; rim(x, small, 0); x -= small * 1.25; });
    const R0 = H * driver * 0.5;
    for (const set of coupled as number[]) {
      s.push(['p', rect(x - small * 0.2, H * 0.62, small * 1.9, H * 0.17, H * 0.03)]);
      const first = x - R0 * 1.15;
      range(set).forEach((i) => rim(first - i * R0 * 2.1, R0, 10));
      s.push(['k', line(first, H - R0 * 0.72, first - (set - 1) * R0 * 2.1, H - R0 * 0.72), H * 0.05], ['s', line(first + R0 * 0.8, H - R0 * 0.72, first - (set - 1) * R0 * 2.1, H - R0 * 0.72), H * 0.025]);
      x = first - (set - 1) * R0 * 2.1 - R0 * 1.15;
    }
    range(trail).forEach(() => { x -= small * 1.2; rim(x, small * 1.1, 0); x -= small * 1.3; });
    return { w: W, h: H, s, m: ['x', 0, 1] };
  }
  if (type === 'coach') {
    s.push(['p', `M${H * 0.12} ${H * 0.04}Q${W / 2} ${-H * 0.04} ${W - H * 0.12} ${H * 0.04}L${W} ${H * 0.2}V${H * 0.76}H0V${H * 0.2}z`], ['p', rect(W * 0.25, H * 0.74, W * 0.5, H * 0.1)]);
    for (const x of [0.02, 0.945]) s.push(['c', rect(W * x, H * 0.24, W * 0.035, H * 0.46, H * 0.02), 0.95]);
    range(10).forEach((i) => s.push(['c', rect(W * (0.085 + i * 0.084), H * 0.24, W * 0.066, H * 0.24, H * 0.03), 0.95]));
    for (const x of [0.13, 0.87]) s.push(['p', rect(W * (x - 0.07), H * 0.76, W * 0.14, H * 0.1)], ...[-0.047, 0.047].map((d): Shape => ['p', circle(W * (x + d), H * 0.885, H * 0.115)]));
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

/** Smooth curves swing past their points; pull the points in so the curve itself fills the width exactly. */
const fitted = (pts: Pt[], W: number, k: number): Pt[] => {
  const n = pts.length;
  let lo = Infinity;
  let hi = -Infinity;
  range(n).forEach((i) => {
    const [a, b, e, f] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]].map((q) => q[0]);
    const c1 = b + (e - a) * k;
    const c2 = e - (f - b) * k;
    range(21).forEach((j) => { const t = j / 20; const u = 1 - t; const x = u * u * u * b + 3 * u * u * t * c1 + 3 * u * t * t * c2 + t * t * t * e; lo = Math.min(lo, x); hi = Math.max(hi, x); });
  });
  return pts.map(([x, y]) => [((x - lo) / (hi - lo)) * W, y]);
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
  else if (type === 'f1') {
    s.push(['p', smooth([[W * 0.05, H * 0.6], [W * 0.2, H * 0.36], [W * 0.36, H * 0.12], [W * 0.42, 0], [W * 0.455, H * 0.03], [W * 0.475, H * 0.3], [W * 0.56, H * 0.36], [W * 0.68, H * 0.42], [W * 0.9, H * 0.68], [W * 0.985, H * 0.8], [W * 0.98, H * 0.86], [W * 0.84, H * 0.84], [W * 0.6, H * 0.8], [W * 0.3, H * 0.8], [W * 0.06, H * 0.78]], true, 0.1)]);
    s.push(['p', rect(W * 0.18, H * 0.86, W * 0.56, H * 0.06)], ['p', smooth([[W * 0.24, H * 0.62], [W * 0.4, H * 0.42], [W * 0.56, H * 0.46], [W * 0.62, H * 0.62], [W * 0.58, H * 0.86], [W * 0.26, H * 0.86]], true, 0.08)], ['k', `M${W * 0.27} ${H * 0.66}Q${W * 0.44} ${H * 0.5} ${W * 0.6} ${H * 0.6}`, 6]);
    s.push(['s', `M${W * 0.465} ${H * 0.16}Q${W * 0.56} ${H * 0.14} ${W * 0.62} ${H * 0.42}`, H * 0.055], ['p', circle(W * 0.51, H * 0.28, H * 0.1)]);
    s.push(['p', poly([[0, H * 0.05], [W * 0.07, H * 0.05], [W * 0.085, H * 0.3], [W * 0.06, H * 0.42], [W * 0.02, H * 0.42]])], ['p', rect(0, H * 0.03, W * 0.075, H * 0.07)], ['p', rect(W * 0.035, H * 0.4, W * 0.025, H * 0.36)], ['p', poly([[W * 0.88, H * 0.8], [W, H * 0.84], [W, H * 0.93], [W * 0.87, H * 0.93]])]);
    wheels([0.15, 0.79], H * 0.378);
  }
  else if (type === 'schoolbus') {
    s.push(['p', rect(0, 0, W * 0.86, H * 0.84, H * 0.07)], ['p', `M${W * 0.85} ${H * 0.42}H${W * 0.97}Q${W} ${H * 0.44} ${W} ${H * 0.56}V${H * 0.84}H${W * 0.85}z`], ['p', rect(0, H * 0.78, W, H * 0.07)], ['c', poly([[W * 0.8, H * 0.12], [W * 0.845, H * 0.12], [W * 0.845, H * 0.4], [W * 0.8, H * 0.4]]), 0.95]);
    range(9).forEach((i) => s.push(['c', rect(W * (0.025 + i * 0.085), H * 0.13, W * 0.07, H * 0.22, H * 0.02), 0.95]));
    s.push(['k', line(0, H * 0.48, W * 0.85, H * 0.48), H * 0.025], ['k', line(0, H * 0.62, W * 0.85, H * 0.62), H * 0.025]);
    wheels([0.24, 0.9], H * 0.16);
  } else if (type === 'fire') {
    s.push(['p', rect(0, H * 0.34, W * 0.74, H * 0.48, H * 0.02)], ['p', `M${W * 0.76} ${H * 0.86}V${H * 0.2}H${W * 0.965}Q${W} ${H * 0.24} ${W} ${H * 0.5}V${H * 0.86}z`], ['p', rect(W * 0.8, H * 0.13, W * 0.08, H * 0.06, H * 0.02)], ['c', rect(W * 0.795, H * 0.28, W * 0.07, H * 0.24, H * 0.02), 0.95], ['c', poly([[W * 0.89, H * 0.28], [W * 0.96, H * 0.28], [W * 0.985, H * 0.52], [W * 0.89, H * 0.52]]), 0.95]);
    s.push(['p', rect(W * 0.02, 0, W * 0.9, H * 0.05)], ['p', rect(W * 0.02, H * 0.13, W * 0.74, H * 0.05)], ...range(17).map((i): Shape => ['p', rect(W * (0.03 + i * 0.043), 0, W * 0.007, H * 0.17)]), ['p', rect(W * 0.09, H * 0.16, W * 0.09, H * 0.2)]);
    range(5).forEach((i) => s.push(['k', `M${W * (0.05 + i * 0.137)} ${H * 0.42}h${W * 0.11}v${H * 0.27}h${-W * 0.11}z`, H * 0.018]));
    wheels([0.17, 0.27, 0.84], H * 0.15);
  } else if (type === 'garbage') {
    s.push(['p', smooth([[W * 0.05, H * 0.1], [W * 0.13, 0], [W * 0.72, 0], [W * 0.73, H * 0.05], [W * 0.73, H * 0.76], [W * 0.06, H * 0.76], [0, H * 0.66], [0, H * 0.3]], true, 0.04)], ['k', poly([[W * 0.18, 0], [W * 0.13, H * 0.76]], false), H * 0.03], ['p', `M${W * 0.76} ${H * 0.86}V${H * 0.14}H${W * 0.965}Q${W} ${H * 0.18} ${W} ${H * 0.5}V${H * 0.86}z`], ['c', poly([[W * 0.86, H * 0.22], [W * 0.96, H * 0.22], [W * 0.985, H * 0.48], [W * 0.86, H * 0.48]]), 0.95], ['p', rect(W * 0.05, H * 0.77, W * 0.92, H * 0.08)]);
    range(4).forEach((i) => s.push(['k', line(W * (0.27 + i * 0.11), H * 0.05, W * (0.27 + i * 0.11), H * 0.7), H * 0.02]));
    wheels([0.26, 0.4, 0.87], H * 0.15);
  } else if (type === 'ambulance') {
    s.push(['p', rect(0, H * 0.06, W * 0.66, H * 0.8, H * 0.04)], ['p', `M${W * 0.67} ${H * 0.86}V${H * 0.22}H${W * 0.77}Q${W * 0.8} ${H * 0.22} ${W * 0.86} ${H * 0.5}L${W * 0.97} ${H * 0.56}Q${W} ${H * 0.58} ${W} ${H * 0.68}V${H * 0.86}z`], ['p', rect(W * 0.58, 0, W * 0.07, H * 0.05, H * 0.02)], ['p', rect(W * 0.03, 0, W * 0.07, H * 0.05, H * 0.02)], ['c', poly([[W * 0.7, H * 0.28], [W * 0.77, H * 0.28], [W * 0.83, H * 0.5], [W * 0.7, H * 0.5]]), 0.95]);
    s.push(['c', `M${W * 0.3} ${H * 0.22}h${H * 0.13}v${H * 0.13}h${H * 0.13}v${H * 0.13}h${-H * 0.13}v${H * 0.13}h${-H * 0.13}v${-H * 0.13}h${-H * 0.13}v${-H * 0.13}h${H * 0.13}z`, 1], ['k', line(0, H * 0.7, W * 0.66, H * 0.7), H * 0.025]);
    wheels([0.2, 0.83], H * 0.155);
  } else if (type === 'monster') {
    const R0 = H * 0.324;
    s.push(['p', smooth([[W * 0.05, H * 0.3], [W * 0.36, H * 0.28], [W * 0.4, H * 0.02], [W * 0.45, 0], [W * 0.62, 0], [W * 0.72, H * 0.27], [W * 0.95, H * 0.31], [W * 0.98, H * 0.42], [W * 0.95, H * 0.47], [W * 0.05, H * 0.47], [W * 0.03, H * 0.4]], true, 0.05)], ['c', poly([[W * 0.45, H * 0.25], [W * 0.47, H * 0.05], [W * 0.61, H * 0.05], [W * 0.68, H * 0.25]]), 0.95], ['p', rect(W * 0.2, H * 0.46, W * 0.6, H * 0.08)]);
    for (const x of [R0 / W, 1 - R0 / W]) s.push(['k', circle(W * x, H - R0, R0), 14], ['p', circle(W * x, H - R0, R0)], ...range(14).map((i): Shape => ['k', poly([[W * x + R0 * 0.8 * Math.cos((i / 14) * 6.283), H - R0 + R0 * 0.8 * Math.sin((i / 14) * 6.283)], [W * x + R0 * 1.02 * Math.cos((i / 14) * 6.283 + 0.12), H - R0 + R0 * 1.02 * Math.sin((i / 14) * 6.283 + 0.12)]], false), 9]), ['c', circle(W * x, H - R0, R0 * 0.38), 1], ['p', circle(W * x, H - R0, R0 * 0.24)]);
  } else if (type === 'haul') {
    s.push(['p', poly([[0, H * 0.12], [W * 0.05, H * 0.04], [W * 0.6, H * 0.02], [W * 0.98, 0], [W, H * 0.05], [W * 0.72, H * 0.12], [W * 0.66, H * 0.5], [W * 0.18, H * 0.56]])], ['p', rect(W * 0.12, H * 0.57, W * 0.82, H * 0.13)], ['p', poly([[W * 0.75, H * 0.17], [W * 0.92, H * 0.17], [W * 0.92, H * 0.56], [W * 0.72, H * 0.56]])], ['c', poly([[W * 0.8, H * 0.21], [W * 0.9, H * 0.21], [W * 0.9, H * 0.35], [W * 0.785, H * 0.35]]), 0.95], ['p', rect(W * 0.9, H * 0.46, W * 0.07, H * 0.3)], ['k', line(W * 0.94, H * 0.46, W * 0.94, H * 0.76), 5]);
    range(5).forEach((i) => s.push(['k', line(W * (0.15 + i * 0.1), H * 0.06, W * (0.21 + i * 0.09), H * 0.53), 6]));
    wheels([0.27, 0.79], H * 0.247);
  } else {
    const shape: Record<string, Pt[]> = {
      fins: [[0, 0.16], [0.05, 0.22], [0.2, 0.34], [0.36, 0.33], [0.42, 0.02], [0.58, 0], [0.655, 0.32], [0.95, 0.42], [1, 0.52], [0.99, 0.8], [0.01, 0.8], [0.035, 0.42]],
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
    s.push(['p', smooth(fitted(p, W, 0.07), true, 0.07)]);
    const win: Record<string, Pt[]> = { fins: [[0.4, 0.33], [0.44, 0.07], [0.575, 0.05], [0.63, 0.33]], hatch: [[0.1, 0.42], [0.15, 0.1], [0.49, 0.08], [0.58, 0.14], [0.68, 0.42]], sedan: [[0.22, 0.4], [0.33, 0.11], [0.51, 0.08], [0.59, 0.13], [0.69, 0.4]], suv: [[0.07, 0.38], [0.1, 0.1], [0.54, 0.09], [0.6, 0.14], [0.67, 0.38]], sports: [[0.3, 0.36], [0.38, 0.12], [0.45, 0.09], [0.54, 0.14], [0.63, 0.4]], van: [[0.6, 0.42], [0.6, 0.1], [0.72, 0.1], [0.81, 0.42]], pickup: [[0.46, 0.4], [0.485, 0.1], [0.64, 0.09], [0.71, 0.4]], micro: [[0.14, 0.42], [0.18, 0.12], [0.55, 0.1], [0.7, 0.18], [0.82, 0.44]], limo: [[0.12, 0.4], [0.16, 0.11], [0.71, 0.08], [0.76, 0.12], [0.8, 0.4]] };
    const q = (win[type] ?? win.hatch).map(([x, y]): Pt => [x * W, y * H]);
    s.push(['c', poly(q), 0.95]);
    if (type !== 'van' && type !== 'pickup' && type !== 'fins') s.push(['p', rect(W * 0.38, H * 0.05, W * 0.016, H * 0.4)]);
    if (type === 'limo') s.push(['p', rect(W * 0.55, H * 0.05, W * 0.01, H * 0.4)]);
    wheels(type === 'limo' ? [0.13, 0.86] : type === 'fins' ? [0.22, 0.82] : [0.2, 0.8], r);
  }
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1] } };
};

export const airship = ({ a = 0.17, style = 'zeppelin' }: P): Art => {
  const W = 1000;
  const H = a * W * 1.12;
  const c = H * 0.47;
  return { w: W, h: H, s: [['p', ellipse(W * 0.5, c, W * 0.5, H * 0.45)], ['p', poly([[W * 0.03, 0], [W * 0.1, 0], [W * 0.2, c], [W * 0.1, H * 0.94], [W * 0.03, H * 0.94], [W * 0.05, c]])], ['p', rect(W * (style === 'zeppelin' ? 0.8 : 0.45), H * 0.88, W * 0.1, H * 0.12, H * 0.04)], ...[0.22, 0.36, 0.5, 0.64, 0.78].map((x): Shape => ['k', `M${W * x} ${c - H * 0.44 * Math.sqrt(1 - ((x - 0.5) / 0.5) ** 2)}V${c + H * 0.44 * Math.sqrt(1 - ((x - 0.5) / 0.5) ** 2)}`, 3]), ['k', `M${W * 0.02} ${c}H${W * 0.98}`, 3]], m: ['x', 0, 1] };
};

/**
 * Helicopters side-on, nose to the right, metres. `len` runs from the front tip of the
 * main rotor to the back of the tail rotor, `style`: 'wheels' | 'skids' | 'gunship' | 'tandem'.
 */
export const helicopter = ({ len = 19.8, rotor = 16.4, body = 15.3, h = 5.1, style = 'wheels' }: P): Art => {
  const W = 1000;
  const k = W / len;
  const H = h * k;
  const D = rotor * k;
  const s: Shape[] = [];
  const t = Math.max(6, H * 0.035);
  const blade = (x0: number, y: number): Shape => ['p', `M${x0} ${y + t * 0.9}Q${x0 + D / 2} ${y - t * 0.7} ${x0 + D} ${y + t * 0.9}L${x0 + D} ${y + t * 1.7}Q${x0 + D / 2} ${y + t * 0.9} ${x0} ${y + t * 1.7}z`];
  if (style === 'tandem') {
    const back = D / 2;
    const front = W - D / 2;
    const x0 = (W - body * k) / 2;
    const x1 = x0 + body * k;
    s.push(['p', smooth([[x0 + H * 0.02, H * 0.56], [x0 + H * 0.1, H * 0.3], [back - H * 0.16, H * 0.1], [back + H * 0.2, H * 0.08], [back + H * 0.38, H * 0.36], [front - H * 0.4, H * 0.38], [front - H * 0.2, H * 0.26], [front + H * 0.18, H * 0.27], [x1 - H * 0.12, H * 0.48], [x1, H * 0.66], [x1 - H * 0.08, H * 0.84], [x0 + H * 0.5, H * 0.86], [x0 + H * 0.12, H * 0.7]], true, 0.12)], ['p', rect(back - H * 0.04, t, H * 0.08, H * 0.12)], ['p', rect(front - H * 0.04, H * 0.18, H * 0.08, H * 0.12)], blade(0, 0), blade(W - D, H * 0.17));
    s.push(['c', poly([[x1 - H * 0.36, H * 0.42], [x1 - H * 0.17, H * 0.5], [x1 - H * 0.09, H * 0.62], [x1 - H * 0.36, H * 0.62]]), 0.95], ...range(5).map((i): Shape => ['c', circle(back + H * (0.62 + i * 0.3), H * 0.53, H * 0.045), 0.95]), ['k', line(back + H * 0.3, H * 0.7, x1 - H * 0.1, H * 0.7), 4]);
    for (const x of [x0 + H * 0.55, x1 - H * 0.62]) s.push(['p', rect(x - H * 0.02, H * 0.8, H * 0.04, H * 0.12)], ['p', circle(x, H * 0.92, H * 0.08)]);
    return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1], diameter: ['x', 0, rotor / len] } };
  }
  const mast = W - D / 2;
  const rt = Math.min(H * 0.34, len * 0.085 * k);
  const nose = Math.min(W - D * 0.12, rt * 0.4 + body * k);
  const slim = style === 'gunship' ? 0.8 : 1;
  const top = style === 'skids' ? 0.4 : 0.22;
  const low = style === 'skids' ? 0.84 : 0.85;
  const cab = (nose - rt) * (style === 'skids' ? 0.44 : 0.62) * slim;
  const x = nose - cab;
  s.push(['p', smooth(style === 'gunship'
    ? [[x - cab * 0.08, H * 0.4], [mast - H * 0.3, H * 0.24], [mast + H * 0.12, H * 0.24], [mast + H * 0.32, H * 0.34], [mast + H * 0.62, H * 0.4], [mast + H * 0.86, H * 0.56], [nose - H * 0.06, H * 0.6], [nose, H * 0.7], [nose - H * 0.12, H * 0.78], [x + cab * 0.3, H * 0.8], [x - cab * 0.05, H * 0.62]]
    : [[x, H * (top + 0.2)], [mast - H * 0.34, H * (top + 0.03)], [mast + H * 0.14, H * top], [nose - H * 0.34, H * (top + 0.08)], [nose - H * 0.05, H * (top + 0.32)], [nose, H * (low - 0.12)], [nose - H * 0.12, H * low], [x + cab * 0.24, H * low], [x, H * (top + 0.4)]], true, 0.13)]);
  s.push(['p', poly([[x + cab * 0.2, H * (top + 0.12)], [rt * 1.05, H * (top + 0.12)], [rt * 0.85, H * (top + 0.24)], [x + cab * 0.2, H * (top + 0.42)]])], ['p', poly([[rt * 1.7, H * (top + 0.16)], [rt * 0.75, H * (top - 0.14)], [rt * 0.35, H * (top - 0.14)], [rt * 0.72, H * (top + 0.24)]])]);
  const cy = H * (top + (style === 'skids' ? 0.16 : -0.02));
  s.push(['s', circle(rt, cy, rt * 0.94), rt * 0.1], ['s', line(rt * 0.36, cy - rt * 0.62, rt * 1.64, cy + rt * 0.62), rt * 0.16], ['s', line(rt * 0.36, cy + rt * 0.62, rt * 1.64, cy - rt * 0.62), rt * 0.16]);
  s.push(['p', rect(mast - H * 0.035, t, H * 0.07, H * top)], ['p', rect(mast - H * 0.1, t * 0.6, H * 0.2, H * 0.06, 3)], blade(W - D, 0));
  if (style === 'gunship') {
    s.push(['c', poly([[mast + H * 0.36, H * 0.38], [mast + H * 0.58, H * 0.42], [mast + H * 0.62, H * 0.56], [mast + H * 0.36, H * 0.54]]), 0.95], ['c', poly([[mast + H * 0.66, H * 0.47], [mast + H * 0.82, H * 0.57], [mast + H * 0.66, H * 0.58]]), 0.95], ['p', rect(mast - H * 0.1, H * 0.62, H * 0.5, H * 0.1, H * 0.04)], ['p', rect(nose - H * 0.5, H * 0.84, H * 0.5, H * 0.035)], ['p', rect(nose - H * 0.52, H * 0.78, H * 0.08, H * 0.1)]);
  } else {
    s.push(['c', poly([[nose - H * 0.42, H * (top + 0.13)], [nose - H * 0.3, H * (top + 0.15)], [nose - H * 0.08, H * (top + 0.36)], [nose - H * 0.42, H * (top + 0.36)]]), 0.95]);
    if (style !== 'skids') s.push(...range(Math.max(2, Math.round(cab / H / 0.42) - 1)).map((i): Shape => ['c', rect(nose - H * (0.72 + i * 0.3), H * (top + 0.15), H * 0.2, H * 0.17, 5), 0.95]));
  }
  if (style === 'skids') {
    s.push(['p', rect(x - H * 0.02, H * 0.965, cab * 0.98, H * 0.035, H * 0.017)], ['s', line(x + cab * 0.3, H * 0.82, x + cab * 0.2, H * 0.97), H * 0.03], ['s', line(x + cab * 0.68, H * 0.82, x + cab * 0.74, H * 0.97), H * 0.03]);
  } else {
    const r = H * 0.09;
    const front = style === 'gunship' ? mast + H * 0.3 : nose - H * 0.45;
    s.push(['p', circle(front, H - r, r)], ['p', rect(front - r * 0.3, H * 0.74, r * 0.6, H * 0.2)]);
    if (style === 'gunship') s.push(['p', circle(rt * 1.9, H - r * 0.7, r * 0.7)], ['s', line(rt * 1.9, H - r, rt * 2.2, H * 0.45), H * 0.03]);
    else s.push(['p', circle(x + cab * 0.3, H - r, r)], ['p', rect(x + cab * 0.3 - r * 0.3, H * 0.74, r * 0.6, H * 0.2)]);
  }
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1], diameter: ['x', 1 - rotor / len, 1] } };
};

/** Propeller biplanes and triplanes from the front, metres. `wings`: spans from the top down; `style: 'flyer'` for the Wright brothers' machine. */
export const biplane = ({ wings = [8.5, 8.5], h = 2.6, style = 'fighter' }: P): Art => {
  const span = Math.max(...(wings as number[]));
  const k = 1000 / span;
  const H = h * k;
  const c = 500;
  const s: Shape[] = [];
  const t = Math.max(7, 0.11 * k);
  const last = (wings as number[]).length - 1;
  const bottom = style === 'flyer' ? H * 0.78 : H * 0.62;
  const y = (i: number) => (i / last) * (bottom - t);
  (wings as number[]).forEach((w, i) => s.push(['p', rect(c - (w * k) / 2, y(i), w * k, t, t / 2)]));
  const posts = style === 'flyer' ? [0.11, 0.25, 0.42, 0.6, 0.78, 0.95] : [0.7];
  const least = Math.min(...(wings as number[])) * k * 0.5;
  const post = Math.max(4, 0.05 * k);
  for (const d of [-1, 1]) for (const q of posts) s.push(['s', line(c + d * least * q, t, c + d * least * q, bottom), post]);
  if (style === 'flyer') {
    for (const d of [-1, 1]) {
      s.push(['s', line(c + d * least * 0.11, t, c + d * least * 0.25, bottom), 2.5], ['s', line(c + d * least * 0.25, t, c + d * least * 0.11, bottom), 2.5]);
      s.push(['p', ellipse(c + d * 1.52 * k, bottom * 0.5, 0.1 * k, 1.3 * k, d * 24)], ['p', circle(c + d * 1.52 * k, bottom * 0.5, 0.12 * k)], ['s', line(c + d * 0.95 * k, bottom, c + d * 1.1 * k, H), 6], ['p', rect(c + d * 1.1 * k - 0.35 * k, H - 6, 0.7 * k, 6)]);
    }
    s.push(['p', rect(c + 0.18 * k, bottom - 0.5 * k, 0.7 * k, 0.5 * k, 4)], ['p', circle(c - 0.42 * k, bottom - 0.3 * k, 0.16 * k)], ['p', rect(c - 0.62 * k, bottom - 0.16 * k, 0.42 * k, 0.16 * k, 6)]);
  } else {
    const m = (y(last) + (last > 1 ? y(1) : t)) / 2 + 0.05 * k;
    const r = 0.52 * k;
    for (const d of [-1, 1]) s.push(['s', line(c + d * r * 0.55, t, c + d * r * 0.7, m), post], ['s', line(c + d * r * 0.6, m + r * 0.7, c + d * 0.86 * k, H - 0.36 * k), post * 1.3], ['k', rect(c + d * 0.86 * k - 0.09 * k, H - 0.72 * k, 0.18 * k, 0.72 * k, 0.08 * k), 5], ['p', rect(c + d * 0.86 * k - 0.09 * k, H - 0.72 * k, 0.18 * k, 0.72 * k, 0.08 * k)]);
    s.push(['s', line(c - 0.86 * k, H - 0.36 * k, c + 0.86 * k, H - 0.36 * k), post], ['k', circle(c, m, r), 6], ['p', circle(c, m, r)], ['k', circle(c, m, r * 0.66), 4], ['k', ellipse(c, m, 0.13 * k, 1.28 * k, 28), 8], ['p', ellipse(c, m, 0.12 * k, 1.26 * k, 28)], ['p', circle(c, m, 0.16 * k)]);
  }
  return { w: 1000, h: H, s, ms: { wingspan: ['x', 0, 1], height: ['y', 0, 1] } };
};

/** Tanks side-on, gun to the right, metres. `len` includes the gun, `hull` does not. `style`: 'modern' | 'classic' | 'rhomboid'. */
export const tank = ({ len = 9.8, hull = 7.9, h = 2.44, style = 'modern', wheels = 7 }: P): Art => {
  const W = 1000;
  const k = W / len;
  const H = h * k;
  const s: Shape[] = [];
  if (style === 'rhomboid') {
    const x0 = W - hull * k;
    const L = hull * k;
    s.push(['p', smooth([[x0, H * 0.66], [x0 + L * 0.09, H * 0.4], [x0 + L * 0.3, H * 0.13], [x0 + L * 0.5, H * 0.07], [x0 + L * 0.82, H * 0.1], [x0 + L * 0.97, H * 0.2], [W, H * 0.36], [x0 + L * 0.95, H * 0.6], [x0 + L * 0.76, H * 0.9], [x0 + L * 0.6, H], [x0 + L * 0.2, H], [x0 + L * 0.04, H * 0.86]], true, 0.12)]);
    s.push(['k', smooth([[x0 + L * 0.05, H * 0.67], [x0 + L * 0.14, H * 0.44], [x0 + L * 0.33, H * 0.22], [x0 + L * 0.52, H * 0.17], [x0 + L * 0.8, H * 0.19], [x0 + L * 0.93, H * 0.28], [x0 + L * 0.94, H * 0.38], [x0 + L * 0.72, H * 0.82], [x0 + L * 0.58, H * 0.9], [x0 + L * 0.22, H * 0.9], [x0 + L * 0.08, H * 0.8]], true, 0.12), 5]);
    s.push(['p', rect(x0 + L * 0.62, 0, L * 0.16, H * 0.14)], ['c', rect(x0 + L * 0.65, H * 0.04, L * 0.04, H * 0.04), 0.95], ['k', poly([[x0 + L * 0.36, H * 0.34], [x0 + L * 0.6, H * 0.34], [x0 + L * 0.66, H * 0.44], [x0 + L * 0.66, H * 0.68], [x0 + L * 0.36, H * 0.68]]), 6], ['k', rect(x0 + L * 0.6, H * 0.465, L * 0.24, H * 0.115), 8], ['p', rect(x0 + L * 0.6, H * 0.485, L * 0.23, H * 0.075)]);
    s.push(['s', line(x0 + L * 0.05, H * 0.64, W * 0.075, H * 0.76), 9], ['s', circle(W * 0.075, H * 0.77, H * 0.19), 9], ['s', line(W * 0.075, H * 0.58, W * 0.075, H * 0.96), 4], ['s', line(W * 0.075 - H * 0.19, H * 0.77, W * 0.075 + H * 0.19, H * 0.77), 4]);
    return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1] } };
  }
  const L = hull * k;
  const track = style === 'modern' ? 0.6 : 0.52;
  const r = (H * (1 - track)) / 2;
  s.push(['p', `M${r * 0.9} ${H}Q${-r * 0.1} ${H * (track + 0.16)} ${r * 0.7} ${H * track}H${L - r * 0.8}Q${L + r * 0.05} ${H * (track + 0.1)} ${L - r * 1.3} ${H}z`]);
  const w = Math.min(r * 0.72, (L * 0.8) / wheels / 2.15);
  range(wheels).forEach((i) => s.push(['k', circle(L * (0.13 + (0.72 * i) / (wheels - 1)), H - w - H * 0.035, w), 5], ['k', circle(L * (0.13 + (0.72 * i) / (wheels - 1)), H - w - H * 0.035, w * 0.3), 4]));
  s.push(['k', circle(L * 0.035 + r * 0.5, H * (track + 0.13), r * 0.42), 4], ['k', circle(L * 0.965 - r * 0.6, H * (track + 0.12), r * 0.38), 4]);
  if (style === 'modern') {
    s.push(['p', poly([[L * 0.01, H * 0.42], [L * 0.6, H * 0.42], [L * 0.8, H * 0.46], [L * 0.99, H * 0.56], [L * 0.985, H * 0.62], [L * 0.02, H * 0.62]])], ['k', line(0, H * 0.615, L, H * 0.615), 5]);
    s.push(['p', poly([[L * 0.1, H * 0.12], [L * 0.52, H * 0.1], [L * 0.76, H * 0.25], [L * 0.7, H * 0.4], [L * 0.16, H * 0.4], [L * 0.1, H * 0.34]])], ['p', rect(L * 0.36, 0, L * 0.09, H * 0.12, 4)], ['p', rect(L * 0.72, H * 0.215, W - L * 0.72, H * 0.075)], ['p', rect(L * 0.72 + (W - L * 0.72) * 0.42, H * 0.2, (W - L * 0.72) * 0.16, H * 0.105, 3)], ['k', line(L * 0.24, H * 0.1, L * 0.24, H * 0.4), 4]);
  } else {
    s.push(['p', poly([[L * 0.01, H * 0.34], [L * 0.74, H * 0.34], [L * 0.8, H * 0.38], [L * 0.99, H * 0.5], [L * 0.94, H * 0.56], [L * 0.02, H * 0.56]])], ['k', line(0, H * 0.525, L, H * 0.525), 5]);
    s.push(['p', poly([[L * 0.27, H * 0.1], [L * 0.58, H * 0.1], [L * 0.66, H * 0.17], [L * 0.66, H * 0.32], [L * 0.27, H * 0.32]])], ['p', rect(L * 0.34, 0, L * 0.1, H * 0.12, 3)], ['p', rect(L * 0.64, H * 0.185, W - L * 0.64, H * 0.06)], ['p', rect(W - H * 0.13, H * 0.165, H * 0.13, H * 0.1, 3)]);
  }
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1] } };
};
