import { circle, ellipse, fit, line, ngon, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';
import { seams } from './balls';
import { scene as painted } from './scenes';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const n2 = (v: number) => Math.round(v * 10) / 10;
/** A piece made of something else, such as "glass" or "gold" (see TONES in look.ts): on top of everything, or only where the drawing is. */
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
const wedge = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string => {
  const at = (r: number, a: number) => `${n2(cx + r * Math.cos(a))} ${n2(cy + r * Math.sin(a))}`;
  return `M${at(r0, a0)}L${at(r1, a0)}A${r1} ${r1} 0 0 1 ${at(r1, a1)}L${at(r0, a1)}A${r0} ${r0} 0 0 0 ${at(r0, a0)}z`;
};

/** Coins, plates, records, mirrors and other round flat things. */
export const disc = ({ t, style = 'coin', inner, hole, zones, band = 0.036 }: P, id = ''): Art => {
  const s: Shape[] = [['p', circle(500, 500, 500)]];
  if (style === 'coin') {
    s.push(['k', circle(500, 500, 440), 16]);
    if (inner) s.push(inlay(circle(500, 500, inner * 500), 'center'), ['k', circle(500, 500, inner * 500), 9]);
  } else if (style === 'cd') {
    s.push(['k', circle(500, 500, 190), 10], ['k', circle(500, 500, 470), 6], ...[[-0.75, 0.5, 'pink'], [-0.25, 0.4, 'yellow'], [0.15, 0.4, 'turquoise'], [2.4, 0.5, 'pink'], [2.9, 0.4, 'yellow'], [3.3, 0.4, 'turquoise']].map(([a, b, c]): Shape => inlay(wedge(500, 500, 196, 468, a as number, (a as number) + (b as number)), c as string, 0.3)));
  } else if (style === 'vinyl') {
    for (const r of [470, 440, 410, 380, 350, 320, 290, 260, 230]) s.push(['k', circle(500, 500, r), 5]);
    s.push(inlay(circle(500, 500, 176), 'label'), ['k', circle(500, 500, 176), 6]);
  } else if (style === 'plate') {
    s.push(['k', circle(500, 500, 330), 12], ['k', circle(500, 500, 462), 7]);
  } else if (style === 'manhole') {
    s.push(['k', circle(500, 500, 430), 18]);
    for (const i of range(7)) s.push(['k', line(170 + i * 110, 210, 170 + i * 110, 790), 16], ['k', line(210, 170 + i * 110, 790, 170 + i * 110), 16]);
  } else if (style === 'mirror') {
    s.push(inlay(circle(500, 500, 474), 'mirror'), ['k', circle(500, 500, 474), 5]);
    if (hole) s.push(['k', circle(500, 500, hole * 500), 6], inlay(circle(500, 500, hole * 500), '#14171a'));
  } else if (style === 'dartboard') {
    for (const i of range(20)) {
      const a = ((i - 0.5) / 20) * Math.PI * 2;
      const b = a + Math.PI / 10;
      s.push(inlay(wedge(500, 500, 36, 378, a, b), i % 2 ? 'cream' : 'black'));
      for (const [r0, r1] of [[222, 240], [360, 378]]) s.push(inlay(wedge(500, 500, r0, r1, a, b), i % 2 ? 'green' : 'red'));
    }
    s.push(inlay(circle(500, 500, 36), 'green'), inlay(circle(500, 500, 15), 'red'));
    for (const r of [378, 360, 240, 222, 36]) s.push(['k', circle(500, 500, r), 3, 'silver']);
  } else if (style === 'pizza') {
    s.push(inlay(circle(500, 500, 448), 'sauce'), inlay(poly(range(40).map((i): Pt => { const a = (i / 40) * Math.PI * 2; const r = 424 + 14 * Math.sin(i * 2.7); return [500 + r * Math.cos(a), 500 + r * Math.sin(a)]; })), 'cheese'));
    for (const [x, y] of [[500, 270], [690, 330], [760, 520], [660, 700], [470, 760], [290, 660], [240, 470], [330, 320], [560, 500], [420, 560]]) s.push(inlay(circle(x, y, 58), 'pepperoni'));
    for (const [x, y, a] of [[600, 390, 0.6], [350, 450, 2.2], [560, 630, 1.4], [400, 200, 0.2], [820, 400, 2.8], [230, 580, 0.9], [580, 850, 2.4]]) s.push(inlay(`M${n2(x - 46 * Math.cos(a))} ${n2(y - 46 * Math.sin(a))}Q${n2(x - 30 * Math.sin(a))} ${n2(y + 30 * Math.cos(a))} ${n2(x + 46 * Math.cos(a))} ${n2(y + 46 * Math.sin(a))}Q${n2(x + 30 * Math.sin(a))} ${n2(y - 30 * Math.cos(a))} ${n2(x - 46 * Math.cos(a))} ${n2(y - 46 * Math.sin(a))}z`, 'leaf'));
    for (const i of range(4)) { const a = (i / 4) * Math.PI + 0.3; s.push(['k', line(500 + 505 * Math.cos(a), 500 + 505 * Math.sin(a), 500 - 505 * Math.cos(a), 500 - 505 * Math.sin(a)), 9, 'shade']); }
  } else if (style === 'donut') {
    const edge = (r: number, q: number, n: number) => smooth(range(n).map((i): Pt => { const a = (i / n) * Math.PI * 2; const o = r + q * (i % 2 ? 1 : -1); return [500 + o * Math.cos(a), 500 + o * Math.sin(a)]; }), true);
    s.push(inlay(edge(438, 13, 22), 'icing'), ['c', circle(500, 500, 150), 1]);
    range(34).forEach((i) => { const a = i * 2.4; const r = 225 + ((i * 53) % 180); const b = i * 1.9; const [x, y] = [500 + r * Math.cos(a), 500 + r * Math.sin(a)]; s.push(['k', line(x - 19 * Math.cos(b), y - 19 * Math.sin(b), x + 19 * Math.cos(b), y + 19 * Math.sin(b)), 15, ['yellow', 'white', 'turquoise', 'orange', 'purple'][i % 5]]); });
  } else if (style === 'hoop') {
    // `band`: thickness as a share of the whole; with `inner` the opening is what counts.
    return { w: 1000, h: 1000, s: [['s', circle(500, 500, 500 - band * 500), band * 1000]], m: inner ? ['x', band, 1 - band] : ['x', 0, 1] };
  } else if (style === 'lid') {
    s.push(['k', circle(500, 500, 462), 14], ...[420, 404, 388, 372].map((r): Shape => ['k', circle(500, 500, r), 5]), ['k', circle(500, 500, 190), 12, 'white'], ['k', circle(500, 500, 160), 5, 'white']);
  } else if (style === 'saw') {
    s[0] = ['p', poly(range(72).map((i): Pt => { const a = (i / 72) * Math.PI * 2; const r = i % 2 ? 455 : 500; return [500 + r * Math.cos(a), 500 + r * Math.sin(a)]; }))];
  } else if (style === 'drum') {
    s.push(['k', circle(500, 500, 455), 12], ...range(10).map((i): Shape => { const a = (i / 10) * Math.PI * 2; return inlay(circle(500 + 478 * Math.cos(a), 500 + 478 * Math.sin(a), 13), 'metal'); }));
  } else if (style === 'whorl') {
    // A spiral saw of teeth: Helicoprion's lower jaw.
    const n = 34;
    s.length = 0;
    s.push(['p', `M${range(n * 2).map((i) => { const a = (i / (n * 2)) * Math.PI * 2; const r = i % 2 ? 430 : 500; return `${n2(500 + Math.cos(a) * r)} ${n2(500 + Math.sin(a) * r)}`; }).join('L')}z`]);
    const turn = (off: number): string => `M${range(110).map((i) => { const a = (i / 110) * Math.PI * 2 * 3.1 + off; const r = 60 + 330 * (i / 110); return `${n2(500 + Math.cos(a) * r)} ${n2(500 + Math.sin(a) * r)}`; }).join('L')}`;
    s.push(['k', turn(0), 26], ['c', circle(500, 500, 58), 1]);
  } else if (style === 'iris') {
    for (const i of range(28)) { const a = (i / 28) * Math.PI * 2; const r = i % 2 ? 430 : 360; s.push(['k', line(500 + Math.cos(a) * 225, 500 + Math.sin(a) * 225, 500 + Math.cos(a) * r, 500 + Math.sin(a) * r), 11]); }
    s.push(inlay(circle(500, 500, 180), 'pupil'), on(ellipse(436, 432, 34, 26), 'white', 0.85));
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
      s.push(['s', ring(0.965), 34, 1, 'trunk'], ...[0.89, 0.75, 0.62, 0.5, 0.38, 0.27, 0.16].map((k, i): Shape => ['k', ring(k), i ? 5 : 9]));
      for (const [a, from, to] of [[0.5, 0, 0.66], [2.4, 0, 0.45], [4.3, 0, 0.58], [1.5, 0.7, 0.98], [3.4, 0.6, 0.98], [5.4, 0.72, 0.98]]) s.push(['k', line(500 + 500 * Math.cos(a) * from, 500 + 500 * Math.sin(a) * from, 500 + 500 * Math.cos(a) * to, 500 + 500 * Math.sin(a) * to), 6]);
    } else if (zones) for (const [k, tone] of zones as [number, string][]) s.push(inlay(ring(k), tone));
    else s.push(['k', ring(0.84), 9], ['k', ring(0.62), 9], ['k', ring(0.34), 9]);
  }
  if (hole) s.push(['c', circle(500, 500, hole * 500), 1]);
  if (t) s.push(['t', String(t), 500, 500 + (t.length > 3 ? 95 : 130), t.length > 4 ? 230 : t.length > 2 ? 300 : 380, 'cut']);
  return { w: 1000, h: 1000, s };
};

