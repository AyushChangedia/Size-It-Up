import { circle, ellipse, line, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/** Rivers, canals, roads and railways measured along their course. */
export const course = ({ style = 'river' }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = 150;
  const p = r() * 6;
  const q = 1 + r() * 0.6;
  const mid = (x: number) => H / 2 + 30 * Math.sin((x / W) * 9 * q + p) + 12 * Math.sin((x / W) * 23 + p * 2);
  const s: Shape[] = [];
  if (style === 'river') {
    const up: Pt[] = range(31).map((i) => { const t = i / 30; return [t * W, mid(t * W) - (2 + 13 * t)]; });
    const dn: Pt[] = range(31).map((i) => { const t = 1 - i / 30; return [t * W, mid(t * W) + (2 + 13 * t)]; });
    s.push(['p', smooth([...up, ...dn], true, 0.15)]);
    for (const [t, d] of [[0.2, -1], [0.38, 1], [0.55, -1], [0.72, 1]] as Pt[]) { const x = t * W; s.push(['s', `M${x} ${mid(x)}q${-30} ${d * 20} ${-62} ${d * (26 + r() * 14)}t-38 ${d * 14}`, 5 + t * 4]); }
  } else if (style === 'rail') { const d = smooth(range(21).map((i): Pt => [(i * W) / 20, mid((i * W) / 20)]), false); s.push(['s', d, 22], ['k', d, 9]); range(60).forEach((i) => { const x = (i + 0.5) * (W / 60); s.push(['s', line(x, mid(x) - 17, x, mid(x) + 17), 4]); }); }
  else if (style === 'road') { const d = smooth(range(21).map((i): Pt => [(i * W) / 20, mid((i * W) / 20)]), false); s.push(['s', d, 30]); range(28).forEach((i) => { const x = (i + 0.3) * (W / 28); s.push(['k', line(x, mid(x), x + 16, mid(x + 16)), 5]); }); }
  else if (style === 'canal') s.push(['p', rect(0, H * 0.3, W, H * 0.4)], ...range(12).map((i): Shape => ['k', `M${40 + i * 80} ${H * 0.5}q12 -9 24 0t24 0`, 5]));
  else if (style === 'wall') range(26).forEach((i) => { const x = i * (W / 26); const y = mid(x); s.push(['p', rect(x, y, W / 26 + 1, 26)], ['p', rect(x, y - 9, (W / 26) * 0.55, 10)]); if (i % 6 === 2) s.push(['p', rect(x - 4, y - 28, W / 26 + 8, 54)]); });
  else if (style === 'range') { const pts: Pt[] = [[0, H]]; range(19).forEach((i) => pts.push([((i + 0.5) * W) / 19, i % 2 ? H * (0.55 + r() * 0.2) : H * r() * 0.35])); pts.push([W, H]); s.push(['p', poly(pts)]); pts.slice(1, -1).forEach(([x, y], i) => { if (i % 2 === 0) s.push(['c', poly([[x, y], [x + 15, y + 27], [x + 4, y + 21], [x - 6, y + 31], [x - 15, y + 25]]), 0.65]); }); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  else if (style === 'reef') range(60).forEach((i) => { const x = (i + 0.5) * (W / 60); s.push(['p', ellipse(x, mid(x) + (r() - 0.5) * 34, 6 + r() * 9, 4 + r() * 7, r() * 90)]); });
  else if (style === 'lightning') return { w: W, h: H * 2, m: ['x', 0, 1], s: [['s', `M4 ${H}${range(16).map((i) => `L${((i + 1) * (W - 8)) / 16 + 4} ${H + (i % 2 ? 1 : -1) * (14 + r() * 48)}`).join('')}`, 16], ...range(8).map((i): Shape => { const x = 100 + i * 110; const d = i % 2 ? 1 : -1; return ['s', `M${x} ${H}l34 ${d * 40}l-14 ${d * 22}l46 ${d * 34}`, 7, 0.8]; })] };
  else s.push(['s', smooth(range(21).map((i): Pt => [(i * W) / 20, mid((i * W) / 20)]), false), 16]);
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Huge single corals: a lumpy mound from the side, or its ragged outline from above. */
export const colony = ({ a = 0.16, style = 'mound' }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = a * W;
  if (style === 'above') {
    const n = 34;
    const ring = (k: number): Pt[] => range(n).map((i) => { const t = (i / n) * 6.283; const q = k * (0.8 + 0.2 * Math.sin(t * 3 + 1) * Math.cos(t * 2) - r() * 0.11); return [W / 2 + (W / 2) * q * Math.cos(t), H / 2 + (H / 2) * q * Math.sin(t)]; });
    const out = ring(1);
    const [x0, x1] = [Math.min(...out.map((p) => p[0])), Math.max(...out.map((p) => p[0]))];
    const [y0, y1] = [Math.min(...out.map((p) => p[1])), Math.max(...out.map((p) => p[1]))];
    const fit = ([x, y]: Pt): Pt => [((x - x0) / (x1 - x0)) * W, ((y - y0) / (y1 - y0)) * H];
    const s: Shape[] = [['p', poly(out.map(fit))]];
    range(70).forEach(() => { const t = r() * 6.283; const q = Math.sqrt(r()) * 0.72; s.push(['c', ellipse(W / 2 + (W / 2) * q * Math.cos(t), H / 2 + (H / 2) * q * Math.sin(t), 8 + r() * 20, 5 + r() * 9, r() * 180), 0.55]); });
    return { w: W, h: H, s, m: ['x', 0, 1] };
  }
  const n = 26;
  const top = range(n + 1).map((i): Pt => { const x = i / n; return [x * W, H * (1 - (1 - Math.abs(2 * x - 1) ** 3.2) * (i % 2 ? 1 : 0.86 - r() * 0.1))]; });
  const s: Shape[] = [['p', `${smooth(top, false)}L${W} ${H}L0 ${H}z`]];
  range(24).forEach((i) => { const x = W * (0.06 + i * 0.0383); s.push(['k', line(x, H * (0.42 + r() * 0.12 + 1.1 * Math.abs(x / W - 0.5) ** 2), x + (r() - 0.5) * 14, H * 0.94), 6]); });
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Caves seen in section. */
export const cave = ({ a = 0.4 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = a * W;
  const s: Shape[] = [['p', smooth([[0, H * 0.5], [W * 0.1, H * 0.12], [W * 0.35, 0], [W * 0.7, H * 0.04], [W * 0.93, H * 0.2], [W, H * 0.55], [W * 0.92, H * 0.92], [W * 0.5, H], [W * 0.08, H * 0.94]])]];
  s.push(['c', smooth([[W * 0.05, H * 0.55], [W * 0.14, H * 0.26], [W * 0.38, H * 0.15], [W * 0.68, H * 0.18], [W * 0.88, H * 0.32], [W * 0.95, H * 0.58], [W * 0.86, H * 0.8], [W * 0.5, H * 0.86], [W * 0.14, H * 0.8]]), 1]);
  range(11).forEach((i) => { const x = W * (0.16 + i * 0.068); const l = H * (0.12 + r() * 0.24); s.push(['p', poly([[x - 12, H * 0.16], [x + 12, H * 0.16], [x, H * 0.18 + l]])]); if (i % 2) s.push(['p', poly([[x + 18, H * 0.86], [x + 46, H * 0.86], [x + 32, H * 0.86 - l * 0.7]])]); });
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Sea waves, tsunamis, tides. */
export const swell = ({ a = 1.5 }: P): Art => {
  const H = 1000;
  const W = a * H;
  return { w: W, h: H, m: ['y', 0, 1], s: [['p', `M0 ${H}Q${W * 0.36} ${H * 0.9} ${W * 0.5} ${H * 0.3}Q${W * 0.58} ${-H * 0.02} ${W * 0.76} ${H * 0.02}Q${W * 0.96} ${H * 0.1} ${W * 0.94} ${H * 0.4}Q${W * 0.86} ${H * 0.22} ${W * 0.76} ${H * 0.28}Q${W * 0.66} ${H * 0.4} ${W * 0.74} ${H * 0.72}Q${W * 0.8} ${H * 0.94} ${W} ${H}z`], ['p', circle(W * 0.6, 0.012 * H, 0.012 * H)], ['k', `M${W * 0.3} ${H * 0.93}Q${W * 0.55} ${H * 0.75} ${W * 0.62} ${H * 0.3}`, 16], ['k', `M${W * 0.44} ${H * 0.96}Q${W * 0.62} ${H * 0.85} ${W * 0.66} ${H * 0.5}`, 13]] };
};

/** Storms from above. */
export const storm = (_: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [['p', circle(500, 500, 500), '', 0.22]];
  range(3).forEach((a) => { const base = (a / 3) * 6.283; const out: Pt[] = []; const inn: Pt[] = []; range(22).forEach((i) => { const t = i / 21; const q = 70 + 428 * t; const th = base + t * 4.2; const w = 95 * Math.sin(Math.PI * Math.min(1, t + 0.12)) + 8; out.push([500 + q * Math.cos(th), 500 + q * Math.sin(th)]); inn.unshift([500 + (q - w) * Math.cos(th), 500 + (q - w) * Math.sin(th)]); }); s.push(['p', smooth([...out, ...inn], true, 0.13), '', 0.9]); });
  s.push(['p', circle(500, 500, 118)], ['c', circle(500, 500, 44), 1]);
  range(18).forEach(() => { const t = r() * 6.283; const q = 380 + r() * 105; s.push(['p', circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 6 + r() * 12)]); });
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

export const tornado = (_: P, id: string): Art => {
  const r = seeded(id);
  const W = 700;
  const s: Shape[] = [];
  range(13).forEach((i) => { const t = i / 12; const w = W * (0.98 * (1 - t) ** 1.5 + 0.07); const x = W / 2 + Math.sin(t * 4.5) * 46 + (r() - 0.5) * 8; s.push(['p', ellipse(Math.max(w / 2, Math.min(W - w / 2, x)), 40 + t * 920, w / 2, 44 - t * 14), '', 0.92], ['k', ellipse(Math.max(w / 2, Math.min(W - w / 2, x)), 40 + t * 920, w / 2, 44 - t * 14), 7]); });
  return { w: W, h: 1000, s, ms: { width: ['x', 0, 1], height: ['y', 0, 1] } };
};

/** Snakes and other very long bodies: `a` = thickness ÷ length. */
export const snake = ({ a = 0.02, head = 1.5 }: P): Art => {
  const W = 1000;
  const t = a * W;
  const amp = Math.max(24, t * 1.1);
  const H = amp * 2 + t * 1.8;
  const f = (x: number) => H / 2 + amp * Math.sin((x / W) * Math.PI * 5.2);
  const up: Pt[] = [];
  const dn: Pt[] = [];
  range(41).forEach((i) => { const u = i / 40; const x = u * W; const w = (t / 2) * (u < 0.35 ? u / 0.35 : u > 0.93 ? (u > 0.975 ? (1 - u) / 0.025 : 1) * head : 1); up.push([x, f(x) - w]); dn.unshift([x, f(x) + w]); });
  return { w: W, h: H, m: ['x', 0, 1], s: [['p', smooth([...up, ...dn], true, 0.15)], ['c', circle(W * 0.968, f(W * 0.968) - t * 0.18, Math.max(1.5, t * 0.13)), 1]] };
};

/** Feathers, leaves, fronds: `a` = width ÷ length. */
export const leaf = ({ a = 0.35, style = 'leaf' }: P): Art => {
  const W = 1000;
  const H = Math.max(24, a * W);
  const y = H / 2;
  const s: Shape[] = [];
  if (style === 'pad') { s.push(['p', circle(500, 500, 500)], ['c', poly([[500, 500], [960, 440], [960, 560]]), 1], ...range(14).map((i): Shape => { const t = 0.35 + (i / 13) * 5.6; return ['k', line(500, 500, 500 + 440 * Math.cos(t), 500 + 440 * Math.sin(t)), 8]; }), ['k', circle(500, 500, 468), 10]); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  s.push(['p', `M0 ${y}H${W * 0.12}Q${W * 0.3} ${-H * 0.06} ${W * 0.62} ${H * 0.04}Q${W * 0.88} ${H * 0.16} ${W} ${y}Q${W * 0.88} ${H * 0.84} ${W * 0.62} ${H * 0.96}Q${W * 0.3} ${H * 1.06} ${W * 0.12} ${y}z`], ['s', line(0, y, W * 0.16, y), Math.max(5, H * 0.05)], ['k', line(W * 0.13, y, W * 0.96, y), Math.max(4, H * 0.03)]);
  range(style === 'feather' ? 26 : 8).forEach((i, _, q) => { const x = W * (0.18 + (0.72 * i) / q.length); const l = style === 'feather' ? 0.05 : 0.1; s.push(['k', `${line(x, y, x + W * l, H * 0.08)}${line(x, y, x + W * l, H * 0.92)}`, style === 'feather' ? 3 : Math.max(4, H * 0.02)]); });
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Flowers from above. */
export const flower = ({ petals = 5, core = 0.3 }: P): Art => {
  const s: Shape[] = range(petals).map((i): Shape => { const t = (i / petals) * 360; const u = (t * Math.PI) / 180; const w = Math.min(230, 1250 / petals); return ['p', ellipse(500 + 270 * Math.cos(u), 500 + 270 * Math.sin(u), 230, w, t)]; });
  s.push(...range(petals).map((i): Shape => { const u = ((i + 0.5) / petals) * 6.283; return ['k', line(500 + 180 * Math.cos(u), 500 + 180 * Math.sin(u), 500 + 330 * Math.cos(u), 500 + 330 * Math.sin(u)), 12]; }));
  s.push(['c', circle(500, 500, 500 * core + 20), 1], ['p', circle(500, 500, 500 * core)], ['c', circle(500, 500, 500 * core * 0.45), 0.7]);
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

/**
 * Distances that are not a thing but a way: flights, jumps, falls, altitudes.
 * Measured from the middle of one end mark to the middle of the other.
 */
export const route = ({ style = 'arc' }: P): Art => {
  if (style === 'altitude') {
    const s: Shape[] = [['p', rect(0, 976, 220, 24, 4)], ['p', circle(110, 34, 34)], ['p', poly([[110, 84], [146, 150], [74, 150]])]];
    range(12).forEach((i) => s.push(['p', rect(101, 176 + i * 66, 18, 40, 9)]));
    return { w: 220, h: 1000, s, m: ['y', 0.034, 0.976] };
  }
  if (style === 'drop') {
    const s: Shape[] = [['p', rect(0, 0, 220, 24, 4)], ['p', circle(110, 966, 34)], ['p', poly([[110, 916], [146, 850], [74, 850]])]];
    range(12).forEach((i) => s.push(['p', rect(101, 44 + i * 66, 18, 40, 9)]));
    return { w: 220, h: 1000, s, m: ['y', 0.024, 0.966] };
  }
  const W = 1000;
  const lift = style === 'hop' ? 330 : 190;
  const H = lift + 46;
  const at = (q: number): Pt => [34 + q * (W - 68), H - 34 - 4 * lift * q * (1 - q)];
  const s: Shape[] = [];
  const n = 17;
  range(n).forEach((i) => {
    if (i === 0 || i === n - 1) return;
    const [a, b] = [at((i + 0.18) / n), at((i + 0.82) / n)];
    s.push(['s', `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, 13]);
  });
  s.push(['p', circle(34, H - 34, 34)], ['c', circle(34, H - 34, 13), 1], ['p', circle(W - 34, H - 34, 34)]);
  return { w: W, h: H, s, m: ['x', 0.034, 0.966] };
};
