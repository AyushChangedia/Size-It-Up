import { circle, ellipse, fit, line, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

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
    const cols = style === 'blank' ? 0 : Math.max(2, Math.round((W * q) / 26));
    const margin = crown === 'flat' || i + 1 < steps.length ? 10 : W * q * 0.7;
    if (style === 'grid' || style === 'v') range(cols - 1).forEach((c) => s.push(['k', line(x + ((c + 1) * W * q) / cols, y1 + margin, x + ((c + 1) * W * q) / cols, y0 - 8), 3.5]));
    if (style === 'grid' || style === 'h') range(Math.floor((y0 - y1 - margin) / 46)).forEach((r) => s.push(['k', line(x + 6, y1 + margin + (r + 0.5) * 46, x + W * q - 6, y1 + margin + (r + 0.5) * 46), 3.5]));
    if (style === 'x') range(Math.max(1, Math.round((y0 - y1) / (W * q)))).forEach((r, _, a) => { const q0 = y1 + (r * (y0 - y1)) / a.length; const q1 = y1 + ((r + 1) * (y0 - y1)) / a.length; s.push(['k', `${line(x, q0, x + W * q, q1)}${line(x + W * q, q0, x, q1)}`, 7]); });
  });
  if (spire) s.push(['p', poly([[W / 2 - Math.max(3, W * 0.05), roof + 2], [W / 2 - 1.5, 0], [W / 2 + 1.5, 0], [W / 2 + Math.max(3, W * 0.05), roof + 2]])]);
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/** Lattice or tubular mast with guy wires, chimneys, silos, lighthouses, turbines. */
export const mast = ({ style = 'guyed', w = 10, h = 300, rotor = 0, swept = false, base = 20, shaft = 8, roof = 0.7, pods = [], legs = 'lattice', deck = 0.8 }: P): Art => {
  const H = 1000;
  const s: Shape[] = [];
  if (style === 'guyed') {
    const W = 640;
    s.push(['s', line(W / 2, 0, W / 2, H), 9]);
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
    s.push(['p', poly([[c - 5, y(roof)], [c - 2.2, 0], [c + 2.2, 0], [c + 5, y(roof)]])], ['p', rect(c - 8, y(roof + (h - roof) * 0.36), 16, (h - roof) * 0.36 * k)]);
    for (const [at, d, t] of list) {
      if (Math.abs(d - t) < d * 0.12) s.push(['k', circle(c, y(at), (d / 2) * k + 3), 6], ['p', circle(c, y(at), (d / 2) * k)], ['k', line(c - (d / 2) * k, y(at), c + (d / 2) * k, y(at)), 4], ['k', line(c - d * 0.47 * k, y(at) - d * 0.13 * k, c + d * 0.47 * k, y(at) - d * 0.13 * k), 3]);
      else {
        const [a, b] = [(d / 2) * k, (t / 2) * k];
        s.push(['p', poly([[c - a * 0.42, y(at) + b], [c - a, y(at) + b * 0.1], [c - a, y(at) - b * 0.42], [c - a * 0.62, y(at) - b], [c + a * 0.62, y(at) - b], [c + a, y(at) - b * 0.42], [c + a, y(at) + b * 0.1], [c + a * 0.42, y(at) + b]])], ['k', line(c - a, y(at) - b * 0.12, c + a, y(at) - b * 0.12), 4]);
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
    s.push(['p', rect(0, D - T, W, T)], ['p', rect(W * 0.08, D - T * 1.8, W * 0.36, T * 0.75)], ['p', rect(W * 0.5, D - T * 1.5, W * 0.4, T * 0.45)]);
    s.push(['s', `M${W * 0.52} ${D - T * 1.5}L${W * 0.62} ${D * 0.32}H${W * 0.66}L${W * 0.76} ${D - T * 1.5}M${W * 0.55} ${D * 0.7}H${W * 0.73}M${W * 0.58} ${D * 0.5}H${W * 0.7}`, 4], ['s', `M${W * 0.12} ${D - T * 1.8}L${W * 0.05} 3`, 6]);
    return { w: W, h: H, s, m: ['y', 0, 1] };
  }
  const W = Math.max(26, (w / h) * H);
  if (style === 'chimney') s.push(['p', poly([[W * 0.22, 0], [W * 0.78, 0], [W, H], [0, H]])], ...[0.06, 0.16, 0.26].map((y): Shape => ['c', poly([[W * (0.2 - y * 0.2), H * y], [W * (0.8 + y * 0.2), H * y], [W * (0.81 + y * 0.2), H * (y + 0.05)], [W * (0.19 - y * 0.2), H * (y + 0.05)]]), 0.75]));
  else if (style === 'cooling') { const q = W; s.push(['p', `M${q * 0.17} 0H${q * 0.83}C${q * 0.72} 260 ${q * 0.76} 380 ${q} ${H}H0C${q * 0.24} 380 ${q * 0.28} 260 ${q * 0.17} 0z`], ...range(9).map((i): Shape => ['k', line(q * (0.06 + i * 0.11), H * 0.93, q * (0.1 + i * 0.1), H), 6])); }
  else if (style === 'lighthouse') s.push(['p', poly([[W * 0.24, H * 0.2], [W * 0.76, H * 0.2], [W * 0.94, H], [W * 0.06, H]])], ['p', rect(W * 0.16, H * 0.165, W * 0.68, H * 0.035)], ['p', rect(W * 0.3, H * 0.075, W * 0.4, H * 0.09)], ['c', rect(W * 0.37, H * 0.095, W * 0.26, H * 0.05), 1], ['p', `M${W * 0.24} ${H * 0.078}Q${W * 0.3} ${H * 0.02} ${W / 2} ${H * 0.018}Q${W * 0.7} ${H * 0.02} ${W * 0.76} ${H * 0.078}z`], ['p', rect(W * 0.485, 0, W * 0.03, H * 0.03)], ...[0.34, 0.6].map((y): Shape => ['c', poly([[W * (0.24 - (y - 0.2) * 0.22), H * y], [W * (0.76 + (y - 0.2) * 0.22), H * y], [W * (0.8 + (y - 0.2) * 0.22), H * (y + 0.13)], [W * (0.2 - (y - 0.2) * 0.22), H * (y + 0.13)]]), 0.8]));
  else if (style === 'lattice') { s.push(['s', `M${W * 0.03} ${H - 6.5}L${W * 0.46} 6.5M${W * 0.97} ${H - 6.5}L${W * 0.54} 6.5`, 13]); range(9).forEach((i) => { const a = i / 9; const b = (i + 1) / 9; const x = (f: number) => W * (0.03 + 0.43 * f); s.push(['s', `M${x(a)} ${H * (1 - a)}L${W - x(b)} ${H * (1 - b)}M${W - x(a)} ${H * (1 - a)}L${x(b)} ${H * (1 - b)}`, 6]); }); }
  else if (style === 'pylon') { s.push(['s', `M${W * 0.2} ${H - 6}L${W * 0.45} 6M${W * 0.8} ${H - 6}L${W * 0.55} 6`, 12]); range(7).forEach((i) => { const a = i / 7; const b = (i + 1) / 7; const x = (f: number) => W * (0.2 + 0.25 * f); s.push(['s', `M${x(a)} ${H * (1 - a)}L${W - x(b)} ${H * (1 - b)}M${W - x(a)} ${H * (1 - a)}L${x(b)} ${H * (1 - b)}`, 6]); }); for (const [y, q] of [[0.12, 0.72], [0.25, 1], [0.38, 0.8]]) s.push(['s', line(W * (0.5 - q / 2), H * y, W * (0.5 + q / 2), H * y), 12], ['s', `${line(W * (0.5 - q / 2) + 6, H * y, W * (0.5 - q / 2) + 6, H * y + 34)}${line(W * (0.5 + q / 2) - 6, H * y, W * (0.5 + q / 2) - 6, H * y + 34)}`, 9]); }
  else if (style === 'flagpole') s.push(['p', rect(0, 0, W * 0.07, H)], ['p', `M${W * 0.07} ${H * 0.02}H${W}V${H * 0.02 + W * 0.6}H${W * 0.07}z`]);
  else if (style === 'obelisk') s.push(['p', poly([[W * 0.5, 0], [W * 0.68, H * 0.06], [W * 0.82, H * 0.94], [W, H * 0.94], [W, H], [0, H], [0, H * 0.94], [W * 0.18, H * 0.94], [W * 0.32, H * 0.06]])]);
  else if (style === 'column') s.push(['p', poly([[W * 0.3, H * 0.2], [W * 0.7, H * 0.2], [W * 0.72, H * 0.86], [W * 0.28, H * 0.86]])], ['p', rect(W * 0.12, H * 0.165, W * 0.76, H * 0.035)], ['p', rect(W * 0.04, H * 0.86, W * 0.92, H * 0.14)], ['p', smooth([[W * 0.42, H * 0.165], [W * 0.4, H * 0.08], [W * 0.46, H * 0.045], [W * 0.46, H * 0.01], [W * 0.54, H * 0.01], [W * 0.54, H * 0.045], [W * 0.62, H * 0.08], [W * 0.58, H * 0.165]])]);
  else if (style === 'silo') s.push(['p', `M0 ${H * 0.12}Q0 0 ${W / 2} 0Q${W} 0 ${W} ${H * 0.12}V${H}H0z`], ...range(8).map((i): Shape => ['k', line(0, H * (0.16 + i * 0.1), W, H * (0.16 + i * 0.1)), 7]));
  else if (style === 'minaret') s.push(['p', poly([[W * 0.28, H * 0.12], [W * 0.72, H * 0.12], [W * 0.86, H], [W * 0.14, H]])], ['p', `M${W * 0.26} ${H * 0.12}Q${W * 0.28} ${H * 0.05} ${W / 2} ${H * 0.03}Q${W * 0.72} ${H * 0.05} ${W * 0.74} ${H * 0.12}z`], ['p', rect(W * 0.48, 0, W * 0.04, H * 0.04)], ...[0.2, 0.46, 0.72].map((y): Shape => ['p', poly([[W * 0.06, H * y], [W * 0.94, H * y], [W * 0.82, H * (y + 0.03)], [W * 0.18, H * (y + 0.03)]])]));
  else if (style === 'pagoda') range(5).forEach((i) => { const y = H * (0.18 + i * 0.165); const q = 0.52 + i * 0.09; s.push(['p', `M${W * (0.5 - q / 2)} ${y + H * 0.05}Q${W * (0.5 - q / 4)} ${y + H * 0.035} ${W * (0.5 - q / 5)} ${y}H${W * (0.5 + q / 5)}Q${W * (0.5 + q / 4)} ${y + H * 0.035} ${W * (0.5 + q / 2)} ${y + H * 0.05}z`], ['p', rect(W * (0.5 - q / 3.4), y + H * 0.045, (W * q) / 1.7, H * (i === 4 ? 0.115 : 0.13))]); });
  else s.push(['p', rect(0, 0, W, H)]);
  if (style === 'pagoda') s.push(['p', rect(W * 0.485, 0, W * 0.03, H * 0.2)]);
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/** Bridges with real spans: `len` total length, `span` main span, `th` tower height above deck, metres. */
export const bridge = ({ style = 'suspension', len = 2737, span = 1280, th = 160, clear = 67, spans = 1 }: P): Art => {
  const k = 1000 / len;
  const T = style === 'viaduct' || style === 'deckarch' ? th * k : Math.max(th * k, 34);
  const C = Math.max(clear * k, 26);
  const deck = Math.max(7, 0.012 * len * k * 0.7);
  const s: Shape[] = [];
  const y = T;
  const H = T + deck + C;
  const S = span * k;
  if (style === 'suspension') {
    const x0 = 500 - S / 2;
    const x1 = 500 + S / 2;
    const q = Math.max(6, S * 0.018);
    for (const x of [x0, x1]) s.push(['p', rect(x - q / 2, 0, q, H)]);
    s.push(['p', rect(0, y, 1000, deck)], ['s', `M0 ${y}Q${x0 * 0.6} ${y * 0.75} ${x0} 2Q500 ${y * 1.95} ${x1} 2Q${1000 - x0 * 0.6} ${y * 0.75} 1000 ${y}`, 4.5]);
    range(29).forEach((i) => { const t = (i + 1) / 30; s.push(['s', line(x0 + S * t, 2 + 4 * (y * 0.975) * t * (1 - t), x0 + S * t, y), 1.6, 0.7]); });
  } else if (style === 'cable') {
    const n = Math.max(1, spans);
    const xs = range(n + 1).map((i) => 500 + (i - n / 2) * S);
    s.push(['p', rect(0, y, 1000, deck)]);
    for (const x of xs) { s.push(['p', poly([[x - 5, H], [x - 3, 0], [x + 3, 0], [x + 5, H]])]); range(7).forEach((i) => { const d = (S / 2) * ((i + 1) / 7.3); s.push(['s', `M${Math.max(0, x - d)} ${y}L${x} ${y * (0.62 - i * 0.09)}L${Math.min(1000, x + d)} ${y}`, 2, 0.85]); }); }
  } else if (style === 'arch') {
    const x0 = 500 - S / 2;
    const top = 4;
    s.push(['p', rect(0, y, 1000, deck)], ['s', `M${x0} ${H - 6.5}Q500 ${top * 2 - H * 0.88} ${x0 + S} ${H - 6.5}`, 13], ['s', `M${x0} ${H - 26}Q500 ${31 - H} ${x0 + S} ${H - 26}`, 5]);
    range(17).forEach((i) => { const t = (i + 1) / 18; const ya = (1 - t) ** 2 * H + 2 * t * (1 - t) * (top * 2 - H * 0.88) + t * t * H; s.push(['s', line(x0 + S * t, ya, x0 + S * t, y), 3, 0.85]); });
    for (const x of [x0 - 9, x0 + S - 9]) s.push(['p', rect(x, y * 0.55, 18, H - y * 0.55)]);
  } else if (style === 'deckarch') {
    const n = Math.max(1, spans);
    s.push(['p', rect(0, 0, 1000, deck)]);
    const HH = deck + C + T;
    range(n).forEach((i) => { const a = 500 + (i - n / 2) * S; const foot = HH - 4.5; s.push(['s', `M${a + 4.5} ${foot}Q${a + S / 2} ${deck * 2 - HH * 0.9} ${a + S - 4.5} ${foot}`, 9]); range(9).forEach((j) => { const t = (j + 1) / 10; const ya = (1 - t) ** 2 * foot + 2 * t * (1 - t) * (deck * 2 - HH * 0.9) + t * t * foot; s.push(['s', line(a + S * t, deck, a + S * t, ya), 3]); }); });
  } else if (style === 'viaduct') {
    const n = Math.max(3, Math.min(60, spans));
    const q = 1000 / n;
    s.push(['p', rect(0, 0, 1000, H)], ...range(n).map((i): Shape => ['c', `M${i * q + q * 0.13} ${H}V${deck + q * 0.4}Q${i * q + q / 2} ${deck - q * 0.1} ${(i + 1) * q - q * 0.13} ${deck + q * 0.4}V${H}z`, 1]));
  } else if (style === 'truss') {
    const n = Math.max(6, Math.round(1000 / (T * 1.1)));
    const q = 1000 / n;
    s.push(['s', `M0 ${y}H1000M${q / 2} 5H${1000 - q / 2}`, 8], ['s', `M0 ${y}${range(n).map((i) => `L${(i + 0.5) * q} 5L${(i + 1) * q} ${y}`).join('')}`, 5], ['p', rect(0, y, 1000, deck)]);
    for (const x of range(Math.max(2, spans + 1))) s.push(['p', rect((x * 988) / Math.max(1, spans), y, 12, H - y)]);
  } else {
    const n = Math.max(4, Math.min(70, spans));
    s.push(['p', rect(0, y * 0.8, 1000, deck)], ...range(n + 1).map((i): Shape => ['p', rect((i * 994) / n, y * 0.8, 6, H - y * 0.8)]));
  }
  return { w: 1000, h: H, s, m: ['x', 0, 1], ms: { height: ['y', 0, 1], deck: ['y', (style === 'deckarch' || style === 'viaduct' ? 0 : y) / H, 1] } };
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
  if (T) s.push(['p', rect(W * (0.5 - top * 0.36), 0, W * top * 0.72, T + 1)], ['c', rect(W * 0.5 - W * top * 0.08, T * 0.4, W * top * 0.16, T * 0.6), 1]);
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
  else s.push(['p', poly([[0, 0], [W, 0], [W * 0.9, H], [W * 0.1, H]])], ['k', line(0, H * 0.1, W, H * 0.1), 5], ...range(12).map((i): Shape => ['c', rect(W * (0.32 + i * 0.03), H * 0.2, W * 0.015, H * 0.55), 0.85]));
  return { w: W, h: H, s, ms: { length: ['x', 0, 1], width: ['x', 0, 1], height: ['y', 0, 1] } };
};

/** Mountains and volcanoes: a ridge line; `slope` is height ÷ base width. */
export const mountain = ({ style = 'peak', slope = 0.6, snow: white = true }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = Math.max(140, slope * W);
  const s: Shape[] = [];
  if (style === 'volcano' || style === 'cone') {
    const c = style === 'volcano' ? 0.075 : 0.02;
    s.push(['p', `M0 ${H}Q${W * 0.32} ${H * 0.78} ${W * (0.5 - c)} ${H * 0.02}Q${W * 0.5} ${H * (style === 'volcano' ? 0.07 : -0.02)} ${W * (0.5 + c)} 0Q${W * 0.68} ${H * 0.78} ${W} ${H}z`]);
    s.push(['c', `M${W * (0.5 - c)} ${H * 0.02}Q${W * 0.5} ${H * 0.07} ${W * (0.5 + c)} 0Q${W * 0.6} ${H * 0.3} ${W * 0.64} ${H * 0.36}L${W * 0.58} ${H * 0.28}L${W * 0.55} ${H * 0.4}L${W * 0.5} ${H * 0.27}L${W * 0.45} ${H * 0.42}L${W * 0.42} ${H * 0.28}L${W * 0.37} ${H * 0.35}Q${W * 0.42} ${H * 0.25} ${W * (0.5 - c)} ${H * 0.02}z`, 0.62]);
    return { w: W, h: H, s, m: ['y', 0, 1] };
  }
  if (style === 'dune') return { w: W, h: H, s: [['p', `M0 ${H}C${W * 0.3} ${H * 0.9} ${W * 0.42} ${H * 0.3} ${W * 0.62} 0C${W * 0.64} ${H * 0.4} ${W * 0.78} ${H * 0.9} ${W} ${H}z`], ['c', `M${W * 0.62} 0C${W * 0.64} ${H * 0.4} ${W * 0.78} ${H * 0.9} ${W} ${H}H${W * 0.52}C${W * 0.66} ${H * 0.7} ${W * 0.56} ${H * 0.4} ${W * 0.62} 0z`, 0.4]], m: ['y', 0, 1] };
  // Bare domes of rock, like the Sugarloaf.
  if (style === 'dome') return { w: W, h: H, s: [['p', `M0 ${H}C${W * 0.1} ${H * 0.86} ${W * 0.1} ${H * 0.5} ${W * 0.2} ${H * 0.24}C${W * 0.27} ${H * 0.06} ${W * 0.4} 0 ${W * 0.5} 0C${W * 0.64} 0 ${W * 0.72} ${H * 0.12} ${W * 0.76} ${H * 0.34}C${W * 0.81} ${H * 0.62} ${W * 0.84} ${H * 0.86} ${W} ${H}z`], ['c', `M${W * 0.5} 0C${W * 0.64} 0 ${W * 0.72} ${H * 0.12} ${W * 0.76} ${H * 0.34}C${W * 0.81} ${H * 0.62} ${W * 0.84} ${H * 0.86} ${W} ${H}H${W * 0.58}C${W * 0.5} ${H * 0.7} ${W * 0.62} ${H * 0.4} ${W * 0.5} 0z`, 0.22]], m: ['y', 0, 1] };
  if (style === 'mesa') return { w: W, h: H, s: [['p', poly([[0, H], [W * 0.14, H * 0.62], [W * 0.17, H * 0.06], [W * 0.3, 0], [W * 0.72, H * 0.03], [W * 0.84, H * 0.08], [W * 0.87, H * 0.6], [W, H]])], ...[0.27, 0.4, 0.55, 0.68, 0.78].map((x, i): Shape => ['k', line(W * x, H * 0.12, W * (x - 0.01), H * (0.45 + (i % 2) * 0.1)), 6]), ['k', line(W * 0.14, H * 0.62, W * 0.87, H * 0.6), 6]], m: ['y', 0, 1] };
  const peak = 0.4 + r() * 0.2;
  const ridge: Pt[] = [[0, H]];
  const n = 7;
  range(n).forEach((i) => { const t = (i + 1) / (n + 1); ridge.push([W * peak * t, H * (1 - t ** 1.25) + (r() - 0.35) * H * 0.07]); });
  const apex: Pt = [W * peak, 0];
  ridge.push(apex);
  const right: Pt[] = [];
  range(n).forEach((i) => { const t = (i + 1) / (n + 1); right.push([W * (peak + (1 - peak) * t), H * (1 - (1 - t) ** 1.25) + (r() - 0.35) * H * 0.07]); });
  const all: Pt[] = [...ridge, ...right, [W, H]];
  s.push(['p', poly(all.map(([x, y]): Pt => [x, Math.max(0, Math.min(H, y))]))]);
  const snow: Pt[] = [apex];
  const yL = 0.34;
  snow.push([W * (peak + (1 - peak) * 0.3), H * yL], [W * (peak + 0.09), H * 0.26], [W * (peak + 0.05), H * 0.42], [W * peak, H * 0.28], [W * (peak - 0.05), H * 0.45], [W * (peak - 0.08), H * 0.27], [W * peak * 0.74, H * yL]);
  if (white) s.push(['c', poly(snow), 0.62]);
  s.push(['c', poly([apex, [W * (peak + 0.03), H * 0.5], [W * (peak - 0.03), H * 0.72], [W * (peak + 0.05), H], [W, H], ...[...right].reverse().map(([x, y]): Pt => [x, Math.max(0, Math.min(H, y))])]), 0.22]);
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
  range(n).forEach((i) => { const x = bank + ((i + 0.5) * fall) / n; s.push(['s', line(x, pen / 2 + r() * 60, x + (r() - 0.5) * 8, H - pen / 2 - r() * 60), pen, 0.75]); });
  range(drops - 1).forEach((i) => { const y = (H * (i + 1)) / drops; s.push(['p', poly([[bank * 0.73, y], [W - bank * 0.73, y], [W - bank * 0.87, y + 26], [bank * 0.87, y + 26]])]); });
  s.push(['p', rect(bank * 0.9, H - 36, W - bank * 1.8, 36, 18), '', 0.6]);
  return { w: W, h: H, s, m: ['y', 0, 1], ms: { width: ['x', bank / W, 1 - bank / W] } };
};

/** Depth objects: a hole in the ground measured straight down. */
export const depth = ({ style = 'trench', a = 0.7 }: P, id: string): Art => {
  const r = seeded(id);
  const H = 1000;
  const W = Math.max(260, a * H);
  const s: Shape[] = [];
  if (style === 'well') {
    s.push(['p', rect(0, 0, W * 0.43, H)], ['p', rect(W * 0.57, 0, W * 0.43, H)], ['p', rect(W * 0.43, H * 0.985, W * 0.14, H * 0.015)]);
    range(12).forEach((i) => { const y = H * (0.06 + i * 0.078); s.push(['k', `${line(0, y, W * 0.43, y + (r() - 0.5) * 24)}${line(W * 0.57, y, W, y + (r() - 0.5) * 24)}`, 5]); });
    return { w: W, h: H, s, m: ['y', 0, 1] };
  }
  const left: Pt[] = range(7).map((i) => [W * (0.06 + 0.4 * (i / 6) ** 0.7) + (r() - 0.5) * W * 0.05, (H * 0.97 * i) / 6]);
  const right: Pt[] = range(7).map((i) => [W * (0.94 - 0.4 * (i / 6) ** 0.7) + (r() - 0.5) * W * 0.05, (H * 0.97 * i) / 6]);
  if (style === 'canyon') { left.forEach((p, i) => { p[0] = W * (0.2 + 0.18 * (i / 6)) + (i % 2) * W * 0.03; }); right.forEach((p, i) => { p[0] = W * (0.8 - 0.18 * (i / 6)) - (i % 2) * W * 0.03; }); }
  s.push(['p', poly([[0, 0], ...left, ...[...right].reverse(), [W, 0], [W, H], [0, H]])]);
  if (style === 'trench') s.push(['p', poly([...left, ...[...right].reverse()]), '', 0.22], ['s', `M${left[0][0]} 3H${right[0][0]}`, 6]);
  range(4).forEach((i) => { const y = H * (0.2 + i * 0.2); s.push(['k', `${line(0, y, W * 0.12, y + 14)}${line(W * 0.88, y + 14, W, y)}`, 6]); });
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/** Stadiums and arenas from the side; ring from above. */
export const stadium = ({ style = 'bowl', a = 0.25 }: P): Art => {
  const W = 1000;
  const H = a * W;
  if (style === 'plan') return { w: W, h: H, s: [['p', ellipse(W / 2, H / 2, W / 2, H / 2)], ['c', ellipse(W / 2, H / 2, W * 0.27, H * 0.24), 1], ['p', rect(W * 0.34, H * 0.39, W * 0.32, H * 0.22), '', 0.5], ['k', ellipse(W / 2, H / 2, W * 0.4, H * 0.39), 6]] };
  return { w: W, h: H, s: [['p', `M0 ${H * 0.2}Q${W / 2} ${-H * 0.14} ${W} ${H * 0.2}L${W * 0.94} ${H}H${W * 0.06}z`], ['k', `M${W * 0.02} ${H * 0.36}Q${W / 2} ${H * 0.08} ${W * 0.98} ${H * 0.36}`, 8], ...range(21).map((i): Shape => ['k', line(W * (0.08 + i * 0.042), H * 0.42, W * (0.1 + i * 0.04), H * 0.94), 6])], ms: { width: ['x', 0, 1], length: ['x', 0, 1], height: ['y', 0, 1] } };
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
  range(32).forEach((i) => { const t = (i / 32) * Math.PI * 2; s.push(['p', circle(W / 2 + (R - 11) * Math.cos(t), R + (R - 11) * Math.sin(t), 11)]); });
  s.push(['s', `M${W * 0.2} ${H - 8}L${W / 2} ${R}L${W * 0.8} ${H - 8}`, 16], ['p', circle(W / 2, R, 20)]);
  return { w: W, h: H, s, ms: { height: ['y', 0, 1], diameter: ['x', 0, 1] } };
};

/** Roller coaster silhouette. */
export const coaster = (): Art => {
  const track = 'M10 992L180 60Q205 4 236 60L330 720Q352 800 392 720L500 330Q530 260 560 330L640 780Q662 830 690 780L760 560Q790 500 822 560L900 930Q912 990 990 990';
  const s: Shape[] = [['s', track, 20]];
  for (const [x, y] of [[90, 500], [140, 260], [205, 40], [262, 230], [295, 460], [440, 540], [475, 420], [530, 285], [590, 480], [615, 640], [735, 640], [790, 530], [850, 690], [875, 810]]) s.push(['s', line(x, y, x, 1000), 7, 0.8]);
  return { w: 1000, h: 1000, s, m: ['y', 0.02, 1] };
};

/** Tunnels: length only, drawn as a cutaway tube. */
export const tunnel = ({ a = 0.16 }: P): Art => {
  const W = 1000;
  const H = a * W;
  return { w: W, h: H, s: [['p', rect(0, 0, W, H, H * 0.12)], ['c', rect(W * 0.012, H * 0.3, W * 0.976, H * 0.46, H * 0.23), 1], ['s', line(W * 0.03, H * 0.7, W * 0.97, H * 0.7), H * 0.04], ...range(24).map((i): Shape => ['s', line(W * (0.04 + i * 0.04), H * 0.33, W * (0.04 + i * 0.04), H * 0.68), 2, 0.4])], m: ['x', 0, 1] };
};

/** Tree with a true height-to-spread ratio. */
export const tree = ({ style = 'broad', a = 0.8, crown = 0.7 }: P, id: string): Art => {
  const r = seeded(id);
  const H = 1000;
  const W = Math.max(120, a * H);
  const s: Shape[] = [];
  if (style === 'conifer') { const n = 6; s.push(['p', rect(W * 0.46, H * 0.86, W * 0.08, H * 0.14)]); range(n).forEach((i) => { const y0 = (H * 0.9 * i) / (n + 1.4); const y1 = y0 + (H * 0.9 * 2.1) / (n + 1.1); const q = (0.3 + 0.7 * ((i + 1) / n)) * 0.5; s.push(['p', poly([[W / 2, y0], [W * (0.5 + q), Math.min(y1, H * 0.92)], [W * (0.5 - q), Math.min(y1, H * 0.92)]])]); }); }
  else if (style === 'redwood') { s.push(['p', poly([[W * 0.47, H * 0.05], [W * 0.53, H * 0.05], [W * 0.6, H], [W * 0.4, H]])]); range(22).forEach((i) => { const t = i / 21; const y = H * (0.025 + t * 0.62); const q = 0.12 + 0.38 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.8)) * (0.75 + r() * 0.25); s.push(['p', poly([[W * 0.5, y - H * 0.025], [W * (0.5 + q), y + H * 0.03], [W * 0.5, y + H * 0.02], [W * (0.5 - q), y + H * 0.034]])]); }); }
  else if (style === 'palm') { s.push(['p', `M${W * 0.46} ${H}Q${W * 0.5} ${H * 0.5} ${W * 0.48} ${H * 0.08}H${W * 0.53}Q${W * 0.56} ${H * 0.5} ${W * 0.54} ${H}z`]); const L = Math.min(W * 0.48, H * 0.26); const c = L * 0.54 + 4; for (const a2 of [-168, -145, -118, -62, -35, -12, 12, 168]) { const t = (a2 * Math.PI) / 180; const x = W / 2 + L * Math.cos(t); const y = c + L * Math.sin(t) * 0.62 + 34; s.push(['p', `M${W / 2} ${c}Q${W / 2 + L * 0.5 * Math.cos(t)} ${c + L * Math.sin(t) * 0.9 - 22} ${x} ${y}Q${W / 2 + L * 0.5 * Math.cos(t)} ${c + L * Math.sin(t) * 0.6 + 14} ${W / 2} ${c + 20}z`]); } s.push(['p', poly([[W / 2, 0], [W / 2 + 9, c * 0.7], [W / 2, c + 12], [W / 2 - 9, c * 0.7]])]); }
  else if (style === 'baobab') { s.push(['p', `M${W * 0.3} ${H}Q${W * 0.36} ${H * 0.6} ${W * 0.33} ${H * 0.36}H${W * 0.67}Q${W * 0.64} ${H * 0.6} ${W * 0.7} ${H}z`]); for (const [x, y, q] of [[0.1, 0.12, 0.1], [0.26, 0.06, 0.1], [0.44, 0.002, 0.1], [0.62, 0.05, 0.1], [0.8, 0.09, 0.1], [0.92, 0.2, 0.08]]) s.push(['s', `M${W * (0.36 + (x - 0.1) * 0.34)} ${H * 0.4}Q${W * (0.4 + (x - 0.5) * 0.5)} ${H * 0.24} ${W * x} ${H * (y + 0.05)}`, W * 0.035], ['p', ellipse(W * x, H * (y + 0.04), W * q, H * 0.042)]); }
  else if (style === 'column') s.push(['p', rect(W * 0.44, H * 0.8, W * 0.12, H * 0.2)], ['p', smooth([[W * 0.5, 0], [W * 0.82, H * 0.22], [W * 0.96, H * 0.55], [W * 0.78, H * 0.86], [W * 0.22, H * 0.86], [W * 0.04, H * 0.55], [W * 0.18, H * 0.22]])]);
  else if (style === 'bamboo') { for (const [x, b] of [[0.25, 0.1], [0.5, 0], [0.75, 0.06]]) { s.push(['p', rect(W * x - 13, H * b, 26, H * (1 - b))], ...range(9).map((i): Shape => ['k', line(W * x - 13, H * (0.16 + i * 0.1), W * x + 13, H * (0.16 + i * 0.1)), 6])); range(5).forEach((i) => { const y = H * (b + 0.04 + i * 0.09); const d = i % 2 ? 1 : -1; s.push(['p', `M${W * x} ${y}Q${W * x + d * W * 0.12} ${y - 26} ${W * x + d * W * 0.22} ${y + 26}Q${W * x + d * W * 0.1} ${y + 16} ${W * x} ${y}z`]); }); } }
  else { const q0 = Math.min(W, H * 0.7) * 0.06; const c = H * crown; s.push(['p', `M${W / 2 - q0} ${H}Q${W / 2 - q0 * 0.5} ${H * 0.76} ${W / 2 - q0 * 0.7} ${c * 0.8}H${W / 2 + q0 * 0.7}Q${W / 2 + q0 * 0.5} ${H * 0.76} ${W / 2 + q0} ${H}z`]); const pts = fit(range(12).map((i): Pt => { const t = (i / 12) * Math.PI * 2; const q = 0.9 + r() * 0.1; return [q * Math.cos(t), q * Math.sin(t)]; }), W, c, 0.22); s.push(['p', smooth(pts, true, 0.22)]); for (let i = 0; i < 5; i++) s.push(['c', ellipse(W * (0.25 + r() * 0.5), c * (0.26 + r() * 0.48), W * 0.05, H * 0.022, -20), 0.45]); }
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
        s.push(['c', rect(px - step * 0.2, top + cell * 0.16, step * 0.4, cell * (r === 1 || rows === 1 ? 0.62 : 0.5)), 0.92]);
      }
      s.push(['k', line(x, top + cell * 0.93, x + W, top + cell * 0.93), Math.max(1.2, T * 0.012)]);
    }
    if (ends && n === 0) for (const e of [0, 1000 - ends * k]) s.push(['k', line(e || ends * k, y - T, e || ends * k, y), 3], ['p', poly([[e - (e ? 2 : 0), y - T], [e + (ends * k) / 2, y - T - T * 0.16], [e + ends * k + (e ? 0 : 2), y - T]])]);
    y -= T;
    if (roof === 'mansard') s.push(['p', poly([[x + W * 0.005, y + 1], [x + W * 0.012, y - T * 0.16], [x + W * 0.988, y - T * 0.16], [x + W * 0.995, y + 1]])], ['k', line(x, y, x + W, y), 2]);
    else s.push(['p', rect(x - W * 0.004, y - T * 0.035, W * 1.008, T * 0.05)]);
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
    for (let i = 0; i < columns - 1; i++) s.push(['c', rect(x + gap * (i + 0.74), top + gable + P0 * 0.1, gap * 0.52, P0 * 0.56), 0.95]);
    s.push(['k', line(x, top + gable + P0 * 0.69, x + W, top + gable + P0 * 0.69), 2.4]);
  }
  if (flag) s.push(['p', rect(499, 0, 2.4, H * 0.3)]);
  return { w: 1000, h: H, s, ms: { width: ['x', 0, 1], height: ['y', 0, 1], length: ['x', 0, 1] } };
};