export const ball = ({ style = 'plain', t }: P): Art => {
  const s: Shape[] = [['p', circle(500, 500, 500)], ...seams(style)];
  if (style === 'citrus') s.push(inlay(circle(560, 300, 26), 'stem'), ...range(5).map((i): Shape => { const a = i * 1.257 - 0.4; return ['k', line(560 + 34 * Math.cos(a), 300 + 26 * Math.sin(a), 560 + 78 * Math.cos(a), 300 + 60 * Math.sin(a)), 7, 'shade']; }));
  if (style === 'cricket') s.push(['k', 'M500 4C570 300 570 700 500 996', 16], ...[-34, 34].map((d): Shape => ['k', `M${500 + d} 4C${570 + d} 300 ${570 + d} 700 ${500 + d} 996`, 7, 'thread']), ...range(40).map((i): Shape => ['k', line(521 + 32 * Math.sin(((i + 1) / 41) * 3.14) - 30, 24 + i * 24, 521 + 32 * Math.sin(((i + 1) / 41) * 3.14) + 14, 24 + i * 24), 6, 'thread']));
  if (style === 'number') s.push(inlay(circle(500, 500, 235), 'white'), ['t', String(t ?? 8), 500, 610, 320, 'ink']);
  if (style === 'marble') s.push(['k', 'M110 640C320 260 620 780 890 320', 110, 'swirl'], ['k', 'M230 800C420 520 640 860 820 600', 46, 'swirl'], ['k', 'M200 420C380 180 560 420 740 200', 30, 'white']);
  if (style === 'eye') s.push(inlay(circle(500, 500, 235), 'iris'), ...range(30).map((i): Shape => { const a = (i / 30) * 6.283; return ['k', line(500 + 110 * Math.cos(a), 500 + 110 * Math.sin(a), 500 + 215 * Math.cos(a), 500 + 215 * Math.sin(a)), 7]; }), inlay(circle(500, 500, 100), 'pupil'), on(circle(455, 440, 30), 'white', 0.9));
  if (style === 'beach') s.push(inlay('M430 330C400 180 420 80 500 0L1100 -100L970 370C800 280 600 270 430 330z', 'red'), inlay('M430 330C600 270 800 280 970 370L1100 1100L610 985C640 700 560 470 430 330z', 'yellow'), inlay('M430 330C560 470 640 700 610 985L450 1100L270 950C240 760 300 520 430 330z', 'blue'), inlay('M430 330C300 520 240 760 270 950L-100 1000L20 620C90 480 250 360 430 330z', 'white'), inlay('M430 330C250 360 90 480 20 620L-100 -100L500 0C420 80 400 180 430 330z', 'green'), ['k', 'M430 330C250 360 90 480 20 620M430 330C400 180 420 80 500 0M430 330C600 270 800 280 970 370M430 330C560 470 640 700 610 985M430 330C300 520 240 760 270 950', 7], on(circle(430, 330, 48), 'white'));
  if (style === 'coconut') s.push(inlay(circle(395, 395, 52), 'dark'), inlay(circle(590, 370, 52), 'dark'), inlay(circle(505, 560, 58), 'dark'), ['k', 'M110 760C300 860 480 890 700 850M60 640C130 700 200 740 290 770M760 760C830 700 880 640 910 570M880 440C870 330 830 240 770 180M130 330C180 230 260 150 350 110', 16]);
  if (style === 'yarn') s.push(['k', 'M60 400C300 200 700 200 940 420', 14], ['k', 'M20 540C300 340 700 340 980 560', 14], ['k', 'M70 690C320 480 680 480 930 700', 14], ['k', 'M400 20C250 300 260 700 420 980', 14], ['k', 'M600 20C750 300 740 700 580 980', 14]);
  return { w: 1000, h: 1000, s };
};

const FACE = (cx: number, cy: number, r: number): string => `${circle(cx, cy - r * 0.55, r * 0.5)}M${cx - r} ${cy + r}C${cx - r} ${cy + r * 0.1} ${cx - r * 0.4} ${cy} ${cx} ${cy}C${cx + r * 0.4} ${cy} ${cx + r} ${cy + r * 0.1} ${cx + r} ${cy + r}z`;

/** What a picture shows, in a few strokes: a sitter or a landscape. Colours come from the look: canvas, hair, skin, dress, or sky, hills and sunlight. */
const picture = (scene: string, x: number, y: number, w: number, h: number): Shape[] => {
  const m = Math.min(w, h);
  const at = (u: number, v: number): Pt => [x + w * u, y + h * v];
  if (scene === 'portrait') {
    const [cx, cy] = at(0.5, 0.36);
    const q = Math.min(m * 0.2, h * 0.17);
    return [inlay(rect(x, y, w, h), 'canvas'), inlay(smooth([at(0.03, 1.06), [cx - q * 2.2, cy + q * 2.6], [cx - q * 0.7, cy + q * 1.35], [cx + q * 0.7, cy + q * 1.35], [cx + q * 2.2, cy + q * 2.6], at(0.97, 1.06)]), 'dress'), inlay(ellipse(cx, cy + q * 0.12, q * 1.12, q * 1.42), 'hair'), inlay(rect(cx - q * 0.32, cy + q * 0.6, q * 0.64, q * 1.05, q * 0.3), 'skin'), inlay(ellipse(cx, cy + q * 0.14, q * 0.74, q * 1.02), 'skin')];
  }
  return [inlay(rect(x, y, w, h), 'sky'), inlay(circle(...at(0.78, 0.26), m * 0.09), 'sunlight'), inlay(smooth([at(-0.1, 1.2), at(-0.05, 0.66), at(0.16, 0.5), at(0.34, 0.6), at(0.56, 0.42), at(0.8, 0.58), at(1.06, 0.5), at(1.1, 1.2)]), 'hills'), inlay(smooth([at(-0.1, 1.2), at(-0.05, 0.86), at(0.3, 0.76), at(0.62, 0.84), at(1.05, 0.72), at(1.1, 1.2)]), 'field')];
};

