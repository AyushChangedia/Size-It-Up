import { circle, ellipse, fit, line, ngon, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const n2 = (v: number) => Math.round(v * 10) / 10;

/** Coins, plates, records, mirrors and other round flat things. */
export const disc = ({ t, style = 'coin', inner, hole }: P, id = ''): Art => {
  const s: Shape[] = [['p', circle(500, 500, 500)]];
  if (style === 'coin') {
    s.push(['k', circle(500, 500, 440), 16]);
    if (inner) s.push(['k', circle(500, 500, inner * 500), 14]);
  } else if (style === 'cd') {
    s.push(['k', circle(500, 500, 190), 10], ['k', circle(500, 500, 470), 6], ['c', 'M500 500L880 180A497 497 0 0 1 980 360z', 0.35], ['c', 'M500 500L120 820A497 497 0 0 1 20 640z', 0.35]);
  } else if (style === 'vinyl') {
    for (const r of [470, 440, 410, 380, 350, 320, 290, 260, 230]) s.push(['k', circle(500, 500, r), 5]);
    s.push(['c', circle(500, 500, 190), 1], ['p', circle(500, 500, 176)]);
  } else if (style === 'plate') {
    s.push(['k', circle(500, 500, 330), 12], ['k', circle(500, 500, 462), 7]);
  } else if (style === 'manhole') {
    s.push(['k', circle(500, 500, 430), 18]);
    for (const i of range(7)) s.push(['k', line(170 + i * 110, 210, 170 + i * 110, 790), 16], ['k', line(210, 170 + i * 110, 790, 170 + i * 110), 16]);
  } else if (style === 'mirror') {
    s.push(['c', circle(500, 500, 470), 0.72], ['p', 'M250 560L560 250L620 310L310 620z', '', 0.5], ['p', 'M420 700L700 420L725 445L445 725z', '', 0.5]);
  } else if (style === 'dartboard') {
    for (const i of range(20)) {
      const a = ((i + 0.5) / 20) * Math.PI * 2;
      s.push(['k', line(500 + 35 * Math.cos(a), 500 + 35 * Math.sin(a), 500 + 380 * Math.cos(a), 500 + 380 * Math.sin(a)), 7]);
    }
    for (const r of [380, 360, 240, 220, 36]) s.push(['k', circle(500, 500, r), 9]);
  } else if (style === 'hoop') {
    s[0] = ['s', circle(500, 500, 482), 36];
  } else if (style === 'lid') {
    s.push(['k', circle(500, 500, 450), 10], ['c', circle(500, 500, 60), 1]);
  } else if (style === 'saw') {
    s[0] = ['p', poly(range(72).map((i): Pt => { const a = (i / 72) * Math.PI * 2; const r = i % 2 ? 455 : 500; return [500 + r * Math.cos(a), 500 + r * Math.sin(a)]; }))];
  } else if (style === 'drum') {
    s.push(['k', circle(500, 500, 455), 12], ...range(10).map((i): Shape => { const a = (i / 10) * Math.PI * 2; return ['c', circle(500 + 478 * Math.cos(a), 500 + 478 * Math.sin(a), 13), 1]; }));
  } else if (style === 'whorl') {
    // A spiral saw of teeth: Helicoprion's lower jaw.
    const n = 34;
    s.length = 0;
    s.push(['p', `M${range(n * 2).map((i) => { const a = (i / (n * 2)) * Math.PI * 2; const r = i % 2 ? 430 : 500; return `${n2(500 + Math.cos(a) * r)} ${n2(500 + Math.sin(a) * r)}`; }).join('L')}z`]);
    const turn = (off: number): string => `M${range(110).map((i) => { const a = (i / 110) * Math.PI * 2 * 3.1 + off; const r = 60 + 330 * (i / 110); return `${n2(500 + Math.cos(a) * r)} ${n2(500 + Math.sin(a) * r)}`; }).join('L')}`;
    s.push(['k', turn(0), 26], ['c', circle(500, 500, 58), 1]);
  } else if (style === 'iris') {
    for (const i of range(28)) { const a = (i / 28) * Math.PI * 2; const r = i % 2 ? 430 : 360; s.push(['k', line(500 + Math.cos(a) * 225, 500 + Math.sin(a) * 225, 500 + Math.cos(a) * r, 500 + Math.sin(a) * r), 11]); }
    s.push(['c', circle(500, 500, 180), 1]);
  } else if (style === 'patch' || style === 'log') {
    // An uneven edge that still touches both sides of the box: a pond or a colony from above, or a trunk cut across.
    const log = style === 'log';
    const n = log ? 26 : 16;
    const r = seeded(id);
    const edge = range(n).map((i): Pt => { const a = (i / n) * Math.PI * 2; const q = 0.86 + r() * 0.14; return [500 + Math.cos(a) * q * 500, 500 + Math.sin(a) * q * 500]; });
    const rim = fit(edge, 1000, 1000);
    const ring = (k: number) => smooth(rim.map(([x, y]): Pt => [500 + (x - 500) * k, 500 + (y - 500) * k]), true);
    s[0] = ['p', ring(1)];
    if (log) {
      s.push(...[0.89, 0.75, 0.62, 0.5, 0.38, 0.27, 0.16].map((k, i): Shape => ['k', ring(k), i ? 9 : 20]));
      for (const [a, from, to] of [[0.5, 0, 0.66], [2.4, 0, 0.45], [4.3, 0, 0.58], [1.5, 0.7, 0.98], [3.4, 0.6, 0.98], [5.4, 0.72, 0.98]]) s.push(['k', line(500 + 500 * Math.cos(a) * from, 500 + 500 * Math.sin(a) * from, 500 + 500 * Math.cos(a) * to, 500 + 500 * Math.sin(a) * to), 13]);
    } else s.push(['k', ring(0.84), 14], ['k', ring(0.62), 14], ['c', ring(0.34), 1]);
  }
  if (hole) s.push(['c', circle(500, 500, hole * 500), 1]);
  if (t) s.push(['t', String(t), 500, 500 + (t.length > 3 ? 95 : 130), t.length > 4 ? 230 : t.length > 2 ? 300 : 380, 'cut']);
  return { w: 1000, h: 1000, s };
};

export const ball = ({ style = 'plain', t }: P): Art => {
  const s: Shape[] = [['p', circle(500, 500, 500)]];
  if (style === 'plain') s.push(['k', 'M215 330A330 330 0 0 1 400 185', 34]);
  if (style === 'cricket') s.push(['k', 'M470 4C540 300 540 700 470 996', 12], ['k', 'M530 4C600 300 600 700 530 996', 12], ...range(13).map((i): Shape => ['k', line(502, 90 + i * 68, 566, 90 + i * 68), 9]));
  if (style === 'number') s.push(['c', circle(500, 500, 235), 1], ['t', String(t ?? 8), 500, 610, 320, 'ink']);
  if (style === 'marble') s.push(['k', 'M150 640C320 300 620 760 860 340', 60], ['k', 'M250 780C420 520 640 840 800 610', 26]);
  if (style === 'golf') for (const y of range(9)) for (const x of range(9)) { const px = 100 + x * 100 + (y % 2) * 50; const py = 100 + y * 100; if (Math.hypot(px - 500, py - 500) < 440) s.push(['c', circle(px, py, 24), 0.55]); }
  if (style === 'eye') s.push(['c', circle(500, 500, 235), 1], ['p', circle(500, 500, 205)], ['c', circle(500, 500, 95), 1], ['p', circle(545, 455, 30)]);
  if (style === 'beach') s.push(['k', 'M430 330C250 360 90 480 20 620M430 330C400 180 420 80 500 0M430 330C600 270 800 280 970 370M430 330C560 470 640 700 610 985M430 330C300 520 240 760 270 950', 20], ['p', circle(430, 330, 48)]);
  if (style === 'coconut') s.push(['c', circle(395, 395, 52), 1], ['c', circle(590, 370, 52), 1], ['c', circle(505, 560, 58), 1], ['k', 'M110 760C300 860 480 890 700 850M60 640C130 700 200 740 290 770M760 760C830 700 880 640 910 570M880 440C870 330 830 240 770 180M130 330C180 230 260 150 350 110', 16]);
  if (style === 'yarn') s.push(['k', 'M60 400C300 200 700 200 940 420', 14], ['k', 'M20 540C300 340 700 340 980 560', 14], ['k', 'M70 690C320 480 680 480 930 700', 14], ['k', 'M400 20C250 300 260 700 420 980', 14], ['k', 'M600 20C750 300 740 700 580 980', 14]);
  return { w: 1000, h: 1000, s };
};

const FACE = (cx: number, cy: number, r: number): string => `${circle(cx, cy - r * 0.55, r * 0.5)}M${cx - r} ${cy + r}C${cx - r} ${cy + r * 0.1} ${cx - r * 0.4} ${cy} ${cx} ${cy}C${cx + r * 0.4} ${cy} ${cx + r} ${cy + r * 0.1} ${cx + r} ${cy + r}z`;

/** Paper, cards, doors, signs, paintings: rectangles with true proportions (w × h in any unit). */
export const flat = ({ w = 210, h = 297, style = 'paper', t }: P): Art => {
  const k = 1000 / Math.max(w, h);
  const W = w * k;
  const H = h * k;
  const m = Math.min(W, H);
  const s: Shape[] = [];
  const body = (r = 0) => s.push(['p', rect(0, 0, W, H, r)]);
  if (style === 'paper') {
    body(m * 0.012);
    const top = H * 0.12;
    range(9).forEach((i) => s.push(['k', line(W * 0.12, top + (i * H * 0.76) / 8, W * (i % 4 === 3 ? 0.6 : 0.88), top + (i * H * 0.76) / 8), m * 0.018]));
  } else if (style === 'blank') body(m * 0.02);
  else if (style === 'card') {
    body(m * 0.06);
    s.push(['c', rect(0, H * 0.14, W, H * 0.17), 1], ['c', rect(W * 0.08, H * 0.45, W * 0.15, H * 0.2, m * 0.04), 1], ['k', line(W * 0.08, H * 0.82, W * 0.55, H * 0.82), m * 0.05]);
  } else if (style === 'note') {
    body(m * 0.02);
    s.push(['k', rect(m * 0.07, m * 0.07, W - m * 0.14, H - m * 0.14), m * 0.025], ['c', ellipse(W * 0.5, H * 0.5, m * 0.24, m * 0.32), 1], ['p', FACE(W * 0.5, H * 0.56, m * 0.17)]);
    if (t) s.push(['t', String(t), W * 0.15, H * 0.6, m * 0.28, 'cut'], ['t', String(t), W * 0.85, H * 0.6, m * 0.28, 'cut']);
  } else if (style === 'stamp') {
    const r = m * 0.035;
    const nx = Math.round(W / (r * 3));
    const ny = Math.round(H / (r * 3));
    body();
    range(nx + 1).forEach((i) => s.push(['c', circle((i * W) / nx, 0, r), 1], ['c', circle((i * W) / nx, H, r), 1]));
    range(ny + 1).forEach((i) => s.push(['c', circle(0, (i * H) / ny, r), 1], ['c', circle(W, (i * H) / ny, r), 1]));
    s.push(['k', rect(m * 0.12, m * 0.12, W - m * 0.24, H - m * 0.24), m * 0.03], ['c', FACE(W * 0.5, H * 0.58, m * 0.22), 1]);
  } else if (style === 'book') {
    body(m * 0.02);
    s.push(['k', line(W * 0.08, 0, W * 0.08, H), m * 0.015], ['k', line(W * 0.24, H * 0.24, W * 0.84, H * 0.24), m * 0.05], ['k', line(W * 0.24, H * 0.34, W * 0.7, H * 0.34), m * 0.05], ['k', line(W * 0.24, H * 0.84, W * 0.55, H * 0.84), m * 0.025]);
  } else if (style === 'passport') {
    body(m * 0.05);
    s.push(['k', circle(W / 2, H * 0.45, m * 0.2), m * 0.03], ['k', `${ellipse(W / 2, H * 0.45, m * 0.09, m * 0.2)}${line(W / 2 - m * 0.2, H * 0.45, W / 2 + m * 0.2, H * 0.45)}`, m * 0.02], ['k', line(W * 0.25, H * 0.16, W * 0.75, H * 0.16), m * 0.05], ['k', line(W * 0.32, H * 0.78, W * 0.68, H * 0.78), m * 0.035]);
  } else if (style === 'door') {
    body(m * 0.01);
    [[0.14, 0.07, 0.72, 0.36], [0.14, 0.5, 0.72, 0.42]].forEach(([x, y, a, b]) => s.push(['k', rect(W * x, H * y, W * a, H * b, m * 0.02), m * 0.035]));
    s.push(['c', circle(W * 0.9, H * 0.52, m * 0.035), 1]);
  } else if (style === 'window') {
    body(m * 0.01);
    range(4).forEach((i) => s.push(['c', rect(W * (0.07 + (i % 2) * 0.45), H * (0.06 + Math.floor(i / 2) * 0.46), W * 0.41, H * 0.42), 0.85]));
  } else if (style === 'portrait' || style === 'landscape') {
    body(m * 0.01);
    s.push(['k', rect(m * 0.05, m * 0.05, W - m * 0.1, H - m * 0.1), m * 0.02]);
    if (style === 'portrait') s.push(['c', FACE(W / 2, H * 0.62, m * 0.28), 1]);
    else s.push(['c', poly([[W * 0.07, H * 0.8], [W * 0.3, H * 0.42], [W * 0.44, H * 0.62], [W * 0.62, H * 0.32], [W * 0.93, H * 0.8]]), 0.9], ['c', circle(W * 0.8, H * 0.27, m * 0.07), 0.9]);
  } else if (style === 'container') {
    body();
    const c = Math.round(W / (m * 0.14));
    range(c - 1).forEach((i) => s.push(['k', line(((i + 1) * W) / c, H * 0.08, ((i + 1) * W) / c, H * 0.92), m * 0.03]));
  } else if (style === 'board') {
    body(m * 0.02);
    const c = 8;
    const o = m * 0.05;
    const q = (W - 2 * o) / c;
    range(c * Math.floor((H - 2 * o) / q + 0.01)).forEach((i) => { const x = i % c; const y = Math.floor(i / c); if ((x + y) % 2) s.push(['c', rect(o + x * q, o + y * q, q, q), 0.85]); });
  } else if (style === 'cube3') {
    body(m * 0.05);
    range(9).forEach((i) => s.push(['k', rect(W * (0.04 + (i % 3) * 0.31), H * (0.04 + Math.floor(i / 3) * 0.31), W * 0.3, H * 0.3, m * 0.04), m * 0.03]));
    [1, 4, 6].forEach((i) => s.push(['c', rect(W * (0.06 + (i % 3) * 0.31), H * (0.06 + Math.floor(i / 3) * 0.31), W * 0.26, H * 0.26, m * 0.03), 0.4]));
  } else if (style === 'solar' || style === 'tile') {
    body(m * 0.02);
    const nx = Math.max(2, Math.round((W / m) * 6));
    const ny = Math.max(2, Math.round((H / m) * 6));
    range(nx - 1).forEach((i) => s.push(['k', line(((i + 1) * W) / nx, 0, ((i + 1) * W) / nx, H), m * 0.012]));
    range(ny - 1).forEach((i) => s.push(['k', line(0, ((i + 1) * H) / ny, W, ((i + 1) * H) / ny), m * 0.012]));
  } else if (style === 'mattress') {
    body(m * 0.08);
    const nx = Math.max(3, Math.round((W / m) * 5));
    const ny = Math.max(3, Math.round((H / m) * 5));
    range(nx * ny).forEach((i) => s.push(['c', circle(((i % nx) + 0.5) * (W / nx), (Math.floor(i / nx) + 0.5) * (H / ny), m * 0.014), 1]));
    s.push(['k', rect(m * 0.05, m * 0.05, W - m * 0.1, H - m * 0.1, m * 0.05), m * 0.012]);
  } else if (style === 'ruler') {
    body(m * 0.05);
    const c = 30;
    range(c + 1).forEach((i) => s.push(['k', line(W * (0.01 + (0.98 * i) / c), 0, W * (0.01 + (0.98 * i) / c), H * (i % 5 ? 0.3 : 0.55)), m * 0.05]));
  } else if (style === 'billboard') {
    s.push(['p', rect(0, 0, W, H * 0.62, m * 0.02)], ['p', rect(W * 0.22, H * 0.62, W * 0.03, H * 0.38)], ['p', rect(W * 0.75, H * 0.62, W * 0.03, H * 0.38)], ['k', rect(m * 0.05, m * 0.05, W - m * 0.1, H * 0.62 - m * 0.1), m * 0.02]);
  } else if (style === 'screen') {
    body(m * 0.03);
    s.push(['c', rect(m * 0.03, m * 0.03, W - m * 0.06, H - m * 0.06, m * 0.015), 0.82], ['p', poly([[W * 0.1, H * 0.9], [W * 0.45, H * 0.1], [W * 0.56, H * 0.1], [W * 0.21, H * 0.9]]), '', 0.16]);
  } else if (style === 'rug') {
    body();
    s.push(['k', rect(m * 0.1, m * 0.1, W - m * 0.2, H - m * 0.2), m * 0.03], ['c', poly([[W / 2, H * 0.24], [W * 0.72, H / 2], [W / 2, H * 0.76], [W * 0.28, H / 2]]), 1], ['p', poly([[W / 2, H * 0.36], [W * 0.62, H / 2], [W / 2, H * 0.64], [W * 0.38, H / 2]])]);
  } else if (style === 'sign') {
    body(m * 0.05);
    s.push(['k', rect(m * 0.06, m * 0.06, W - m * 0.12, H - m * 0.12, m * 0.03), m * 0.03]);
  } else if (style === 'ticket') {
    body(m * 0.05);
    s.push(['c', circle(W * 0.72, 0, m * 0.09), 1], ['c', circle(W * 0.72, H, m * 0.09), 1], ['k', line(W * 0.72, H * 0.16, W * 0.72, H * 0.84), m * 0.02], ['k', line(W * 0.08, H * 0.3, W * 0.5, H * 0.3), m * 0.07], ['k', line(W * 0.08, H * 0.6, W * 0.36, H * 0.6), m * 0.05]);
  } else if (style === 'polaroid') {
    body(m * 0.01);
    s.push(['c', rect(W * 0.06, W * 0.06, W * 0.88, W * 0.88), 0.85]);
  } else if (style === 'memory') {
    s.push(['p', poly([[0, H * 0.16], [W * 0.2, 0], [W, 0], [W, H], [0, H]])], ...range(6).map((i): Shape => ['c', rect(W * (0.26 + i * 0.115), H * 0.06, W * 0.07, H * 0.2), 1]), ['k', line(W * 0.18, H * 0.6, W * 0.82, H * 0.6), m * 0.05]);
  } else if (style === 'sim') {
    s.push(['p', poly([[0, 0], [W * 0.76, 0], [W, H * 0.18], [W, H], [0, H]])], ['c', rect(W * 0.17, H * 0.36, W * 0.66, H * 0.48, m * 0.06), 1], ['p', rect(W * 0.23, H * 0.41, W * 0.25, H * 0.38, m * 0.03)], ['p', rect(W * 0.52, H * 0.41, W * 0.25, H * 0.38, m * 0.03)]);
  } else if (style === 'domino') {
    body(m * 0.12);
    s.push(['k', line(W * 0.12, H / 2, W * 0.88, H / 2), m * 0.03], ...[[0.3, 0.12], [0.7, 0.38], [0.5, 0.25], [0.3, 0.62], [0.7, 0.62], [0.3, 0.88], [0.7, 0.88]].map(([x, y]): Shape => ['c', circle(W * x, H * y, m * 0.09), 1]));
  } else if (style === 'brick') {
    body(m * 0.02);
    [0.25, 0.5, 0.75].forEach((x) => s.push(['c', ellipse(W * x, H / 2, m * 0.16, m * 0.2), 1]));
  } else if (style === 'plank') {
    body(m * 0.02);
    [0.3, 0.55, 0.78].forEach((y, i) => s.push(['k', `M${W * (0.06 + i * 0.1)} ${H * y}C${W * 0.4} ${H * (y - 0.12)} ${W * 0.6} ${H * (y + 0.12)} ${W * (0.94 - i * 0.07)} ${H * y}`, m * 0.03]));
  } else if (style === 'billiard') {
    body(m * 0.05);
    s.push(['c', rect(m * 0.08, m * 0.08, W - m * 0.16, H - m * 0.16), 0.75], ...[[0.045, 0.08], [0.5, 0.05], [0.955, 0.08], [0.045, 0.92], [0.5, 0.95], [0.955, 0.92]].map(([x, y]): Shape => ['c', circle(W * x, H * y, m * 0.05), 1]));
  } else if (style === 'trampoline') {
    const q = H * 0.09;
    const leg = (x: number): Shape => ['s', `M${W * x} ${q}V${H - q / 2}H${W * (x + 0.24)}V${q}`, q];
    s.push(['p', rect(0, 0, W, q * 2.1, q)], ['k', line(W * 0.05, q * 1.05, W * 0.95, q * 1.05), q * 0.4], leg(0.05), leg(0.71));
  } else if (style === 'net') {
    body();
    range(Math.round((W / m) * 6)).forEach((i) => s.push(['k', line(((i + 1) * m) / 6, H * 0.08, ((i + 1) * m) / 6, H), m * 0.03]));
    range(5).forEach((i) => s.push(['k', line(0, H * (0.22 + i * 0.15), W, H * (0.22 + i * 0.15)), m * 0.03]));
  } else if (style === 'keyboard') {
    // Rows of keys over the lower part of a slab; the taller the slab, the more of it stays plain.
    body(m * 0.07);
    const keysH = Math.min(H * 0.84, W * 0.3);
    const top = H - keysH - m * 0.07;
    const q = keysH / 5;
    range(5).forEach((row) => {
      const inset = W * 0.035;
      if (row === 4) { s.push(['c', rect(W * 0.27, top + row * q, W * 0.42, q * 0.82, q * 0.16), 0.9], ['c', rect(inset, top + row * q, W * 0.2, q * 0.82, q * 0.16), 0.9], ['c', rect(W * 0.725, top + row * q, W * 0.24, q * 0.82, q * 0.16), 0.9]); return; }
      const n = Math.max(8, Math.round((W - 2 * inset) / q));
      const step = (W - 2 * inset) / n;
      range(n).forEach((i) => s.push(['c', rect(inset + i * step, top + row * q, step * 0.84, q * 0.82, q * 0.16), 0.9]));
    });
  } else if (style === 'circuit') {
    // A circuit board: mounting holes, a big chip, small chips, a pin header and plugs at the edge.
    body(m * 0.05);
    [[0.06, 0.09], [0.94, 0.09], [0.06, 0.91], [0.94, 0.91]].forEach(([x, y]) => s.push(['c', circle(W * x, H * y, m * 0.035), 1]));
    s.push(['c', rect(W * 0.3, H * 0.34, m * 0.3, m * 0.3, m * 0.02), 0.9], ['c', rect(W * 0.56, H * 0.4, m * 0.2, m * 0.16, m * 0.02), 0.9], ['c', rect(W * 0.14, H * 0.42, m * 0.1, m * 0.2, m * 0.01), 0.9]);
    range(16).forEach((i) => s.push(['c', rect(W * (0.14 + i * 0.038), H * 0.07, W * 0.018, H * 0.05), 1]));
    [[0.16, 0.12], [0.4, 0.1], [0.62, 0.14]].forEach(([x, a]) => s.push(['c', rect(W * x, H * 0.86, W * a, H * 0.14), 0.8]));
    [0.2, 0.44, 0.68].forEach((y) => s.push(['c', rect(W * 0.86, H * y, W * 0.14, H * 0.17), 0.8]));
    s.push(['k', `M${W * 0.52} ${H * 0.3}H${W * 0.74}V${H * 0.36}`, m * 0.012], ['k', `M${W * 0.36} ${H * 0.76}V${H * 0.8}H${W * 0.7}V${H * 0.62}`, m * 0.012]);
  } else if (style === 'stack') {
    // Loose sheets or notes piled up.
    const n = Math.max(6, Math.min(26, Math.round(H / (m * 0.09))));
    const q = H / n;
    range(n).forEach((i) => { const d = W * 0.018 * ((i * 7) % 5) / 4; s.push(['p', rect(i === 0 || i === n - 1 ? 0 : d, i * q, W - (i === 0 || i === n - 1 ? 0 : d + W * 0.014 * ((i * 3) % 4) / 3), q * 0.8, q * 0.1)]); });
    s.push(['p', rect(0, H - q, W, q, q * 0.1)]);
  } else body(m * 0.02);
  return { w: W, h: H, s };
};

/** Phones, tablets, laptops, monitors, TVs, consoles. */
export const device = ({ w = 71, h = 147, style = 'phone', t }: P): Art => {
  const k = 1000 / Math.max(w, h);
  const W = w * k;
  const H = h * k;
  const m = Math.min(W, H);
  const s: Shape[] = [];
  const glare = (x: number, y: number, a: number, b: number): Shape => ['p', poly([[x + a * 0.12, y + b * 0.92], [x + a * 0.5, y + b * 0.08], [x + a * 0.62, y + b * 0.08], [x + a * 0.24, y + b * 0.92]]), '', 0.14];
  if (style === 'phone') {
    s.push(['p', rect(0, 0, W, H, m * 0.13)], ['c', rect(m * 0.04, m * 0.04, W - m * 0.08, H - m * 0.08, m * 0.1), 0.85], glare(m * 0.04, m * 0.04, W - m * 0.08, H - m * 0.08), ['p', rect(W / 2 - m * 0.14, m * 0.09, m * 0.28, m * 0.08, m * 0.04)]);
  } else if (style === 'homebutton') {
    s.push(['p', rect(0, 0, W, H, m * 0.13)], ['c', rect(m * 0.06, H * 0.12, W - m * 0.12, H * 0.74), 0.85], glare(m * 0.06, H * 0.12, W - m * 0.12, H * 0.74), ['c', circle(W / 2, H * 0.93, m * 0.07), 1], ['k', line(W / 2 - m * 0.1, H * 0.06, W / 2 + m * 0.1, H * 0.06), m * 0.025]);
  } else if (style === 'keypad') {
    s.push(['p', rect(0, 0, W, H, m * 0.24)], ['c', rect(W * 0.14, H * 0.13, W * 0.72, H * 0.26, m * 0.04), 0.9]);
    range(12).forEach((i) => s.push(['c', rect(W * (0.14 + (i % 3) * 0.26), H * (0.54 + Math.floor(i / 3) * 0.098), W * 0.2, H * 0.062, m * 0.05), 1]));
    s.push(['c', rect(W * 0.32, H * 0.42, W * 0.36, H * 0.07, m * 0.05), 1]);
  } else if (style === 'brick') {
    // The first mobile phones: measured without the antenna.
    const ant = H * 0.42;
    const at = (y: number) => ant + H * y;
    s.push(['p', rect(W * 0.62, 0, W * 0.2, ant + H * 0.05, W * 0.1)], ['p', rect(0, ant, W, H, m * 0.16)], ['k', line(0, at(0.27), W, at(0.27)), m * 0.05], ['c', rect(W * 0.18, at(0.31), W * 0.64, H * 0.045, m * 0.03), 0.9]);
    range(4).forEach((i) => s.push(['k', line(W * 0.24, at(0.07 + i * 0.045), W * 0.76, at(0.07 + i * 0.045)), m * 0.06]));
    range(18).forEach((i) => s.push(['c', rect(W * (0.14 + (i % 3) * 0.26), at(0.39 + Math.floor(i / 3) * 0.075), W * 0.2, H * 0.045, m * 0.04), 1]));
    range(3).forEach((i) => s.push(['k', line(W * 0.36, at(0.87 + i * 0.03), W * 0.64, at(0.87 + i * 0.03)), m * 0.05]));
    return { w: W, h: ant + H, s, ms: { height: ['y', ant / (ant + H), 1], width: ['x', 0, 1] } };
  } else if (style === 'tablet') {
    s.push(['p', rect(0, 0, W, H, m * 0.06)], ['c', rect(m * 0.05, m * 0.05, W - m * 0.1, H - m * 0.1, m * 0.03), 0.85], glare(m * 0.05, m * 0.05, W - m * 0.1, H - m * 0.1));
  } else if (style === 'laptop') {
    const lid = H * 0.94;
    s.push(['p', rect(W * 0.07, 0, W * 0.86, lid, m * 0.04)], ['c', rect(W * 0.095, m * 0.045, W * 0.81, lid - m * 0.1, m * 0.015), 0.85], glare(W * 0.095, m * 0.045, W * 0.81, lid - m * 0.1), ['p', `M0 ${lid}H${W}V${H - m * 0.02}Q${W} ${H} ${W - m * 0.05} ${H}H${m * 0.05}Q0 ${H} 0 ${H - m * 0.02}z`], ['c', rect(W * 0.42, lid, W * 0.16, m * 0.018), 1]);
  } else if (style === 'laptop-top') {
    s.push(['p', rect(0, 0, W, H, m * 0.05)], ['c', circle(W / 2, H / 2, m * 0.08), 1]);
  } else if (style === 'tv' || style === 'monitor') {
    const lid = style === 'tv' ? H * 0.95 : H * 0.74;
    s.push(['p', rect(0, 0, W, lid, m * 0.015)], ['c', rect(m * 0.022, m * 0.022, W - m * 0.044, lid - m * 0.05), 0.85], glare(m * 0.022, m * 0.022, W - m * 0.044, lid - m * 0.05));
    if (style === 'tv') s.push(['p', poly([[W * 0.16, lid], [W * 0.18, lid], [W * 0.21, H], [W * 0.11, H]])], ['p', poly([[W * 0.82, lid], [W * 0.84, lid], [W * 0.89, H], [W * 0.79, H]])]);
    else s.push(['p', poly([[W * 0.45, lid], [W * 0.55, lid], [W * 0.56, H * 0.96], [W * 0.44, H * 0.96]])], ['p', rect(W * 0.32, H * 0.955, W * 0.36, H * 0.045, m * 0.02)]);
  } else if (style === 'handheld') {
    s.push(['p', rect(0, 0, W, H, m * 0.16)], ['c', rect(W * 0.17, H * 0.09, W * 0.66, H * 0.82, m * 0.03), 0.88], glare(W * 0.17, H * 0.09, W * 0.66, H * 0.82), ['c', circle(W * 0.085, H * 0.28, m * 0.1), 1], ['c', circle(W * 0.915, H * 0.62, m * 0.1), 1], ...[[0.085, 0.53], [0.085, 0.75], [0.06, 0.64], [0.11, 0.64], [0.915, 0.18], [0.915, 0.4], [0.89, 0.29], [0.94, 0.29]].map(([x, y]): Shape => ['c', circle(W * x, H * y, m * 0.035), 1]));
  } else if (style === 'gameboy') {
    s.push(['p', rect(0, 0, W, H, m * 0.06)], ['c', rect(W * 0.14, H * 0.1, W * 0.72, H * 0.38, m * 0.03), 0.9], ['p', rect(W * 0.25, H * 0.14, W * 0.5, H * 0.3), '', 0.35], ['c', `${rect(W * 0.12, H * 0.66, W * 0.27, H * 0.055)}`, 1], ['c', rect(W * 0.225, H * 0.62, W * 0.06, H * 0.135), 1], ['c', circle(W * 0.66, H * 0.71, m * 0.075), 1], ['c', circle(W * 0.83, H * 0.665, m * 0.075), 1], ['k', line(W * 0.36, H * 0.86, W * 0.44, H * 0.84), m * 0.04], ['k', line(W * 0.52, H * 0.86, W * 0.6, H * 0.84), m * 0.04]);
  } else if (style === 'console') {
    s.push(['p', rect(0, 0, W, H, m * 0.05)], ['k', line(W * 0.08, H * 0.5, W * 0.6, H * 0.5), m * 0.03], ['c', circle(W * 0.88, H * 0.5, m * 0.07), 1]);
  } else if (style === 'watch') {
    s.push(['p', poly([[W * 0.2, 0], [W * 0.8, 0], [W * 0.86, H * 0.24], [W * 0.14, H * 0.24]])], ['p', poly([[W * 0.2, H], [W * 0.8, H], [W * 0.86, H * 0.76], [W * 0.14, H * 0.76]])], ['p', rect(0, H * 0.22, W, H * 0.56, m * 0.24)], ['c', rect(W * 0.08, H * 0.27, W * 0.84, H * 0.46, m * 0.19), 0.88]);
  } else if (style === 'cube') {
    s.push(['p', rect(0, 0, W, H, m * 0.08)], ['c', circle(W / 2, H * 0.42, m * 0.24), 0.9], ['p', circle(W / 2, H * 0.42, m * 0.13)]);
  } else if (style === 'pixel') {
    range(3).forEach((i) => s.push(['p', rect(i * W * 0.355, 0, W * 0.29, H, m * 0.05), '', [1, 0.75, 0.5][i]]));
  } else if (style === 'panel') {
    s.push(['p', rect(0, 0, W, H, m * 0.05)], ['k', line(W * 0.04, H * 0.06, W * 0.04, H * 0.94), m * 0.012], ['k', line(W * 0.42, H * 0.1, W * 0.58, H * 0.1), m * 0.03]);
  } else if (style === 'strings') {
    // Light sensors on strings, frozen into a block of ice.
    s.push(['p', rect(0, 0, W, H), '', 0.28]);
    range(9).forEach((i) => { const x = W * (0.08 + i * 0.105); s.push(['p', rect(x - 1.5, 0, 3, H)], ...range(10).map((j): Shape => ['p', circle(x, H * (0.05 + j * 0.1), m * 0.013)])); });
  } else if (style === 'solar') {
    s.push(['p', rect(0, 0, W, H, m * 0.03)], ...[0, 1, 2, 3].map((i): Shape => ['c', rect(W * (0.09 + (i % 2) * 0.43), H * (0.09 + Math.floor(i / 2) * 0.43), W * 0.39, H * 0.39, m * 0.05), 0.72]), ...range(4).map((i): Shape => ['p', rect(W * (0.18 + Math.floor(i / 2) * 0.43 + (i % 2) * 0.13), H * 0.09, W * 0.012, H * 0.82)]));
  } else if (style === 'action') {
    s.push(['p', rect(0, 0, W, H, m * 0.12)], ['c', rect(W * 0.08, H * 0.2, W * 0.42, H * 0.6, m * 0.05), 0.8], ['c', rect(W * 0.57, H * 0.13, W * 0.36, W * 0.36, m * 0.1), 1], ['p', circle(W * 0.75, H * 0.13 + W * 0.18, W * 0.145)], ['c', circle(W * 0.75, H * 0.13 + W * 0.18, W * 0.085), 1]);
  } else if (style === 'gamecube') {
    s.push(['p', rect(0, 0, W, H, m * 0.08)], ['k', line(0, H * 0.24, W, H * 0.24), m * 0.025], ...range(4).map((i): Shape => ['c', circle(W * (0.17 + i * 0.22), H * 0.5, m * 0.105), 1]), ...[0.2, 0.56].map((x): Shape => ['c', rect(W * x, H * 0.74, W * 0.24, H * 0.13, m * 0.03), 1]));
  } else if (style === 'disks') {
    s.push(['p', rect(0, 0, W, H, m * 0.02)], ['c', rect(W * 0.12, H * 0.14, W * 0.76, H * 0.62, m * 0.02), 0.92], ['p', rect(W * 0.485, H * 0.14, W * 0.03, H * 0.62)], ...range(16).map((i): Shape => ['p', rect(W * 0.18, H * (0.17 + i * 0.036), W * 0.64, H * 0.014)]), ['k', line(W * 0.12, H * 0.87, W * 0.88, H * 0.87), m * 0.012]);
  } else if (style === 'quantum') {
    // A glass cube with the cooled machine hanging from its lid.
    s.push(['p', rect(0, 0, W, H), '', 0.3], ['p', rect(0, 0, W, H * 0.07)], ['p', rect(0, H * 0.95, W, H * 0.05)], ['p', rect(0, 0, W * 0.02, H)], ['p', rect(W * 0.98, 0, W * 0.02, H)], ['p', rect(W * 0.32, H * 0.07, W * 0.36, H * 0.66, m * 0.04)], ['p', rect(W * 0.37, H * 0.7, W * 0.26, H * 0.09, m * 0.045)], ['k', line(W * 0.32, H * 0.2, W * 0.68, H * 0.2), m * 0.008]);
  } else if (style === 'rack') {
    s.push(['p', rect(0, 0, W, H, m * 0.03)], ...range(14).map((i): Shape => ['k', line(W * 0.1, H * (0.05 + i * 0.066), W * 0.9, H * (0.05 + i * 0.066)), H * 0.01]), ...range(13).map((i): Shape => ['c', circle(W * 0.82, H * (0.083 + i * 0.066), m * 0.035), 1]));
  } else if (style === 'tower') {
    s.push(['p', rect(0, 0, W, H, m * 0.05)], ['k', line(W * 0.18, H * 0.12, W * 0.82, H * 0.12), m * 0.05], ['c', circle(W * 0.5, H * 0.26, m * 0.09), 1], ...range(6).map((i): Shape => ['k', line(W * 0.2, H * (0.6 + i * 0.05), W * 0.8, H * (0.6 + i * 0.05)), m * 0.04]));
  } else s.push(['p', rect(0, 0, W, H, m * 0.06)]);
  if (t) s.push(['t', String(t), W / 2, H * 0.56, m * 0.2, 'cut']);
  return { w: W, h: H, s };
};

/** Microchips: a packaged chip with pins or a bare die with its blocks. */
export const chip = ({ w = 10, h = 10, style = 'die', pins = 10 }: P, id: string): Art => {
  const k = 1000 / Math.max(w, h);
  const W = w * k;
  const H = h * k;
  const m = Math.min(W, H);
  const r = seeded(id);
  if (style === 'dip') {
    const s: Shape[] = [['p', rect(0, H * 0.12, W, H * 0.76, m * 0.04)], ['c', circle(W * 0.05, H * 0.5, H * 0.09), 1]];
    range(pins).forEach((i) => { const x = W * ((i + 0.5) / pins) - W * 0.016; s.push(['p', rect(x, 0, W * 0.032, H * 0.12)], ['p', rect(x, H * 0.88, W * 0.032, H * 0.12)]); });
    return { w: W, h: H, s };
  }
  const s: Shape[] = [['p', rect(0, 0, W, H, m * 0.015)]];
  const split = (x: number, y: number, a: number, b: number, d: number): void => {
    if (d === 0 || Math.min(a, b) < m * 0.12) {
      const p = m * 0.012;
      if (r() < 0.45) {
        const c = Math.round(3 + r() * 5);
        range(c).forEach((i) => s.push(['k', a > b ? line(x + ((i + 0.5) * a) / c, y + p * 2, x + ((i + 0.5) * a) / c, y + b - p * 2) : line(x + p * 2, y + ((i + 0.5) * b) / c, x + a - p * 2, y + ((i + 0.5) * b) / c), m * 0.008]));
      }
      s.push(['k', rect(x + p, y + p, a - 2 * p, b - 2 * p), m * 0.01]);
      return;
    }
    const f = 0.32 + r() * 0.36;
    if (a > b) { split(x, y, a * f, b, d - 1); split(x + a * f, y, a * (1 - f), b, d - 1); } else { split(x, y, a, b * f, d - 1); split(x, y + b * f, a, b * (1 - f), d - 1); }
  };
  split(m * 0.03, m * 0.03, W - m * 0.06, H - m * 0.06, 5);
  return { w: W, h: H, s };
};

/** Cylindrical batteries, tins and tubes standing upright. */
export const cylinder = ({ d = 14.5, h = 50.5, style = 'battery', t }: P): Art => {
  const k = 1000 / Math.max(d, h);
  const W = d * k;
  const H = h * k;
  const s: Shape[] = [];
  const m = Math.min(W, H);
  if (style === 'battery') s.push(['p', rect(W * 0.31, 0, W * 0.38, H * 0.05, m * 0.05)], ['p', rect(0, H * 0.03, W, H * 0.97, m * 0.08)], ['k', line(0, H * 0.27, W, H * 0.27), m * 0.05], ['k', `${line(W * 0.5, H * 0.1, W * 0.5, H * 0.1 + m * 0.24)}${line(W * 0.38, H * 0.1 + m * 0.12, W * 0.62, H * 0.1 + m * 0.12)}`, m * 0.05]);
  else if (style === 'drum') s.push(['p', rect(0, 0, W, H, m * 0.04)], ...[0.03, 0.33, 0.66, 0.97].map((y): Shape => ['k', line(0, H * y, W, H * y), m * 0.025]));
  else if (style === 'tank') s.push(['p', `M0 ${H * 0.1}Q0 0 ${W / 2} 0Q${W} 0 ${W} ${H * 0.1}V${H}H0z`], ...[0.12, 0.34, 0.56, 0.78].map((y): Shape => ['k', line(0, H * y, W, H * y), m * 0.015]));
  else if (style === 'roll') s.push(['p', rect(0, 0, W, H, m * 0.03)], ['k', line(W * 0.75, 0, W * 0.75, H), m * 0.02]);
  else if (style === 'case') s.push(['p', rect(0, 0, W, H, m * 0.08)], ['k', line(0, H * 0.4, W, H * 0.4), m * 0.05]);
  else s.push(['p', rect(0, 0, W, H, m * 0.06)]);
  if (t) s.push(['t', String(t), W / 2, H * 0.62, Math.min(W * 0.34, H * 0.3), 'cut']);
  return { w: W, h: H, s };
};

/** Long thin things lying on their side; `a` is thickness ÷ length. */
export const rod = ({ a = 0.05, style = 'plain' }: P, id: string): Art => {
  const W = 1000;
  const H = Math.max(2.4, a * W);
  const s: Shape[] = [];
  if (style === 'plain') s.push(['p', rect(0, 0, W, H, H / 2)]);
  else if (style === 'pipe') s.push(['p', rect(0, 0, W, H)], ['k', line(W * 0.02, 0, W * 0.02, H), H * 0.08], ['k', line(W * 0.98, 0, W * 0.98, H), H * 0.08], ['c', rect(0, H * 0.2, W, H * 0.14), 0.4]);
  else if (style === 'strand') { const c = Math.min(60, Math.round(W / (H * 0.55))); s.push(['p', rect(0, 0, W, H)], ...range(c).map((i): Shape => ['k', `M${((i + 0.1) * W) / c} 0Q${((i + 0.75) * W) / c} ${H * 0.5} ${((i + 0.25) * W) / c} ${H}`, Math.max(1, H * 0.022)])); }
  else if (style === 'pencil') s.push(['p', `M0 0H${W * 0.05}V${H}H0zM${W * 0.058} 0H${W - H * 1.7}L${W} ${H / 2}L${W - H * 1.7} ${H}H${W * 0.058}z`], ['k', line(W * 0.06, H * 0.34, W - H * 1.7, H * 0.34), H * 0.06], ['k', line(W * 0.06, H * 0.67, W - H * 1.7, H * 0.67), H * 0.06], ['k', line(W - H * 0.55, 0, W - H * 0.55, H), H * 0.12]);
  else if (style === 'needle') s.push(['p', `M0 ${H / 2}Q0 0 ${W * 0.06} 0H${W * 0.7}L${W} ${H / 2}L${W * 0.7} ${H}H${W * 0.06}Q0 ${H} 0 ${H / 2}z`], ['c', ellipse(W * 0.045, H / 2, W * 0.028, H * 0.2), 1]);
  else if (style === 'nail') { const q = H * 0.42; s.push(['p', `M0 0H${W * 0.014}V${H}H0z`], ['p', `M${W * 0.014} ${H / 2 - q / 2}H${W * 0.95}L${W} ${H / 2}L${W * 0.95} ${H / 2 + q / 2}H${W * 0.014}z`]); }
  else if (style === 'match') { const q = H * 0.72; s.push(['p', rect(0, (H - q) / 2, W * 0.93, q)], ['p', ellipse(W * 0.945, H / 2, W * 0.055, H / 2)], ['k', line(W * 0.885, 0, W * 0.885, H), H * 0.12]); }
  else if (style === 'straw') s.push(['p', rect(0, 0, W, H)], ...range(8).map((i): Shape => ['k', line(W * (0.68 + i * 0.014), 0, W * (0.68 + i * 0.014), H), W * 0.004]), ...range(5).map((i): Shape => ['c', poly([[W * (0.06 + i * 0.12), 0], [W * (0.1 + i * 0.12), 0], [W * (0.13 + i * 0.12), H], [W * (0.09 + i * 0.12), H]]), 0.6]));
  else if (style === 'chopsticks') s.push(['p', poly([[0, 0], [W, H * 0.12], [W, H * 0.3], [0, H * 0.42]])], ['p', poly([[0, H * 0.58], [W, H * 0.7], [W, H * 0.88], [0, H]])]);
  else if (style === 'rope') { const c = Math.min(60, Math.round(W / (H * 0.8))); s.push(['p', rect(0, 0, W, H, H * 0.3)], ...range(c).map((i): Shape => ['k', line((i * W) / c, H, ((i + 0.8) * W) / c, 0), H * 0.1])); }
  else if (style === 'chain') { const c = Math.max(6, Math.min(40, Math.round(W / (H * 1.5)))); range(c).forEach((i) => s.push(['s', ellipse((i + 0.5) * (W / c), H / 2, W / c / 1.75, i % 2 ? H * 0.12 : H * 0.36), H * 0.14])); }
  else if (style === 'hair') s.push(['s', `M2 ${H * 0.6}C${W * 0.3} ${H * 0.1} ${W * 0.6} ${H * 0.95} ${W - 2} ${H * 0.4}`, Math.max(2, H * 0.2)]);
  else if (style === 'cable') s.push(['p', rect(W * 0.07, H * 0.3, W * 0.86, H * 0.4)], ['p', rect(0, 0, W * 0.075, H, H * 0.15)], ['p', rect(W * 0.925, 0, W * 0.075, H, H * 0.15)]);
  else if (style === 'pole') s.push(['p', poly([[0, 0], [W, H * 0.3], [W, H * 0.7], [0, H]])]);
  else if (style === 'spear') s.push(['p', rect(0, H * 0.34, W * 0.92, H * 0.32)], ['p', poly([[W * 0.86, H * 0.05], [W, H / 2], [W * 0.86, H * 0.95], [W * 0.89, H / 2]])], ['p', rect(W * 0.4, H * 0.18, W * 0.09, H * 0.64)]);
  else if (style === 'bat') s.push(['p', smooth([[0, H * 0.18], [W * 0.015, H * 0.02], [W * 0.03, H * 0.28], [W * 0.35, H * 0.3], [W * 0.62, H * 0.06], [W * 0.92, 0], [W, H / 2], [W * 0.92, H], [W * 0.62, H * 0.94], [W * 0.35, H * 0.7], [W * 0.03, H * 0.72], [W * 0.015, H * 0.98], [0, H * 0.82]], true, 0.12)]);
  else if (style === 'board') s.push(['p', smooth([[0, H * 0.36], [W * 0.05, H * 0.12], [W * 0.35, 0], [W * 0.75, H * 0.1], [W * 0.95, H * 0.34], [W, H / 2], [W * 0.95, H * 0.66], [W * 0.75, H * 0.9], [W * 0.35, H], [W * 0.05, H * 0.88], [0, H * 0.64]], true, 0.12)], ['k', line(W * 0.01, H / 2, W * 0.985, H / 2), H * 0.035]);
  else if (style === 'cue') s.push(['p', poly([[0, 0], [W, H * 0.3], [W, H * 0.7], [0, H]])], ['k', line(W * 0.35, 0, W * 0.35, H), W * 0.004], ['k', line(W * 0.985, 0, W * 0.985, H), W * 0.003]);
  else if (style === 'baguette') s.push(['p', smooth([[0, H / 2], [W * 0.04, H * 0.12], [W * 0.3, 0], [W * 0.7, 0], [W * 0.96, H * 0.12], [W, H / 2], [W * 0.96, H * 0.9], [W * 0.7, H], [W * 0.3, H], [W * 0.04, H * 0.9]])], ...range(6).map((i): Shape => ['k', line(W * (0.13 + i * 0.14), H * 0.72, W * (0.2 + i * 0.14), H * 0.24), H * 0.07]));
  else if (style === 'film') { const c = Math.round(W / (H * 0.62)); s.push(['p', rect(0, 0, W, H)], ...range(c).flatMap((i): Shape[] => [0.09, 0.79].map((y) => ['c', rect(((i + 0.3) * W) / c, H * y, (W / c) * 0.4, H * 0.12), 1])), ...range(Math.floor(c / 2)).map((i): Shape => ['c', rect(((i * 2 + 0.25) * W) / c, H * 0.29, (W / c) * 1.5, H * 0.42), 0.55])); }
  else if (style === 'fibre') { const r = seeded(id); const pts: Pt[] = range(9).map((i) => [(i / 8) * W, H * (0.3 + r() * 0.4)]); s.push(['s', smooth(pts, false), H * 0.35]); }
  else s.push(['p', rect(0, 0, W, H)]);
  return { w: W, h: H, s };
};

/** Clutch-power toy brick seen from the side. */
export const toybrick = ({ n = 4 }: P): Art => {
  const u = 8;
  const W = n * u - 0.2;
  const s: Shape[] = [['p', rect(0, 1.7, W, 9.6, 0.2)], ...range(n).map((i): Shape => ['p', rect(i * u + 1.5, 0, 4.8, 1.8, 0.2)])];
  return { w: W, h: 11.3, s };
};

export const egg = ({ w = 0.73, spots }: P, id: string): Art => {
  const W = 1000 * w;
  const s: Shape[] = [['p', `M${W / 2} 0C${W * 0.78} 0 ${W} 380 ${W} 620C${W} 850 ${W * 0.78} 1000 ${W / 2} 1000C${W * 0.22} 1000 0 850 0 620C0 380 ${W * 0.22} 0 ${W / 2} 0z`]];
  if (spots) { const r = seeded(id); range(26).forEach(() => { const a = r() * 6.28; const q = Math.sqrt(r()) * 0.4; s.push(['c', ellipse(W * (0.5 + q * Math.cos(a)), 560 + 900 * q * Math.sin(a), 12 + r() * 18, 10 + r() * 14), 0.7]); }); } else s.push(['k', `M${W * 0.24} 400C${W * 0.28} 270 ${W * 0.36} 190 ${W * 0.44} 150`, 26]);
  return { w: W, h: 1000, s, ms: { width: ['x', 0, 1] } };
};

/** Cube of water with the same mass: used by the Weigh-In mode. */
export const masscube = (): Art => ({
  w: 1250, h: 1250, m: ['x', 0, 0.8],
  s: [['p', 'M0 250H1000V1250H0z'], ['p', 'M0 235L240 0H1250L1015 235z', '', 0.6], ['p', 'M1015 250L1250 14V1010L1015 1240z', '', 0.35], ['k', 'M70 420C190 370 290 470 410 420S640 370 760 420S880 450 930 420', 26]],
});

/** Bottles, glasses and jars from a smooth half-profile (width, height in 0–1). */
const PROFILES: Record<string, Pt[]> = {
  wine: [[0.34, 0], [0.34, 0.05], [0.31, 0.06], [0.31, 0.27], [0.5, 0.32], [0.94, 0.4], [1, 0.46], [1, 0.98], [0.92, 1]],
  champagne: [[0.32, 0], [0.34, 0.06], [0.3, 0.08], [0.32, 0.2], [0.62, 0.38], [0.98, 0.54], [1, 0.62], [1, 0.98], [0.9, 1]],
  beer: [[0.4, 0], [0.42, 0.05], [0.36, 0.06], [0.42, 0.24], [0.8, 0.36], [1, 0.44], [1, 0.98], [0.9, 1]],
  soda: [[0.4, 0], [0.4, 0.05], [0.34, 0.08], [0.6, 0.2], [0.95, 0.32], [1, 0.42], [0.9, 0.56], [0.98, 0.74], [1, 0.9], [0.9, 1]],
  vial: [[0.62, 0], [0.62, 0.14], [0.5, 0.16], [0.5, 0.24], [0.96, 0.32], [1, 0.36], [1, 0.98], [0.94, 1]],
  jar: [[0.82, 0], [0.82, 0.12], [0.76, 0.13], [0.98, 0.22], [1, 0.28], [1, 0.95], [0.9, 1]],
  amphora: [[0.3, 0], [0.32, 0.03], [0.22, 0.05], [0.24, 0.2], [0.8, 0.32], [1, 0.45], [0.8, 0.68], [0.36, 0.9], [0.12, 1]],
  tumbler: [[1, 0], [0.82, 1]],
};
export const vessel = ({ w = 75, h = 300, style = 'wine', label = true }: P): Art => {
  const k = 1000 / Math.max(w, h);
  const W = w * k;
  const H = h * k;
  const half = PROFILES[style] ?? PROFILES.wine;
  const right = half.map(([x, y]): Pt => [W / 2 + (x * W) / 2, y * H]);
  const left = [...half].reverse().map(([x, y]): Pt => [W / 2 - (x * W) / 2, y * H]);
  const s: Shape[] = [['p', style === 'tumbler' ? poly([...right, ...left]) : smooth(fit([...right, ...left], W, H, 0.1), true, 0.1)]];
  if (label && style !== 'tumbler' && style !== 'amphora') s.push(['c', rect(W * 0.12, H * 0.58, W * 0.76, H * 0.26, W * 0.03), 1], ['p', rect(W * 0.2, H * 0.62, W * 0.6, H * 0.018)], ['p', rect(W * 0.2, H * 0.68, W * 0.4, H * 0.018)]);
  if (style === 'tumbler') s.push(['c', poly([[W * 0.09, H * 0.05], [W * 0.91, H * 0.05], [W * 0.84, H * 0.93], [W * 0.16, H * 0.93]]), 0.7]);
  return { w: W, h: H, s };
};

/** Sports grounds with true proportions; numbers are metres. */
export const court = ({ type = 'football', w, h }: P): Art => {
  const L: Record<string, [number, number]> = { football: [105, 68], basketball: [28, 15], tennis: [23.77, 10.97], badminton: [13.4, 6.1], volleyball: [18, 9], gridiron: [109.73, 48.77], icerink: [60, 30], pool: [50, 25], tabletennis: [2.74, 1.525], cricketpitch: [20.12, 3.05], track: [176.9, 92.5], rugby: [100, 70], hockey: [91.4, 55], squash: [9.75, 6.4], wrestling: [12, 12], boxing: [6.1, 6.1], polo: [274.3, 146.3], pickleball: [13.41, 6.1], sumo: [4.55, 4.55], runway: [3000, 60], lane: [18.29, 1.05], cricketground: [150, 137] };
  const [a, b] = [w ?? L[type][0], h ?? L[type][1]];
  const k = 1000 / a;
  const W = 1000;
  const H = b * k;
  const s: Shape[] = [];
  const q = Math.max(3, Math.min(W, H) * 0.014);
  const K = (d: string, f = 1): void => void s.push(['k', d, q * f]);
  const box = (x: number, y: number, c: number, e: number) => rect(x * k, y * k, c * k, e * k);
  if (type === 'track' || type === 'cricketground' || type === 'icerink') s.push(['p', type === 'cricketground' ? ellipse(W / 2, H / 2, W / 2, H / 2) : rect(0, 0, W, H, type === 'icerink' ? 8.5 * k : H / 2)]);
  else if (type === 'sumo') s.push(['p', circle(W / 2, H / 2, W / 2)]);
  else s.push(['p', rect(0, 0, W, H)]);
  const mid = W / 2;
  if (type === 'football') { K(line(mid, 0, mid, H)); K(circle(mid, H / 2, 9.15 * k)); for (const x of [0, a - 16.5]) K(box(x, (b - 40.32) / 2, 16.5, 40.32)); for (const x of [0, a - 5.5]) K(box(x, (b - 18.32) / 2, 5.5, 18.32)); K(rect(q * 2, q * 2, W - q * 4, H - q * 4), 0.7); }
  else if (type === 'basketball') { K(line(mid, 0, mid, H)); K(circle(mid, H / 2, 1.8 * k)); for (const x of [0, a - 5.8]) K(box(x, (b - 4.9) / 2, 5.8, 4.9)); K(`M0 ${0.9 * k}H${2.99 * k}A${6.75 * k} ${6.75 * k} 0 0 1 ${2.99 * k} ${(b - 0.9) * k}H0M${W} ${0.9 * k}H${(a - 2.99) * k}A${6.75 * k} ${6.75 * k} 0 0 0 ${(a - 2.99) * k} ${(b - 0.9) * k}H${W}`); }
  else if (type === 'tennis') { K(line(mid, 0, mid, H), 1.6); K(line(0, 1.37 * k, W, 1.37 * k)); K(line(0, (b - 1.37) * k, W, (b - 1.37) * k)); for (const x of [mid - 6.4 * k, mid + 6.4 * k]) K(line(x, 1.37 * k, x, (b - 1.37) * k)); K(line(mid - 6.4 * k, H / 2, mid + 6.4 * k, H / 2)); }
  else if (type === 'badminton' || type === 'pickleball') { const f = type === 'badminton' ? 1.98 : 2.13; K(line(mid, 0, mid, H), 1.6); for (const x of [mid - f * k, mid + f * k]) K(line(x, 0, x, H)); if (type === 'badminton') { K(line(0, 0.46 * k, W, 0.46 * k)); K(line(0, (b - 0.46) * k, W, (b - 0.46) * k)); } K(line(0, H / 2, mid - f * k, H / 2)); K(line(mid + f * k, H / 2, W, H / 2)); }
  else if (type === 'volleyball') { K(line(mid, 0, mid, H), 1.6); for (const x of [mid - 3 * k, mid + 3 * k]) K(line(x, 0, x, H)); }
  else if (type === 'gridiron') { const e = 9.144 * k; range(11).forEach((i) => K(line(e + (i * (W - 2 * e)) / 10, 0, e + (i * (W - 2 * e)) / 10, H))); s.push(['c', rect(0, 0, e, H), 0.4], ['c', rect(W - e, 0, e, H), 0.4]); }
  else if (type === 'icerink') { K(line(mid, 0, mid, H), 1.6); for (const x of [mid - 7.5 * k, mid + 7.5 * k, 4 * k, W - 4 * k]) K(line(x, 0, x, H)); K(circle(mid, H / 2, 4.5 * k)); for (const x of [10, a - 10]) for (const y of [b / 2 - 7, b / 2 + 7]) K(circle(x * k, y * k, 4.5 * k), 0.8); }
  else if (type === 'pool') { range(9).forEach((i) => K(line(0, ((i + 1) * H) / 10, W, ((i + 1) * H) / 10), 0.8)); }
  else if (type === 'tabletennis') { K(line(mid, 0, mid, H), 1.8); K(line(0, H / 2, W, H / 2), 0.7); }
  else if (type === 'cricketpitch') { for (const x of [1.22, a - 1.22]) K(line(x * k, 0, x * k, H), 0.9); s.push(...[0.9, a - 0.9].map((x): Shape => ['c', rect(x * k - 3, H / 2 - 0.114 * k, 6, 0.228 * k), 1])); }
  else if (type === 'track') { const lane = 1.22 * k; range(8).forEach((i) => K(rect((i + 1) * lane, (i + 1) * lane, W - 2 * (i + 1) * lane, H - 2 * (i + 1) * lane, H / 2), 0.5)); s.push(['c', rect(9.8 * k, 9.8 * k, W - 19.6 * k, H - 19.6 * k, H / 2), 0.8]); }
  else if (type === 'rugby') { for (const x of [0.22, 0.5, 0.78]) K(line(W * x, 0, W * x, H)); for (const x of [0.4, 0.6]) range(8).forEach((i) => K(line(W * x, (i + 0.25) * (H / 8), W * x, (i + 0.75) * (H / 8)), 0.8)); }
  else if (type === 'hockey') { for (const x of [0.25, 0.5, 0.75]) K(line(W * x, 0, W * x, H)); K(`M0 ${H * 0.2}A${H * 0.27} ${H * 0.27} 0 0 1 0 ${H * 0.8}M${W} ${H * 0.2}A${H * 0.27} ${H * 0.27} 0 0 0 ${W} ${H * 0.8}`); }
  else if (type === 'squash') { K(line(5.49 * k, 0, 5.49 * k, H)); K(line(5.49 * k, H / 2, W, H / 2)); for (const y of [0, b - 1.6]) K(box(5.49, y, 1.6, 1.6)); }
  else if (type === 'boxing') { for (const i of [0.06, 0.1, 0.14]) K(rect(W * i, H * i, W * (1 - 2 * i), H * (1 - 2 * i)), 0.8); }
  else if (type === 'wrestling') { K(circle(mid, H / 2, W * 0.375)); K(circle(mid, H / 2, W * 0.29)); K(circle(mid, H / 2, W * 0.04)); }
  else if (type === 'sumo') { K(circle(mid, H / 2, W * 0.465), 1.8); K(line(W * 0.42, H * 0.4, W * 0.42, H * 0.6), 1.4); K(line(W * 0.58, H * 0.4, W * 0.58, H * 0.6), 1.4); }
  else if (type === 'polo') { K(line(mid, 0, mid, H)); for (const x of [0.2, 0.8]) K(line(W * x, 0, W * x, H)); }
  else if (type === 'runway') { range(20).forEach((i) => s.push(['c', rect(W * (0.06 + i * 0.045), H * 0.42, W * 0.024, H * 0.16), 1])); for (const x of [0.012, 0.968]) range(6).forEach((i) => s.push(['c', rect(W * x, H * (0.1 + i * 0.14), W * 0.02, H * 0.07), 1])); }
  else if (type === 'lane') { range(7).forEach((i) => s.push(['c', poly([[W * 0.25, H * (0.12 + i * 0.12)], [W * 0.28, H * (0.15 + i * 0.12)], [W * 0.25, H * (0.18 + i * 0.12)]]), 1])); range(4).forEach((r) => range(r + 1).forEach((i) => s.push(['c', circle(W * (0.945 + r * 0.015), H * (0.5 + (i - r / 2) * 0.28), H * 0.05), 1]))); }
  else if (type === 'cricketground') { K(ellipse(mid, H / 2, W * 0.2, H * 0.2)); s.push(['c', rect(mid - W * 0.067, H / 2 - H * 0.011, W * 0.134, H * 0.022), 1]); }
  return { w: W, h: H, s };
};

/** Football-style goal, rugby posts, basketball backboard, hurdle: outlines in metres. */
export const goal = ({ w = 7.32, h = 2.44, style = 'football' }: P): Art => {
  const k = 1000 / Math.max(w, h);
  const W = w * k;
  const H = h * k;
  const s: Shape[] = [];
  const q = style === 'hurdle' || style === 'gate' ? W * 0.045 : Math.max(8, 0.12 * k);
  if (style === 'football') {
    range(Math.round(W / 42)).forEach((i, _, a) => s.push(['s', line(((i + 0.5) * W) / a.length, q, ((i + 0.5) * W) / a.length, H), 3, 0.5]));
    range(Math.round(H / 42)).forEach((i, _, a) => s.push(['s', line(0, ((i + 0.5) * H) / a.length, W, ((i + 0.5) * H) / a.length), 3, 0.5]));
    s.push(['s', `M${q / 2} ${H - q / 2}V${q / 2}H${W - q / 2}V${H - q / 2}`, q]);
  } else if (style === 'rugby') s.push(['s', `M${q / 2} ${q / 2}V${H - q / 2}M${W - q / 2} ${q / 2}V${H - q / 2}M${q / 2} ${H * 0.62}H${W - q / 2}`, q]);
  else if (style === 'hurdle') s.push(['s', `M${W * 0.06} ${H - q / 2}V${H * 0.1}M${W * 0.94} ${H - q / 2}V${H * 0.1}`, q], ['p', rect(0, 0, W, H * 0.12)], ['k', `${line(W * 0.3, 0, W * 0.3, H * 0.12)}${line(W * 0.6, 0, W * 0.6, H * 0.12)}`, q]);
  else if (style === 'gate') s.push(['s', `M${q / 2} ${H - q / 2}V${q / 2}H${W - q / 2}V${H - q / 2}`, q], ...range(8).map((i): Shape => ['s', line(((i + 1) * W) / 9, q / 4, ((i + 1) * W) / 9, H - q / 4), q * 0.5]));
  return { w: W, h: H, s };
};

export const hexmirror = ({ rings = 2, hole = true, frac = 1, round = false }: P): Art => {
  const s: Shape[] = [];
  const r = 1000 / (round ? 2 * rings * Math.sqrt(3) + 1.68 : (2 * rings + 1) * Math.sqrt(3)) / frac;
  const pts: Pt[] = [];
  for (let a = -rings; a <= rings; a++) for (let b = -rings; b <= rings; b++) if (Math.abs(a + b) <= rings) pts.push([Math.sqrt(3) * r * (a + b / 2), 1.5 * r * b]);
  const H = (3 * rings + (round ? 1.68 : 2)) * r;
  for (const [x, y] of pts) if (!hole || Math.hypot(x, y) > r * 0.5) s.push(['p', round ? circle(500 + x, H / 2 + y, r * 0.84) : ngon(500 + x, H / 2 + y, r * 0.97, 6, 30)]);
  return { w: 1000, h: H, s };
};
