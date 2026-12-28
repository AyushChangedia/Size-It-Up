import { circle, ellipse, line, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
/** A piece made of something else, such as "glass" or "roof" (see TONES in look.ts): on top of everything, or only where the drawing is. */
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];

/**
 * High-rise in true proportions. `w`/`h` in metres; `set` lists setbacks as
 * [height fraction where it starts, width fraction]; `spire` is a fraction of h.
 */
export const tower = ({ w = 50, h = 300, set = [], crown = 'flat', spire = 0, style = 'grid' }: P): Art => {
  const H = 1000;
  const W = Math.max(40, (w / h) * H);
  const roof = H * spire;
  const bodyH = H - roof;
  const steps: [number, number][] = [[0, 1], ...(set as [number, number][])];
  const s: Shape[] = [];
  const at = (f: number) => H - f * bodyH;
  steps.forEach(([f, q], i) => {
    const top = i + 1 < steps.length ? steps[i + 1][0] : 1;
    const x = (W * (1 - q)) / 2;
    const y0 = at(f);
    const y1 = at(top);
    if (i + 1 === steps.length && crown === 'slope') s.push(['p', poly([[x, y0], [x, y1 + W * q * 0.35], [x + W * q, y1], [x + W * q, y0]])]);
    else if (i + 1 === steps.length && crown === 'point') s.push(['p', poly([[x, y0], [x, y1 + W * q * 0.7], [W / 2, y1], [x + W * q, y1 + W * q * 0.7], [x + W * q, y0]])]);
    else if (i + 1 === steps.length && crown === 'round') s.push(['p', `M${x} ${y0}V${y1 + W * q * 0.4}Q${x} ${y1} ${W / 2} ${y1}Q${x + W * q} ${y1} ${x + W * q} ${y1 + W * q * 0.4}V${y0}z`]);
    else if (i + 1 === steps.length && crown === 'taper') s.push(['p', poly([[x, y0], [x + W * q * 0.18, y1], [x + W * q * 0.82, y1], [x + W * q, y0]])]);
    else s.push(['p', rect(x, y1, W * q, y0 - y1)]);
    const cols = Math.max(2, Math.round((W * q) / 26));
    const margin = crown === 'flat' || i + 1 < steps.length ? 10 : W * q * 0.7;
    if (style === 'grid' || style === 'v') range(cols - 1).forEach((c) => s.push(['k', line(x + ((c + 1) * W * q) / cols, y1 + margin, x + ((c + 1) * W * q) / cols, y0 - 8), 3.5]));
    if (style === 'grid' || style === 'h') range(Math.floor((y0 - y1 - margin) / 46)).forEach((r) => s.push(['k', line(x + 6, y1 + margin + (r + 0.5) * 46, x + W * q - 6, y1 + margin + (r + 0.5) * 46), 3.5]));
    if (style === 'x') range(Math.max(1, Math.round((y0 - y1) / (W * q)))).forEach((r, _, a) => { const q0 = y1 + (r * (y0 - y1)) / a.length; const q1 = y1 + ((r + 1) * (y0 - y1)) / a.length; s.push(['k', `${line(x, q0, x + W * q, q1)}${line(x + W * q, q0, x, q1)}`, 7]); });
  });
  if (spire) s.push(on(poly([[W / 2 - Math.max(3, W * 0.05), roof + 2], [W / 2 - 1.5, 0], [W / 2 + 1.5, 0], [W / 2 + Math.max(3, W * 0.05), roof + 2]]), 'aerial'));
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/** Lattice or tubular mast with guy wires, chimneys, silos, lighthouses, turbines. */
export const mast = ({ style = 'guyed', w = 10, h = 300, rotor = 0, swept = false, base = 20, shaft = 8, roof = 0.7, pods = [], legs = 'lattice', deck = 0.8 }: P): Art => {
  const H = 1000;
  const s: Shape[] = [];
  if (style === 'guyed') {
    const W = 640;
    s.push(['s', line(W / 2, 4.5, W / 2, H - 4.5), 9]);
    for (const [y, x] of [[0.1, 0], [0.4, 0.1], [0.7, 0.24]]) s.push(['s', `M${W * x} ${H}L${W / 2} ${H * y}L${W * (1 - x)} ${H}`, 3, 0.7]);
    range(40).forEach((i) => s.push(['k', line(W / 2 - 5, i * 25, W / 2 + 5, i * 25 + 14), 2]));
    return { w: W, h: H, s, m: ['y', 0, 1] };
  }
  if (style === 'turbine') {
    const R = (rotor / 2 / h) * H;
    const W = swept ? R * 2 : R * 1.78;
    const hub = R;
    if (swept) s.push(['p', circle(W / 2, hub, R), '', 0.12], ['s', circle(W / 2, hub, R - 4), 8, 0.55]);
    s.push(['p', poly([[W / 2 - 13, H], [W / 2 - 7, hub], [W / 2 + 7, hub], [W / 2 + 13, H]])]);
    for (const a of [-90, 30, 150]) { const t = (a * Math.PI) / 180; const u: Pt = [Math.cos(t), Math.sin(t)]; const v: Pt = [-u[1], u[0]]; const p = (l: number, o: number): Pt => [W / 2 + u[0] * l * R + v[0] * o * R, hub + u[1] * l * R + v[1] * o * R]; s.push(['p', poly([p(0, -0.018), p(0.2, -0.045), p(1, -0.006), p(1, 0.006), p(0.2, 0.03), p(0, 0.018)])]); }
    s.push(['p', circle(W / 2, hub, 15)]);
    return { w: W, h: H, s, m: ['y', 0, 1], ms: { diameter: ['x', 0, 1] } };
  }
  if (style === 'tv') {
    // Television towers: a tapering concrete shaft up to `roof`, a thin aerial above it, and pods given as [centre height, diameter, depth] in metres.
    const k = H / h;
    const list = pods as number[][];
    const W = Math.max(base, ...list.map((q) => q[1])) * k;
    const c = W / 2;
    const y = (m: number) => H - m * k;
    s.push(['p', `M${c - (base * k) / 2} ${H}Q${c - (shaft * k) / 2} ${y(h * 0.09)} ${c - (shaft * k) / 2} ${y(h * 0.2)}L${c - shaft * k * 0.32} ${y(roof)}H${c + shaft * k * 0.32}L${c + (shaft * k) / 2} ${y(h * 0.2)}Q${c + (shaft * k) / 2} ${y(h * 0.09)} ${c + (base * k) / 2} ${H}z`]);
    s.push(on(poly([[c - 5, y(roof)], [c - 2.2, 0], [c + 2.2, 0], [c + 5, y(roof)]]), 'aerial'), on(rect(c - 8, y(roof + (h - roof) * 0.36), 16, (h - roof) * 0.36 * k), 'aerial'));
    for (const [at, d, t] of list) {
      if (Math.abs(d - t) < d * 0.12) s.push(['k', circle(c, y(at), (d / 2) * k + 3), 6], on(circle(c, y(at), (d / 2) * k), 'pod'), ['k', line(c - (d / 2) * k, y(at), c + (d / 2) * k, y(at)), 5, 'glass'], ['k', line(c - d * 0.47 * k, y(at) - d * 0.13 * k, c + d * 0.47 * k, y(at) - d * 0.13 * k), 4, 'glass']);
      else {
        const [a, b] = [(d / 2) * k, (t / 2) * k];
        s.push(on(poly([[c - a * 0.42, y(at) + b], [c - a, y(at) + b * 0.1], [c - a, y(at) - b * 0.42], [c - a * 0.62, y(at) - b], [c + a * 0.62, y(at) - b], [c + a, y(at) - b * 0.42], [c + a, y(at) + b * 0.1], [c + a * 0.42, y(at) + b]]), 'pod'), ['k', line(c - a, y(at) - b * 0.12, c + a, y(at) - b * 0.12), Math.max(4, b * 0.3), 'glass']);
      }
    }
    return { w: W, h: H, s, m: ['y', 0, 1] };
  }
  if (style === 'rig') {
    // Offshore platforms, seabed to flare tip. `w` is the deck's width, `deck` its height as a share of the total.
    const W = (w / h) * H;
    const D = H * (1 - deck);
    const T = Math.min(H * 0.05, D * 0.45);
    if (legs === 'concrete') {
      s.push(['p', rect(W * 0.02, H * 0.9, W * 0.96, H * 0.1, W * 0.05)]);
      for (const x of [0.2, 0.5, 0.8]) s.push(['p', poly([[W * (x - 0.05), D], [W * (x + 0.05), D], [W * (x + 0.045), H * 0.5], [W * (x + 0.1), H * 0.92], [W * (x - 0.1), H * 0.92], [W * (x - 0.045), H * 0.5]])]);
    } else {
      const foot = H - 3.5;
      s.push(['s', `M${W * 0.2} ${D}V${foot}M${W * 0.8} ${D}V${foot}M${W * 0.5} ${D}V${foot}`, 7]);
      const n = 11;
      range(n).forEach((i) => { const a = D + ((foot - D) * i) / n; const b = D + ((foot - D) * (i + 1)) / n; s.push(['s', `M${W * 0.2} ${a}L${W * 0.8} ${b}M${W * 0.8} ${a}L${W * 0.2} ${b}M${W * 0.2} ${b}H${W * 0.8}`, 3.4]); });
    }
    s.push(on(rect(0, D - T, W, T), 'deck'), on(rect(W * 0.08, D - T * 1.8, W * 0.36, T * 0.85), 'cabin'), on(rect(W * 0.5, D - T * 1.5, W * 0.4, T * 0.55), 'cabin'));
    s.push(['s', `M${W * 0.52} ${D - T * 1.5}L${W * 0.62} ${D * 0.32}H${W * 0.66}L${W * 0.76} ${D - T * 1.5}M${W * 0.55} ${D * 0.7}H${W * 0.73}M${W * 0.58} ${D * 0.5}H${W * 0.7}`, 4, 1, 'red'], ['s', `M${W * 0.12} ${D - T * 1.8}L${W * 0.05} 3`, 6, 1, 'red']);
    return { w: W, h: H, s, m: ['y', 0, 1] };
  }
  const W = Math.max(26, (w / h) * H);
  if (style === 'chimney') s.push(['p', poly([[W * 0.22, 0], [W * 0.78, 0], [W, H], [0, H]])], ...[0.06, 0.16, 0.26].map((y): Shape => ['c', poly([[W * (0.2 - y * 0.2), H * y], [W * (0.8 + y * 0.2), H * y], [W * (0.81 + y * 0.2), H * (y + 0.05)], [W * (0.19 - y * 0.2), H * (y + 0.05)]]), 1, 'red']));
  else if (style === 'cooling') { const q = W; s.push(['p', `M${q * 0.17} 0H${q * 0.83}C${q * 0.72} 260 ${q * 0.76} 380 ${q} ${H}H0C${q * 0.24} 380 ${q * 0.28} 260 ${q * 0.17} 0z`], ...range(9).map((i): Shape => ['k', line(q * (0.06 + i * 0.11), H * 0.93, q * (0.1 + i * 0.1), H), 6])); }
  else if (style === 'lattice') { s.push(['s', `M${W * 0.03} ${H - 6.5}L${W * 0.46} 6.5M${W * 0.97} ${H - 6.5}L${W * 0.54} 6.5`, 13]); range(9).forEach((i) => { const a = i / 9; const b = (i + 1) / 9; const x = (f: number) => W * (0.03 + 0.43 * f); s.push(['s', `M${x(a)} ${H * (1 - a)}L${W - x(b)} ${H * (1 - b)}M${W - x(a)} ${H * (1 - a)}L${x(b)} ${H * (1 - b)}`, 6]); }); }
  else if (style === 'flagpole') s.push(['p', rect(0, 0, W * 0.07, H)], on(`M${W * 0.07} ${H * 0.02}Q${W * 0.3} ${H * 0.02 - W * 0.03} ${W * 0.55} ${H * 0.02 + W * 0.02}T${W} ${H * 0.02}V${H * 0.02 + W * 0.6}Q${W * 0.8} ${H * 0.02 + W * 0.64} ${W * 0.55} ${H * 0.02 + W * 0.61}T${W * 0.07} ${H * 0.02 + W * 0.6}z`, 'flag'));
  else if (style === 'column') s.push(['p', poly([[W * 0.3, H * 0.2], [W * 0.7, H * 0.2], [W * 0.72, H * 0.86], [W * 0.28, H * 0.86]])], ['p', rect(W * 0.12, H * 0.165, W * 0.76, H * 0.035)], ['p', rect(W * 0.04, H * 0.86, W * 0.92, H * 0.14)], on(smooth([[W * 0.42, H * 0.165], [W * 0.4, H * 0.08], [W * 0.46, H * 0.045], [W * 0.46, H * 0.01], [W * 0.54, H * 0.01], [W * 0.54, H * 0.045], [W * 0.62, H * 0.08], [W * 0.58, H * 0.165]]), 'statue'));
  else if (style === 'minaret') s.push(['p', poly([[W * 0.28, H * 0.12], [W * 0.72, H * 0.12], [W * 0.86, H], [W * 0.14, H]])], on(`M${W * 0.26} ${H * 0.12}Q${W * 0.28} ${H * 0.05} ${W / 2} ${H * 0.03}Q${W * 0.72} ${H * 0.05} ${W * 0.74} ${H * 0.12}z`, 'dome'), on(rect(W * 0.48, 0, W * 0.04, H * 0.04), 'gold'), ...[0.2, 0.46, 0.72].map((y): Shape => ['p', poly([[W * 0.06, H * y], [W * 0.94, H * y], [W * 0.82, H * (y + 0.03)], [W * 0.18, H * (y + 0.03)]])]));
  else if (style === 'pagoda') range(5).forEach((i) => { const y = H * (0.18 + i * 0.165); const q = 0.52 + i * 0.09; s.push(['p', rect(W * (0.5 - q / 3.4), y + H * 0.045, (W * q) / 1.7, H * (i === 4 ? 0.115 : 0.13))], on(`M${W * (0.5 - q / 2)} ${y + H * 0.05}Q${W * (0.5 - q / 4)} ${y + H * 0.035} ${W * (0.5 - q / 5)} ${y}H${W * (0.5 + q / 5)}Q${W * (0.5 + q / 4)} ${y + H * 0.035} ${W * (0.5 + q / 2)} ${y + H * 0.05}z`, 'roof')); });
  else s.push(['p', rect(0, 0, W, H)]);
  if (style === 'pagoda') s.push(on(rect(W * 0.485, 0, W * 0.03, H * 0.2), 'bronze'));
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/**
 * Crossings so long that their true height would vanish: a road on piers, drawn for its length only.
 * `tunnel` is a stretch that dives under the sea between two islands, `head` a building at the end.
 */
export const causeway = ({ piers = 40, tunnel, head }: P): Art => {
  const H = 26;
  const s: Shape[] = [];
  const [a, b] = ((tunnel as number[] | undefined) ?? [1, 1]).map((v) => v * 1000);
  s.push(['p', rect(0, 8, a, 7)]);
  if (tunnel) s.push(['p', rect(b, 8, 1000 - b, 7)], ['p', poly([[a - 16, 8], [a + 10, 8], [a + 18, H], [a - 22, H]])], ['p', poly([[b - 10, 8], [b + 16, 8], [b + 22, H], [b - 18, H]])], ['s', `M${a + 8} 16Q${(a + b) / 2} 28 ${b - 8} 16`, 3, 0.55]);
  range(piers + 1).forEach((i) => { const x = (i * 995) / piers; if (!tunnel || x < a - 24 || x > b + 24) s.push(['p', rect(x, 8, 5, H - 8)]); });
  if (head) s.push(['p', rect(944, 1.5, 50, 8)], on(poly([[940, 3], [998, 3], [986, 0], [952, 0]]), 'roof'));
  return { w: 1000, h: H, s, m: ['x', 0, 1] };
};

/** Pyramids: true or stepped, metres. */
export const pyramid = ({ base = 230.3, h = 146.6, steps = 0, top = 0, temple = 0 }: P): Art => {
  const k = 1000 / Math.max(base, h + temple);
  const W = base * k;
  const T = temple * k;
  const H = h * k + T;
  const s: Shape[] = [];
  if (steps) {
    range(steps).forEach((i) => { const q = 1 - (i * (1 - top)) / steps; const y = T + (H - T) * (1 - (i + 1) / steps); s.push(['p', rect((W * (1 - q)) / 2, y, W * q, (H - T) / steps + 0.6)], ['k', line((W * (1 - q)) / 2, y, (W * (1 + q)) / 2, y), 3]); });
    s.push(['k', `${line(W * 0.44, T, W * 0.4, H)}${line(W * 0.56, T, W * 0.6, H)}`, 4]);
  } else s.push(['p', poly([[W * (0.5 - top / 2), T], [W * (0.5 + top / 2), T], [W, H], [0, H]])], ['c', poly([[W * (0.5 + top / 2), T], [W, H], [W * 0.68, H]]), 0.35]);
  if (T) s.push(['p', rect(W * (0.5 - top * 0.36), 0, W * top * 0.72, T + 1)], inlay(rect(W * 0.5 - W * top * 0.08, T * 0.4, W * top * 0.16, T * 0.6), 'dark'));
  return { w: W, h: H, s, ms: { height: ['y', 0, 1], width: ['x', 0, 1], length: ['x', 0, 1] } };
};

/** Dams and walls seen from downstream, metres. */
export const dam = ({ len = 379, h = 221, style = 'arch' }: P): Art => {
  const W = 1000;
  const H = Math.max(40, (h / len) * W);
  const s: Shape[] = [];
  if (style === 'arch') s.push(['p', `M0 0H${W}L${W * 0.86} ${H * 0.45}Q${W * 0.7} ${H} ${W * 0.5} ${H}Q${W * 0.3} ${H} ${W * 0.14} ${H * 0.45}z`], ['k', `M0 ${H * 0.05}H${W}`, 6], ...range(4).map((i): Shape => ['k', `M${W * (0.25 + i * 0.165)} ${H * 0.08}V${H * 0.8}`, 4]));
  // Rock-fill dams are hills of stone across a valley, with roads zigzagging up the slope.
  else if (style === 'rockfill') s.push(['p', poly([[0, 0], [W, 0], [W * 0.93, H * 0.34], [W * 0.8, H * 0.72], [W * 0.68, H], [W * 0.36, H], [W * 0.22, H * 0.7], [W * 0.08, H * 0.32]])], ...(H < 200 ? [] : [['k', `M${W * 0.05} ${H * 0.07}H${W * 0.95}`, 5], ['k', `M${W * 0.08} ${H * 0.31}L${W * 0.86} ${H * 0.4}L${W * 0.2} ${H * 0.62}L${W * 0.76} ${H * 0.74}L${W * 0.38} ${H * 0.9}`, 7]] as Shape[]));
  else s.push(['p', poly([[0, 0], [W, 0], [W * 0.9, H], [W * 0.1, H]])], ['k', line(0, H * 0.1, W, H * 0.1), 5], ...range(12).map((i): Shape => ['c', rect(W * (0.32 + i * 0.03), H * 0.2, W * 0.015, H * 0.55), 1, 'water']));
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], width: ['x', 0, 1], height: ['y', 0, 1] } };
};