/** Paper, cards, doors, signs, paintings: rectangles with true proportions (w × h in any unit). `scene` names what a picture shows. */
export const flat = ({ w = 210, h = 297, style = 'paper', t, scene, rail = 0.15, inner, middle = h }: P, id = ''): Art => {
  const k = 1000 / Math.max(w, h);
  const W = w * k;
  const H = h * k;
  const m = Math.min(W, H);
  const s: Shape[] = [];
  const body = (r = 0) => s.push(['p', rect(0, 0, W, H, r)]);
  if (style === 'paper') {
    body(m * 0.012);
    const top = H * 0.12;
    range(9).forEach((i) => s.push(['k', line(W * 0.12, top + (i * H * 0.76) / 8, W * (i % 4 === 3 ? 0.6 : 0.88), top + (i * H * 0.76) / 8), m * 0.018, 'ink']));
  } else if (style === 'blank') body(m * 0.02);
  else if (style === 'card') {
    body(m * 0.06);
    s.push(inlay(rect(W * 0.08, H * 0.34, W * 0.15, H * 0.2, m * 0.04), 'gold'), ['k', `M${W * 0.08} ${H * 0.44}H${W * 0.23}M${W * 0.13} ${H * 0.34}V${H * 0.54}M${W * 0.18} ${H * 0.34}V${H * 0.54}`, m * 0.012], ...range(4).map((i): Shape => ['k', line(W * (0.08 + i * 0.2), H * 0.69, W * (0.22 + i * 0.2), H * 0.69), m * 0.055, 'tint']), ['k', line(W * 0.08, H * 0.85, W * 0.5, H * 0.85), m * 0.035, 'tint'], inlay(circle(W * 0.83, H * 0.2, m * 0.1), 'tint'), inlay(circle(W * 0.89, H * 0.2, m * 0.1), 'shade', 0.6));
  } else if (style === 'note') {
    body(m * 0.02);
    s.push(['k', rect(m * 0.07, m * 0.07, W - m * 0.14, H - m * 0.14), m * 0.022, 'shade'], ...range(7).map((i): Shape => ['k', `M${W * 0.05} ${H * (0.2 + i * 0.1)}Q${W * 0.27} ${H * (0.05 + i * 0.13)} ${W * 0.5} ${H * (0.2 + i * 0.1)}T${W * 0.95} ${H * (0.2 + i * 0.1)}`, m * 0.007, 'shade']), inlay(ellipse(W * 0.5, H * 0.5, m * 0.26, m * 0.34), 'tint'), on(FACE(W * 0.5, H * 0.56, m * 0.17), 'shade'));
    if (t) { const size = Math.min(m * 0.28, (W * 0.24) / (0.6 * String(t).length)); s.push(['t', String(t), W * 0.17, H * 0.5 + size * 0.35, size, 'cut'], ['t', String(t), W * 0.83, H * 0.5 + size * 0.35, size, 'cut']); }
  } else if (style === 'stamp') {
    const r = m * 0.035;
    const nx = Math.round(W / (r * 3));
    const ny = Math.round(H / (r * 3));
    body();
    range(nx + 1).forEach((i) => s.push(['c', circle((i * W) / nx, 0, r), 1], ['c', circle((i * W) / nx, H, r), 1]));
    range(ny + 1).forEach((i) => s.push(['c', circle(0, (i * H) / ny, r), 1], ['c', circle(W, (i * H) / ny, r), 1]));
    s.push(inlay(rect(m * 0.12, m * 0.12, W - m * 0.24, H - m * 0.24), 'print'), inlay(FACE(W * 0.5, H * 0.58, m * 0.22), 'tint'));
  } else if (style === 'book') {
    body(m * 0.02);
    s.push(['k', line(W * 0.08, 0, W * 0.08, H), m * 0.015], ['k', line(W * 0.24, H * 0.24, W * 0.84, H * 0.24), m * 0.05, 'gold'], ['k', line(W * 0.24, H * 0.34, W * 0.7, H * 0.34), m * 0.05, 'gold'], ['k', line(W * 0.24, H * 0.84, W * 0.55, H * 0.84), m * 0.025, 'gold']);
  } else if (style === 'passport') {
    body(m * 0.05);
    s.push(['k', circle(W / 2, H * 0.45, m * 0.2), m * 0.03, 'gold'], ['k', `${ellipse(W / 2, H * 0.45, m * 0.09, m * 0.2)}${line(W / 2 - m * 0.2, H * 0.45, W / 2 + m * 0.2, H * 0.45)}`, m * 0.02, 'gold'], ['k', line(W * 0.25, H * 0.16, W * 0.75, H * 0.16), m * 0.05, 'gold'], ['k', line(W * 0.32, H * 0.78, W * 0.68, H * 0.78), m * 0.035, 'gold']);
  } else if (style === 'door') {
    body(m * 0.01);
    [[0.14, 0.07, 0.72, 0.36], [0.14, 0.5, 0.72, 0.42]].forEach(([x, y, a, b]) => s.push(['k', rect(W * x, H * y, W * a, H * b, m * 0.02), m * 0.035]));
    s.push(on(circle(W * 0.9, H * 0.52, m * 0.035), 'brass'));
  } else if (style === 'window') {
    body(m * 0.01);
    range(4).forEach((i) => s.push(['c', rect(W * (0.07 + (i % 2) * 0.45), H * (0.06 + Math.floor(i / 2) * 0.46), W * 0.41, H * 0.42), 1, 'glass']));
  } else if (style === 'portrait' || style === 'landscape') {
    // The published size is that of the painting without its frame, so only a sliver of gilding shows around it.
    const e = m * 0.018;
    const paint = painted(scene ?? id, e, e, W - 2 * e, H - 2 * e);
    body(m * 0.006);
    s.push(...(paint.length ? paint : picture(style, e, e, W - 2 * e, H - 2 * e)), ['k', rect(e, e, W - 2 * e, H - 2 * e), m * 0.006]);
  } else if (style === 'container') {
    body();
    const c = Math.round(W / (m * 0.14));
    range(c - 1).forEach((i) => s.push(['k', line(((i + 1) * W) / c, H * 0.08, ((i + 1) * W) / c, H * 0.92), m * 0.03]));
  } else if (style === 'board') {
    body(m * 0.02);
    const c = 8;
    const o = m * 0.05;
    const q = (W - 2 * o) / c;
    range(c * Math.floor((H - 2 * o) / q + 0.01)).forEach((i) => { const x = i % c; const y = Math.floor(i / c); s.push(inlay(rect(o + x * q, o + y * q, q, q), (x + y) % 2 ? 'squares' : 'squares2')); });
  } else if (style === 'cube3') {
    body(m * 0.05);
    range(9).forEach((i) => s.push(['k', rect(W * (0.04 + (i % 3) * 0.31), H * (0.04 + Math.floor(i / 3) * 0.31), W * 0.3, H * 0.3, m * 0.04), m * 0.012]));
    ['orange', 'white', 'blue', 'yellow', 'red', 'green', 'white', 'blue', 'yellow'].forEach((c, i) => s.push(inlay(rect(W * (0.055 + (i % 3) * 0.31), H * (0.055 + Math.floor(i / 3) * 0.31), W * 0.27, H * 0.27, m * 0.03), c)));
  } else if (style === 'solar' || style === 'tile') {
    body(m * 0.02);
    const nx = Math.max(2, Math.round((W / m) * 6));
    const ny = Math.max(2, Math.round((H / m) * 6));
    range(nx - 1).forEach((i) => s.push(['k', line(((i + 1) * W) / nx, 0, ((i + 1) * W) / nx, H), m * 0.008, 'silver']));
    range(ny - 1).forEach((i) => s.push(['k', line(0, ((i + 1) * H) / ny, W, ((i + 1) * H) / ny), m * 0.008, 'silver']));
  } else if (style === 'mattress') {
    body(m * 0.08);
    const nx = Math.max(3, Math.round((W / m) * 5));
    const ny = Math.max(3, Math.round((H / m) * 5));
    range(nx * ny).forEach((i) => s.push(['c', circle(((i % nx) + 0.5) * (W / nx), (Math.floor(i / nx) + 0.5) * (H / ny), m * 0.016), 1, 'shade']));
    s.push(['k', rect(m * 0.05, m * 0.05, W - m * 0.1, H - m * 0.1, m * 0.05), m * 0.012]);
  } else if (style === 'ruler') {
    body(m * 0.05);
    const c = 30;
    range(c + 1).forEach((i) => s.push(['k', line(W * (0.01 + (0.98 * i) / c), 0, W * (0.01 + (0.98 * i) / c), H * (i % 5 ? 0.3 : 0.55)), m * 0.03, 'ink']));
  } else if (style === 'billboard') {
    s.push(on(rect(W * 0.22, H * 0.6, W * 0.03, H * 0.4), 'metal'), on(rect(W * 0.75, H * 0.6, W * 0.03, H * 0.4), 'metal'), ['p', rect(0, 0, W, H * 0.62, m * 0.02)], inlay(rect(m * 0.05, m * 0.05, W - m * 0.1, H * 0.62 - m * 0.1), 'print'), inlay(circle(W * 0.2, H * 0.3, m * 0.16), 'yellow'), ['k', `M${W * 0.4} ${H * 0.22}H${W * 0.9}M${W * 0.4} ${H * 0.4}H${W * 0.74}`, m * 0.07, 'white']);
  } else if (style === 'screen') {
    body(m * 0.03);
    s.push(inlay(rect(m * 0.03, m * 0.03, W - m * 0.06, H - m * 0.06, m * 0.015), 'screen'), inlay(poly([[W * 0.1, H * 0.9], [W * 0.45, H * 0.1], [W * 0.56, H * 0.1], [W * 0.21, H * 0.9]]), 'white', 0.12));
  } else if (style === 'rug') {
    body();
    s.push(['k', rect(m * 0.1, m * 0.1, W - m * 0.2, H - m * 0.2), m * 0.03, 'tint'], inlay(poly([[W / 2, H * 0.24], [W * 0.72, H / 2], [W / 2, H * 0.76], [W * 0.28, H / 2]]), 'navy'), inlay(poly([[W / 2, H * 0.36], [W * 0.62, H / 2], [W / 2, H * 0.64], [W * 0.38, H / 2]]), 'tint'));
  } else if (style === 'sign') {
    body(m * 0.05);
    s.push(['k', rect(m * 0.06, m * 0.06, W - m * 0.12, H - m * 0.12, m * 0.03), m * 0.03, 'white']);
  } else if (style === 'ticket') {
    body(m * 0.05);
    s.push(['c', circle(W * 0.72, 0, m * 0.09), 1], ['c', circle(W * 0.72, H, m * 0.09), 1], ['k', line(W * 0.72, H * 0.16, W * 0.72, H * 0.84), m * 0.02, 'ink'], ['k', line(W * 0.08, H * 0.3, W * 0.5, H * 0.3), m * 0.07, 'ink'], ['k', line(W * 0.08, H * 0.6, W * 0.36, H * 0.6), m * 0.05, 'ink']);
  } else if (style === 'polaroid') {
    body(m * 0.01);
    s.push(...picture('landscape', W * 0.06, W * 0.06, W * 0.88, W * 0.88));
  } else if (style === 'memory') {
    s.push(['p', poly([[0, H * 0.16], [W * 0.2, 0], [W, 0], [W, H], [0, H]])], ...range(6).map((i): Shape => ['c', rect(W * (0.26 + i * 0.115), H * 0.06, W * 0.07, H * 0.2), 1, 'gold']), inlay(rect(W * 0.1, H * 0.42, W * 0.8, H * 0.44, m * 0.04), 'print'), ['k', line(W * 0.18, H * 0.6, W * 0.82, H * 0.6), m * 0.05, 'white']);
  } else if (style === 'sim') {
    s.push(['p', poly([[0, 0], [W * 0.76, 0], [W, H * 0.18], [W, H], [0, H]])], inlay(rect(W * 0.17, H * 0.36, W * 0.66, H * 0.48, m * 0.06), 'gold'), ['k', `M${W * 0.5} ${H * 0.36}V${H * 0.84}M${W * 0.17} ${H * 0.52}H${W * 0.83}M${W * 0.17} ${H * 0.68}H${W * 0.83}`, m * 0.016]);
  } else if (style === 'domino') {
    body(m * 0.12);
    s.push(['k', line(W * 0.12, H / 2, W * 0.88, H / 2), m * 0.03], ...[[0.3, 0.12], [0.7, 0.38], [0.5, 0.25], [0.3, 0.62], [0.7, 0.62], [0.3, 0.88], [0.7, 0.88]].map(([x, y]): Shape => inlay(circle(W * x, H * y, m * 0.09), 'dark')));
  } else if (style === 'brick') {
    body(m * 0.02);
    [0.25, 0.5, 0.75].forEach((x) => s.push(inlay(ellipse(W * x, H / 2, m * 0.16, m * 0.2), 'dark')));
  } else if (style === 'plank') {
    body(m * 0.02);
    [0.3, 0.55, 0.78].forEach((y, i) => s.push(['k', `M${W * (0.06 + i * 0.1)} ${H * y}C${W * 0.4} ${H * (y - 0.12)} ${W * 0.6} ${H * (y + 0.12)} ${W * (0.94 - i * 0.07)} ${H * y}`, m * 0.02, 'shade']));
  } else if (style === 'billiard') {
    // w × h with the rails, all in metres; `rail`: from the edge to the nose of the cushion. The cloth is set up for the first shot.
    const [e, l, b] = [rail * k, W - 2 * rail * k, H - 2 * rail * k];
    const at = (x: number, y: number): Pt => [e + x * k, H / 2 + y * k];
    body(m * 0.05);
    s.push(['k', rect(e * 0.42, e * 0.42, W - e * 0.84, H - e * 0.84, e * 0.3), 3], inlay(rect(e * 0.5, e * 0.5, W - e, H - e, e * 0.25), 'felt', 0.8), inlay(rect(e, e, l, b), 'felt'), ['k', rect(e, e, l, b), 3]);
    s.push(...[0, 0.5, 1].flatMap((x) => [0, 1].map((y): Shape => inlay(circle(e + l * x, e + b * y + (y ? 1 : -1) * (x === 0.5 ? e * 0.36 : 0), e * (x === 0.5 ? 0.42 : 0.52)), 'dark'))));
    const ball = (x: number, y: number, r: number, tone: string): Shape => inlay(circle(...at(x, y), r * k), tone);
    if (inner) {
      const r = 0.02625;
      s.push(['k', line(...at(0.737, -b / k / 2), ...at(0.737, b / k / 2)), 2, 'white'], ['k', `M${at(0.737, -0.292).join(' ')}A${0.292 * k} ${0.292 * k} 0 0 0 ${at(0.737, 0.292).join(' ')}`, 2, 'white']);
      s.push(ball(0.737, -0.292, r, '#3f8f4a'), ball(0.737, 0, r, '#7a4a26'), ball(0.737, 0.292, r, '#e8c22c'), ball(l / k / 2, 0, r, '#2f62b8'), ball((l / k) * 0.75, 0, r, '#ee8fa6'), ball(l / k - 0.324, 0, r, '#17181a'), ball(0.6, 0.12, r, '#f4f1e6'));
      range(5).forEach((n) => range(n + 1).forEach((i) => s.push(ball((l / k) * 0.75 + 0.058 + n * 0.0457, (i - n / 2) * 0.0528, r, '#b3222a'))));
    } else {
      const r = 0.0286;
      const set = ['#e8b92c', '#2f62b8', '#c8322b', '#17181a', '#5b3a86', '#e07a2a', '#2f8f57', '#7a2a2a'];
      s.push(ball((l / k) * 0.25, 0, r, '#f4f1e6'));
      range(5).forEach((n) => range(n + 1).forEach((i) => s.push(ball((l / k) * 0.75 + n * 0.0497, (i - n / 2) * 0.0574, r, n === 2 && i === 1 ? '#17181a' : set[(n * 3 + i * 5) % 8]))));
    }
    return { w: W, h: H, s, m: inner ? ['x', rail / w, 1 - rail / w] : ['x', 0, 1] };
  } else if (style === 'trampoline') {
    const q = H * 0.09;
    const leg = (x: number): Shape => ['s', `M${W * x} ${q}V${H - q / 2}H${W * (x + 0.24)}V${q}`, q, 1, 'metal'];
    s.push(leg(0.05), leg(0.71), ['p', rect(0, 0, W, q * 2.1, q)], ['k', line(W * 0.05, q * 1.05, W * 0.95, q * 1.05), q * 0.4, 'dark']);
  } else if (style === 'net') {
    // Held up at both posts, drawn down to `middle` by a strap: that is where it is measured.
    const sag = 1 - middle / h;
    const top = (x: number, y = 0) => H * (sag * (1 - Math.abs((2 * x) / W - 1) ** 1.3) * (1 - y) + y);
    const across = (y: number) => range(25).map((i): Pt => [(W * i) / 24, top((W * i) / 24, y)]);
    const [nx, ny] = [Math.round((w / h) * 14), 14];
    range(nx + 1).forEach((i) => { const x = W * (0.004 + (0.992 * i) / nx); s.push(['s', line(x, top(x), x, H), m * 0.014, 0.8, 'mesh']); });
    range(ny).forEach((i) => s.push(['s', smooth(across((i + 1) / (ny + 0.4)), false), m * 0.014, 0.8, 'mesh']));
    s.push(on(poly([...across(0), ...across(0.075).reverse()]), 'white'), on(rect(W / 2 - 0.025 * k, top(W / 2), 0.05 * k, H - top(W / 2)), 'white'), ...[0, W - 0.08 * k].map((x) => on(rect(x, 0, 0.08 * k, H, 2), 'metal')));
    return { w: W, h: H, s, m: ['y', sag, 1] };
  } else if (style === 'keyboard') {
    // Rows of keys over the lower part of a slab; the taller the slab, the more of it stays plain.
    body(m * 0.07);
    const keysH = Math.min(H * 0.84, W * 0.3);
    const top = H - keysH - m * 0.07;
    const q = keysH / 5;
    range(5).forEach((row) => {
      const inset = W * 0.035;
      if (row === 4) { s.push(['c', rect(W * 0.27, top + row * q, W * 0.42, q * 0.82, q * 0.16), 1, 'keys'], ['c', rect(inset, top + row * q, W * 0.2, q * 0.82, q * 0.16), 1, 'keys'], ['c', rect(W * 0.725, top + row * q, W * 0.24, q * 0.82, q * 0.16), 1, 'keys']); return; }
      const n = Math.max(8, Math.round((W - 2 * inset) / q));
      const step = (W - 2 * inset) / n;
      range(n).forEach((i) => s.push(['c', rect(inset + i * step, top + row * q, step * 0.84, q * 0.82, q * 0.16), 1, 'keys']));
    });
  } else if (style === 'circuit') {
    // A circuit board: mounting holes, a big chip, small chips, a pin header and plugs at the edge.
    body(m * 0.05);
    [[0.06, 0.09], [0.94, 0.09], [0.06, 0.91], [0.94, 0.91]].forEach(([x, y]) => s.push(['s', circle(W * x, H * y, m * 0.03), m * 0.014, 1, 'gold'], ['c', circle(W * x, H * y, m * 0.024), 1]));
    s.push(['k', `M${W * 0.52} ${H * 0.3}H${W * 0.74}V${H * 0.36}M${W * 0.36} ${H * 0.76}V${H * 0.8}H${W * 0.7}V${H * 0.62}M${W * 0.2} ${H * 0.24}H${W * 0.28}V${H * 0.36}M${W * 0.24} ${H * 0.7}H${W * 0.3}M${W * 0.8} ${H * 0.28}V${H * 0.8}`, m * 0.01, 'tint'], inlay(rect(W * 0.3, H * 0.34, m * 0.3, m * 0.3, m * 0.02), 'chip'), inlay(rect(W * 0.56, H * 0.4, m * 0.2, m * 0.16, m * 0.02), 'chip'), inlay(rect(W * 0.14, H * 0.42, m * 0.1, m * 0.2, m * 0.01), 'chip'));
    range(16).forEach((i) => s.push(['c', rect(W * (0.14 + i * 0.038), H * 0.07, W * 0.018, H * 0.05), 1, 'gold']));
    [[0.16, 0.12], [0.4, 0.1], [0.62, 0.14]].forEach(([x, a]) => s.push(inlay(rect(W * x, H * 0.86, W * a, H * 0.14), 'metal')));
    [0.2, 0.44, 0.68].forEach((y) => s.push(inlay(rect(W * 0.86, H * y, W * 0.14, H * 0.17), 'metal')));
  } else if (style === 'stack') {
    // Loose sheets or notes piled up.
    const n = Math.max(6, Math.min(26, Math.round(H / (m * 0.09))));
    const q = H / n;
    range(n).forEach((i) => { const d = W * 0.018 * ((i * 7) % 5) / 4; s.push(['p', rect(i === 0 || i === n - 1 ? 0 : d, i * q, W - (i === 0 || i === n - 1 ? 0 : d + W * 0.014 * ((i * 3) % 4) / 3), q * 0.8, q * 0.1)]); });
    s.push(['p', rect(0, H - q, W, q, q * 0.1)]);
  } else body(m * 0.02);
  return { w: W, h: H, s };
};

