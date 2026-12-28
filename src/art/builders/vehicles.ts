import { circle, ellipse, line, poly, rect, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
/** A piece made of something else, such as "glass" or "tyre" (see TONES in look.ts): on top of everything, or only where the drawing is. */
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];

/** A yacht and a Viking longship side-on, bow to the right; `air` is height ÷ length. All other ships: sea.ts. */
export const ship = ({ type = 'yacht', air = 0.18 }: P): Art => {
  const W = 1000;
  const A = Math.max(60, air * W);
  const hull = Math.max(26, A * 0.36);
  const H = A;
  const y = H - hull;
  const s: Shape[] = [];
  if (type === 'yacht') { s.push(['p', `M0 ${y}L${W} ${y - hull * 0.12}Q${W * 0.98} ${H * 0.95} ${W * 0.95} ${H}H${W * 0.03}Q${W * 0.005} ${H} 0 ${y}z`]); range(3).forEach((i) => s.push(['p', poly([[W * (0.1 + i * 0.07), y - (i * y * 0.7) / 3], [W * (0.12 + i * 0.07), y - ((i + 1) * y * 0.7) / 3], [W * (0.7 - i * 0.09), y - ((i + 1) * y * 0.7) / 3], [W * (0.78 - i * 0.09), y - (i * y * 0.7) / 3]])])); range(3).forEach((i) => s.push(['k', `M${W * (0.16 + i * 0.07)} ${y - (i + 0.5) * y * 0.233}H${W * (0.7 - i * 0.09)}`, 9, 'glass'])); s.push(['s', `M${W * 0.4} ${y * 0.3}L${W * 0.38} 0`, 6, 1, 'metal'], ['k', `M${W * 0.14} ${y + hull * 0.34}H${W * 0.8}`, 5, 'glass'], inlay(rect(0, H - hull * 0.26, W, hull * 0.27), 'keel')); }
  else s.push(['p', `M0 ${H * 0.36}Q${W * 0.03} ${H * 0.68} ${W * 0.16} ${H * 0.72}H${W * 0.84}Q${W * 0.97} ${H * 0.68} ${W} ${H * 0.36}Q${W * 0.99} ${H} ${W * 0.8} ${H}H${W * 0.2}Q${W * 0.01} ${H} 0 ${H * 0.36}z`], ['s', line(W * 0.5, H * 0.74, W * 0.5, 0), 9, 1, 'mast'], on(`M${W * 0.33} ${H * 0.06}H${W * 0.67}Q${W * 0.7} ${H * 0.34} ${W * 0.67} ${H * 0.6}H${W * 0.33}Q${W * 0.36} ${H * 0.34} ${W * 0.33} ${H * 0.06}z`, 'sail'), ...range(4).map((i): Shape => ['k', `M${W * (0.375 + i * 0.075)} ${H * 0.06}Q${W * (0.405 + i * 0.075)} ${H * 0.34} ${W * (0.375 + i * 0.075)} ${H * 0.6}`, W * 0.034, 'stripe']), ...range(9).map((i): Shape => on(circle(W * (0.18 + i * 0.08), H * 0.78, H * 0.05), i % 2 ? 'yellow' : 'red')));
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
      s.push(['k', circle(x, H - r, r), H * 0.035], on(circle(x, H - r, r), 'wheel'), ['k', circle(x, H - r, r * 0.78), H * 0.02], ...range(spokes).map((i): Shape => ['k', line(x, H - r, x + r * 0.78 * Math.cos((i / spokes) * 6.283), H - r + r * 0.78 * Math.sin((i / spokes) * 6.283)), H * 0.014]));
    };
    // tender
    s.push(['p', poly([[H * 0.05, H * 0.24], [H * 0.16, H * 0.17], [q - H * 0.2, H * 0.17], [q - H * 0.08, H * 0.3], [q - H * 0.08, H * 0.74], [H * 0.05, H * 0.74]])], ['p', rect(0, H * 0.72, q - H * 0.03, H * 0.09)]);
    const small = H * 0.125;
    range(axles).forEach((i) => s.push(['k', circle(q * (0.12 + (0.74 * i) / (axles - 1)), H - small, small), H * 0.03], on(circle(q * (0.12 + (0.74 * i) / (axles - 1)), H - small, small), 'wheel'), ['k', circle(q * (0.12 + (0.74 * i) / (axles - 1)), H - small, small * 0.5), H * 0.02]));
    // cab, boiler, smokebox, chimney and domes
    const cab = H * 0.62;
    s.push(['p', rect(q, H * 0.13, cab, H * 0.56)], ['p', rect(q - H * 0.12, H * 0.08, cab + H * 0.2, H * 0.06, H * 0.02)], inlay(rect(q + cab * 0.2, H * 0.21, cab * 0.55, H * 0.19), 'glass'));
    s.push(['p', poly([[q + cab, H * 0.16], [q + cab + L * 0.3, H * 0.19], [W - H * 0.52, H * 0.22], [W - H * 0.2, H * 0.22], [W - H * 0.16, H * 0.28], [W - H * 0.16, H * 0.55], [W - H * 0.2, H * 0.6], [q + cab, H * 0.62]])], ['k', line(W - H * 0.62, H * 0.2, W - H * 0.62, H * 0.6), H * 0.02], ['p', poly([[W - H * 0.5, H * 0.23], [W - H * 0.47, H * 0.06], [W - H * 0.52, 0], [W - H * 0.24, 0], [W - H * 0.29, H * 0.06], [W - H * 0.26, H * 0.23]])], ['p', rect(q + cab + L * 0.17, H * 0.1, H * 0.26, H * 0.14, H * 0.07)], ['p', rect(q + cab + L * 0.36, H * 0.12, H * 0.2, H * 0.12, H * 0.06)]);
    range(4).forEach((i) => s.push(['k', line(q + cab + L * (0.06 + i * 0.115), H * 0.2, q + cab + L * (0.06 + i * 0.115), H * 0.58), H * 0.014]));
    s.push(['p', rect(q, H * 0.62, L - H * 0.02, H * 0.05)], on(rect(W - H * 0.12, H * 0.6, H * 0.12, H * 0.16), 'bumper'), ['p', rect(q, H * 0.66, L - H * 0.1, H * 0.12)]);
    // wheels from the front: leading, coupled sets, trailing
    let x = W - H * 0.16;
    range(lead).forEach(() => { x -= small * 1.1; rim(x, small, 0); x -= small * 1.25; });
    const R0 = H * driver * 0.5;
    for (const set of coupled as number[]) {
      s.push(['p', rect(x - small * 0.2, H * 0.62, small * 1.9, H * 0.17, H * 0.03)]);
      const first = x - R0 * 1.15;
      range(set).forEach((i) => rim(first - i * R0 * 2.1, R0, 10));
      s.push(['k', line(first, H - R0 * 0.72, first - (set - 1) * R0 * 2.1, H - R0 * 0.72), H * 0.05], ['s', line(first + R0 * 0.8, H - R0 * 0.72, first - (set - 1) * R0 * 2.1, H - R0 * 0.72), H * 0.028, 1, 'metal']);
      x = first - (set - 1) * R0 * 2.1 - R0 * 1.15;
    }
    range(trail).forEach(() => { x -= small * 1.2; rim(x, small * 1.1, 0); x -= small * 1.3; });
    return { w: W, h: H, s, m: ['x', 0, 1] };
  }
  if (type === 'coach') {
    s.push(['p', `M${H * 0.12} ${H * 0.04}Q${W / 2} ${-H * 0.04} ${W - H * 0.12} ${H * 0.04}L${W} ${H * 0.2}V${H * 0.76}H0V${H * 0.2}z`], on(rect(W * 0.25, H * 0.74, W * 0.5, H * 0.1), 'dark'), inlay(rect(0, 0, W, H * 0.13), 'roofing'));
    for (const x of [0.02, 0.945]) s.push(['k', rect(W * x, H * 0.2, W * 0.035, H * 0.5, H * 0.02), H * 0.014], inlay(rect(W * (x + 0.007), H * 0.25, W * 0.021, H * 0.2, H * 0.02), 'glass'));
    range(10).forEach((i) => s.push(inlay(rect(W * (0.085 + i * 0.084), H * 0.24, W * 0.066, H * 0.24, H * 0.03), 'glass')));
    for (const x of [0.13, 0.87]) s.push(on(rect(W * (x - 0.07), H * 0.76, W * 0.14, H * 0.1), 'dark'), ...[-0.047, 0.047].map((d): Shape => on(circle(W * (x + d), H * 0.885, H * 0.115), 'wheel')));
    return { w: W, h: H, s, m: ['x', 0, 1] };
  }
  const q = W / cars;
  const g = Math.max(1, Math.min(4, q * 0.015));
  range(cars).forEach((i) => {
    const x = i * q;
    const nose = type === 'highspeed' ? Math.min(q * 0.42, H * 3) : type === 'freight' ? 0 : Math.min(q * 0.06, H * 0.4);
    const body = H * 0.86;
    if (type === 'freight' && i < cars - 1) s.push(on(rect(x + g, H * 0.72, q - 2 * g, H * 0.14), 'dark'), on(rect(x + g * 2, i % 3 ? H * 0.12 : H * 0.36, (q - 4 * g) * 0.49, i % 3 ? H * 0.6 : H * 0.36), ['rust', 'navy', 'verdigris', 'orange', 'silver'][(i * 3) % 5]), on(rect(x + g * 2 + (q - 4 * g) * 0.51, i % 2 ? H * 0.12 : H * 0.36, (q - 4 * g) * 0.49, i % 2 ? H * 0.6 : H * 0.36), ['silver', 'rust', 'blue', 'verdigris', 'red'][(i * 2) % 5]));
    else if (i === 0 && cars > 1 && type !== 'freight') s.push(['p', `M${q - g} 0H${x + nose}Q${x + nose * 0.3} ${H * 0.1} ${x} ${body * 0.86}V${body}H${q - g}z`]);
    else if (i === cars - 1) s.push(['p', `M${x + g} 0H${W - nose}Q${W - nose * 0.3} ${H * 0.1} ${W} ${body * 0.86}V${body}H${x + g}z`]);
    else s.push(['p', rect(x + g, 0, q - 2 * g, body)]);
    if (type !== 'freight') s.push(inlay(rect(x + (i === 0 ? nose : g * 3), H * 0.2, q - (i === 0 || i === cars - 1 ? nose + g * 3 : g * 6), H * 0.24), 'glass'), inlay(rect(x, H * 0.56, q, H * 0.09), 'stripe'));
    for (const f of [0.17, 0.83]) s.push(on(rect(x + q * f - q * 0.07, H * 0.86, q * 0.14, H * 0.14, H * 0.06), 'dark'));
  });
  if (type === 'highspeed') { const n = Math.min(q * 0.42, H * 3); s.push(inlay(poly([[n * 0.5, H * 0.2], [n * 0.86, H * 0.06], [n * 0.96, H * 0.3], [n * 0.52, H * 0.34]]), 'glass'), inlay(poly([[W - n * 0.5, H * 0.2], [W - n * 0.86, H * 0.06], [W - n * 0.96, H * 0.3], [W - n * 0.52, H * 0.34]]), 'glass')); }
  return { w: W, h: H, s, m: ['x', 0, 1], ms: { height: ['y', 0, 1], length: ['x', 0, 1] } };
};