/**
 * What covers a mountain, given its skyline from the left foot to the right one: woods up to a ragged line (`green`),
 * snow that runs down the gullies (`snow`, both as shares of the height), and spurs whose far side lies in the shade.
 */
const massif = (sky: Pt[], W: number, H: number, r: () => number, { green = 0, snow = 0, spurs = 7, main = 0.56 }): Shape[] => {
  const cross = (pts: Pt[], y: number): number => { for (let i = 1; i < pts.length; i++) { const [[a, b], [c, d]] = [pts[i - 1], pts[i]]; if ((b - y) * (d - y) <= 0 && b !== d) return a + ((c - a) * (y - b)) / (d - b); } return pts[0][0]; };
  const back = [...sky].reverse();
  /** the point at height h (0 to 1), q of the way from the left edge to the right one */
  const at = (q: number, h: number): Pt => { const y = H * (1 - Math.max(0, Math.min(1, h))); const a = cross(sky, y); return [a + (cross(back, y) - a) * q, y]; };
  const wave = range(6).map(() => r() * 6.283);
  const swell = (q: number, k = 0) => 0.6 * Math.sin(q * 11 + wave[k]) + 0.4 * Math.sin(q * 27 + wave[k + 1]);
  const s: Shape[] = [];
  if (green) {
    // Three layers, so that the wood thins out; a few clumps of trees stand higher up
    for (const [up, alpha] of [[0.05, 0.4], [0.025, 0.6], [0, 1]]) s.push(inlay(poly([...range(61).map((i): Pt => at(i / 60, green + up + 0.028 * swell(i / 60) + 0.022 * (r() - 0.5))), [W, H], [0, H]]), 'woods', alpha));
    s.push(inlay(range(34).map(() => { const q = r(); const [x, y] = at(q, green + 0.05 + 0.028 * swell(q) + 0.09 * r() ** 2); return ellipse(x, y, 5 + r() * 9, 3.5 + r() * 5); }).join(''), 'woods', 0.8));
  }
  if (snow) {
    const n = 13;
    const line = 1 - snow;
    // Two layers: a thin veil that reaches further down, and the thick snow above it
    for (const [down, alpha] of [[0.16, 0.45], [0, 1]]) s.push(inlay(poly([[-9, -9], [W + 9, -9], ...range(2 * n + 1).map((i): Pt => { const q = 1 - i / (2 * n); return at(Math.max(0, Math.min(1, q + (r() - 0.5) * 0.045)), line + snow * (0.14 * swell(q, 2) - down + (i % 2 ? -0.06 - 0.36 * r() ** 1.6 : 0.08 + 0.2 * r()))); })]), 'cap', alpha));
    // Drifts that lie on in the gullies below, and bare rock too steep to hold snow
    const sliver = (h: number, long: number, wide: number): string => { const q = 0.06 + r() * 0.88; const d = wide * (0.5 + r()); return poly([at(q, h + long), at(q + d, h + long * 0.45), at(q + d * 0.5, h), at(q - d * 0.8, h + long * (0.2 + 0.3 * r()))]); };
    range(18).forEach(() => s.push(inlay(sliver(line - snow * (0.1 + 0.55 * r()), snow * (0.1 + 0.2 * r()), 0.011), 'cap', 0.85)));
    range(Math.round(34 * snow)).forEach(() => s.push(inlay(sliver(line + snow * (0.02 + 0.66 * r()), snow * (0.06 + 0.13 * r()), 0.017), 'crag', 0.6)));
  }
  // The side away from the light, then the spurs that run down from the crest
  const run = (q: number, from: number, to: number, jag: number): Pt[] => { const m = 9; let x = q; return range(m + 1).map((i): Pt => { x += (r() - 0.5) * jag; return at(Math.max(0.02, Math.min(0.98, x)), from + ((to - from) * i) / m); }); };
  const crest = run(main, 1, 0, 0.09);
  s.push(['c', poly([...crest, [W + 9, H + 9], [W + 9, -9]]), 0.26]);
  range(spurs).forEach((i) => {
    const q = (i + 0.35 + 0.5 * r()) / spurs;
    const from = 0.94 - 1.1 * Math.abs(q - 0.5) * r() - 0.24 * r();
    const to = Math.max(0, from - 0.35 - 0.6 * r());
    const line = run(q, from, to, 0.05);
    const wide = 0.05 + 0.07 * r();
    s.push(['c', poly([...line, ...[...line].reverse().map(([x, y], k): Pt => { const t = 1 - k / (line.length - 1); return [x + W * wide * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) * (0.5 + 0.5 * r()), Math.min(H, y + H * 0.02)]; })]), 0.24]);
  });
  return s;
};