/** Rows of coloured tiles on a phone's screen. */
const apps = (x: number, y: number, w: number, h: number): Shape[] => {
  const q = w * 0.15;
  const rows = Math.min(6, Math.floor(h / (w * 0.27)));
  return range(rows * 4).map((i) => inlay(rect(x + w * 0.08 + (i % 4) * w * 0.23, y + w * 0.09 + Math.floor(i / 4) * w * 0.27 + (Math.floor(i / 4) === rows - 1 ? h - rows * w * 0.27 : 0), q, q, q * 0.24), ['sky', 'green', 'orange', 'white', 'red', 'turquoise', 'yellow', 'purple', 'pink'][(i * 5 + (i >> 2)) % 9], 0.8));
};

/** Phones, tablets, laptops, monitors, TVs, consoles. */
export const device = ({ w = 71, h = 147, style = 'phone', t }: P): Art => {
  const k = 1000 / Math.max(w, h);
  const W = w * k;
  const H = h * k;
  const m = Math.min(W, H);
  const s: Shape[] = [];
  const glare = (x: number, y: number, a: number, b: number): Shape => inlay(poly([[x + a * 0.12, y + b * 0.92], [x + a * 0.5, y + b * 0.08], [x + a * 0.62, y + b * 0.08], [x + a * 0.24, y + b * 0.92]]), 'white', 0.1);
  if (style === 'phone') {
    s.push(['p', rect(0, 0, W, H, m * 0.13)], inlay(rect(m * 0.04, m * 0.04, W - m * 0.08, H - m * 0.08, m * 0.1), 'screen'), ...apps(m * 0.04, H * 0.1, W - m * 0.08, H * 0.82), glare(m * 0.04, m * 0.04, W - m * 0.08, H - m * 0.08), on(rect(W / 2 - m * 0.14, m * 0.09, m * 0.28, m * 0.08, m * 0.04), 'dark'));
  } else if (style === 'homebutton') {
    s.push(['p', rect(0, 0, W, H, m * 0.13)], inlay(rect(m * 0.06, H * 0.12, W - m * 0.12, H * 0.74), 'screen'), ...apps(m * 0.06, H * 0.12, W - m * 0.12, H * 0.74), glare(m * 0.06, H * 0.12, W - m * 0.12, H * 0.74), ['k', circle(W / 2, H * 0.93, m * 0.07), m * 0.014, 'tint'], ['k', line(W / 2 - m * 0.1, H * 0.06, W / 2 + m * 0.1, H * 0.06), m * 0.025, 'dark']);
  } else if (style === 'keypad') {
    s.push(['p', rect(0, 0, W, H, m * 0.24)], inlay(rect(W * 0.14, H * 0.13, W * 0.72, H * 0.26, m * 0.04), 'lcd'));
    range(12).forEach((i) => s.push(['c', rect(W * (0.14 + (i % 3) * 0.26), H * (0.54 + Math.floor(i / 3) * 0.098), W * 0.2, H * 0.062, m * 0.05), 1, 'keys']));
    s.push(inlay(rect(W * 0.32, H * 0.42, W * 0.36, H * 0.07, m * 0.05), 'keys'));
  } else if (style === 'brick') {
    // The first mobile phones: measured without the antenna.
    const ant = H * 0.42;
    const at = (y: number) => ant + H * y;
    s.push(['p', rect(W * 0.62, 0, W * 0.2, ant + H * 0.05, W * 0.1)], ['p', rect(0, ant, W, H, m * 0.16)], ['k', line(0, at(0.27), W, at(0.27)), m * 0.05], inlay(rect(W * 0.18, at(0.31), W * 0.64, H * 0.045, m * 0.03), 'lcd'));
    range(4).forEach((i) => s.push(['k', line(W * 0.24, at(0.07 + i * 0.045), W * 0.76, at(0.07 + i * 0.045)), m * 0.06]));
    range(18).forEach((i) => s.push(['c', rect(W * (0.14 + (i % 3) * 0.26), at(0.39 + Math.floor(i / 3) * 0.075), W * 0.2, H * 0.045, m * 0.04), 1, 'keys']));
    range(3).forEach((i) => s.push(['k', line(W * 0.36, at(0.87 + i * 0.03), W * 0.64, at(0.87 + i * 0.03)), m * 0.05]));
    return { w: W, h: ant + H, s, ms: { height: ['y', ant / (ant + H), 1], width: ['x', 0, 1] } };
  } else if (style === 'tablet') {
    s.push(['p', rect(0, 0, W, H, m * 0.06)], inlay(rect(m * 0.05, m * 0.05, W - m * 0.1, H - m * 0.1, m * 0.03), 'screen'), glare(m * 0.05, m * 0.05, W - m * 0.1, H - m * 0.1));
  } else if (style === 'laptop') {
    const lid = H * 0.94;
    s.push(['p', rect(W * 0.07, 0, W * 0.86, lid, m * 0.04)], inlay(rect(W * 0.095, m * 0.045, W * 0.81, lid - m * 0.1, m * 0.015), 'screen'), glare(W * 0.095, m * 0.045, W * 0.81, lid - m * 0.1), ['p', `M0 ${lid}H${W}V${H - m * 0.02}Q${W} ${H} ${W - m * 0.05} ${H}H${m * 0.05}Q0 ${H} 0 ${H - m * 0.02}z`], inlay(rect(W * 0.42, lid, W * 0.16, m * 0.018), 'shade'));
  } else if (style === 'laptop-top') {
    s.push(['p', rect(0, 0, W, H, m * 0.05)], inlay(circle(W / 2, H / 2, m * 0.08), 'tint'));
  } else if (style === 'tv' || style === 'monitor') {
    const lid = style === 'tv' ? H * 0.95 : H * 0.74;
    s.push(['p', rect(0, 0, W, lid, m * 0.015)], inlay(rect(m * 0.022, m * 0.022, W - m * 0.044, lid - m * 0.05), 'screen'), glare(m * 0.022, m * 0.022, W - m * 0.044, lid - m * 0.05));
    if (style === 'tv') s.push(['p', poly([[W * 0.16, lid], [W * 0.18, lid], [W * 0.21, H], [W * 0.11, H]])], ['p', poly([[W * 0.82, lid], [W * 0.84, lid], [W * 0.89, H], [W * 0.79, H]])]);
    else s.push(['p', poly([[W * 0.45, lid], [W * 0.55, lid], [W * 0.56, H * 0.96], [W * 0.44, H * 0.96]])], ['p', rect(W * 0.32, H * 0.955, W * 0.36, H * 0.045, m * 0.02)]);
  } else if (style === 'handheld') {
    s.push(['p', rect(0, 0, W, H, m * 0.16)], inlay(rect(W * 0.17, H * 0.09, W * 0.66, H * 0.82, m * 0.03), 'screen'), glare(W * 0.17, H * 0.09, W * 0.66, H * 0.82), inlay(circle(W * 0.085, H * 0.28, m * 0.1), 'dark'), inlay(circle(W * 0.085, H * 0.28, m * 0.07), 'keys'), inlay(circle(W * 0.915, H * 0.62, m * 0.1), 'dark'), inlay(circle(W * 0.915, H * 0.62, m * 0.07), 'keys'), ...[[0.085, 0.53], [0.085, 0.75], [0.06, 0.64], [0.11, 0.64], [0.915, 0.18], [0.915, 0.4], [0.89, 0.29], [0.94, 0.29]].map(([x, y]): Shape => inlay(circle(W * x, H * y, m * 0.035), 'keys')));
  } else if (style === 'gameboy') {
    s.push(['p', rect(0, 0, W, H, m * 0.06)], inlay(rect(W * 0.14, H * 0.1, W * 0.72, H * 0.38, m * 0.03), 'bezel'), inlay(rect(W * 0.25, H * 0.14, W * 0.5, H * 0.3), 'lcd'), inlay(rect(W * 0.12, H * 0.66, W * 0.27, H * 0.055), 'dark'), inlay(rect(W * 0.225, H * 0.62, W * 0.06, H * 0.135), 'dark'), inlay(circle(W * 0.66, H * 0.71, m * 0.075), 'button'), inlay(circle(W * 0.83, H * 0.665, m * 0.075), 'button'), ['k', line(W * 0.36, H * 0.86, W * 0.44, H * 0.84), m * 0.04, 'bezel'], ['k', line(W * 0.52, H * 0.86, W * 0.6, H * 0.84), m * 0.04, 'bezel']);
  } else if (style === 'console') {
    s.push(['p', rect(0, 0, W, H, m * 0.05)], ['k', line(W * 0.08, H * 0.5, W * 0.6, H * 0.5), m * 0.03], inlay(circle(W * 0.88, H * 0.5, m * 0.07), 'light'));
  } else if (style === 'watch') {
    s.push(on(poly([[W * 0.2, 0], [W * 0.8, 0], [W * 0.86, H * 0.24], [W * 0.14, H * 0.24]]), 'strap'), on(poly([[W * 0.2, H], [W * 0.8, H], [W * 0.86, H * 0.76], [W * 0.14, H * 0.76]]), 'strap'), ['p', rect(0, H * 0.22, W, H * 0.56, m * 0.24)], inlay(rect(W * 0.08, H * 0.27, W * 0.84, H * 0.46, m * 0.19), 'screen'), ['s', circle(W / 2, H / 2, W * 0.27), W * 0.05, 1, 'light']);
  } else if (style === 'cube') {
    s.push(['p', rect(0, 0, W, H, m * 0.08)], inlay(circle(W / 2, H * 0.42, m * 0.24), 'dark'), on(circle(W / 2, H * 0.42, m * 0.13), 'glass'));
  } else if (style === 'pixel') {
    range(3).forEach((i) => s.push(on(rect(i * W * 0.355, 0, W * 0.29, H, m * 0.05), ['red-light', 'green-light', 'blue-light'][i])));
  } else if (style === 'panel') {
    s.push(['p', rect(0, 0, W, H, m * 0.05)], ['k', line(W * 0.04, H * 0.06, W * 0.04, H * 0.94), m * 0.012], ['k', line(W * 0.42, H * 0.1, W * 0.58, H * 0.1), m * 0.03]);
  } else if (style === 'strings') {
    // Light sensors on strings, frozen into a block of ice.
    s.push(['p', rect(0, 0, W, H)]);
    range(9).forEach((i) => { const x = W * (0.08 + i * 0.105); s.push(on(rect(x - 1.5, 0, 3, H), 'dark'), ...range(10).map((j): Shape => on(circle(x, H * (0.05 + j * 0.1), m * 0.013), 'gold'))); });
  } else if (style === 'solar') {
    s.push(['p', rect(0, 0, W, H, m * 0.03)], ...[0, 1, 2, 3].map((i): Shape => ['c', rect(W * (0.09 + (i % 2) * 0.43), H * (0.09 + Math.floor(i / 2) * 0.43), W * 0.39, H * 0.39, m * 0.05), 1, 'solar']), ...range(4).map((i): Shape => on(rect(W * (0.18 + Math.floor(i / 2) * 0.43 + (i % 2) * 0.13), H * 0.09, W * 0.012, H * 0.82), 'silver')));
  } else if (style === 'action') {
    s.push(['p', rect(0, 0, W, H, m * 0.12)], inlay(rect(W * 0.08, H * 0.2, W * 0.42, H * 0.6, m * 0.05), 'screen'), inlay(rect(W * 0.57, H * 0.13, W * 0.36, W * 0.36, m * 0.1), 'dark'), on(circle(W * 0.75, H * 0.13 + W * 0.18, W * 0.145), 'metal'), inlay(circle(W * 0.75, H * 0.13 + W * 0.18, W * 0.1), 'glass'));
  } else if (style === 'gamecube') {
    s.push(['p', rect(0, 0, W, H, m * 0.08)], ['k', line(0, H * 0.24, W, H * 0.24), m * 0.025], ...range(4).map((i): Shape => inlay(circle(W * (0.17 + i * 0.22), H * 0.5, m * 0.105), 'dark')), ...[0.2, 0.56].map((x): Shape => inlay(rect(W * x, H * 0.74, W * 0.24, H * 0.13, m * 0.03), 'dark')));
  } else if (style === 'disks') {
    s.push(['p', rect(0, 0, W, H, m * 0.02)], inlay(rect(W * 0.12, H * 0.14, W * 0.76, H * 0.62, m * 0.02), 'dark'), on(rect(W * 0.485, H * 0.14, W * 0.03, H * 0.62), 'metal'), ...range(16).map((i): Shape => on(rect(W * 0.18, H * (0.17 + i * 0.036), W * 0.64, H * 0.014), 'bronze')), ['k', line(W * 0.12, H * 0.87, W * 0.88, H * 0.87), m * 0.012]);
  } else if (style === 'quantum') {
    // A glass cube with the cooled machine hanging from its lid.
    s.push(on(rect(0, 0, W, H), 'glass'), ['p', rect(0, 0, W, H * 0.07)], ['p', rect(0, H * 0.95, W, H * 0.05)], ['p', rect(0, 0, W * 0.02, H)], ['p', rect(W * 0.98, 0, W * 0.02, H)], on(rect(W * 0.32, H * 0.07, W * 0.36, H * 0.66, m * 0.04), 'gold'), on(rect(W * 0.37, H * 0.7, W * 0.26, H * 0.09, m * 0.045), 'gold'), ['k', line(W * 0.32, H * 0.2, W * 0.68, H * 0.2), m * 0.008]);
  } else if (style === 'rack') {
    s.push(['p', rect(0, 0, W, H, m * 0.03)], ...range(14).map((i): Shape => ['k', line(W * 0.1, H * (0.05 + i * 0.066), W * 0.9, H * (0.05 + i * 0.066)), H * 0.01]), ...range(13).map((i): Shape => inlay(circle(W * 0.82, H * (0.083 + i * 0.066), m * 0.03), i % 4 ? 'green-light' : 'blue-light')));
  } else if (style === 'tower') {
    s.push(['p', rect(0, 0, W, H, m * 0.05)], ['k', line(W * 0.18, H * 0.12, W * 0.82, H * 0.12), m * 0.05], inlay(circle(W * 0.5, H * 0.26, m * 0.09), 'light'), ...range(6).map((i): Shape => ['k', line(W * 0.2, H * (0.6 + i * 0.05), W * 0.8, H * (0.6 + i * 0.05)), m * 0.04]));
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
    const s: Shape[] = [];
    range(pins).forEach((i) => { const x = W * ((i + 0.5) / pins) - W * 0.016; s.push(on(rect(x, 0, W * 0.032, H * 0.14), 'metal'), on(rect(x, H * 0.86, W * 0.032, H * 0.14), 'metal')); });
    s.push(['p', rect(0, H * 0.12, W, H * 0.76, m * 0.04)], ['k', circle(W * 0.05, H * 0.5, H * 0.08), H * 0.02], ['k', line(W * 0.2, H * 0.44, W * 0.8, H * 0.44), H * 0.05, 'silver'], ['k', line(W * 0.2, H * 0.58, W * 0.6, H * 0.58), H * 0.04, 'silver']);
    return { w: W, h: H, s };
  }
  const s: Shape[] = [['p', rect(0, 0, W, H, m * 0.015)]];
  const split = (x: number, y: number, a: number, b: number, d: number): void => {
    if (d === 0 || Math.min(a, b) < m * 0.12) {
      const p = m * 0.012;
      s.push(inlay(rect(x + p, y + p, a - 2 * p, b - 2 * p), ['block', 'block2', 'block3', 'block4'][Math.floor(r() * 4)], 0.75));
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
  if (style === 'battery') s.push(on(rect(W * 0.31, 0, W * 0.38, H * 0.05, m * 0.05), 'metal'), ['p', rect(0, H * 0.03, W, H * 0.97, m * 0.08)], inlay(rect(0, H * 0.03, W, H * 0.02), 'metal'), inlay(rect(0, H * 0.975, W, H * 0.025), 'metal'), inlay(rect(0, H * 0.05, W, H * 0.22), 'band'), ['k', `${line(W * 0.5, H * 0.1, W * 0.5, H * 0.1 + m * 0.24)}${line(W * 0.38, H * 0.1 + m * 0.12, W * 0.62, H * 0.1 + m * 0.12)}`, m * 0.05, 'white']);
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
  else if (style === 'pipe') s.push(['p', rect(0, 0, W, H)], ['k', line(W * 0.02, 0, W * 0.02, H), H * 0.08], ['k', line(W * 0.98, 0, W * 0.98, H), H * 0.08]);
  else if (style === 'strand') { const c = Math.min(60, Math.round(W / (H * 0.55))); s.push(['p', rect(0, 0, W, H)], ...range(c).map((i): Shape => ['k', `M${((i + 0.1) * W) / c} 0Q${((i + 0.75) * W) / c} ${H * 0.5} ${((i + 0.25) * W) / c} ${H}`, Math.max(1, H * 0.022)])); }
  else if (style === 'pencil') s.push(on(`M${W - H * 1.8} 0L${W} ${H / 2}L${W - H * 1.8} ${H}z`, 'wood'), on(`M${W - H * 0.55} ${H * 0.34}L${W} ${H / 2}L${W - H * 0.55} ${H * 0.66}z`, 'dark'), ['p', rect(W * 0.08, 0, W * 0.92 - H * 1.7, H)], on(rect(0, 0, W * 0.05, H, H * 0.25), 'pink'), on(rect(W * 0.045, 0, W * 0.04, H), 'metal'), ['k', line(W * 0.085, H * 0.34, W - H * 1.7, H * 0.34), H * 0.04], ['k', line(W * 0.085, H * 0.67, W - H * 1.7, H * 0.67), H * 0.04]);
  else if (style === 'needle') s.push(['p', `M0 ${H / 2}Q0 0 ${W * 0.06} 0H${W * 0.7}L${W} ${H / 2}L${W * 0.7} ${H}H${W * 0.06}Q0 ${H} 0 ${H / 2}z`], ['c', ellipse(W * 0.045, H / 2, W * 0.028, H * 0.2), 1]);
  else if (style === 'nail') { const q = H * 0.42; s.push(['p', `M0 0H${W * 0.014}V${H}H0z`], ['p', `M${W * 0.014} ${H / 2 - q / 2}H${W * 0.95}L${W} ${H / 2}L${W * 0.95} ${H / 2 + q / 2}H${W * 0.014}z`]); }
  else if (style === 'match') { const q = H * 0.72; s.push(['p', rect(0, (H - q) / 2, W * 0.93, q)], on(ellipse(W * 0.945, H / 2, W * 0.055, H / 2), 'head')); }
  else if (style === 'straw') s.push(['p', rect(0, 0, W, H)], ...range(8).map((i): Shape => ['k', line(W * (0.68 + i * 0.014), 0, W * (0.68 + i * 0.014), H), W * 0.004]), ...range(5).map((i): Shape => ['c', poly([[W * (0.06 + i * 0.12), 0], [W * (0.1 + i * 0.12), 0], [W * (0.13 + i * 0.12), H], [W * (0.09 + i * 0.12), H]]), 1, 'red']));
  else if (style === 'chopsticks') s.push(['p', poly([[0, 0], [W, H * 0.12], [W, H * 0.3], [0, H * 0.42]])], ['p', poly([[0, H * 0.58], [W, H * 0.7], [W, H * 0.88], [0, H]])]);
  else if (style === 'rope') { const c = Math.min(60, Math.round(W / (H * 0.8))); s.push(['p', rect(0, 0, W, H, H * 0.3)], ...range(c).map((i): Shape => ['k', line((i * W) / c, H, ((i + 0.8) * W) / c, 0), H * 0.1])); }
  else if (style === 'chain') { const c = Math.max(6, Math.min(40, Math.round(W / (H * 1.5)))); range(c).forEach((i) => s.push(['s', ellipse((i + 0.5) * (W / c), H / 2, W / c / 1.75, i % 2 ? H * 0.12 : H * 0.36), H * 0.14])); }
  else if (style === 'hair') s.push(['s', `M2 ${H * 0.6}C${W * 0.3} ${H * 0.1} ${W * 0.6} ${H * 0.95} ${W - 2} ${H * 0.4}`, Math.max(2, H * 0.2)]);
  else if (style === 'cable') s.push(['p', rect(W * 0.07, H * 0.3, W * 0.86, H * 0.4)], on(rect(0, 0, W * 0.075, H, H * 0.15), 'plug'), on(rect(W * 0.925, 0, W * 0.075, H, H * 0.15), 'plug'));
  else if (style === 'swab') s.push(['p', rect(W * 0.05, H * 0.27, W * 0.9, H * 0.46)], ...[0, 1].map((e): Shape => { const x = (t: number) => W * (e ? 1 - t : t); return on(`M${x(0)} ${H / 2}C${x(0)} ${H * 0.06} ${x(0.025)} 0 ${x(0.05)} 0C${x(0.1)} 0 ${x(0.14)} ${H * 0.2} ${x(0.18)} ${H * 0.3}V${H * 0.7}C${x(0.14)} ${H * 0.8} ${x(0.1)} ${H} ${x(0.05)} ${H}C${x(0.025)} ${H} ${x(0)} ${H * 0.94} ${x(0)} ${H / 2}z`, 'cotton'); }));
  else if (style === 'pole') s.push(['p', poly([[0, 0], [W, H * 0.3], [W, H * 0.7], [0, H]])]);
  else if (style === 'spear') s.push(['p', rect(0, H * 0.34, W * 0.92, H * 0.32)], on(poly([[W * 0.86, H * 0.05], [W, H / 2], [W * 0.86, H * 0.95], [W * 0.89, H / 2]]), 'metal'), on(rect(W * 0.4, H * 0.18, W * 0.09, H * 0.64), 'cord'));
  else if (style === 'bat') s.push(['p', smooth([[0, H * 0.18], [W * 0.015, H * 0.02], [W * 0.03, H * 0.28], [W * 0.35, H * 0.3], [W * 0.62, H * 0.06], [W * 0.92, 0], [W, H / 2], [W * 0.92, H], [W * 0.62, H * 0.94], [W * 0.35, H * 0.7], [W * 0.03, H * 0.72], [W * 0.015, H * 0.98], [0, H * 0.82]], true, 0.12)]);
  else if (style === 'board') s.push(['p', smooth([[0, H * 0.36], [W * 0.05, H * 0.12], [W * 0.35, 0], [W * 0.75, H * 0.1], [W * 0.95, H * 0.34], [W, H / 2], [W * 0.95, H * 0.66], [W * 0.75, H * 0.9], [W * 0.35, H], [W * 0.05, H * 0.88], [0, H * 0.64]], true, 0.12)], ['k', line(W * 0.01, H / 2, W * 0.985, H / 2), H * 0.025, 'wood']);
  else if (style === 'cue') s.push(['p', poly([[0, 0], [W, H * 0.3], [W, H * 0.7], [0, H]])], ['k', line(W * 0.35, 0, W * 0.35, H), W * 0.004], ['k', line(W * 0.985, 0, W * 0.985, H), W * 0.003]);
  else if (style === 'baguette') s.push(['p', smooth([[0, H / 2], [W * 0.04, H * 0.12], [W * 0.3, 0], [W * 0.7, 0], [W * 0.96, H * 0.12], [W, H / 2], [W * 0.96, H * 0.9], [W * 0.7, H], [W * 0.3, H], [W * 0.04, H * 0.9]])], ...range(6).map((i): Shape => ['k', line(W * (0.13 + i * 0.14), H * 0.72, W * (0.2 + i * 0.14), H * 0.24), H * 0.07]));
  else if (style === 'hotdog') s.push(['p', rect(W * 0.004, H * 0.08, W * 0.992, H * 0.84, H * 0.42)], ['p', rect(0, H * 0.27, W, H * 0.46, H * 0.23), '', 1, 'sausage'], ['k', smooth(range(61).map((i): Pt => [W * (0.012 + i * 0.01627), H * (0.5 + (i % 2 ? 0.11 : -0.11))]), false), H * 0.1, 'mustard']);
  else if (style === 'film') { const c = Math.round(W / (H * 0.62)); s.push(['p', rect(0, 0, W, H)], ...range(c).flatMap((i): Shape[] => [0.09, 0.79].map((y) => ['c', rect(((i + 0.3) * W) / c, H * y, (W / c) * 0.4, H * 0.12), 1])), ...range(Math.floor(c / 2)).map((i): Shape => ['c', rect(((i * 2 + 0.25) * W) / c, H * 0.29, (W / c) * 1.5, H * 0.42), 1, 'photo'])); }
  // The two strands of DNA wound around each other; only its length can be to scale.
  else if (style === 'helix') { const turns = 30; const w = H * 0.15; const y = (t: number, d: number) => H / 2 + d * (H / 2 - w / 2) * Math.sin(t * turns * 6.2832); s.push(...range(turns * 6).map((i): Shape => { const t = (i + 0.5) / (turns * 6); return ['s', line(t * W, y(t, 1), t * W, y(t, -1)), 1.6, 1, i % 2 ? 'yellow' : 'green']; }), ...[1, -1].map((d): Shape => ['s', smooth(range(turns * 10 + 1).map((i): Pt => { const t = i / (turns * 10); return [w / 2 + t * (W - w), y(t, d)]; }), false), w, 1, d > 0 ? 'strand' : 'strand2'])); }
  // A nerve cell: body with its branches, a long fibre in its beaded sheath, branched end.
  else if (style === 'nerve') { const y = H / 2; const q = H * 0.17; const tips = range(7).map((i): Shape => { const u = ((i + 0.5) / 7) * 6.283; const cx = H * 0.5; return ['s', `M${cx} ${y}Q${cx + q * 1.7 * Math.cos(u + 0.3)} ${y + q * 1.7 * Math.sin(u + 0.3)} ${cx + H * 0.46 * Math.cos(u)} ${y + H * 0.44 * Math.sin(u)}`, H * 0.08]; }); s.push(...tips, ['s', line(H * 0.5, y, W - H * 0.6, y), H * 0.07], ...range(26).map((i): Shape => ['p', rect(H * 1.1 + ((W - H * 2) * i) / 26, y - H * 0.09, ((W - H * 2) / 26) * 0.86, H * 0.18, H * 0.09), '', 1, 'fat']), ...[-0.38, -0.14, 0.14, 0.38].map((d): Shape => ['s', `M${W - H * 0.62} ${y}Q${W - H * 0.4} ${y} ${W - H * 0.05} ${y + d * H}`, H * 0.06]), ['p', circle(H * 0.5, y, q)], on(circle(H * 0.5, y, q * 0.45), 'nucleus')); }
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

export const egg = ({ w = 0.73, spots, crease }: P, id: string): Art => {
  const W = 1000 * w;
  const s: Shape[] = [['p', `M${W / 2} 0C${W * 0.78} 0 ${W} 380 ${W} 620C${W} 850 ${W * 0.78} 1000 ${W / 2} 1000C${W * 0.22} 1000 0 850 0 620C0 380 ${W * 0.22} 0 ${W / 2} 0z`]];
  // The groove of coffee beans and grains.
  if (crease) s.push(['k', `M${W * 0.5} ${1000 * 0.03}C${W * (0.5 - 0.22 * crease)} 330 ${W * (0.5 + 0.22 * crease)} 660 ${W * 0.5} 970`, W * 0.07]);
  if (spots) { const r = seeded(id); range(26).forEach(() => { const a = r() * 6.28; const q = Math.sqrt(r()) * 0.4; s.push(['c', ellipse(W * (0.5 + q * Math.cos(a)), 560 + 900 * q * Math.sin(a), 12 + r() * 18, 10 + r() * 14), 0.8, 'spot']); }); }
  return { w: W, h: 1000, s, ms: { width: ['x', 0, 1] } };
};

/** Cube of water with the same mass: used by the Weigh-In mode. */
export const masscube = (): Art => ({
  w: 1250, h: 1250, m: ['x', 0, 0.8],
  s: [['p', 'M0 250H1000V1250H0z'], ['p', 'M0 250L250 0H1250L1000 250z', '', 1, 'tint'], ['p', 'M1000 250L1250 0V1000L1000 1250z', '', 1, 'shade'], ['k', 'M0 250H1000V1250M1000 250L1250 0', 9]],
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
  wineglass: [[0.72, 0], [0.92, 0.17], [1, 0.3], [0.93, 0.42], [0.62, 0.525], [0.2, 0.575], [0.08, 0.63], [0.07, 0.88], [0.14, 0.945], [0.55, 0.972], [0.86, 0.986], [0.84, 1]],
  flute: [[0.84, 0], [0.98, 0.18], [1, 0.34], [0.86, 0.52], [0.42, 0.66], [0.14, 0.71], [0.1, 0.78], [0.1, 0.92], [0.24, 0.956], [0.7, 0.976], [0.96, 0.988], [0.94, 1]],
  cocktail: [[1, 0], [0.98, 0.012], [0.075, 0.53], [0.055, 0.6], [0.055, 0.92], [0.13, 0.955], [0.46, 0.977], [0.66, 0.988], [0.64, 1]],
};
/** Heights between which a glass is filled, and with what thickness of glass around it. */
const FILLED: Record<string, [number, number, number]> = { tumbler: [0.14, 0.93, 0.1], wineglass: [0.24, 0.53, 0.08], flute: [0.1, 0.65, 0.12], cocktail: [0.09, 0.49, 0.045] };
export const vessel = ({ w = 75, h = 300, style = 'wine', label = true }: P): Art => {
  const k = 1000 / Math.max(w, h);
  const W = w * k;
  const H = h * k;
  const half = PROFILES[style] ?? PROFILES.wine;
  const right = half.map(([x, y]): Pt => [W / 2 + (x * W) / 2, y * H]);
  const left = [...half].reverse().map(([x, y]): Pt => [W / 2 - (x * W) / 2, y * H]);
  const filled = FILLED[style];
  const s: Shape[] = [['p', style === 'tumbler' ? poly([...right, ...left]) : smooth(fit([...right, ...left], W, H, filled ? 0.05 : 0.1), true, filled ? 0.05 : 0.1)]];
  if (filled) {
    const [top, low, wall] = filled;
    const wide = (y: number) => { const i = Math.max(1, half.findIndex(([, b]) => b >= y)); const [[a, b], [c, d]] = [half[i - 1], half[i]]; return a + ((c - a) * (y - b)) / (d - b); };
    const rim = range(19).map((i): Pt => { const y = top + ((low - top) * i) / 18; return [Math.max(0.02, (wide(y) - wall) * Math.min(1, ((18.5 - i) / 1.6) ** 0.5)), y * H]; });
    s.push(inlay(poly([...rim.map(([x, y]): Pt => [W / 2 + (x * W) / 2, y]), ...rim.reverse().map(([x, y]): Pt => [W / 2 - (x * W) / 2, y])]), 'drink'));
    const [r, h] = [Math.max(0, wide(top) - wall) * W * 0.5, H * 0.012];
    s.push(on(ellipse(W / 2, top * H, r, h), 'surface'));
  } else if (style === 'beer' || style === 'soda') {
    const [y, h] = style === 'beer' ? [0.55, 0.28] : [0.36, 0.24];
    s.push(inlay(rect(0, H * y, W, H * h), 'sticker'), inlay(ellipse(W / 2, H * (y + h / 2), W * 0.3, H * h * 0.32), 'white'), inlay(rect(0, 0, W, H * (style === 'beer' ? 0.036 : 0.055)), 'stopper'));
    if (style === 'beer') s.push(inlay(rect(0, H * 0.15, W, H * 0.08), 'sticker'));
    else s.push(['k', line(0, H * 0.075, W, H * 0.075), H * 0.012, 'white'], ...[-0.33, 0, 0.33].map((x): Shape => ['k', `M${W * (0.5 + x)} ${H * 0.86}Q${W * (0.5 + x * 1.1)} ${H * 0.93} ${W * (0.5 + x * 0.8)} ${H}`, W * 0.03]));
  } else if (label && style !== 'amphora') s.push(inlay(rect(0, H * 0.58, W, H * 0.26), 'label'), ['k', line(W * 0.2, H * 0.66, W * 0.8, H * 0.66), H * 0.018, 'ink'], ['k', line(W * 0.3, H * 0.72, W * 0.7, H * 0.72), H * 0.012, 'ink'], inlay(rect(0, 0, W, H * 0.075), 'foil'));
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
  const K = (d: string, f = 1): void => void s.push(['k', d, q * f, 'line']);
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
  else if (type === 'gridiron') { const e = 9.144 * k; range(11).forEach((i) => K(line(e + (i * (W - 2 * e)) / 10, 0, e + (i * (W - 2 * e)) / 10, H))); s.push(inlay(rect(0, 0, e, H), 'endzone', 0.8), inlay(rect(W - e, 0, e, H), 'endzone', 0.8)); }
  else if (type === 'icerink') { K(line(mid, 0, mid, H), 1.6); for (const x of [mid - 7.5 * k, mid + 7.5 * k, 4 * k, W - 4 * k]) K(line(x, 0, x, H)); K(circle(mid, H / 2, 4.5 * k)); for (const x of [10, a - 10]) for (const y of [b / 2 - 7, b / 2 + 7]) K(circle(x * k, y * k, 4.5 * k), 0.8); }
  else if (type === 'pool') { range(9).forEach((i) => K(line(0, ((i + 1) * H) / 10, W, ((i + 1) * H) / 10), 0.8)); }
  else if (type === 'tabletennis') { K(line(mid, 0, mid, H), 1.8); K(line(0, H / 2, W, H / 2), 0.7); }
  else if (type === 'cricketpitch') { for (const x of [1.22, a - 1.22]) K(line(x * k, 0, x * k, H), 0.9); s.push(...[0.9, a - 0.9].map((x): Shape => inlay(rect(x * k - 3, H / 2 - 0.114 * k, 6, 0.228 * k), 'dark'))); }
  else if (type === 'track') { const lane = 1.22 * k; range(8).forEach((i) => K(rect((i + 1) * lane, (i + 1) * lane, W - 2 * (i + 1) * lane, H - 2 * (i + 1) * lane, H / 2), 0.5)); s.push(inlay(rect(9.8 * k, 9.8 * k, W - 19.6 * k, H - 19.6 * k, H / 2), 'turf')); }
  else if (type === 'rugby') { for (const x of [0.22, 0.5, 0.78]) K(line(W * x, 0, W * x, H)); for (const x of [0.4, 0.6]) range(8).forEach((i) => K(line(W * x, (i + 0.25) * (H / 8), W * x, (i + 0.75) * (H / 8)), 0.8)); }
  else if (type === 'hockey') { for (const x of [0.25, 0.5, 0.75]) K(line(W * x, 0, W * x, H)); K(`M0 ${H * 0.2}A${H * 0.27} ${H * 0.27} 0 0 1 0 ${H * 0.8}M${W} ${H * 0.2}A${H * 0.27} ${H * 0.27} 0 0 0 ${W} ${H * 0.8}`); }
  else if (type === 'squash') { K(line(5.49 * k, 0, 5.49 * k, H)); K(line(5.49 * k, H / 2, W, H / 2)); for (const y of [0, b - 1.6]) K(box(5.49, y, 1.6, 1.6)); }
  else if (type === 'boxing') { for (const i of [0.06, 0.1, 0.14]) K(rect(W * i, H * i, W * (1 - 2 * i), H * (1 - 2 * i)), 0.8); }
  else if (type === 'wrestling') { K(circle(mid, H / 2, W * 0.375)); K(circle(mid, H / 2, W * 0.29)); K(circle(mid, H / 2, W * 0.04)); }
  else if (type === 'sumo') { K(circle(mid, H / 2, W * 0.465), 1.8); K(line(W * 0.42, H * 0.4, W * 0.42, H * 0.6), 1.4); K(line(W * 0.58, H * 0.4, W * 0.58, H * 0.6), 1.4); }
  else if (type === 'polo') { K(line(mid, 0, mid, H)); for (const x of [0.2, 0.8]) K(line(W * x, 0, W * x, H)); }
  else if (type === 'runway') { range(20).forEach((i) => s.push(inlay(rect(W * (0.06 + i * 0.045), H * 0.42, W * 0.024, H * 0.16), 'line'))); for (const x of [0.012, 0.968]) range(6).forEach((i) => s.push(inlay(rect(W * x, H * (0.1 + i * 0.14), W * 0.02, H * 0.07), 'line'))); }
  else if (type === 'lane') { range(7).forEach((i) => s.push(['c', poly([[W * 0.25, H * (0.12 + i * 0.12)], [W * 0.28, H * (0.15 + i * 0.12)], [W * 0.25, H * (0.18 + i * 0.12)]]), 1, 'dark'])); range(4).forEach((r) => range(r + 1).forEach((i) => s.push(on(circle(W * (0.945 + r * 0.015), H * (0.5 + (i - r / 2) * 0.28), H * 0.05), 'white')))); }
  else if (type === 'cricketground') { K(ellipse(mid, H / 2, W * 0.2, H * 0.2)); s.push(inlay(rect(mid - W * 0.067, H / 2 - H * 0.011, W * 0.134, H * 0.022), 'sand')); }
  return { w: W, h: H, s };
};

/** Football-style goal, rugby posts, basketball backboard, hurdle: outlines in metres. */
export const goal = ({ w = 7.32, h = 2.44, style = 'football' }: P): Art => {
  // A football goal is measured inside its posts of 12 cm.
  const post = style === 'football' ? 0.12 : 0;
  const k = 1000 / Math.max(w + 2 * post, h + post);
  const W = (w + 2 * post) * k;
  const H = (h + post) * k;
  const s: Shape[] = [];
  const q = style === 'hurdle' || style === 'gate' ? W * 0.045 : Math.max(8, 0.12 * k);
  if (style === 'football') {
    range(Math.round(W / 42)).forEach((i, _, a) => s.push(['s', line(((i + 0.5) * W) / a.length, q, ((i + 0.5) * W) / a.length, H), 3, 0.5]));
    range(Math.round(H / 42)).forEach((i, _, a) => s.push(['s', line(0, ((i + 0.5) * H) / a.length, W, ((i + 0.5) * H) / a.length), 3, 0.5]));
    s.push(['s', `M${q / 2} ${H - q / 2}V${q / 2}H${W - q / 2}V${H - q / 2}`, q]);
  } else if (style === 'rugby') s.push(['s', `M${q / 2} ${q / 2}V${H - q / 2}M${W - q / 2} ${q / 2}V${H - q / 2}M${q / 2} ${H * 0.62}H${W - q / 2}`, q]);
  else if (style === 'hurdle') s.push(['s', `M${W * 0.06} ${H - q / 2}V${H * 0.1}M${W * 0.94} ${H - q / 2}V${H * 0.1}`, q], ['p', rect(0, 0, W, H * 0.12)], ['k', `${line(W * 0.3, 0, W * 0.3, H * 0.12)}${line(W * 0.6, 0, W * 0.6, H * 0.12)}`, q, 'dark']);
  else if (style === 'gate') s.push(['s', `M${q / 2} ${H - q / 2}V${q / 2}H${W - q / 2}V${H - q / 2}`, q], ...range(8).map((i): Shape => ['s', line(((i + 1) * W) / 9, q / 4, ((i + 1) * W) / 9, H - q / 4), q * 0.5]));
  return post ? { w: W, h: H, s, ms: { width: ['x', post / (w + 2 * post), 1 - post / (w + 2 * post)], height: ['y', post / (h + post), 1] } } : { w: W, h: H, s };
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