/**
 * Rockets in true proportions. `st`: stages bottom-up as [diameter, height] in
 * metres, `boost`: strap-ons as [diameter, height, count], `nose`: 'ogive' | 'capsule' | 'blunt'.
 */
export const rocket = ({ h = 110.6, st = [[10.1, 42], [10.1, 24.9], [6.6, 17.8]], boost, nose = 'ogive', fins = 0, legs = 0, flaps = 0, pattern }: P): Art => {
  // st = stages from the ground up: [diameter, height, diameter at the top if it narrows]
  const H = 1000;
  const k = H / h;
  const stages = st as [number, number, number?][];
  const maxD = Math.max(...stages.map((q) => q[0])) + Math.max(boost ? boost[0] * 2 : 0, fins * 2, legs * 2, flaps * 2);
  const W = maxD * k;
  const c = W / 2;
  const s: Shape[] = [];
  let y = H;
  const nz = H * 0.012;
  const d0 = stages[0][0] * k;
  range(d0 > 60 ? 3 : 1).forEach((i, _, all) => { const q = all.length > 1 ? 0.15 : 0.24; const x = c + (all.length > 1 ? (i - 1) * d0 * 0.32 : 0); s.push(on(poly([[x - d0 * q * 0.7, H - nz], [x + d0 * q * 0.7, H - nz], [x + d0 * q, H], [x - d0 * q, H]]), 'nozzle')); });
  y -= nz;
  stages.forEach(([d, q, narrow = d], i) => {
    const r = (d * k) / 2;
    const r1 = (narrow * k) / 2;
    const top = y - q * k;
    const next = stages[i + 1];
    const tone = `stage${i + 1}`;
    s.push(on(poly([[c - r, y + 0.5], [c - r1, top], [c + r1, top], [c + r, y + 0.5]]), tone));
    if (next && next[0] !== narrow) { const r2 = (next[0] * k) / 2; const t = Math.abs(r1 - r2) * 1.5; s.push(['p', poly([[c - r1, top + 0.5], [c - r2, top - t], [c + r2, top - t], [c + r1, top + 0.5]]), '', 1, tone]); y = top - t; } else y = top;
    if (next) s.push(['k', line(c - r1, y, c + r1, y), 4]);
    // Black and white fields let cameras see how a rocket rolls.
    if (pattern === 'check') range(4).forEach((j) => s.push(inlay(rect(j % 2 ? c : c - r, y + ((H - nz - y) * j) / 4, r, (H - nz - y) / 4), 'dark')));
    else if (pattern === 'roll' && i < 2) s.push(inlay(rect(c - r * 0.55, top + q * k * 0.03, r * 0.5, q * k * 0.2), 'dark'), inlay(rect(c + r * 0.4, top + q * k * 0.03, r * 0.6, q * k * 0.2), 'dark'), ...(i ? [] : [inlay(rect(c - r, top + q * k * 0.78, r * 0.5, q * k * 0.22), 'dark'), inlay(rect(c + r * 0.05, top + q * k * 0.78, r * 0.5, q * k * 0.22), 'dark')]));
    else if (pattern === 'tiles') { if (i) s.push(inlay(rect(c + r * 0.1, top - 1, r, q * k + 2), 'tiles3')); range(Math.round(q / 1.8)).forEach((j) => s.push(['k', line(c - r, top + j * 1.8 * k, c + r, top + j * 1.8 * k), 0.8, 'shade'])); }
    else if (!pattern && i === 0) s.push(['k', line(c - r * 0.5, top + q * k * 0.06, c - r * 0.5, top + q * k * 0.94), 2.4, 'shade'], inlay(rect(c - r * 0.2, top + q * k * 0.3, r * 0.34, q * k * 0.3), 'decal'));
    if (next && pattern !== 'tiles') s.push(inlay(rect(c - r, top, r * 2, q * k * (pattern === 'falcon' ? 0.1 : 0.035)), 'interstage'));
  });
  const last = (stages.at(-1)?.[2] ?? stages.at(-1)?.[0] ?? 3) * k;
  const r = last / 2;
  const n = Math.max(0, y);
  if (nose === 'capsule') s.push(['p', poly([[c - r, y + 0.5], [c - r * 0.35, y - Math.min(n * 0.45, r * 1.6)], [c - r * 0.12, y - Math.min(n * 0.5, r * 1.9)], [c - r * 0.1, 0], [c + r * 0.1, 0], [c + r * 0.12, y - Math.min(n * 0.5, r * 1.9)], [c + r * 0.35, y - Math.min(n * 0.45, r * 1.6)], [c + r, y + 0.5]]), '', 1, 'capsule']);
  else s.push(on(`M${c - r} ${y + 0.5}Q${c - r * 0.9} ${y - n * 0.55} ${c} 0Q${c + r * 0.9} ${y - n * 0.55} ${c + r} ${y + 0.5}z`, 'nose'));
  if (pattern === 'tiles') s.push(inlay(rect(c + r * 0.1, 0, r, n + 1), 'tiles3'));
  if (flaps) { const z = flaps * k; const base = H - nz - stages[0][1] * k; for (const d of [-1, 1]) s.push(on(poly([[c + d * r, base - 9 * k], [c + d * (r + z), base - 6 * k], [c + d * (r + z), base - 1.5 * k], [c + d * r, base - 1.2 * k]]), 'flap'), on(poly([[c + d * r * 0.86, y - n * 0.5], [c + d * (r + z * 0.55), y - n * 0.28], [c + d * (r + z * 0.55), y + 1 * k], [c + d * r, y + 1.4 * k]]), 'flap'), on(rect(d > 0 ? c + r : c - r - z * 0.55, base + 3.5 * k, z * 0.55, 1.6 * k), 'interstage')); }
  if (boost) { const [d, q] = boost as Pt; const b = d * k; const t = H - q * k; for (const x of [c - d0 / 2 - b - 1, c + d0 / 2 + 1]) s.push(on(`M${x} ${H - nz}V${t + b * 1.4}Q${x + b * 0.1} ${t + b * 0.3} ${x + b / 2} ${t}Q${x + b * 0.9} ${t + b * 0.3} ${x + b} ${t + b * 1.4}V${H - nz}z`, 'booster'), ...[0.25, 0.5, 0.75].map((a): Shape => ['k', line(x, t + b * 1.4 + (H - nz - t - b * 1.4) * a, x + b, t + b * 1.4 + (H - nz - t - b * 1.4) * a), 1.6, 'shade']), inlay(rect(x, H - nz - q * k * 0.12, b, q * k * 0.12), 'boost-skirt'), on(poly([[x + b * 0.25, H - nz], [x + b * 0.75, H - nz], [x + b * 0.9, H], [x + b * 0.1, H]]), 'nozzle')); }
  if (fins) { const q = fins * k; for (const d of [-1, 1]) s.push(on(poly([[c + (d * d0) / 2, H * 0.86], [c + d * (d0 / 2 + q), H * 0.95], [c + d * (d0 / 2 + q), H], [c + (d * d0) / 2, H * 0.97]]), 'fin')); }
  if (legs) for (const d of [-1, 1]) s.push(['p', poly([[c + (d * d0) / 2, H * 0.8], [c + d * (d0 / 2 + legs * k), H], [c + d * (d0 / 2 + legs * k * 0.8), H], [c + (d * d0) / 2, H * 0.9]]), '', 1, 'leg2']);
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/** Buses, a racing car and large lorries side-on with true length : height. Ordinary cars: cars.ts. */
export const car = ({ len = 12, h = 3.1, type = 'bus' }: P): Art => {
  const W = 1000;
  const H = (h / len) * W;
  const s: Shape[] = [];
  const wheels = (xs: number[], r: number) => xs.forEach((x) => s.push(inlay(circle(W * x, H - r, r * 1.16), 'dark'), on(circle(W * x, H - r, r), 'tyre'), on(circle(W * x, H - r, r * 0.6), 'rim'), ...range(5).map((i): Shape => ['k', line(W * x + r * 0.2 * Math.cos(i * 1.2566 + 0.3), H - r + r * 0.2 * Math.sin(i * 1.2566 + 0.3), W * x + r * 0.52 * Math.cos(i * 1.2566 + 0.3), H - r + r * 0.52 * Math.sin(i * 1.2566 + 0.3)), r * 0.12])));
  const lamp = (x: number, y: number, w: number, h: number, tone = 'light'): void => void s.push(inlay(rect(W * x, H * y, W * w, H * h, H * h * 0.4), tone));
  if (type === 'bus') { s.push(['p', rect(0, 0, W, H * 0.9, H * 0.08)], inlay(rect(W * 0.03, H * 0.16, W * 0.84, H * 0.3, H * 0.03), 'glass'), inlay(rect(W * 0.9, H * 0.16, W * 0.1, H * 0.42, H * 0.03), 'glass'), ...range(7).map((i): Shape => ['p', rect(W * (0.13 + i * 0.105), H * 0.15, W * 0.01, H * 0.32)]), ['k', rect(W * 0.62, H * 0.12, W * 0.09, H * 0.72, H * 0.02), H * 0.012], inlay(rect(0, H * 0.62, W, H * 0.05), 'stripe')); wheels([0.2, 0.8], H * 0.15); lamp(0.975, 0.68, 0.03, 0.08); lamp(-0.005, 0.66, 0.015, 0.1, 'red-light'); }
  else if (type === 'f1') {
    s.push(['p', smooth([[W * 0.05, H * 0.6], [W * 0.2, H * 0.36], [W * 0.36, H * 0.12], [W * 0.42, 0], [W * 0.455, H * 0.03], [W * 0.475, H * 0.3], [W * 0.56, H * 0.36], [W * 0.68, H * 0.42], [W * 0.9, H * 0.68], [W * 0.985, H * 0.8], [W * 0.98, H * 0.86], [W * 0.84, H * 0.84], [W * 0.6, H * 0.8], [W * 0.3, H * 0.8], [W * 0.06, H * 0.78]], true, 0.1)]);
    s.push(['p', rect(W * 0.18, H * 0.86, W * 0.56, H * 0.06)], ['p', smooth([[W * 0.24, H * 0.62], [W * 0.4, H * 0.42], [W * 0.56, H * 0.46], [W * 0.62, H * 0.62], [W * 0.58, H * 0.86], [W * 0.26, H * 0.86]], true, 0.08)], ['k', `M${W * 0.27} ${H * 0.66}Q${W * 0.44} ${H * 0.5} ${W * 0.6} ${H * 0.6}`, 6]);
    s.push(on(circle(W * 0.51, H * 0.28, H * 0.1), 'helmet'), ['s', `M${W * 0.465} ${H * 0.16}Q${W * 0.56} ${H * 0.14} ${W * 0.62} ${H * 0.42}`, H * 0.055, 1, 'dark']);
    s.push(on(poly([[0, H * 0.05], [W * 0.07, H * 0.05], [W * 0.085, H * 0.3], [W * 0.06, H * 0.42], [W * 0.02, H * 0.42]]), 'wing'), on(rect(0, H * 0.03, W * 0.075, H * 0.07), 'dark'), on(rect(W * 0.035, H * 0.4, W * 0.025, H * 0.36), 'dark'), on(poly([[W * 0.88, H * 0.8], [W, H * 0.84], [W, H * 0.93], [W * 0.87, H * 0.93]]), 'wing'));
    wheels([0.15, 0.79], H * 0.378);
  }
  else if (type === 'schoolbus') {
    s.push(['p', rect(0, 0, W * 0.86, H * 0.84, H * 0.07)], ['p', `M${W * 0.85} ${H * 0.42}H${W * 0.97}Q${W} ${H * 0.44} ${W} ${H * 0.56}V${H * 0.84}H${W * 0.85}z`], on(rect(0, H * 0.78, W, H * 0.07), 'dark'), inlay(poly([[W * 0.8, H * 0.12], [W * 0.86, H * 0.12], [W * 0.86, H * 0.4], [W * 0.8, H * 0.4]]), 'glass'));
    range(9).forEach((i) => s.push(inlay(rect(W * (0.025 + i * 0.085), H * 0.13, W * 0.07, H * 0.22, H * 0.02), 'glass')));
    s.push(['k', line(0, H * 0.48, W * 0.85, H * 0.48), H * 0.025, 'dark'], ['k', line(0, H * 0.62, W * 0.85, H * 0.62), H * 0.025, 'dark']);
    wheels([0.24, 0.9], H * 0.16);
    lamp(0.975, 0.52, 0.03, 0.09);
    lamp(-0.005, 0.52, 0.012, 0.07, 'red-light');
  } else if (type === 'fire') {
    s.push(['p', rect(0, H * 0.34, W * 0.74, H * 0.48, H * 0.02)], ['p', `M${W * 0.76} ${H * 0.86}V${H * 0.2}H${W * 0.965}Q${W} ${H * 0.24} ${W} ${H * 0.5}V${H * 0.86}z`], on(rect(W * 0.8, H * 0.13, W * 0.08, H * 0.06, H * 0.02), 'blue-light'), inlay(rect(W * 0.795, H * 0.28, W * 0.07, H * 0.24, H * 0.02), 'glass'), inlay(poly([[W * 0.89, H * 0.28], [W * 0.96, H * 0.28], [W * 0.985, H * 0.52], [W * 0.89, H * 0.52]]), 'glass'));
    s.push(on(rect(W * 0.02, 0, W * 0.9, H * 0.05), 'metal'), on(rect(W * 0.02, H * 0.13, W * 0.74, H * 0.05), 'metal'), ...range(17).map((i): Shape => on(rect(W * (0.03 + i * 0.043), 0, W * 0.007, H * 0.17), 'metal')), on(rect(W * 0.09, H * 0.16, W * 0.09, H * 0.2), 'dark'), inlay(rect(0, H * 0.72, W, H * 0.045), 'stripe'));
    range(5).forEach((i) => s.push(['k', `M${W * (0.05 + i * 0.137)} ${H * 0.42}h${W * 0.11}v${H * 0.27}h${-W * 0.11}z`, H * 0.018]));
    wheels([0.17, 0.27, 0.84], H * 0.15);
    lamp(0.98, 0.66, 0.03, 0.08);
  } else if (type === 'garbage') {
    s.push(['p', smooth([[W * 0.05, H * 0.1], [W * 0.13, 0], [W * 0.72, 0], [W * 0.73, H * 0.05], [W * 0.73, H * 0.76], [W * 0.06, H * 0.76], [0, H * 0.66], [0, H * 0.3]], true, 0.04)], ['k', poly([[W * 0.18, 0], [W * 0.13, H * 0.76]], false), H * 0.03], on(`M${W * 0.76} ${H * 0.86}V${H * 0.14}H${W * 0.965}Q${W} ${H * 0.18} ${W} ${H * 0.5}V${H * 0.86}z`, 'cab'), inlay(poly([[W * 0.86, H * 0.22], [W * 0.96, H * 0.22], [W * 0.985, H * 0.48], [W * 0.86, H * 0.48]]), 'glass'), on(rect(W * 0.05, H * 0.77, W * 0.92, H * 0.08), 'dark'));
    range(4).forEach((i) => s.push(['k', line(W * (0.27 + i * 0.11), H * 0.05, W * (0.27 + i * 0.11), H * 0.7), H * 0.02]));
    wheels([0.26, 0.4, 0.87], H * 0.15);
    lamp(0.98, 0.64, 0.03, 0.08);
  } else if (type === 'ambulance') {
    s.push(['p', rect(0, H * 0.06, W * 0.66, H * 0.8, H * 0.04)], ['p', `M${W * 0.67} ${H * 0.86}V${H * 0.22}H${W * 0.77}Q${W * 0.8} ${H * 0.22} ${W * 0.86} ${H * 0.5}L${W * 0.97} ${H * 0.56}Q${W} ${H * 0.58} ${W} ${H * 0.68}V${H * 0.86}z`], on(rect(W * 0.58, 0, W * 0.07, H * 0.065, H * 0.02), 'blue-light'), on(rect(W * 0.03, 0, W * 0.07, H * 0.065, H * 0.02), 'blue-light'), inlay(poly([[W * 0.7, H * 0.28], [W * 0.77, H * 0.28], [W * 0.83, H * 0.5], [W * 0.7, H * 0.5]]), 'glass'));
    s.push(['k', `M${W * 0.12} ${H * 0.42}H${W * 0.24}l${W * 0.02} ${-H * 0.09}l${W * 0.035} ${H * 0.27}l${W * 0.04} ${-H * 0.36}l${W * 0.035} ${H * 0.24}l${W * 0.018} ${-H * 0.06}H${W * 0.53}`, H * 0.035, 'red'], inlay(rect(0, H * 0.68, W, H * 0.07), 'stripe'));
    wheels([0.2, 0.83], H * 0.155);
    lamp(0.97, 0.63, 0.035, 0.07);
  } else if (type === 'monster') {
    const R0 = H * 0.324;
    s.push(['p', smooth([[W * 0.05, H * 0.3], [W * 0.36, H * 0.28], [W * 0.4, H * 0.02], [W * 0.45, 0], [W * 0.62, 0], [W * 0.72, H * 0.27], [W * 0.95, H * 0.31], [W * 0.98, H * 0.42], [W * 0.95, H * 0.47], [W * 0.05, H * 0.47], [W * 0.03, H * 0.4]], true, 0.05)], inlay(poly([[W * 0.45, H * 0.25], [W * 0.47, H * 0.05], [W * 0.61, H * 0.05], [W * 0.68, H * 0.25]]), 'glass'), on(rect(W * 0.2, H * 0.46, W * 0.6, H * 0.08), 'metal'));
    for (const x of [R0 / W, 1 - R0 / W]) s.push(['k', circle(W * x, H - R0, R0), 14], on(circle(W * x, H - R0, R0), 'tyre'), ...range(14).map((i): Shape => ['k', poly([[W * x + R0 * 0.8 * Math.cos((i / 14) * 6.283), H - R0 + R0 * 0.8 * Math.sin((i / 14) * 6.283)], [W * x + R0 * 1.02 * Math.cos((i / 14) * 6.283 + 0.12), H - R0 + R0 * 1.02 * Math.sin((i / 14) * 6.283 + 0.12)]], false), 9]), inlay(circle(W * x, H - R0, R0 * 0.44), 'dark'), on(circle(W * x, H - R0, R0 * 0.36), 'rim'));
  } else if (type === 'haul') {
    s.push(['p', poly([[0, H * 0.12], [W * 0.05, H * 0.04], [W * 0.6, H * 0.02], [W * 0.98, 0], [W, H * 0.05], [W * 0.72, H * 0.12], [W * 0.66, H * 0.5], [W * 0.18, H * 0.56]])], on(rect(W * 0.12, H * 0.57, W * 0.82, H * 0.13), 'dark'), ['p', poly([[W * 0.75, H * 0.17], [W * 0.92, H * 0.17], [W * 0.92, H * 0.56], [W * 0.72, H * 0.56]])], inlay(poly([[W * 0.8, H * 0.21], [W * 0.9, H * 0.21], [W * 0.9, H * 0.35], [W * 0.785, H * 0.35]]), 'glass'), ['p', rect(W * 0.9, H * 0.46, W * 0.07, H * 0.3)], ['k', line(W * 0.94, H * 0.46, W * 0.94, H * 0.76), 5]);
    range(5).forEach((i) => s.push(['k', line(W * (0.15 + i * 0.1), H * 0.06, W * (0.21 + i * 0.09), H * 0.53), 6]));
    wheels([0.27, 0.79], H * 0.247);
  }
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1] } };
};