/** Skyline of a mountain from side to side: smooth flanks, roughened, with a lower summit on one of them. */
const crags = (W: number, H: number, peak: number, r: () => number, steep = 1.22): Pt[] => {
  const w = range(6).map(() => r() * 6.283);
  const [side, tc, big] = [r() < 0.5 ? 0 : 1, 0.55 + 0.2 * r(), 0.05 + 0.06 * r()];
  const flank = (k: number): Pt[] => range(30).map((i): Pt => {
    const t = i / 30;
    const rough = 0.5 * Math.sin(t * 13 + w[k * 3]) + 0.35 * Math.sin(t * 31 + w[k * 3 + 1]) + 0.9 * (r() - 0.5);
    const y = 1 - t ** steep - Math.sin(Math.PI * t) ** 0.7 * 0.036 * rough - (k === side ? big * Math.exp(-(((t - tc) / 0.07) ** 2)) : 0);
    return [W * (k ? 1 - (1 - peak) * t : peak * t), H * Math.max(0.012 + 0.5 * (1 - t) * 0.1, Math.min(1, y))];
  });
  return [...flank(0), [W * peak, 0], ...flank(1).reverse()];
};

/** The Matterhorn: a four-sided horn whose tip leans over. */
const HORN: Pt[] = [[0, 1], [0.07, 0.93], [0.13, 0.84], [0.2, 0.75], [0.25, 0.63], [0.31, 0.53], [0.34, 0.41], [0.38, 0.31], [0.4, 0.21], [0.43, 0.135], [0.45, 0.07], [0.485, 0.03], [0.52, 0], [0.534, 0.032], [0.536, 0.085], [0.558, 0.15], [0.6, 0.205], [0.612, 0.29], [0.655, 0.38], [0.675, 0.48], [0.73, 0.57], [0.77, 0.68], [0.84, 0.76], [0.9, 0.88], [1, 1]];

