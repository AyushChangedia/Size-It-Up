import { circle, ellipse, fit, line, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
/** A piece made of something else, such as "leaf" or "metal" (see TONES in look.ts): on top of everything, or only where the drawing is. */
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];

/** Rivers, canals, roads and railways measured along their course. */
export const course = ({ style = 'river' }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = 150;
  const p = r() * 6;
  const q = 1 + r() * 0.6;
  const mid = (x: number) => H / 2 + 30 * Math.sin((x / W) * 9 * q + p) + 12 * Math.sin((x / W) * 23 + p * 2);
  // The course as a line whose rounded pen ends exactly at both sides, `q` = half its width
  const way = (q: number) => smooth(range(21).map((i): Pt => { const x = q + (i * (W - 2 * q)) / 20; return [x, mid(x)]; }), false);
  const s: Shape[] = [];
  if (style === 'river') {
    const up: Pt[] = range(31).map((i) => { const t = i / 30; return [4 + t * (W - 8), mid(t * W) - (2 + 13 * t)]; });
    const dn: Pt[] = range(31).map((i) => { const t = 1 - i / 30; return [4 + t * (W - 8), mid(t * W) + (2 + 13 * t)]; });
    s.push(['p', smooth([...up, ...dn], true, 0.15)]);
    for (const t of [0.2, 0.38, 0.55, 0.72]) { const x = t * W; const d = mid(x) > H / 2 ? -1 : 1; s.push(['s', `M${x} ${mid(x)}q${-30} ${d * 20} ${-62} ${d * (26 + r() * 14)}t-38 ${d * 14}`, 5 + t * 4]); }
  } else if (style === 'rail') { s.push(['s', way(17), 34]); range(100).forEach((i) => { const x = (i + 0.5) * (W / 100); s.push(['k', line(x, mid(x) - 11, x, mid(x) + 11), 4.5, 'sleeper']); }); for (const d of [-5.5, 5.5]) s.push(['k', smooth(range(41).map((i): Pt => [i * 25, mid(i * 25) + d]), false), 2.6, 'metal']); }
  else if (style === 'road') { const d = way(15); s.push(['s', d, 30]); range(28).forEach((i) => { const x = (i + 0.3) * (W / 28); s.push(['k', line(x, mid(x), x + 16, mid(x + 16)), 3.4, 'line']); }); for (const e of [-12, 12]) s.push(['k', smooth(range(41).map((i): Pt => [i * 25, mid(i * 25) + e]), false), 1.6, 'line']); }
  else if (style === 'canal') s.push(['p', rect(0, H * 0.3, W, H * 0.4)], ...range(12).map((i): Shape => ['k', `M${40 + i * 80} ${H * 0.5}q12 -9 24 0t24 0`, 4, 'tint']), ...[0.3, 0.7].map((y): Shape => ['k', line(0, H * y, W, H * y), 14, 'bank']));
  else if (style === 'wall') range(26).forEach((i) => { const x = i * (W / 26); const y = mid(x); s.push(['p', rect(x, y, W / 26 + 1, 26)], ['p', rect(x, y - 9, (W / 26) * 0.55, 10)]); if (i % 6 === 2) s.push(['p', rect(x - 4, y - 28, W / 26 + 8, 54)]); });
  else if (style === 'fence') s.push(['p', smooth([...range(27).map((i): Pt => [(i * W) / 26, mid((i * W) / 26) + 8]), ...range(27).map((i): Pt => { const x = W - (i * W) / 26; return [x, mid(x) + 17]; })], true, 0.1), '', 1, 'ground'], ...[-26, -14, -2].map((d): Shape => ['s', smooth(range(41).map((i): Pt => [2 + i * 24.9, mid(2 + i * 24.9) + d]), false), 2]), ...range(26).map((i): Shape => { const x = 6 + i * 39.5; return ['s', line(x, mid(x) - 34, x, mid(x) + 10), 6, 1, 'mast']; }));
  else if (style === 'jam') {
    const e = (d: number) => smooth(range(41).map((i): Pt => [i * 25, mid(i * 25) + d]), false);
    s.push(['s', way(21), 42], ['k', e(0), 2, 'line'], ['k', e(-18), 1.4, 'line'], ['k', e(18), 1.4, 'line']);
    // Bumper to bumper on both lanes, a lorry now and then
    [-9, 9].forEach((d, lane) => { let x = 8 + lane * 5; while (x < W - 26) { const w = r() < 0.2 ? 24 : 12; const lean = (Math.atan2(mid(x + w) - mid(x), w) * 180) / Math.PI; s.push(inlay(ellipse(x + w / 2, mid(x + w / 2) + d, w / 2, 5, lean), ['white', 'red', 'car', 'silver', 'dark'][Math.floor(r() * 5)])); x += w + 3 + r() * 3; } });
  } else if (style === 'chain') range(66).forEach((i) => { const x = 8 + i * 15.13; const y = mid(x); const tone = ['yellow', 'green', 'red', 'blue', 'white', 'shirt'][i % 6]; s.push(['p', circle(x, y - 17, 5), '', 1, 'skin'], ['s', line(x, y - 7, x, y + 16), 9, 1, tone]); if (i) s.push(['s', `M${x - 15.13 + 3} ${mid(x - 15.13) - 6}Q${x - 7.6} ${y + 6} ${x - 3} ${y - 6}`, 2.6, 1, 'skin']); });
  else if (style === 'dam') {
    // A long heap of branches and mud with still water behind it
    const top = range(41).map((i): Pt => [(i * W) / 40, mid((i * W) / 40) - 10 - r() * 9]);
    const foot = range(41).map((i): Pt => { const x = W - (i * W) / 40; return [x, mid(x) + 12 + r() * 9]; });
    s.push(['p', smooth([...top.map(([x, y]): Pt => [x, y - 22]), ...[...top].reverse()], true, 0.1), '', 1, 'water'], ['p', poly([...top, ...foot])], ...range(120).map((i): Shape => { const x = 14 + (i * (W - 28)) / 120; const y = mid(x) + (r() - 0.5) * 18; const t = (r() - 0.5) * 1.8; return ['s', line(x - 11 * Math.cos(t), y - 11 * Math.sin(t), x + 11 * Math.cos(t), y + 11 * Math.sin(t)), 3, 1, i % 3 ? 'mast' : 'trunk']; }));
  } else if (style === 'trail') range(150).forEach((i) => { const x = 7 + (i * (W - 14)) / 149; const y = mid(x) + (r() - 0.5) * 22; const lean = (r() - 0.5) * 50; s.push(['p', ellipse(x, y, 5.5, 2.6, lean)], ['p', circle(Math.min(W - 3, x + 6), y + 6 * Math.sin((lean * Math.PI) / 180), 2.2)]); });
  else if (style === 'range') { const pts: Pt[] = [[0, H]]; range(19).forEach((i) => pts.push([((i + 0.5) * W) / 19, i % 2 ? H * (0.55 + r() * 0.2) : H * r() * 0.35])); pts.push([W, H]); s.push(['p', poly(pts)]); pts.slice(1, -1).forEach(([x, y], i) => { if (i % 2 === 0) s.push(inlay(poly([[x, y - 4], [x + 15, y + 27], [x + 4, y + 21], [x - 6, y + 31], [x - 15, y + 25]]), 'cap')); }); return { w: W, h: H, s, m: ['x', 0, 1] }; }
  else if (style === 'reef') range(60).forEach((i) => { const x = (i + 0.5) * (W / 60); s.push(['p', ellipse(x, mid(x) + (r() - 0.5) * 34, 6 + r() * 9, 4 + r() * 7, r() * 90), '', 1, ['coral', 'coral2', 'coral3'][i % 3]]); });
  else if (style === 'lightning') return { w: W, h: H * 2, m: ['x', 0, 1], s: [['s', `M8 ${H}${range(16).map((i) => `L${((i + 1) * (W - 16)) / 16 + 8} ${H + (i % 2 ? 1 : -1) * (14 + r() * 48)}`).join('')}`, 16], ...range(8).map((i): Shape => { const x = 100 + i * 110; const d = i % 2 ? 1 : -1; return ['s', `M${x} ${H}l34 ${d * 40}l-14 ${d * 22}l46 ${d * 34}`, 7, 0.8]; })] };
  else if (style === 'fault') {
    // Land slipping past itself: streams and roads are broken off at the crack.
    const edge = (y: number, d: number): Pt[] => range(27).map((i) => [(i * W) / 26, y + d * r() * 9]);
    s.push(['p', poly([...edge(8, 1), ...edge(H - 8, -1).reverse()])]);
    range(9).forEach((i) => { const x = 60 + i * 108; const d = 16; s.push(['k', `M${x - 10} 4Q${x + 14} ${H * 0.25} ${x} ${H / 2}`, 5, 'water'], ['k', `M${x + d} ${H / 2}Q${x + d - 12} ${H * 0.75} ${x + d + 8} ${H - 4}`, 5, 'water']); });
    s.push(['k', `M0 ${H / 2}${range(40).map((i) => `L${((i + 1) * W) / 40} ${H / 2 + (i === 39 ? 0 : (r() - 0.5) * 13)}`).join('')}`, 9, 'dark']);
  } else if (style === 'rift') {
    // A strip of land with a sunken floor and long lakes.
    const edge = (y: number, d: number): Pt[] => range(27).map((i) => [(i * W) / 26, y + d * r() * 9]);
    const scarp = (y: number): Pt[] => range(27).map((i) => [(i * W) / 26, y + 7 * Math.sin(i * 0.8 + y) + (r() - 0.5) * 9]);
    s.push(['p', poly([...edge(8, 1), ...edge(H - 8, -1).reverse()])], inlay(poly([...scarp(H * 0.33), ...scarp(H * 0.68).reverse()]), 'floor'), ['k', smooth(scarp(H * 0.33), false), 6, 'shade'], ['k', smooth(scarp(H * 0.68), false), 6, 'shade'], ...range(9).map((i): Shape => inlay(ellipse(70 + i * 106, H * (0.46 + 0.08 * (i % 2)), 26 + r() * 22, 6 + r() * 4, (r() - 0.5) * 12), 'water')));
  } else s.push(['s', way(8), 16]);
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** A cloud of insects: thousands of dots, thickest in the middle. */
export const swarm = ({ a = 0.2, n = 900 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = a * W;
  const s: Shape[] = [['p', ellipse(W / 2, H / 2, W / 2, H / 2), '', 0.13]];
  range(n).forEach((i) => { const t = r() * 6.2832; const q = Math.sqrt(r()) * 0.985; const b = 2.2 + r() * 2.8; s.push(['p', ellipse(W / 2 + (W / 2 - 6) * q * Math.cos(t), H / 2 + (H / 2 - 4) * q * Math.sin(t), b * 1.7, b * 0.7, (r() - 0.5) * 60), '', 1, i % 3 ? '' : 'shade']); });
  s.push(['p', ellipse(5, H / 2, 5, 2.4)], ['p', ellipse(W - 5, H / 2, 5, 2.4)]);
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
    range(70).forEach(() => { const t = r() * 6.283; const q = Math.sqrt(r()) * 0.72; s.push(['c', ellipse(W / 2 + (W / 2) * q * Math.cos(t), H / 2 + (H / 2) * q * Math.sin(t), 8 + r() * 20, 5 + r() * 9, r() * 180), 0.3]); });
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
  const s: Shape[] = [['p', smooth(fit([[0, H * 0.5], [W * 0.1, H * 0.12], [W * 0.35, 0], [W * 0.7, H * 0.04], [W * 0.93, H * 0.2], [W, H * 0.55], [W * 0.92, H * 0.92], [W * 0.5, H], [W * 0.08, H * 0.94]], W, H))]];
  s.push(['c', smooth([[W * 0.05, H * 0.55], [W * 0.14, H * 0.26], [W * 0.38, H * 0.15], [W * 0.68, H * 0.18], [W * 0.88, H * 0.32], [W * 0.95, H * 0.58], [W * 0.86, H * 0.8], [W * 0.5, H * 0.86], [W * 0.14, H * 0.8]]), 1, 'dark']);
  range(11).forEach((i) => { const x = W * (0.16 + i * 0.068); const l = H * (0.12 + r() * 0.24); s.push(['p', poly([[x - 12, H * 0.16], [x + 12, H * 0.16], [x, H * 0.18 + l]])]); if (i % 2) s.push(['p', poly([[x + 18, H * 0.86], [x + 46, H * 0.86], [x + 32, H * 0.86 - l * 0.7]])]); });
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Sea waves, tsunamis, tides. */
export const swell = ({ a = 1.5 }: P): Art => {
  const H = 1000;
  const W = a * H;
  return { w: W, h: H, m: ['y', 0, 1], s: [['p', `M0 ${H}Q${W * 0.36} ${H * 0.9} ${W * 0.5} ${H * 0.3}Q${W * 0.58} ${-H * 0.02} ${W * 0.76} ${H * 0.02}Q${W * 0.96} ${H * 0.1} ${W * 0.94} ${H * 0.4}Q${W * 0.86} ${H * 0.22} ${W * 0.76} ${H * 0.28}Q${W * 0.66} ${H * 0.4} ${W * 0.74} ${H * 0.72}Q${W * 0.8} ${H * 0.94} ${W} ${H}z`], on(circle(W * 0.6, 0.012 * H, 0.012 * H), 'foam'), ['k', `M${W * 0.3} ${H * 0.93}Q${W * 0.55} ${H * 0.75} ${W * 0.62} ${H * 0.3}`, 10, 'tint'], ['k', `M${W * 0.44} ${H * 0.96}Q${W * 0.62} ${H * 0.85} ${W * 0.66} ${H * 0.5}`, 8, 'tint'], ['k', `M${W * 0.55} ${H * 0.1}Q${W * 0.62} ${H * 0.005} ${W * 0.76} ${H * 0.02}Q${W * 0.96} ${H * 0.1} ${W * 0.94} ${H * 0.4}`, 70, 'foam'], ...range(9).map((i): Shape => inlay(circle(W * (0.62 + i * 0.037), H * (0.09 + 0.012 * i + (i % 3) * 0.03), 26 + (i % 2) * 12), 'foam')), ...range(5).map((i): Shape => inlay(circle(W * (0.75 + i * 0.05), H * (0.985 - (i % 2) * 0.02), 24), 'foam'))] };
};

/** Storms from above. */
export const storm = (_: P, id: string): Art => {
  const r = seeded(id);
  // Seen from orbit: arms of cloud over the sea.
  const s: Shape[] = [on(circle(500, 500, 500), 'ocean')];
  range(3).forEach((a) => { const base = (a / 3) * 6.283; const out: Pt[] = []; const inn: Pt[] = []; range(22).forEach((i) => { const t = i / 21; const q = 70 + 428 * t; const th = base + t * 4.2; const w = 150 * Math.sin(Math.PI * Math.min(1, t + 0.16)) + 10; out.push([500 + q * Math.cos(th), 500 + q * Math.sin(th)]); inn.unshift([500 + (q - w) * Math.cos(th), 500 + (q - w) * Math.sin(th)]); }); s.push(['p', smooth([...out, ...inn], true, 0.13), '', 0.9]); });
  s.push(['p', circle(500, 500, 176)], inlay(circle(500, 500, 44), 'eye'));
  range(18).forEach(() => { const t = r() * 6.283; const q = 380 + r() * 105; s.push(['p', circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 6 + r() * 12)]); });
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

export const tornado = ({ style = 'funnel' }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  // Seen from the side, from the ground to the base of the cloud, metres. The width at the ground is measured.
  const [foot, top, h, n] = style === 'wedge' ? [4200, 5500, 1250, 5] : [75, 330, 420, 12];
  const lean = style === 'wedge' ? 0 : foot * 0.9;
  const cloud = h * (style === 'wedge' ? 1.15 : 0.2);
  const W = top * (style === 'wedge' ? 1.5 : 1.36);
  const k = 1000 / Math.max(W, h + cloud);
  const mid = (t: number) => W / 2 + lean * (0.5 - t) + (style === 'wedge' ? 0 : Math.sin(t * 5) * foot * 0.3);
  const half = (t: number) => (foot + (top - foot) * (1 - t) ** (style === 'wedge' ? 1.7 : 2.4)) / 2;
  const pt = (x: number, y: number): Pt => [x * k, y * k];
  const side = (d: number): Pt[] => range(15).map((i) => { const t = i / 14; return pt(mid(t) + d * half(t), cloud + t * h); });
  s.push(['p', `${poly([...side(-1), ...side(1).reverse()])}`]);
  if (style === 'wedge') {
    // The base of the storm: heavy rolls of cloud side by side, lower in the middle
    range(5).forEach((row) => { const m = [5, 7, 9, 9, 7][row]; const wide = [0.62, 0.8, 1, 1, 0.8][row]; range(m).forEach((i) => { const a = W * (0.075 + r() * 0.035); const b = cloud * (0.17 + r() * 0.05); const x = W / 2 + ((i + 0.5) / m - 0.5) * W * wide; s.push(['p', ellipse(...pt(Math.max(a, Math.min(W - a, x)), Math.max(b, cloud * (0.2 + row * 0.17) + (r() - 0.5) * cloud * 0.08)), a * k, b * k), '', 1, 'stormcloud']); }); });
  } else s.push(['p', smooth(fit(range(18).map((i): Pt => { const a = (i / 18) * 6.283; const q = 1 + 0.1 * Math.sin(i * 2.3) + r() * 0.12; return [q * Math.cos(a), q * Math.sin(a)]; }), W * k, cloud * 1.5 * k)), '', 1, 'stormcloud']);
  // Turning bands on the funnel
  range(n).forEach((i) => { const t = (i + 1.2) / (n + 0.6); const q = half(t) * 0.98; const y = cloud + t * h; s.push(['k', `M${pt(mid(t) - q, y).join(' ')}Q${pt(mid(t), y + h * 0.045).join(' ')} ${pt(mid(t) + q, y - h * 0.012).join(' ')}`, h * k * 0.008]); });
  // Dust thrown up around the foot
  if (style === 'wedge') range(30).forEach((i) => { const q = foot * (0.02 + r() * 0.022); s.push(['p', ellipse(...pt(mid(1) + ((i + 0.5) / 30 - 0.5) * foot * 1.12, cloud + h - q), q * 1.7 * k, q * k), '', 0.9, 'dust']); });
  else for (const d of [-1, 1]) range(5).forEach((i) => { const q = foot * 0.09 * (1.6 - i * 0.24); s.push(['p', circle(...pt(mid(1) + d * (foot / 2 + q + i * foot * 0.13), cloud + h - q - r() * q), q * k), '', 0.85, 'dust']); });
  const x0 = (mid(1) - foot / 2) / W;
  return { w: W * k, h: (cloud + h) * k, s, ms: { width: ['x', x0, x0 + foot / W], height: ['y', 0, 1] } };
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
  return { w: W, h: H, m: ['x', 0, 1], s: [['p', smooth([...up, ...dn], true, 0.15)], ['c', circle(W * 0.968, f(W * 0.968) - t * 0.18, Math.max(1.5, t * 0.13)), 1, 'pupil']] };
};

/** Feathers, leaves, fronds: `a` = width ÷ length. */
export const leaf = ({ a = 0.35, style = 'leaf' }: P): Art => {
  const W = 1000;
  const H = Math.max(24, a * W);
  const y = H / 2;
  const s: Shape[] = [];
  if (style === 'pad') { s.push(['p', circle(500, 500, 500)], ['c', poly([[500, 500], [960, 440], [960, 560]]), 1], ...range(14).map((i): Shape => { const t = 0.35 + (i / 13) * 5.6; return ['k', line(500, 500, 500 + 440 * Math.cos(t), 500 + 440 * Math.sin(t)), 8]; }), ['k', circle(500, 500, 468), 10]); return { w: 1000, h: 1000, s, m: ['x', 0, 1] }; }
  s.push(['p', `M0 ${y}H${W * 0.12}Q${W * 0.3} ${-H * 0.06} ${W * 0.62} ${H * 0.04}Q${W * 0.88} ${H * 0.16} ${W} ${y}Q${W * 0.88} ${H * 0.84} ${W * 0.62} ${H * 0.96}Q${W * 0.3} ${H * 1.06} ${W * 0.12} ${y}z`], ['s', line(Math.max(5, H * 0.05) / 2, y, W * 0.16, y), Math.max(5, H * 0.05), 1, style === 'feather' ? 'bone' : 'stem'], ['k', line(W * 0.13, y, W * 0.96, y), Math.max(4, H * 0.03), style === 'feather' ? 'bone' : 'tint']);
  range(style === 'feather' ? 26 : 8).forEach((i, _, q) => { const x = W * (0.18 + (0.72 * i) / q.length); const l = style === 'feather' ? 0.05 : 0.1; s.push(['k', `${line(x, y, x + W * l, H * 0.08)}${line(x, y, x + W * l, H * 0.92)}`, style === 'feather' ? 2 : Math.max(3, H * 0.012), ...(style === 'feather' ? [] : ['tint'])] as Shape); });
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Flowers from above. */
export const flower = ({ petals = 5, core = 0.3, warts = 0 }: P, id: string): Art => {
  const wide = Math.min(230, 1250 / petals);
  const angle = (i: number) => (i / petals) * 2 * Math.PI;
  // An odd number of petals is less wide than its circle, so the box is taken from the petals themselves.
  const reach = (f: (a: number) => number, g: (a: number) => number) => Math.max(...range(petals).map((i) => 270 * f(angle(i)) + Math.hypot(230 * f(angle(i)), wide * g(angle(i)))));
  const cx = reach((a) => -Math.cos(a), Math.sin);
  const cy = reach((a) => -Math.sin(a), Math.cos);
  const s: Shape[] = range(petals).map((i): Shape => ['p', ellipse(cx + 270 * Math.cos(angle(i)), cy + 270 * Math.sin(angle(i)), 230, wide, (i / petals) * 360)]);
  s.push(...range(petals).map((i): Shape => { const u = angle(i + 0.5); return ['k', line(cx + 180 * Math.cos(u), cy + 180 * Math.sin(u), cx + 330 * Math.cos(u), cy + 330 * Math.sin(u)), 12]; }));
  const r = seeded(id);
  range(petals * warts).forEach((i) => { const u = angle(i % petals) + (r() - 0.5) * 0.7; const q = 500 * core + 40 + r() * (400 - 500 * core); s.push(inlay(circle(cx + q * Math.cos(u), cy + q * Math.sin(u), 9 + r() * 15), 'warts')); });
  s.push(['k', circle(cx, cy, 500 * core), 14], on(circle(cx, cy, 500 * core), 'core'), inlay(circle(cx, cy, 500 * core * 0.45), 'core2', 0.8));
  return { w: cx + 500, h: cy + reach(Math.sin, Math.cos), s, m: ['x', 0, 1] };
};

/**
 * Distances that are not a thing but a way: flights, jumps, falls, altitudes.
 * Measured from the middle of one end mark to the middle of the other.
 */
export const route = ({ style = 'arc' }: P): Art => {
  if (style === 'satellite' || style === 'station') {
    // From the curved ground up to a satellite (drawn much larger than life)
    const s: Shape[] = [on(`M0 1000V984Q200 936 400 984V1000z`, 'sea-ball'), on('M150 972Q190 950 262 962Q250 976 200 978z', 'land'), ['s', 'M0 976Q200 928 400 976', 7, 0.5, 'air']];
    range(13).forEach((i) => s.push(['p', rect(192, 122 + i * 64, 16, 38, 8)]));
    if (style === 'station') s.push(on(rect(20, 38, 360, 9), 'metal'), ...[24, 84, 276, 336].flatMap((x): Shape[] => [on(rect(x, 0, 40, 36), 'solar'), on(rect(x, 49, 40, 36), 'solar'), ['k', line(x + 20, 0, x + 20, 85), 3]]), on(rect(184, 8, 32, 70, 8), 'module'), on(rect(154, 34, 92, 18, 6), 'module'));
    else s.push(on(rect(40, 38, 320, 8), 'metal'), ...[0, 262].flatMap((x): Shape[] => [on(rect(x, 12, 138, 60, 3), 'solar'), ...[1, 2, 3].map((i): Shape => ['k', line(x + i * 34.5, 12, x + i * 34.5, 72), 3]), ['k', line(x, 42, x + 138, 42), 3]]), on(rect(162, 6, 76, 72, 7), 'foil'), on('M166 88Q200 58 234 88z', 'dish'), on(rect(197, 76, 6, 22), 'metal'));
    return { w: 400, h: 1000, s, m: ['y', 0.042, 0.96] };
  }
  if (style === 'altitude') {
    const s: Shape[] = [on(rect(0, 976, 220, 24, 4), 'ground'), on(circle(110, 34, 34), 'goal'), ['p', poly([[110, 84], [146, 150], [74, 150]])]];
    range(12).forEach((i) => s.push(['p', rect(101, 176 + i * 66, 18, 40, 9)]));
    return { w: 220, h: 1000, s, m: ['y', 0.034, 0.976] };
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
  s.push(on(circle(34, H - 34, 34), 'begin'), inlay(circle(34, H - 34, 13), 'dark'), on(circle(W - 34, H - 34, 34), 'goal'));
  return { w: W, h: H, s, m: ['x', 0.034, 0.966] };
};