export const airship = ({ a = 0.17, style = 'zeppelin' }: P): Art => {
  const W = 1000;
  const H = a * W * 1.12;
  const c = H * 0.47;
  return { w: W, h: H, s: [['p', ellipse(W * 0.5, c, W * 0.5, H * 0.45)], ['p', poly([[W * 0.03, 0], [W * 0.1, 0], [W * 0.2, c], [W * 0.1, H * 0.94], [W * 0.03, H * 0.94], [W * 0.05, c]])], on(rect(W * (style === 'zeppelin' ? 0.8 : 0.45), H * 0.88, W * 0.1, H * 0.12, H * 0.04), 'gondola'), ['k', line(W * (style === 'zeppelin' ? 0.81 : 0.46), H * 0.94, W * (style === 'zeppelin' ? 0.89 : 0.54), H * 0.94), H * 0.03, 'glass'], ...[0.22, 0.36, 0.5, 0.64, 0.78].map((x): Shape => ['k', `M${W * x} ${c - H * 0.44 * Math.sqrt(1 - ((x - 0.5) / 0.5) ** 2)}V${c + H * 0.44 * Math.sqrt(1 - ((x - 0.5) / 0.5) ** 2)}`, 3]), ['k', `M${W * 0.02} ${c}H${W * 0.98}`, 3]], m: ['x', 0, 1] };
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
  const blade = (x0: number, y: number): Shape => ['p', `M${x0} ${y + t * 0.9}Q${x0 + D / 2} ${y - t * 0.7} ${x0 + D} ${y + t * 0.9}L${x0 + D} ${y + t * 1.7}Q${x0 + D / 2} ${y + t * 0.9} ${x0} ${y + t * 1.7}z`, '', 1, 'blade'];
  if (style === 'tandem') {
    const back = D / 2;
    const front = W - D / 2;
    const x0 = (W - body * k) / 2;
    const x1 = x0 + body * k;
    s.push(['p', smooth([[x0 + H * 0.02, H * 0.56], [x0 + H * 0.1, H * 0.3], [back - H * 0.16, H * 0.1], [back + H * 0.2, H * 0.08], [back + H * 0.38, H * 0.36], [front - H * 0.4, H * 0.38], [front - H * 0.2, H * 0.26], [front + H * 0.18, H * 0.27], [x1 - H * 0.12, H * 0.48], [x1, H * 0.66], [x1 - H * 0.08, H * 0.84], [x0 + H * 0.5, H * 0.86], [x0 + H * 0.12, H * 0.7]], true, 0.12)], ['p', rect(back - H * 0.04, t, H * 0.08, H * 0.12)], ['p', rect(front - H * 0.04, H * 0.18, H * 0.08, H * 0.12)], blade(0, 0), blade(W - D, H * 0.17));
    s.push(inlay(poly([[x1 - H * 0.36, H * 0.42], [x1 - H * 0.17, H * 0.5], [x1 - H * 0.09, H * 0.62], [x1 - H * 0.36, H * 0.62]]), 'glass'), ...range(5).map((i): Shape => inlay(circle(back + H * (0.62 + i * 0.3), H * 0.53, H * 0.045), 'glass')), ['k', line(back + H * 0.3, H * 0.7, x1 - H * 0.1, H * 0.7), 4]);
    for (const x of [x0 + H * 0.55, x1 - H * 0.62]) s.push(on(rect(x - H * 0.02, H * 0.8, H * 0.04, H * 0.12), 'metal'), on(circle(x, H * 0.92, H * 0.08), 'tyre'));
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
  // The tail rotor is as high as the measured height allows.
  const cy = Math.max(H * (top + (style === 'skids' ? 0.16 : -0.02)), rt);
  s.push(['s', circle(rt, cy, rt * 0.95), rt * 0.1, 1, 'blade'], ['s', line(rt * 0.36, cy - rt * 0.62, rt * 1.64, cy + rt * 0.62), rt * 0.16, 1, 'blade'], ['s', line(rt * 0.36, cy + rt * 0.62, rt * 1.64, cy - rt * 0.62), rt * 0.16, 1, 'blade']);
  s.push(['p', rect(mast - H * 0.035, t, H * 0.07, H * top)], on(rect(mast - H * 0.1, t * 0.6, H * 0.2, H * 0.06, 3), 'dark'), blade(W - D, 0));
  if (style === 'gunship') {
    s.push(inlay(poly([[mast + H * 0.36, H * 0.38], [mast + H * 0.58, H * 0.42], [mast + H * 0.62, H * 0.56], [mast + H * 0.36, H * 0.54]]), 'glass'), inlay(poly([[mast + H * 0.66, H * 0.47], [mast + H * 0.82, H * 0.57], [mast + H * 0.66, H * 0.58]]), 'glass'), ['p', rect(mast - H * 0.1, H * 0.62, H * 0.5, H * 0.1, H * 0.04)], on(rect(nose - H * 0.5, H * 0.84, H * 0.5, H * 0.035), 'dark'), on(rect(nose - H * 0.52, H * 0.78, H * 0.08, H * 0.1), 'dark'));
  } else {
    s.push(inlay(poly([[nose - H * 0.42, H * (top + 0.13)], [nose - H * 0.3, H * (top + 0.15)], [nose - H * 0.08, H * (top + 0.36)], [nose - H * 0.42, H * (top + 0.36)]]), 'glass'));
    if (style !== 'skids') s.push(...range(Math.max(2, Math.round(cab / H / 0.42) - 1)).map((i): Shape => inlay(rect(nose - H * (0.72 + i * 0.3), H * (top + 0.15), H * 0.2, H * 0.17, 5), 'glass')), inlay(rect(rt, H * (low - 0.2), W, H * 0.05), 'stripe'));
  }
  if (style === 'skids') {
    s.push(on(rect(x - H * 0.02, H * 0.965, cab * 0.98, H * 0.035, H * 0.017), 'metal'), ['s', line(x + cab * 0.3, H * 0.82, x + cab * 0.2, H * 0.97), H * 0.03, 1, 'metal'], ['s', line(x + cab * 0.68, H * 0.82, x + cab * 0.74, H * 0.97), H * 0.03, 1, 'metal']);
  } else {
    const r = H * 0.09;
    const front = style === 'gunship' ? mast + H * 0.3 : nose - H * 0.45;
    s.push(on(rect(front - r * 0.3, H * 0.74, r * 0.6, H * 0.2), 'metal'), on(circle(front, H - r, r), 'tyre'));
    if (style === 'gunship') s.push(['s', line(rt * 1.9, H - r, rt * 2.2, H * 0.45), H * 0.03, 1, 'metal'], on(circle(rt * 1.9, H - r * 0.7, r * 0.7), 'tyre'));
    else s.push(on(rect(x + cab * 0.3 - r * 0.3, H * 0.74, r * 0.6, H * 0.2), 'metal'), on(circle(x + cab * 0.3, H - r, r), 'tyre'));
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
  for (const d of [-1, 1]) for (const q of posts) s.push(['s', line(c + d * least * q, t, c + d * least * q, bottom), post, 1, 'strut']);
  if (style === 'flyer') {
    for (const d of [-1, 1]) {
      s.push(['s', line(c + d * least * 0.11, t, c + d * least * 0.25, bottom), 2.5, 1, 'metal'], ['s', line(c + d * least * 0.25, t, c + d * least * 0.11, bottom), 2.5, 1, 'metal']);
      s.push(on(ellipse(c + d * 1.52 * k, bottom * 0.5, 0.1 * k, 1.3 * k, d * 37), 'prop'), on(circle(c + d * 1.52 * k, bottom * 0.5, 0.12 * k), 'metal'), ['s', line(c + d * 0.95 * k, bottom, c + d * 1.1 * k, H), 6, 1, 'strut'], on(rect(c + d * 1.1 * k - 0.35 * k, H - 6, 0.7 * k, 6), 'strut'));
    }
    s.push(on(rect(c + 0.18 * k, bottom - 0.5 * k, 0.7 * k, 0.5 * k, 4), 'metal'), on(rect(c - 0.62 * k, bottom - 0.16 * k, 0.42 * k, 0.16 * k, 6), 'dark'), on(circle(c - 0.42 * k, bottom - 0.3 * k, 0.16 * k), 'skin'));
  } else {
    const m = (y(last) + (last > 1 ? y(1) : t)) / 2 + 0.05 * k;
    const r = 0.52 * k;
    for (const d of [-1, 1]) s.push(['s', line(c + d * r * 0.55, t, c + d * r * 0.7, m), post, 1, 'strut'], ['s', line(c + d * r * 0.6, m + r * 0.7, c + d * 0.86 * k, H - 0.36 * k), post * 1.3, 1, 'strut'], ['k', rect(c + d * 0.86 * k - 0.09 * k, H - 0.72 * k, 0.18 * k, 0.72 * k, 0.08 * k), 5], on(rect(c + d * 0.86 * k - 0.09 * k, H - 0.72 * k, 0.18 * k, 0.72 * k, 0.08 * k), 'tyre'));
    s.push(['s', line(c - 0.86 * k, H - 0.36 * k, c + 0.86 * k, H - 0.36 * k), post, 1, 'metal'], ['k', circle(c, m, r), 6], ['p', circle(c, m, r)], inlay(circle(c, m, r * 0.66), 'dark'), ...range(9).map((i): Shape => ['k', line(c, m, c + r * 0.6 * Math.cos(i * 0.698), m + r * 0.6 * Math.sin(i * 0.698)), r * 0.12, 'metal']), ['k', ellipse(c, m, 0.13 * k, 1.28 * k, 62), 8], on(ellipse(c, m, 0.12 * k, 1.26 * k, 62), 'prop'), on(circle(c, m, 0.16 * k), 'metal'));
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
    s.push(['p', rect(x0 + L * 0.62, 0, L * 0.16, H * 0.14)], inlay(rect(x0 + L * 0.65, H * 0.04, L * 0.04, H * 0.04), 'dark'), ['k', poly([[x0 + L * 0.36, H * 0.34], [x0 + L * 0.6, H * 0.34], [x0 + L * 0.66, H * 0.44], [x0 + L * 0.66, H * 0.68], [x0 + L * 0.36, H * 0.68]]), 6], ['k', rect(x0 + L * 0.6, H * 0.465, L * 0.24, H * 0.115), 8], on(rect(x0 + L * 0.6, H * 0.485, L * 0.23, H * 0.075), 'metal'));
    const q = H * 0.19 + 4.5;
    s.push(['s', line(x0 + L * 0.05, H * 0.64, q, H * 0.76), 9], ['s', circle(q, H - q, H * 0.19), 9], ['s', line(q, H - q - H * 0.19, q, H - 4.5), 4], ['s', line(4.5, H - q, 2 * q - 4.5, H - q), 4]);
    return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1] } };
  }
  const L = hull * k;
  const track = style === 'modern' ? 0.6 : 0.52;
  const r = (H * (1 - track)) / 2;
  s.push(on(`M${r * 0.9} ${H}Q${-r * 0.1} ${H * (track + 0.16)} ${r * 0.7} ${H * track}H${L - r * 0.8}Q${L + r * 0.05} ${H * (track + 0.1)} ${L - r * 1.3} ${H}z`, 'track'));
  const w = Math.min(r * 0.72, (L * 0.8) / wheels / 2.15);
  range(wheels).forEach((i) => s.push(inlay(circle(L * (0.13 + (0.72 * i) / (wheels - 1)), H - w - H * 0.035, w), 'roadwheel'), ['k', circle(L * (0.13 + (0.72 * i) / (wheels - 1)), H - w - H * 0.035, w), 5], ['k', circle(L * (0.13 + (0.72 * i) / (wheels - 1)), H - w - H * 0.035, w * 0.3), 4]));
  s.push(['k', circle(L * 0.035 + r * 0.5, H * (track + 0.13), r * 0.42), 4], ['k', circle(L * 0.965 - r * 0.6, H * (track + 0.12), r * 0.38), 4]);
  if (style === 'modern') {
    s.push(['p', poly([[0, H * 0.42], [L * 0.6, H * 0.42], [L * 0.8, H * 0.46], [L * 0.99, H * 0.56], [L * 0.985, H * 0.62], [L * 0.02, H * 0.62]])], ['k', line(0, H * 0.615, L, H * 0.615), 5]);
    s.push(['p', poly([[L * 0.1, H * 0.12], [L * 0.52, H * 0.1], [L * 0.76, H * 0.25], [L * 0.7, H * 0.4], [L * 0.16, H * 0.4], [L * 0.1, H * 0.34]])], ['p', rect(L * 0.36, 0, L * 0.09, H * 0.12, 4)], ['p', rect(L * 0.72, H * 0.215, W - L * 0.72, H * 0.075)], ['p', rect(L * 0.72 + (W - L * 0.72) * 0.42, H * 0.2, (W - L * 0.72) * 0.16, H * 0.105, 3)], ['k', line(L * 0.24, H * 0.1, L * 0.24, H * 0.4), 4]);
  } else {
    s.push(['p', poly([[0, H * 0.34], [L * 0.74, H * 0.34], [L * 0.8, H * 0.38], [L * 0.99, H * 0.5], [L * 0.94, H * 0.56], [L * 0.02, H * 0.56]])], ['k', line(0, H * 0.525, L, H * 0.525), 5]);
    s.push(['p', poly([[L * 0.27, H * 0.1], [L * 0.58, H * 0.1], [L * 0.66, H * 0.17], [L * 0.66, H * 0.32], [L * 0.27, H * 0.32]])], ['p', rect(L * 0.34, 0, L * 0.1, H * 0.12, 3)], ['p', rect(L * 0.64, H * 0.185, W - L * 0.64, H * 0.06)], ['p', rect(W - H * 0.13, H * 0.165, H * 0.13, H * 0.1, 3)]);
  }
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], height: ['y', 0, 1] } };
};