/** Mountains and volcanoes. `slope` is height ÷ base width, `green` and `snow` say how far wood and snow reach. */
export const mountain = ({ style = 'peak', slope = 0.6, green = 0, snow = 0, form = '' }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = Math.max(140, slope * W);
  const s: Shape[] = [];
  const all = (sky: Pt[], more: Shape[]): Art => ({ w: W, h: H, s: [['p', poly(sky)], ...more], m: ['y', 0, 1] });
  if (style === 'volcano') {
    // Flanks that grow steeper towards an uneven crater rim
    const c = form === 'broad' ? 0.13 : 0.07;
    const flank = (k: number): Pt[] => range(26).map((i): Pt => { const t = i / 26; const x = t * (0.5 - c); return [W * (k ? 1 - x : x), H * Math.min(1, 1 - (0.36 * t + 0.64 * t ** 2.5) * (k ? 1 : 0.985) + 0.012 * (r() - 0.5) * Math.sin(Math.PI * t))]; });
    const sky: Pt[] = [...flank(0), [W * (0.5 - c), H * 0.015], [W * (0.5 - c * 0.7), H * 0.022], [W * (0.5 - c * 0.35), H * 0.05], [W * (0.5 + c * 0.1), H * 0.043], [W * (0.5 + c * 0.5), H * 0.03], [W * (0.5 + c * 0.85), 0], [W * (0.5 + c), H * 0.004], ...flank(1).reverse()];
    return all(sky, massif(sky, W, H, r, { green, snow, spurs: 11, main: 0.6 }));
  }
  if (style === 'dune') return { w: W, h: H, s: [['p', `M0 ${H}C${W * 0.3} ${H * 0.9} ${W * 0.42} ${H * 0.3} ${W * 0.62} 0C${W * 0.64} ${H * 0.4} ${W * 0.78} ${H * 0.9} ${W} ${H}z`], ['c', `M${W * 0.62} 0C${W * 0.64} ${H * 0.4} ${W * 0.78} ${H * 0.9} ${W} ${H}H${W * 0.52}C${W * 0.66} ${H * 0.7} ${W * 0.56} ${H * 0.4} ${W * 0.62} 0z`, 0.4]], m: ['y', 0, 1] };
  // Bare domes of rock, like the Sugarloaf.
  if (style === 'dome') {
    const sky: Pt[] = ([[0, 1], [0.05, 0.93], [0.1, 0.8], [0.13, 0.6], [0.16, 0.4], [0.2, 0.22], [0.27, 0.09], [0.36, 0.025], [0.47, 0], [0.57, 0.012], [0.66, 0.07], [0.73, 0.19], [0.77, 0.36], [0.8, 0.55], [0.84, 0.76], [0.91, 0.91], [1, 1]] as Pt[]).map(([a, b]): Pt => [W * a, H * b]);
    return { ...all(sky, massif(sky, W, H, r, { green, spurs: 5, main: 0.64 })), s: [['p', `${smooth(sky, false, 0.14)}z`], ...massif(sky, W, H, r, { green, spurs: 5, main: 0.64 })] };
  }
  if (style === 'mesa') {
    const sky: Pt[] = ([[0, 1], [0.05, 0.9], [0.1, 0.74], [0.145, 0.58], [0.165, 0.3], [0.18, 0.1], [0.2, 0.03], [0.27, 0.012], [0.34, 0.02], [0.45, 0.004], [0.56, 0], [0.66, 0.014], [0.76, 0.02], [0.82, 0.05], [0.845, 0.14], [0.86, 0.34], [0.885, 0.6], [0.93, 0.76], [0.97, 0.92], [1, 1]] as Pt[]).map(([a, b]): Pt => [W * a, H * b]);
    return all(sky, [...massif(sky, W, H, r, { green, spurs: 8, main: 0.72 }), ...range(11).map((i): Shape => { const x = 0.2 + i * 0.058 + 0.02 * r(); return ['k', `M${W * x} ${H * (0.05 + 0.05 * r())}L${W * (x + 0.008)} ${H * 0.2}L${W * (x - 0.004)} ${H * (0.32 + 0.16 * r())}`, 3 + r() * 3]; })]);
  }
  // Old, worn-down mountains with broad shoulders.
  if (style === 'round') {
    const sky: Pt[] = ([[0, 1], [0.05, 0.94], [0.12, 0.8], [0.2, 0.66], [0.28, 0.5], [0.35, 0.28], [0.42, 0.1], [0.5, 0.014], [0.55, 0], [0.61, 0.04], [0.67, 0.2], [0.73, 0.33], [0.8, 0.42], [0.87, 0.66], [0.94, 0.88], [1, 1]] as Pt[]).map(([a, b], i): Pt => [W * a, H * Math.max(0, Math.min(1, b + (i % 15 && b ? (r() - 0.5) * 0.03 : 0)))]);
    return { w: W, h: H, s: [['p', `${smooth(sky, false, 0.12)}V${H}H0z`], ...massif(sky, W, H, r, { green, snow, spurs: 8, main: 0.6 })], m: ['y', 0, 1] };
  }
  // A plateau that breaks off in a sheer wall.
  if (style === 'cliff') {
    const wall: Pt[] = [[0.66, 0], [0.672, 0.05], [0.655, 0.17], [0.68, 0.3], [0.668, 0.46], [0.692, 0.6], [0.68, 0.74], [0.71, 0.86], [0.78, 0.93], [0.86, 0.965], [1, 1]];
    return { w: W, h: H, s: [['p', poly([[0, H * 0.05], [W * 0.2, H * 0.035], [W * 0.44, H * 0.012], ...wall.map(([a, b]): Pt => [W * a, H * b]), [0, H]])], ...[0.14, 0.25, 0.37, 0.49, 0.61, 0.73, 0.85].map((y, i): Shape => ['k', `M0 ${H * (y + 0.02)}L${W * 0.3} ${H * (y + (i % 2) * 0.012)}L${W * 0.69} ${H * y}`, 5]), ...range(6).map((i): Shape => ['k', line(W * (0.16 + i * 0.09), H * (0.14 + (i % 3) * 0.12), W * (0.155 + i * 0.09), H * (0.25 + (i % 3) * 0.12)), 4]), ['c', poly([...wall.slice(0, 9), [0.62, 0.96], [0.6, 0.6], [0.6, 0.2]].map(([a, b]): Pt => [W * a, H * b])), 0.24, 'shade']], m: ['y', 0, 1] };
  }
  // A plug of columns standing on a skirt of rubble.
  if (style === 'butte') {
    const side: Pt[] = [[0, 1], [0.09, 0.93], [0.2, 0.84], [0.275, 0.7], [0.3, 0.5], [0.325, 0.25], [0.345, 0.07], [0.39, 0.012]];
    const flutes = range(15).map((i): Shape => { const t = (i + 1) / 16; const x = (a: number, b: number) => W * (a + (b - a) * t); return ['k', `M${x(0.35, 0.655)} ${H * 0.05}Q${x(0.31, 0.69)} ${H * 0.45} ${x(0.27, 0.73)} ${H * (0.7 + (i % 3) * 0.04)}`, 5]; });
    return { w: W, h: H, s: [['p', poly([...side, [0.5, 0], ...side.map(([a, b]): Pt => [1 - a, b]).reverse()].map(([a, b]): Pt => [W * a, H * b]))], ...flutes], m: ['y', 0, 1] };
  }
  const sky = form === 'horn' ? HORN.map(([a, b]): Pt => [W * a, H * b]) : crags(W, H, 0.4 + r() * 0.2, r);
  s.push(['p', poly(sky)], ...massif(sky, W, H, r, { green, snow, spurs: 8, main: form === 'horn' ? 0.52 : 0.58 }));
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

export const waterfall = ({ w = 0.5, drops = 1 }: P, id: string): Art => {
  const r = seeded(id);
  const H = 1000;
  // Falls measured across are drawn at their true width-to-height ratio (up to 20:1); the others show a section.
  const across = w > 8;
  const fall = across ? Math.min(20, w) * H : Math.max(220, Math.min(1600, w * H)) * 0.4;
  const bank = across ? H * 0.6 : fall * 0.75;
  const W = fall + bank * 2;
  const s: Shape[] = [['p', rect(0, 0, bank, H)], ['p', rect(W - bank, 0, bank, H)]];
  const n = Math.max(5, Math.min(80, Math.round(fall / 26)));
  const pen = Math.max(5, fall / n / 2.1);
  s.push(on(rect(bank - 1, pen, fall + 2, H - pen), 'water'));
  range(n).forEach((i) => { const x = bank + ((i + 0.5) * fall) / n; s.push(['s', line(x, pen / 2 + r() * 60, x + (r() - 0.5) * 8, H - pen / 2 - r() * 60), pen, 0.95, 'fall']); });
  range(drops - 1).forEach((i) => { const y = (H * (i + 1)) / drops; s.push(['p', poly([[bank * 0.73, y], [W - bank * 0.73, y], [W - bank * 0.87, y + 26], [bank * 0.87, y + 26]])]); });
  s.push(on(rect(bank * 0.9, H - 36, W - bank * 1.8, 36, 18), 'foam', 0.9));
  return { w: W, h: H, s, m: ['y', 0, 1], ms: { width: ['x', bank / W, 1 - bank / W] } };
};

/** Depth objects: a hole in the ground measured straight down. */
export const depth = ({ style = 'trench', a = 0.7, fill }: P, id: string): Art => {
  const r = seeded(id);
  const H = 1000;
  const W = Math.max(260, a * H);
  const s: Shape[] = [];
  // A slab of rock or ice, cut open: its thickness is measured.
  if (style === 'layer') {
    s.push(['p', rect(0, 0, W, H)], ...range(7).map((i): Shape => { const y = H * (0.12 + i * 0.125); return ['k', `M0 ${y}Q${W * 0.25} ${y + (r() - 0.5) * 60} ${W * 0.5} ${y + (r() - 0.5) * 20}T${W} ${y + (r() - 0.5) * 40}`, 5, 'shade']; }));
    return { w: W, h: H, s, m: ['y', 0, 1] };
  }
  if (style === 'well') {
    if (fill) s.push(on(rect(W * 0.42, 0, W * 0.16, H), fill));
    s.push(['p', rect(0, 0, W * 0.43, H)], ['p', rect(W * 0.57, 0, W * 0.43, H)], ['p', rect(W * 0.43, H * 0.985, W * 0.14, H * 0.015)]);
    range(12).forEach((i) => { const y = H * (0.06 + i * 0.078); s.push(['k', `${line(0, y, W * 0.43, y + (r() - 0.5) * 24)}${line(W * 0.57, y, W, y + (r() - 0.5) * 24)}`, 5]); });
    return { w: W, h: H, s, m: ['y', 0, 1] };
  }
  const left: Pt[] = range(7).map((i) => [W * (0.06 + 0.4 * (i / 6) ** 0.7) + (r() - 0.5) * W * 0.05, (H * 0.97 * i) / 6]);
  const right: Pt[] = range(7).map((i) => [W * (0.94 - 0.4 * (i / 6) ** 0.7) + (r() - 0.5) * W * 0.05, (H * 0.97 * i) / 6]);
  if (style === 'canyon') { left.forEach((p, i) => { p[0] = W * (0.2 + 0.18 * (i / 6)) + (i % 2) * W * 0.03; }); right.forEach((p, i) => { p[0] = W * (0.8 - 0.18 * (i / 6)) - (i % 2) * W * 0.03; }); }
  s.push(['p', poly([[0, 0], ...left, ...[...right].reverse(), [W, 0], [W, H], [0, H]])]);
  if (style === 'trench') s.push(on(poly([...left, ...[...right].reverse()]), 'water', 0.8), ['s', `M${left[0][0]} 3H${right[0][0]}`, 6, 1, 'foam']);
  else s.push(['s', `M${left[6][0]} ${left[6][1] - 4}H${right[6][0]}`, 14, 1, 'water']);
  range(4).forEach((i) => { const y = H * (0.2 + i * 0.2); s.push(['k', `${line(0, y, W * 0.12, y + 14)}${line(W * 0.88, y + 14, W, y)}`, 6]); });
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/** Stadiums and arenas from the side. */
export const stadium = ({ a = 0.25 }: P): Art => {
  const W = 1000;
  const H = a * W;
  return { w: W, h: H, s: [['p', `M0 ${H * 0.2}Q${W / 2} ${-H * 0.14} ${W} ${H * 0.2}L${W * 0.94} ${H}H${W * 0.06}z`], ['k', `M${W * 0.02} ${H * 0.36}Q${W / 2} ${H * 0.08} ${W * 0.98} ${H * 0.36}`, 8], ...range(21).map((i): Shape => ['k', line(W * (0.08 + i * 0.042), H * 0.42, W * (0.1 + i * 0.04), H * 0.94), 5]), ['k', `M${W * 0.05} ${H * 0.6}Q${W / 2} ${H * 0.4} ${W * 0.95} ${H * 0.6}M${W * 0.06} ${H * 0.8}Q${W / 2} ${H * 0.64} ${W * 0.94} ${H * 0.8}`, H * 0.09, 'glass']], ms: { width: ['x', 0, 1], length: ['x', 0, 1], height: ['y', 0, 1] } };
};

/** Dome, geodesic or plain. */
export const dome = ({ a = 0.5, style = 'plain' }: P): Art => {
  const W = 1000;
  const H = a * W;
  const s: Shape[] = [['p', `M0 ${H}A${W / 2} ${H} 0 0 1 ${W} ${H}z`]];
  if (style === 'geo') range(5).forEach((i) => { const y = H * (0.2 + i * 0.17); const q = (W / 2) * Math.sqrt(1 - ((H - y) / H) ** 2); s.push(['k', line(W / 2 - q, y, W / 2 + q, y), 5]); range(7).forEach((j) => { const x = W / 2 - q + (2 * q * j) / 7; s.push(['k', poly([[x, y], [x + q / 7, y - H * 0.16], [x + (2 * q) / 7, y]], false), 4]); }); });
  else range(7).forEach((i) => s.push(['k', `M${W / 2} 4Q${W * (0.5 + (i - 3) * 0.13)} ${H * 0.25} ${W * (0.5 + (i - 3) * 0.155)} ${H}`, 5]));
  return { w: W, h: H, s, ms: { diameter: ['x', 0, 1], width: ['x', 0, 1], height: ['y', 0, 1] } };
};

/** Observation wheel. */
export const wheel = ({ d = 120, h = 135 }: P): Art => {
  const H = 1000;
  const R = ((d / 2) / h) * H;
  const W = R * 2;
  const s: Shape[] = [['s', circle(W / 2, R, R - 16), 9], ['s', circle(W / 2, R, R - 42), 5]];
  range(16).forEach((i) => { const t = (i / 16) * Math.PI * 2; s.push(['s', line(W / 2, R, W / 2 + (R - 18) * Math.cos(t), R + (R - 18) * Math.sin(t)), 2.5, 0.8]); });
  range(32).forEach((i) => { const t = (i / 32) * Math.PI * 2; s.push(['p', circle(W / 2 + (R - 11) * Math.cos(t), R + (R - 11) * Math.sin(t), 11), '', 1, 'cabin']); });
  s.push(['s', `M${W * 0.2} ${H - 8}L${W / 2} ${R}L${W * 0.8} ${H - 8}`, 16], ['p', circle(W / 2, R, 20)]);
  return { w: W, h: H, s, ms: { height: ['y', 0, 1], diameter: ['x', 0, 1] } };
};

/** Roller coaster silhouette. */
export const coaster = (): Art => {
  const track = 'M10 992L180 60Q205 4 236 60L330 720Q352 800 392 720L500 330Q530 260 560 330L640 780Q662 830 690 780L760 560Q790 500 822 560L900 930Q912 990 990 990';
  const s: Shape[] = [['s', track, 20]];
  for (const [x, y] of [[90, 500], [140, 260], [205, 40], [262, 230], [295, 460], [440, 540], [475, 420], [530, 285], [590, 480], [615, 640], [735, 640], [790, 530], [850, 690], [875, 810]]) s.unshift(['s', line(x, y, x, 1000), 7, 1, 'post']);
  return { w: 1000, h: 1000, s, m: ['y', 0.02, 1] };
};

/** Tunnels: length only, drawn as a cutaway tube. */
export const tunnel = ({ a = 0.16 }: P): Art => {
  const W = 1000;
  const H = a * W;
  return { w: W, h: H, s: [['p', rect(0, 0, W, H, H * 0.12)], inlay(rect(W * 0.012, H * 0.3, W * 0.976, H * 0.46, H * 0.23), 'dark'), ['s', line(W * 0.03, H * 0.7, W * 0.97, H * 0.7), H * 0.04, 1, 'metal'], ...range(24).map((i): Shape => ['p', circle(W * (0.04 + i * 0.04), H * 0.36, H * 0.03), '', 1, 'light'])], m: ['x', 0, 1] };
};

/** A cone-shaped evergreen, `a` = width ÷ height. Every other tree is drawn by hand in scripts/art/trees.mjs. */
export const conifer = ({ a = 0.4, lit = 0 }: P, id: string): Art => {
  const H = 1000;
  const W = a * H;
  const n = 6;
  const s: Shape[] = [on(rect(W * 0.46, H * 0.86, W * 0.08, H * 0.14), 'trunk')];
  range(n).forEach((i) => {
    const top = (H * 0.9 * i) / (n + 1.4);
    const foot = Math.min(top + (H * 0.9 * 2.1) / (n + 1.1), H * 0.92);
    const q = (0.3 + 0.7 * ((i + 1) / n)) * 0.5;
    s.push(['p', poly([[W / 2, top], [W * (0.5 + q), foot], [W * (0.5 - q), foot]])]);
  });
  // Lights and baubles
  if (lit) {
    const r = seeded(id);
    range(lit).forEach((i) => { const t = 0.1 + 0.8 * Math.sqrt((i + 0.6) / lit); const q = (0.12 + 0.3 * t) * (r() * 2 - 1); s.push(on(circle(W * (0.5 + q), H * t, H * (0.0055 + 0.002 * (i % 3))), ['light', 'red-light', 'light', 'gold', 'blue-light'][i % 5])); });
    s.push(on(poly(range(10).map((i): Pt => { const u = (i / 10) * 6.283 - Math.PI / 2; const q = i % 2 ? 0.45 : 1; return [W / 2 + H * 0.022 * q * Math.cos(u), H * 0.024 + H * 0.022 * q * Math.sin(u)]; })), 'gold'));
  }
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/**
 * Long palaces and halls from the front, metres. `tiers`: [width, height] from the ground
 * up, `bays` windows along the lowest one, `floors` rows per tier, `portico` [width, height] with columns,
 * `ends`: width of the projecting end pavilions, `roof`: 'flat' | 'balustrade' | 'mansard'.
 */
export const palace = ({ tiers = [[108, 20]], h = 24, bays = 25, floors = 3, portico, ends = 0, roof = 'balustrade', flag = false }: P): Art => {
  const list = tiers as number[][];
  const w = Math.max(...list.map((q) => q[0]));
  const k = 1000 / w;
  const H = h * k;
  const s: Shape[] = [];
  let y = H;
  list.forEach(([tw, th], n) => {
    const W = tw * k;
    const T = th * k;
    const x = 500 - W / 2;
    s.push(['p', rect(x, y - T, W, T)]);
    const count = Math.max(3, Math.round((bays * tw) / w));
    const step = W / count;
    const rows = Math.max(1, Math.round((floors * th) / list[0][1]));
    for (let r = 0; r < rows; r++) {
      const cell = (T * 0.86) / rows;
      const top = y - T + T * 0.1 + r * cell;
      for (let i = 0; i < count; i++) {
        const px = x + step * (i + 0.5);
        if (portico && n === 0 && Math.abs(px - 500) < (portico[0] * k) / 2) continue;
        s.push(['c', rect(px - step * 0.2, top + cell * 0.16, step * 0.4, cell * (r === 1 || rows === 1 ? 0.62 : 0.5)), 1, 'glass']);
      }
      s.push(['k', line(x, top + cell * 0.93, x + W, top + cell * 0.93), Math.max(1.2, T * 0.012)]);
    }
    if (ends && n === 0) for (const e of [0, 1000 - ends * k]) s.push(['k', line(e || ends * k, y - T, e || ends * k, y), 3], on(poly([[e - (e ? 2 : 0), y - T], [e + (ends * k) / 2, y - T - T * 0.16], [e + ends * k + (e ? 0 : 2), y - T]]), 'roof'));
    y -= T;
    if (roof === 'mansard') s.push(on(poly([[x + W * 0.005, y + 1], [x + W * 0.012, y - T * 0.16], [x + W * 0.988, y - T * 0.16], [x + W * 0.995, y + 1]]), 'roof'), ['k', line(x, y, x + W, y), 2]);
    else s.push(['p', rect(x, y - T * 0.035, W, T * 0.05)]);
  });
  if (portico) {
    const [pw, ph, columns = 6] = portico as number[];
    const W = pw * k;
    const P0 = ph * k;
    const x = 500 - W / 2;
    const gable = P0 * 0.22;
    const top = H - P0;
    s.push(['p', rect(x, top + gable, W, P0 - gable)], ['p', poly([[x - W * 0.02, top + gable], [500, top], [x + W * 1.02, top + gable]])], ['k', poly([[x + W * 0.1, top + gable * 0.86], [500, top + gable * 0.26], [x + W * 0.9, top + gable * 0.86]]), 2], ['k', line(x, top + gable * 1.08, x + W, top + gable * 1.08), 2.4]);
    const gap = W / columns;
    for (let i = 0; i < columns - 1; i++) s.push(inlay(rect(x + gap * (i + 0.74), top + gable + P0 * 0.1, gap * 0.52, P0 * 0.56), 'shade'));
    s.push(['k', line(x, top + gable + P0 * 0.69, x + W, top + gable + P0 * 0.69), 2.4]);
  }
  if (flag) s.push(on(rect(499, 0, 2.4, H * 0.3), 'metal'), on(rect(501, 0, H * 0.13, H * 0.08), 'flag'));
  return { w: 1000, h: H, s, ms: { width: ['x', 0, 1], height: ['y', 0, 1], length: ['x', 0, 1] } };
};
