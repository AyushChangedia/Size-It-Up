/** Well-known gadgets, drawn in millimetres so that every screen and button has its true size and place. */
import { circle, ellipse, line, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/** A pen that takes millimetres. The first shapes are the body; the others lie on it. */
const pen = (w: number, h: number) => {
  const u = 1000 / Math.max(w, h);
  const q = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x * u, y * u]);
  const B = (x: number, y: number, a: number, b: number, r = 0) => rect(x * u, y * u, a * u, b * u, r * u);
  const C = (x: number, y: number, r: number) => circle(x * u, y * u, r * u);
  const E = (x: number, y: number, a: number, b: number, turn = 0) => ellipse(x * u, y * u, a * u, b * u, turn);
  const L = (x1: number, y1: number, x2: number, y2: number) => line(x1 * u, y1 * u, x2 * u, y2 * u);
  const G = (...pts: Pt[]) => poly(q(pts));
  const S = (...pts: Pt[]) => smooth(q(pts));
  /** Part of a circle, from one angle to another (radians, clockwise from the right) */
  const arc = (x: number, y: number, r: number, from: number, to: number) => smooth(q(range(15).map((i): Pt => { const t = from + ((to - from) * i) / 14; return [x + r * Math.cos(t), y + r * Math.sin(t)]; })), false);
  const body = (d: string, tone?: string): Shape => (tone ? ['p', d, '', 1, tone] : ['p', d]);
  const on = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
  const cut = (d: string, mm: number, tone = 'shade'): Shape => ['k', d, mm * u, tone];
  const text = (t: string, x: number, y: number, size: number): Shape => ['t', t, x * u, y * u, size * u, 'cut'];
  const art = (s: Shape[], extra: Partial<Art> = {}): Art => ({ w: w * u, h: h * u, s, ...extra });
  /** Light falling across a glass front */
  const glare = (x: number, y: number, a: number, b: number): Shape => on(G([x + a * 0.16, y + b], [x + a * 0.56, y], [x + a * 0.68, y], [x + a * 0.28, y + b]), '#ffffff', 0.09);
  const cross = (x: number, y: number, r: number, tone: string): Shape[] => [on(B(x - r, y - r * 0.34, 2 * r, r * 0.68, r * 0.12), tone), on(B(x - r * 0.34, y - r, r * 0.68, 2 * r, r * 0.12), tone)];
  const four = (x: number, y: number, d: number, r: number, tones: string[]): Shape[] => ([[0, -d], [d, 0], [0, d], [-d, 0]] as Pt[]).map(([a, b], i) => on(C(x + a, y + b, r), tones[i % tones.length]));
  const stick = (x: number, y: number, r: number, rim = 'plastic #15171a', top = 'plastic #3a3e44'): Shape[] => [on(C(x, y, r), rim), on(C(x, y, r * 0.72), top), on(C(x, y, r * 0.5), '#000000', 0.25)];
  /** Rows of little pictures as on a phone's first page */
  const icons = (x: number, y: number, a: number, b: number, rows: number, cols = 4): Shape[] => {
    const step = a / cols;
    const size = step * 0.62;
    const colors = ['#4fa0dc', '#54b864', '#ec9a3a', '#f0f0ec', '#dc4f48', '#42b8b0', '#ecc83c', '#8a62c8', '#e07aa8', '#7c848c'];
    return range(rows * cols).map((i) => on(B(x + step * ((i % cols) + 0.19), y + (b / rows) * (Math.floor(i / cols) + 0.5) - size / 2, size, size, size * 0.24), colors[(i * 7 + (i >> 2) * 3) % 10], 0.95));
  };
  /** A mountain lake at sunset, for screens that show a picture */
  const view = (x: number, y: number, a: number, b: number): Shape[] => {
    const at = (p: number, z: number): Pt => [x + a * p, y + b * z];
    return [
      ...['#2c4f8f', '#4a6fa8', '#7f8fb4', '#c99a94', '#ecae74', '#f6cf8c'].map((c, i) => on(B(x, y + (b * 0.62 * i) / 6, a, b - (b * 0.62 * i) / 6), c)), on(C(x + a * 0.62, y + b * 0.5, b * 0.055), '#fff2cc'),
      on(G(at(0, 0.5), at(0.1, 0.36), at(0.17, 0.42), at(0.27, 0.24), at(0.36, 0.4), at(0.46, 0.33), at(0.58, 0.5), at(0.58, 0.62), at(0, 0.62)), '#5a5f8c'), on(G(at(0.22, 0.33), at(0.27, 0.24), at(0.315, 0.32), at(0.285, 0.31), at(0.27, 0.34), at(0.25, 0.315)), '#eef0f4'),
      on(G(at(0.5, 0.56), at(0.68, 0.42), at(0.76, 0.47), at(0.88, 0.32), at(1, 0.44), at(1, 0.62), at(0.44, 0.62)), '#3f4470'), on(B(x, y + b * 0.61, a, b * 0.39), '#54719c'), on(B(x, y + b * 0.61, a, b * 0.05), '#e0a878', 0.7), on(B(x + a * 0.55, y + b * 0.64, a * 0.14, b * 0.24), '#f6cf8c', 0.55),
      on(G(at(0, 0.8), at(0.14, 0.76), at(0.34, 0.86), at(0.6, 0.9), at(0.82, 0.82), at(1, 0.74), at(1, 1), at(0, 1)), '#1f3034'), ...range(7).map((i) => on(G(at(0.03 + i * 0.035, 0.84), at(0.045 + i * 0.035, 0.6 + (i % 3) * 0.05), at(0.06 + i * 0.035, 0.84)), '#1a282c')),
    ];
  };
  return { u, B, C, E, L, G, S, arc, body, on, cut, text, art, glare, cross, four, stick, icons, view };
};

const GLASS = 'screen #0e1216';
const BLACK = 'plastic #202327';

/** Phones and music players with a face of their own. */
export const phone = ({ style = 'iphone', w = 61, h = 115 }: P): Art => {
  const d = pen(w, h);
  const { B, C, L, G, body, on, cut } = d;
  if (style === 'iphone' || style === 'galaxy') {
    // 3.5-inch screens had 49 × 74 mm; the first Galaxy's was larger
    const [a, b] = style === 'galaxy' ? [52.3, 87.1] : [49.3, 74];
    const [x, y] = [(w - a) / 2, (h - b) / 2 - (style === 'galaxy' ? 2 : 0)];
    return d.art([body(B(0, 0, w, h, 9.5)), on(B(1.7, 1.7, w - 3.4, h - 3.4, 8), GLASS), on(B(x, y, a, b), '#16305a'), ...d.icons(x + 1, y + 3, a - 2, b * 0.76, style === 'galaxy' ? 5 : 4), on(B(x, y + b * 0.81, a, b * 0.19), '#5f6f86', 0.7), ...d.icons(x + 1, y + b * 0.82, a - 2, b * 0.17, 1), d.glare(1.7, 1.7, w - 3.4, h - 3.4), on(B(w / 2 - 5.5, 8, 11, 1.7, 0.85), '#5a6066'), ...(style === 'galaxy' ? [on(B(w / 2 - 7, h - 11, 14, 6.4, 2.6), 'metal #3a3f45')] : [on(C(w / 2, h - 10.4, 5.4), 'plain #1b1f24'), cut(B(w / 2 - 1.9, h - 12.3, 3.8, 3.8, 0.9), 0.5, '#8a9096')])]);
  }
  if (style === 'g1') return d.art([body(B(0, 0, w, h, 7)), on(B(1.6, 1.6, w - 3.2, 88, 5.6), GLASS), on(B(5.4, 11, 45, 68), '#2f5f7f'), ...d.icons(6.4, 40, 43, 36, 3), on(C(28, 26, 8.5), '#f1f3ee'), cut(L(28, 26, 28, 20.5), 0.8, '#22262b'), cut(L(28, 26, 32, 27.5), 0.8, '#22262b'), d.glare(1.6, 1.6, w - 3.2, 88), cut(L(2, 90.5, w - 2, 90.5), 0.7), on(C(w / 2, 104, 4.6), 'metal #d3d7da'), ...[8.5, 17.5, 38.2, 47.2].map((x) => on(B(x - 3.6, 101, 7.2, 5.8, 2), 'plastic #4a4f56')), on(B(w / 2 - 6, 5, 12, 1.6, 0.8), '#5a6066')]);
  if (style === 'simon') return d.art([body(B(0, 0, w, h, 7)), on(B(7, 32, w - 14, 134, 3), 'plastic #17191c'), on(B(13, 40, 38, 116, 1), 'screen #93a07a'), ...range(12).map((i) => on(B(15 + (i % 3) * 11.8, 52 + Math.floor(i / 3) * 21, 10, 15, 1), '#2c3324', 0.75)), on(B(15, 43, 34, 5, 0.5), '#2c3324', 0.8), ...range(4).map((i) => cut(L(22, 14 + i * 3.6, w - 22, 14 + i * 3.6), 1.4)), ...range(3).map((i) => cut(L(26, 180 + i * 4, w - 26, 180 + i * 4), 1.4)), d.glare(13, 40, 38, 116)]);
  if (style === 'razr') return d.art([body(B(0, 0, w, h, 4.5)), on(B(1.2, 1.2, w - 2.4, 78, 3.6), 'metal #a9b0b6'), on(C(w / 2, 13, 5), 'chrome #c9cfd4'), on(C(w / 2, 13, 3.2), 'glass #14181d'), on(B(w / 2 - 15, 24, 30, 24, 2), GLASS), on(B(w / 2 - 12, 26.5, 24, 19), 'screen #3f7fc0'), on(G([w / 2 - 12, 40], [w / 2 - 4, 33], [w / 2 + 2, 38], [w / 2 + 7, 35], [w / 2 + 12, 40], [w / 2 + 12, 45.5], [w / 2 - 12, 45.5]), '#2a4f86'), d.glare(w / 2 - 15, 24, 30, 24), cut(L(0, 80.5, w, 80.5), 1.2), on(B(3, 84, w - 6, 9.5, 3), 'metal #8f969c'), cut(L(w / 2 - 9, 64, w / 2 + 9, 64), 0.8), cut(L(1.4, 20, 1.4, 34), 1, 'dark')]);
  if (style === 'qwerty') return d.art([body(B(0, 0, w, h, 9)), on(B(2, 2, w - 4, h - 4, 7.5), BLACK), on(B(4.4, 13, 57.2, 41, 1.4), GLASS), on(B(6, 14.6, 54, 37.8), 'screen #26467a'), ...d.icons(8, 30, 50, 21, 2, 6), on(B(6, 14.6, 54, 5), '#0f1a30', 0.8), d.glare(4.4, 13, 57.2, 41), on(C(w / 2, 62, 3.6), 'plastic #e4e8ec'), ...[9, 20, 46, 57].map((x) => on(B(x - 5, 59, 10, 6.4, 1.4), 'plastic #30343a')), ...range(4).flatMap((r) => [on(B(2.4, 69.4 + r * 9.6, w - 4.8, 0.9), 'metal #c9ced2'), ...range(10).map((i) => on(B(4.2 + i * 5.82, 71.2 + r * 9.6, 5.2, 7.2, 1.1), 'plastic #2b2f35')), ...range(10).map((i) => on(B(6 + i * 5.82, 73.4 + r * 9.6, 1.7, 2.4, 0.4), '#dfe3e6'))]), on(B(w / 2 - 6, 7, 12, 1.6, 0.8), '#5a6066')]);
  if (style === 'wheel') {
    // Music player with a click wheel; the first one was 102 mm high, the small one 89 mm
    const big = h > 95;
    const [a, b, top] = big ? [41, 31, 8.5] : [30.5, 23, 6];
    const [cy, r] = big ? [73, 21] : [62, 14.6];
    return d.art([body(B(0, 0, w, h, big ? 5 : 3.4)), on(B(0.9, 0.9, w - 1.8, h - 1.8, big ? 4.4 : 2.9), 'plastic #f2f2ee'), on(B((w - a) / 2 - 1, top - 1, a + 2, b + 2, 1.2), '#9aa09c'), on(B((w - a) / 2, top, a, b), big ? 'screen #b9c4b0' : 'screen #7fb0e0'), on(B((w - a) / 2, top, a, b * 0.15), '#3f4640', 0.5), ...range(5).map((i) => on(B((w - a) / 2 + a * 0.06, top + b * (0.24 + i * 0.145), a * (0.32 + ((i * 5) % 4) * 0.1), b * 0.075), '#2a302b', i === 1 ? 1 : 0.8)), on(C(w / 2, cy, r), 'plastic #d5d7d5'), on(C(w / 2, cy, r * 0.36), 'plastic #f2f2ee'), cut(C(w / 2, cy, r * 0.36), 0.3), ...(big ? [cut(C(w / 2, cy, r * 0.78), 0.5)] : []), on(G([w / 2 - 1.8, cy + r * 0.86 - 1.2], [w / 2 - 1.8, cy + r * 0.86 + 1.2], [w / 2 + 0.4, cy + r * 0.86]), '#8a908c'), on(B(w / 2 + 0.9, cy + r * 0.86 - 1.2, 0.6, 2.4), '#8a908c'), on(B(w / 2 - 3.4, cy - r * 0.86 - 0.5, 6.8, 1, 0.4), '#8a908c'), ...[-1, 1].map((q) => on(G([w / 2 + q * r * 0.8, cy - 1.3], [w / 2 + q * r * 0.8, cy + 1.3], [w / 2 + q * (r * 0.8 + 2), cy]), '#8a908c'))]);
  }
  // Bar phones with a number pad: rounded, with a face plate around the screen
  const f = h / 113;
  const [mx, sw] = [w / 2, w * 0.66];
  return d.art([body(d.S([mx, 0], [w * 0.86, h * 0.025], [w * 0.985, h * 0.14], [w, h * 0.36], [w * 0.97, h * 0.66], [w * 0.9, h * 0.92], [mx, h], [w * 0.1, h * 0.92], [w * 0.03, h * 0.66], [0, h * 0.36], [w * 0.015, h * 0.14], [w * 0.14, h * 0.025])), on(d.S([mx, h * 0.07], [w * 0.8, h * 0.09], [w * 0.88, h * 0.2], [w * 0.86, h * 0.44], [mx, h * 0.5], [w * 0.14, h * 0.44], [w * 0.12, h * 0.2], [w * 0.2, h * 0.09]), 'faceplate'), on(B(mx - sw / 2, h * 0.17, sw, h * 0.2, 1.6 * f), 'lcd'), on(B(mx - sw * 0.42, h * 0.2, sw * 0.5, h * 0.025), '#2c3324', 0.8), on(B(mx - sw * 0.42, h * 0.24, sw * 0.7, h * 0.025), '#2c3324', 0.8), ...range(4).map((i) => on(B(mx - sw * 0.45, h * (0.35 - i * 0.018), w * 0.03, h * 0.012), '#2c3324', 0.8)), on(B(mx - w * 0.17, h * 0.425, w * 0.34, h * 0.06, 3 * f), 'keys'), on(B(w * 0.14, h * 0.455, w * 0.15, h * 0.045, 2 * f), 'keys'), on(B(w * 0.71, h * 0.455, w * 0.15, h * 0.045, 2 * f), 'keys'), ...range(12).flatMap((i): Shape[] => { const [x, y] = [w * (0.225 + (i % 3) * 0.275), h * (0.585 + Math.floor(i / 3) * 0.092 + ((i % 3) === 1 ? 0.01 : 0))]; return [on(d.E(x, y, w * 0.115, h * 0.031, ((i % 3) - 1) * -12), 'keys'), on(B(x - w * 0.018, y - h * 0.012, w * 0.036, h * 0.024, 0.4), '#1f2328', 0.8)]; }), ...range(3).map((i) => cut(L(mx - w * 0.09, h * (0.095 + i * 0.016), mx + w * 0.09, h * (0.095 + i * 0.016)), 0.8 * f, 'dark')), cut(L(mx - 1, h * 0.955, mx + 1, h * 0.955), 0.9 * f, 'dark')]);
};

/** Tablets and readers. */
export const slate = ({ style = 'ipad', w = 189.7, h = 243 }: P): Art => {
  const d = pen(w, h);
  const { B, C, L, body, on, cut } = d;
  if (style === 'reader') {
    // The first Kindle: 6-inch paper-like screen, a wedge of slanted keys below it
    const key = (x: number, y: number, a: number, turn: number): Shape => on(d.G([x, y], [x + a, y + turn], [x + a, y + 6.4 + turn], [x, y + 6.4]), 'plastic #d3d2ca');
    return d.art([body(d.G([0, 3], [4, 0], [w - 4, 0], [w, 3], [w, h - 3], [w - 5, h], [5, h], [0, h - 3])), on(B(11, 11, 96, 128, 2), 'plastic #c3c2ba'), on(B(13.5, 13.5, 91, 122), 'paper #cfd0c6'), on(B(20, 22, 50, 4.6), '#33363a'), ...range(18).map((i) => on(B(20, 34 + i * 5.2, i % 6 === 5 ? 40 : 77 - ((i * 7) % 9), 1.9), '#55585c')), on(B(109, 14, 8, 121, 2), 'plastic #b9bdbf'), on(C(121, 146, 6), 'plastic #b9bdbf'), cut(L(5, 18, 5, 70), 1.6), cut(L(5, 76, 5, 130), 1.6), cut(L(w - 5, 30, w - 5, 110), 1.6), ...range(4).flatMap((r) => [...range(5).map((i) => key(11 + i * 10.6 + r * 0.8, 151 + r * 9.6, 8.8, 1.4)), ...range(5).map((i) => key(70 + i * 10.6 - r * 0.8, 152.4 + r * 9.6, 8.8, -1.4))])]);
  }
  const [mx, my] = style === 'ipad' ? [w * 0.105, h * 0.092] : style === 'mini' ? [6.8, 6.8] : [6, 6];
  const [a, b] = [w - 2 * mx, h - 2 * my];
  return d.art([body(B(0, 0, w, h, style === 'ipad' ? 10 : 12)), on(B(1.8, 1.8, w - 3.6, h - 3.6, 9), GLASS), on(B(mx, my, a, b, style === 'ipad' ? 0 : 7), '#1f3f6e'), ...d.view(mx, my, a, b).map((s) => s), ...d.icons(mx + a * 0.06, my + b * 0.05, a * 0.88, b * 0.62, 4, 4), on(B(mx + a * 0.12, my + b * 0.87, a * 0.76, b * 0.095, b * 0.03), '#c9d3dc', 0.5), ...d.icons(mx + a * 0.16, my + b * 0.875, a * 0.68, b * 0.085, 1, 6), d.glare(1.8, 1.8, w - 3.6, h - 3.6), ...(style === 'ipad' ? [on(C(w / 2, h - my / 2, 5.6), 'plain #1b1f24'), cut(B(w / 2 - 2.2, h - my / 2 - 2.2, 4.4, 4.4, 1), 0.6, '#8a9096')] : [on(C(w / 2, my / 2 + 0.6, 1), 'glass #2a3a52')])]);
};

/** Hand-held consoles. */
export const handheld = ({ style = 'switch', w = 239, h = 102 }: P): Art => {
  const d = pen(w, h);
  const { B, C, E, L, S, body, on, cut } = d;
  const game = (x: number, y: number, a: number, b: number): Shape[] => [on(B(x, y, a, b), 'screen #5aa8e0'), on(E(x + a * 0.2, y + b * 0.2, a * 0.1, b * 0.06), '#f4f7f8', 0.95), on(E(x + a * 0.72, y + b * 0.28, a * 0.13, b * 0.07), '#f4f7f8', 0.95), on(S([x, y + b * 0.75], [x + a * 0.2, y + b * 0.52], [x + a * 0.44, y + b * 0.7], [x + a * 0.7, y + b * 0.46], [x + a, y + b * 0.7], [x + a, y + b], [x, y + b]), '#3f9a55'), on(B(x, y + b * 0.8, a, b * 0.2), '#8a5a34'), on(B(x, y + b * 0.8, a, b * 0.045), '#63b84a'), ...[0.34, 0.4, 0.46].map((p) => on(B(x + a * p, y + b * 0.42, a * 0.05, a * 0.05), '#d89a3a')), on(C(x + a * 0.24, y + b * 0.745, b * 0.055), '#d8402f'), on(C(x + a * 0.66, y + b * 0.76, b * 0.04), '#f0c93c'), d.glare(x, y, a, b)];
  if (style === 'switch' || style === 'switch2') {
    const j = style === 'switch' ? 35.6 : 38;
    const [a, b] = style === 'switch' ? [137.5, 77.3] : [175, 98.4];
    const [lt, rt] = style === 'switch' ? ['plastic #17a9cf', 'plastic #ee4336'] : ['plastic #3a3e43', 'plastic #3a3e43'];
    const half = (left: boolean) => { const o = left ? 0 : w - j; const r = h * 0.17; return left ? d.S([r * 0.5, h * 0.02], [r, 0], [j * 0.7, 0], [j, 0], [j, h * 0.02], [j, h * 0.5], [j, h * 0.98], [j, h], [j * 0.7, h], [r, h], [r * 0.4, h * 0.97], [0, h * 0.86], [0, h * 0.5], [0, h * 0.14]) : d.S([o, 0], [o + j * 0.3, 0], [w - r, 0], [w - r * 0.4, h * 0.03], [w, h * 0.14], [w, h * 0.5], [w, h * 0.86], [w - r * 0.4, h * 0.97], [w - r, h], [o + j * 0.3, h], [o, h], [o, h * 0.98], [o, h * 0.5], [o, h * 0.02]); };
    const [xl, xr] = [j * 0.52, w - j * 0.52];
    const c = 'plastic #24272b';
    return d.art([body(B(j - 1, 0, w - 2 * j + 2, h, 2)), body(half(true), lt), body(half(false), rt), on(B(j + 1, 1.6, w - 2 * j - 2, h - 3.2, 3), GLASS), ...game((w - a) / 2, (h - b) / 2, a, b), ...(style === 'switch2' ? [on(B(j - 2.4, 0, 2, h), '#2fb0dc'), on(B(w - j + 0.4, 0, 2, h), '#ee5a44')] : []), cut(L(j, 0, j, h), 0.7, 'dark'), cut(L(w - j, 0, w - j, h), 0.7, 'dark'), ...d.stick(xl, h * 0.27, h * 0.088), ...d.four(xl, h * 0.53, h * 0.075, h * 0.034, [c]), ...d.four(xr, h * 0.27, h * 0.075, h * 0.034, [c]), ...d.stick(xr, h * 0.53, h * 0.088), on(B(j * 0.72, h * 0.09, 6, 1.7), c), on(B(w - j * 0.72 - 6, h * 0.09, 6, 1.7), c), on(B(w - j * 0.72 - 3.9, h * 0.069, 1.7, 6), c), on(B(j * 0.62, h * 0.7, 5.4, 5.4, 0.8), c), on(C(w - j * 0.55, h * 0.73, 3.4), c)]);
  }
  if (style === 'deck') return d.art([body(S([w * 0.06, h * 0.03], [w * 0.14, 0], [w * 0.5, 0], [w * 0.86, 0], [w * 0.94, h * 0.03], [w * 0.99, h * 0.2], [w, h * 0.55], [w * 0.975, h * 0.92], [w * 0.9, h], [w * 0.8, h * 0.955], [w * 0.5, h * 0.95], [w * 0.2, h * 0.955], [w * 0.1, h], [w * 0.025, h * 0.92], [0, h * 0.55], [w * 0.01, h * 0.2])), on(B(70, 7.5, 158, 101, 2), GLASS), ...game(73.5, 10.5, 151, 94.4), ...[0, 1].flatMap((q) => { const x = (v: number) => (q ? w - v : v); const t = 'plastic #3a3e44'; return [...d.stick(x(54), 27, 9.5), ...(q ? d.four(x(26), 27, 8, 4.4, [t]) : d.cross(26, 27, 11, t)), on(d.B(x(38) - 16, 50, 32, 32, 3), 'plastic #2c3035'), cut(d.B(x(38) - 16, 50, 32, 32, 3), 0.8), on(B(x(61) - 3.4, 7, 6.8, 2.6, 1.2), t), on(B(x(26) - 7, 92, 14, 4, 2), t)]; })]);
  if (style === 'psp') return d.art([body(B(0, 0, w, h, 34)), on(B(33, 3, 104, 68, 2), GLASS), ...game(37.4, 7.4, 95.2, 53.9), ...d.four(17.5, 30, 7.4, 4.2, ['plastic #3f4449']), on(C(17.5, 54, 6), 'plastic #4a4f55'), ...d.four(w - 17.5, 30, 7.6, 4.3, ['plastic #2f3338']), ...[['#4fbf8a', 0, -7.6], ['#e0564a', 7.6, 0], ['#5f8fe0', 0, 7.6], ['#e08ac0', -7.6, 0]].map(([c, x, y]) => cut(C(w - 17.5 + Number(x), 30 + Number(y), 1.9), 0.7, String(c))), ...range(7).map((i) => on(B(44 + i * 12.4, 65.4, 8, 2.6, 1.3), 'plastic #3f4449')), cut(L(36, 63, w - 36, 63), 0.4)]);
  if (style === 'gba') return d.art([body(S([w * 0.5, 0], [w * 0.74, 0], [w * 0.9, h * 0.05], [w * 0.98, h * 0.2], [w, h * 0.45], [w * 0.985, h * 0.75], [w * 0.9, h * 0.95], [w * 0.74, h], [w * 0.5, h * 0.985], [w * 0.26, h], [w * 0.1, h * 0.95], [w * 0.015, h * 0.75], [0, h * 0.45], [w * 0.02, h * 0.2], [w * 0.1, h * 0.05], [w * 0.26, 0])), on(S([34, 9], [w - 34, 9], [w - 30, 22], [w - 31, 54], [w - 38, 65], [w / 2, 67], [38, 65], [31, 54], [30, 22]), GLASS), ...game((w - 61.2) / 2, 14.5, 61.2, 40.8), ...d.cross(17.5, 34, 8.4, 'plastic #c9ccd2'), on(C(w - 12.5, 29, 5), 'plastic #c9ccd2'), on(C(w - 24, 34, 5), 'plastic #c9ccd2'), on(C(24, 54, 2.6), 'plastic #c9ccd2'), on(C(24, 62, 2.6), 'plastic #c9ccd2'), ...range(5).map((i) => cut(L(w - 27 + i * 3.4, 57 + i * 0.4, w - 29 + i * 3.4, 67 + i * 0.4), 1.2, 'dark')), on(C(22, 17, 1.2), 'lamp #7fe06a'), cut(L(w * 0.12, 5, w * 0.24, 1.6), 0.8), cut(L(w * 0.88, 5, w * 0.76, 1.6), 0.8)]);
  // The folding one, opened: two screens of 61 × 46 mm
  const m = h / 2;
  return d.art([body(B(0, 0, w, m - 1.6, 7)), body(B(0, m + 1.6, w, m - 1.6, 7)), body(B(w * 0.2, m - 5, w * 0.6, 10, 4)), cut(L(w * 0.36, m - 5, w * 0.36, m + 5), 0.8), cut(L(w * 0.64, m - 5, w * 0.64, m + 5), 0.8), on(B((w - 68) / 2, 9, 68, 52, 2), BLACK), ...game((w - 61) / 2, 12, 61, 46), on(B((w - 68) / 2, m + 9, 68, 52, 2), BLACK), on(B((w - 61) / 2, m + 12, 61, 46), 'screen #c9d6e4'), ...range(6).map((i) => on(B((w - 61) / 2 + 4 + (i % 3) * 18.5, m + 16 + Math.floor(i / 3) * 21, 16, 17, 1.5), ['#5fa0d8', '#e08a4a', '#6fbf6a', '#d8605a', '#8a72c8', '#e8c84a'][i], 0.9)), ...[16, w - 16].flatMap((x) => range(6).map((i) => on(E(x - 4 + (i % 2) * 8, 24 + Math.floor(i / 2) * 7, 1.2, 2), 'dark'))), ...d.cross(16.5, m + 27, 8.6, 'plastic #3f4449'), ...d.four(w - 16.5, m + 27, 7, 3.8, ['plastic #3f4449']), on(C(w - 20, m + 47, 1.8), 'plastic #3f4449'), on(C(w - 20, m + 53, 1.8), 'plastic #3f4449')]);
};

/** Wrist watches: the measure is the case, the strap runs on. */
export const wristwatch = ({ style = 'lcd', w = 35.2, h = 38.2 }: P): Art => {
  const more = 15;
  const W = style === 'smart' ? w + 3.4 : w;
  const d = pen(W, h + 2 * more);
  const { B, C, G, L, body, on, cut } = d;
  const y = more;
  const m: Partial<Art> = { ms: { height: ['y', y / (h + 2 * more), (y + h) / (h + 2 * more)], width: ['x', 0, w / W] } };
  if (style === 'smart') return d.art([body(B(4, 0, w - 8, more + 4), 'strap'), body(B(4, y + h - 4, w - 8, more + 4), 'strap'), ...range(4).map((i) => cut(L(5, 1.6 + i * 3.6, w - 5, 1.6 + i * 3.6), 0.7)), ...range(4).map((i) => cut(L(5, y + h + 2.4 + i * 3.6, w - 5, y + h + 2.4 + i * 3.6), 0.7)), body(B(w - 2, y + 9, 5.4, 25, 2.4)), body(B(w + 0.4, y + 11, 3, 9.6, 1.2), 'metal #8f969c'), on(B(w + 0.4, y + 10.6, 3, 1.4, 0.5), '#f07a2c'), body(B(0, y, w, h, 12.5)), on(B(3, y + 3, w - 6, h - 6, 10), GLASS), ...([[13.2, '#ee3f5a', 5.2], [10, '#a2e83c', 4.1], [6.8, '#3fd8e0', 4.7]] as [number, string, number][]).flatMap(([r, c, turn]) => [cut(C(w / 2, y + h / 2 + 2, r), 2.4, '#2a2e33'), cut(d.arc(w / 2, y + h / 2 + 2, r, -1.57, -1.57 + turn), 2.4, c)]), on(B(w / 2 - 7, y + 5.4, 14, 2.4, 0.6), '#e6e8ea'), d.glare(3, y + 3, w - 6, h - 6)], m);
  const g = style === 'tough';
  const strap = g ? w * 0.62 : w * 0.56;
  const [lx, ly, lw, lh] = g ? [w * 0.2, y + h * 0.3, w * 0.6, h * 0.36] : [w * 0.15, y + h * 0.33, w * 0.7, h * 0.36];
  const digits = (g ? '10 58 50' : '10:58 50');
  return d.art([body(G([(w - strap) / 2, 0], [(w + strap) / 2, 0], [(w + strap) / 2 + 2.6, y + 5], [(w - strap) / 2 - 2.6, y + 5]), 'strap'), body(G([(w - strap) / 2 - 2.6, y + h - 5], [(w + strap) / 2 + 2.6, y + h - 5], [(w + strap) / 2, h + 2 * more], [(w - strap) / 2, h + 2 * more]), 'strap'), ...range(3).flatMap((i) => [cut(L((w - strap) / 2 + 2, 2 + i * 4, (w + strap) / 2 - 2, 2 + i * 4), 0.7), cut(L((w - strap) / 2 + 2, y + h + 5 + i * 4, (w + strap) / 2 - 2, y + h + 5 + i * 4), 0.7)]),
    body(g ? G([w * 0.16, y], [w * 0.84, y], [w, y + h * 0.14], [w * 0.965, y + h * 0.36], [w, y + h * 0.44], [w, y + h * 0.56], [w * 0.965, y + h * 0.64], [w, y + h * 0.86], [w * 0.84, y + h], [w * 0.16, y + h], [0, y + h * 0.86], [w * 0.035, y + h * 0.64], [0, y + h * 0.56], [0, y + h * 0.44], [w * 0.035, y + h * 0.36], [0, y + h * 0.14]) : G([w * 0.18, y], [w * 0.82, y], [w, y + h * 0.17], [w, y + h * 0.83], [w * 0.82, y + h], [w * 0.18, y + h], [0, y + h * 0.83], [0, y + h * 0.17])),
    on(g ? B(w * 0.12, y + h * 0.13, w * 0.76, h * 0.74, 4) : G([w * 0.2, y + h * 0.09], [w * 0.8, y + h * 0.09], [w * 0.92, y + h * 0.2], [w * 0.92, y + h * 0.8], [w * 0.8, y + h * 0.91], [w * 0.2, y + h * 0.91], [w * 0.08, y + h * 0.8], [w * 0.08, y + h * 0.2]), GLASS), cut(g ? B(w * 0.155, y + h * 0.175, w * 0.69, h * 0.65, 3) : B(w * 0.12, y + h * 0.17, w * 0.76, h * 0.66, 2), 0.7, g ? '#c33a30' : '#3f74c0'), on(B(lx, ly, lw, lh, 1.2), 'lcd'), d.text(digits, lx + lw / 2, ly + lh * 0.84, lw * (g ? 0.2 : 0.205)), on(B(lx + lw * 0.36, ly + lh * 0.1, lw * 0.14, lh * 0.2), '#2a3024', 0.9), on(B(lx + lw * 0.68, ly + lh * 0.1, lw * 0.2, lh * 0.2), '#2a3024', 0.9), on(B(w * 0.3, y + h * 0.225, w * 0.4, h * 0.035), '#d8dcde'), on(B(w * 0.26, y + h * 0.75, w * 0.48, h * 0.03), g ? '#d8a93a' : '#d8dcde'), ...[0.26, 0.74].flatMap((p) => [on(B(-0.2, y + h * p - 2, 1.2, 4, 0.5), 'metal #aeb4b9'), on(B(w - 1, y + h * p - 2, 1.2, 4, 0.5), 'metal #aeb4b9')])], m);
};

/** Computers and screens on the desk. */
export const computer = ({ style = 'laptop', w = 304, h = 215 }: P): Art => {
  if (style === 'laptop') {
    // Opened and seen from the front: the lid is as wide as the base
    const H = h * 0.985 + 11;
    const d = pen(w, H);
    const { B, L, body, on, cut } = d;
    const lid = H - 11;
    return d.art([body(B(0, 0, w, lid + 1, 8)), on(B(2.4, 2.4, w - 4.8, lid - 4, 6), GLASS), on(B(6, 6, w - 12, lid - 15, 4), 'screen #1f3f6e'), ...d.view(6, 6, w - 12, lid - 15), on(B(w * 0.24, lid - 24, w * 0.52, 10, 3), '#c9d3dc', 0.55), ...d.icons(w * 0.25, lid - 24, w * 0.5, 10, 1, 12), on(B(w / 2 - 13, 6, 26, 5, 1.6), GLASS), d.glare(2.4, 2.4, w - 4.8, lid - 4), body(d.G([0, lid], [w, lid], [w, lid + 5], [w - 9, H], [9, H], [0, lid + 5])), on(B(w / 2 - 26, lid, 52, 2.6, 1.2), 'shade'), cut(L(0, lid + 0.4, w, lid + 0.4), 0.8, 'dark')], { m: ['x', 0, 1] });
  }
  if (style === 'imac') {
    const d = pen(w, h);
    const { B, G, L, body, on, cut } = d;
    const p = h * 0.79;
    return d.art([body(G([w / 2 - 75, p - 10], [w / 2 + 75, p - 10], [w / 2 + 75, h - 5], [w / 2 - 75, h - 5]), 'metal #8fb2d6'), body(B(w / 2 - 74, h - 5.6, 148, 5.6, 2), 'metal #a9c6e2'), body(B(0, 0, w, p, 8)), on(B(0, 0, w, p - 50, 8), 'plastic #eef0f0'), on(B(11, 11, w - 22, p - 72), 'screen #1f3f6e'), ...d.view(11, 11, w - 22, p - 72), on(B(w * 0.28, p - 82, w * 0.44, 16, 4), '#c9d3dc', 0.5), ...d.icons(w * 0.29, p - 82, w * 0.42, 16, 1, 12), d.glare(11, 11, w - 22, p - 72), cut(L(0, p - 50, w, p - 50), 1)]);
  }
  if (style === 'tv') {
    const d = pen(w, h);
    const { B, G, body, on } = d;
    const p = h * 0.945;
    const e = w * 0.008;
    return d.art([body(G([w * 0.17, p - 1], [w * 0.195, p - 1], [w * 0.225, h], [w * 0.13, h])), body(G([w * 0.805, p - 1], [w * 0.83, p - 1], [w * 0.87, h], [w * 0.775, h])), body(B(0, 0, w, p, w * 0.006)), on(B(e, e, w - 2 * e, p - e * 2.6), 'screen #1f3f6e'), ...d.view(e, e, w - 2 * e, p - e * 2.6), d.glare(e, e, w - 2 * e, p - e * 2.6)], { m: ['x', 0, 1] });
  }
  const d = pen(w, h);
  const { B, L, G, C, body, on, cut } = d;
  if (style === 'cinema') return d.art([body(B(0, 0, w, h, w * 0.004)), ...d.view(w * 0.006, w * 0.006, w * 0.988, h - w * 0.012)]);
  if (style === 'spectrum') return d.art([body(B(0, 0, w, h, 7)), on(B(6, 36, w - 12, h - 44, 3), 'plastic #17191c'), ...range(4).flatMap((r) => range(10).flatMap((i) => { const [x, y] = [14 + i * 19.4 + r * 4.2 - (r === 3 ? 6 : 0), 46 + r * 21]; const a = r === 3 && i === 9 ? 20 : 12.6; return [on(B(x, y, a, 9.4, 1.6), 'rubber #7f8fa6'), on(B(x + 1.8, y + 2, 3.4, 3.8, 0.5), '#f1f3ee', 0.9), on(B(x + 6.6, y + 5.6, 4.4, 1.6), '#d8453c', 0.9)]; })), ...['#d8302a', '#ecc52c', '#3fae4a', '#36a8dc'].map((c, i) => on(G([w - 40 + i * 7, h], [w - 12 + i * 7, h - 40], [w - 5 + i * 7, h - 40], [w - 33 + i * 7, h]), c)), on(B(10, 12, 58, 6, 1), '#e4e6e6'), cut(L(0, 30, w, 30), 1)]);
  if (style === 'c64') return d.art([body(d.S([0, h * 0.12], [w * 0.02, 0], [w * 0.5, 0], [w * 0.98, 0], [w, h * 0.12], [w, h * 0.6], [w, h * 0.92], [w * 0.98, h], [w * 0.5, h], [w * 0.02, h], [0, h * 0.92], [0, h * 0.6])), ...range(14).map((i) => cut(L(20, 14 + i * 4.4, 210, 14 + i * 4.4), 1.4)), on(B(w - 150, 22, 60, 12, 1), '#8f8f92'), ...['#d8402f', '#e8953a', '#ecd03c', '#58a848', '#3f6fb8'].map((c, i) => on(B(w - 86, 22 + i * 2.4, 34, 2.4), c)), on(C(w - 32, 28, 3), 'lamp #ff4a3d'), on(B(14, 88, w - 28, h - 98, 4), 'plastic #4a3f34'), ...range(4).flatMap((r) => range(16).map((i) => on(B(20 + i * 18.6 + [0, 5, 9, 0][r], 94 + r * 20, 16.8, 17.4, 2), 'plastic #3a2f27'))), ...range(4).flatMap((r) => range(16).map((i) => on(B(25.6 + i * 18.6 + [0, 5, 9, 0][r], 98.4 + r * 20, 4.4, 5.6, 0.6), '#d8d2c4', 0.85))), ...range(4).map((r) => on(B(w - 52, 94 + r * 20, 27, 17.4, 2), 'plastic #a3937c')), on(B(80, 176, 170, 17, 2), 'plastic #3a2f27')]);
  // A full-size keyboard with number block
  const row = (y: number, x: number, sizes: number[]) => sizes.reduce(([list, at], s) => [[...list, on(B(at + 0.8, y + 0.8, s * 19 - 1.6, 17.4, 2.2), 'keys')], at + s * 19] as [Shape[], number], [[] as Shape[], x] as [Shape[], number])[0];
  return d.art([body(B(0, 0, w, h, 6)), ...[8, 45, 126, 212, 303, 360].slice(0, 1).flatMap((x) => row(8, x, [1])), ...[46, 131, 217].flatMap((x) => row(8, x, [1, 1, 1, 1])), ...row(8, 303, [1, 1, 1]), ...row(32, 8, [...range(13).map(() => 1), 2]), ...row(51, 8, [1.5, ...range(12).map(() => 1), 1.5]), ...row(70, 8, [1.75, ...range(11).map(() => 1), 2.25]), ...row(89, 8, [2.25, ...range(10).map(() => 1), 2.75]), ...row(108, 8, [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]), ...[32, 51].flatMap((y) => row(y, 299, [1, 1, 1])), ...row(89, 318, [1]), ...row(108, 299, [1, 1, 1]), ...[32, 51, 70, 89].flatMap((y) => row(y, 362, [1, 1, 1])), ...row(108, 362, [2, 1])]);
};

/** Cards and boards with golden contacts. */
export const board = ({ style = 'dimm', w = 133.35, h = 31.25 }: P): Art => {
  const d = pen(w, h);
  const { B, C, G, L, body, on, cut } = d;
  const GOLD = 'gold #d9ae4a';
  if (style === 'dimm') return d.art([body(B(0, 0, w, h, 0.6)), ['c', C(0, 17.3, 1.3)], ['c', C(w, 17.3, 1.3)], ...range(144).filter((i) => i !== 77 && i !== 78).map((i) => on(B(2.6 + i * 0.89, h - 3.6, 0.62, 3.4), GOLD)), ['c', B(71.2, h - 4, 1.5, 4.2)], ...range(8).map((i) => on(B(5 + i * 15.6 + (i > 3 ? 4 : 0), 6.4, 9.6, 15, 0.4), 'plastic #1b1d20')), ...range(8).map((i) => on(B(6.4 + i * 15.6 + (i > 3 ? 4 : 0), 9, 6, 1), '#8f959b')), on(B(64.8, 8, 4.4, 7, 0.4), 'plastic #1b1d20'), ...range(26).map((i) => on(B(6 + i * 4.8, 23.6, 1.1, 0.8), 'metal #c3b8a4'))]);
  if (style === 'm2') return d.art([body(B(0, 0, w, h, 0.4)), on(C(w, h / 2, 1.9), 'gold #d9ae4a'), ['c', C(w, h / 2, 1.3)], ...range(36).filter((i) => i < 28 || i > 32).map((i) => on(B(0.2, 1.2 + i * 0.54, 3.4, 0.36), GOLD)), ['c', B(-0.2, 16.4, 4, 1.5)], on(B(9, 5, 12, 12, 0.4), 'plastic #1b1d20'), on(B(25, 6, 8, 10, 0.4), 'plastic #1b1d20'), on(B(37, 2.6, 17, 16.8, 0.4), 'plastic #1b1d20'), on(B(57, 2.6, 17, 16.8, 0.4), 'plastic #1b1d20'), on(B(26, 3.6, 46, 14.6, 0.6), 'paper #e6e8e8'), on(B(28.5, 6, 20, 3), '#2f6fb0'), ...range(4).map((i) => on(B(28.5, 10.6 + i * 1.7, 24 - ((i * 5) % 9), 0.8), '#4a4f55')), ...range(18).map((i) => on(B(56 + i * 0.76, 11, i % 3 ? 0.3 : 0.5, 5.4), '#2a2d31'))]);
  if (style === 'sd') return d.art([body(G([0, 1], [1, 0], [w - 4, 0], [w, 4], [w, h - 1], [w - 1, h], [1, h], [0, h - 1], [0, 12], [0.7, 11.4], [0.7, 8], [0, 7.4])), ...range(8).flatMap((i) => [on(B(1.9 + i * 2.5, 1.2, 1.9, 6, 0.3), GOLD), cut(L(4.1 + i * 2.5, 0.6, 4.1 + i * 2.5, 8), 0.3)]), on(B(-0.1, 8.4, 1.1, 2.6), 'plastic #e4c23a'), on(B(3.4, 12, w - 6.8, 15.6, 0.6), 'paper #e9ecee'), on(B(3.4, 12, w - 6.8, 4.6, 0.6), 'paper #2f6fb0'), d.text('64 GB', w / 2, 23.4, 4.4), cut(B(2.6, 11.2, w - 5.2, 17.2, 1), 0.25)]);
  if (style === 'microsd') return d.art([body(G([1.3, 0], [8.6, 0], [9.2, 0.6], [9.2, 5.2], [10, 6], [10, 7], [11, 8], [11, 14.4], [10.4, 15], [0.6, 15], [0, 14.4], [0, 0.6], [0.6, 0])), ...range(8).map((i) => on(B(0.75 + i * 1.04, 0.7, 0.72, 3, 0.1), GOLD)), on(B(1, 6, 7, 7.4, 0.3), 'plastic #2a2d31'), d.text('64', 4.4, 10.6, 3.4), cut(L(1.6, 12, 7.4, 12), 0.3, '#c9ced2')]);
  // SIM card: gold contacts in six fields
  return d.art([body(G([0.8, 0], [w - 1.65, 0], [w, 1.65], [w, h - 0.8], [w - 0.8, h], [0.8, h], [0, h - 0.8], [0, 0.8])), on(B(0.9, 0.7, w - 2.6, h - 1.4, 1.2), GOLD), ...[0.33, 0.67].map((q) => cut(L(0.9, 0.7 + (h - 1.4) * q, w - 1.7, 0.7 + (h - 1.4) * q), 0.24, 'dark')), cut(B(w * 0.36, h * 0.28, w * 0.2, h * 0.44, 0.7), 0.24, 'dark'), cut(L(w * 0.46, 0.7, w * 0.46, h * 0.28), 0.24, 'dark'), cut(L(w * 0.46, h * 0.72, w * 0.46, h - 0.7), 0.24, 'dark')]);
};

/** Cameras, microphones and players. */
export const recorder = ({ style = 'reflex', w = 150.7, h = 116.4 }: P): Art => {
  const d = pen(w, h);
  const { B, C, E, G, L, S, body, on, cut } = d;
  const lens = (x: number, y: number, r: number, rim = 'metal #2b2e33'): Shape[] => [body(C(x, y, r), rim), cut(C(x, y, r * 0.93), r * 0.03, '#6a7078'), ...range(40).map((i): Shape => { const t = (i / 40) * 6.283; return cut(L(x + r * 0.86 * Math.cos(t), y + r * 0.86 * Math.sin(t), x + r * 0.92 * Math.cos(t), y + r * 0.92 * Math.sin(t)), r * 0.03, 'dark'); }), on(C(x, y, r * 0.78), 'plain #101215'), on(C(x, y, r * 0.7), 'glass #1f2a44'), on(C(x, y, r * 0.44), '#4a2f6a', 0.55), on(C(x + r * 0.08, y + r * 0.1, r * 0.26), '#0c0f16', 0.8), on(E(x - r * 0.24, y - r * 0.28, r * 0.2, r * 0.13, -40), '#d8e6f4', 0.75), on(C(x + r * 0.26, y + r * 0.3, r * 0.06), '#e8b87f', 0.8)];
  if (style === 'reflex') return d.art([body(S([w * 0.03, h * 0.3], [w * 0.05, h * 0.2], [w * 0.2, h * 0.16], [w * 0.34, h * 0.18], [w * 0.42, h * 0.03], [w * 0.52, 0], [w * 0.64, h * 0.02], [w * 0.73, h * 0.17], [w * 0.9, h * 0.15], [w * 0.985, h * 0.22], [w, h * 0.45], [w * 0.985, h * 0.93], [w * 0.94, h], [w * 0.5, h], [w * 0.05, h], [0, h * 0.93], [0, h * 0.6])), on(S([w * 0.01, h * 0.38], [w * 0.12, h * 0.32], [w * 0.22, h * 0.4], [w * 0.24, h * 0.7], [w * 0.2, h * 0.94], [w * 0.05, h * 0.97], [w * 0.005, h * 0.9]), 'leather #2f3338'), on(E(w * 0.13, h * 0.215, w * 0.055, h * 0.034), 'metal #8f969c'), on(C(w * 0.27, h * 0.36, w * 0.017), 'lamp #c2382c'), cut(L(w * 0.41, h * 0.2, w * 0.66, h * 0.2), 1.4), on(B(w * 0.45, h * 0.075, w * 0.17, h * 0.07, 2), 'plain #c9cdd0'), ...lens(w * 0.53, h * 0.6, 41), on(B(w * 0.8, h * 0.4, w * 0.14, h * 0.24, 4), 'leather #2f3338'), on(C(w * 0.87, h * 0.76, 5.4), 'plastic #3a3f45'), body(B(w * 0.8, h * 0.125, w * 0.12, h * 0.05, 2), 'plastic #33373d')]);
  if (style === 'rangefinder') return d.art([body(B(w * 0.08, 0, 17, 9, 2.4), 'metal #aeb4b9'), body(C(w * 0.79, 7, 8), 'metal #aeb4b9'), body(B(w * 0.65, 1.6, 10, 7, 2), 'metal #9aa0a6'), body(B(0, 5, w, h - 5, 15)), on(B(0, 24, w, h - 39, 3), 'leather #26282b'), cut(L(3, 24, w - 3, 24), 0.8, 'dark'), cut(L(3, h - 15, w - 3, h - 15), 0.8, 'dark'), on(B(w * 0.76, 9.6, 21, 11.4, 1.4), 'metal #8d9399'), on(B(w * 0.78, 10.8, 15.6, 9, 1), 'glass #3a4a6a'), on(B(w * 0.5, 10.6, 15, 8.6, 1), 'glass #cfd8dc'), on(C(w * 0.41, 14.6, 3), 'glass #33415a'), ...lens(w * 0.46, h * 0.6, 24, 'metal #c3c8cc'), on(C(w * 0.26, h * 0.42, 2.6), 'metal #c3c8cc'), on(B(w * 0.255, h * 0.42, 3, 21, 1.4), 'metal #c3c8cc')]);
  if (style === 'stage-mic') {
    // Lying on its side: a ball of steel mesh on a tapered handle
    const c = h / 2;
    return d.art([body(G([46, c - 19], [58, c - 17.4], [w - 6, c - 11.8], [w, c - 11], [w, c + 11], [w - 6, c + 11.8], [58, c + 17.4], [46, c + 19]), 'paint #33373c'), body(d.S([0, c], [3, c - 14], [13, c - 23], [27, c - 25.5], [42, c - 22.5], [51, c - 18.4], [51, c], [51, c + 18.4], [42, c + 22.5], [27, c + 25.5], [13, c + 23], [3, c + 14]), 'metal #b5babf'), ...range(17).flatMap((i) => [cut(L(-20 + i * 5, c - 26, 6 + i * 5, c + 26), 0.7, '#6a7077'), cut(L(6 + i * 5, c - 26, -20 + i * 5, c + 26), 0.7, '#6a7077')]), on(B(23, c - 26, 8, 52), 'metal #d3d7da'), body(B(48.6, c - 19.4, 6.4, 38.8, 1.4), 'paint #25282c'), on(B(74, c - 5, 13, 6, 2), 'plastic #17191c'), on(B(76, c - 3.6, 6, 3.2, 1), 'plastic #c9cdd1'), cut(L(w - 5, c - 12, w - 5, c + 12), 0.7), on(C(w - 1.5, c, 1.4), 'dark')]);
  }
  // Pocket cassette player of 1979: blue and silver, its cassette behind a window
  const y0 = 4;
  return d.art([body(B(w * 0.12, 0, 9, 6, 1.4), 'plastic #f0762c'), body(B(w * 0.62, 0.6, 22, 5, 1), 'metal #aeb4b9'), body(B(0, y0, w, h - y0, 4)), on(B(0, y0, w, 34, 4), 'metal #c3c8cc'), cut(L(0, 38, w, 38), 0.9, 'dark'), on(B(6, 9, 38, 8, 1), '#22314f'), on(B(8, 11.6, 24, 2.8), '#f1f3ee'), ...range(3).map((i) => on(B(6, 22 + i * 4, 27 - i * 5, 1.4), '#5a6068')), on(C(w - 13, 21, 4.4), 'plastic #2c3036'), on(C(w - 13, 21, 2.2), 'dark'), on(B(9, 47, w - 18, 60, 3), 'plastic #1c2a4c'), on(B(14, 56, w - 28, 41, 2), 'glass #2a3140'), on(B(18, 60, w - 36, 33, 1.6), 'paper #e6dfca'), on(B(18, 60, w - 36, 6), '#d8702c'), on(B(26, 71, w - 52, 13, 6), 'plain #1b1d20'), ...[33.5, w - 33.5].flatMap((x) => [on(C(x, 77.5, 5.2), 'plastic #f1f1ec'), ...range(6).map((i) => cut(L(x + 2 * Math.cos(i * 1.047), 77.5 + 2 * Math.sin(i * 1.047), x + 4 * Math.cos(i * 1.047), 77.5 + 4 * Math.sin(i * 1.047)), 0.9, 'dark')), on(C(x, 77.5, 2), 'plain #1b1d20')]), d.glare(14, 56, w - 28, 41), cut(L(12, 119, w - 12, 119), 0.8), ...range(9).map((i) => cut(L(14 + i * 3, 125, 14 + i * 3, 129), 1, 'dark'))]);
};

/** Controllers, headsets and helpers about the house. */
export const helper = ({ style = 'pad', w = 160, h = 106 }: P): Art => {
  const d = pen(w, h);
  const { B, C, E, L, S, body, on, cut } = d;
  if (style === 'pad') {
    // Game controller of 2020: white grips around a black heart
    const side = (q: number): Shape => { const x = (v: number) => (q > 0 ? w - v : v); return body(S([x(20), 7], [x(33), 2], [x(50), 3], [x(54), 22], [x(50), 46], [x(42), 58], [x(36), 74], [x(28), 98], [x(16), 105.6], [x(5), 98], [x(0), 78], [x(3), 48], [x(9), 22])); };
    return d.art([body(S([46, 14], [60, 9], [80, 8.4], [100, 9], [114, 14], [118, 36], [118, 58], [108, 73], [97, 69], [80, 67], [63, 69], [52, 73], [42, 58], [42, 36]), 'plastic #1b1e22'), side(-1), side(1), body(S([51, 3], [80, 1], [109, 3], [108, 22], [104, 37], [80, 39], [56, 37], [52, 22])), cut(S([51, 3], [80, 1], [109, 3], [108, 22], [104, 37], [80, 39], [56, 37], [52, 22]), 0.6, 'lamp #6fa8ff'), ...d.stick(57, 57, 11.6, 'plastic #101215', 'plastic #33373d'), ...d.stick(103, 57, 11.6, 'plastic #101215', 'plastic #33373d'), ...([[0, -8], [8, 0], [0, 8], [-8, 0]] as Pt[]).map(([a, b]) => on(E(30 + a, 31 + b, a ? 5 : 3.6, a ? 3.6 : 5), 'plastic #c9cdd2')), ...d.four(130, 31, 9.4, 4.9, ['plastic #dfe2e6']), ...([['#7f868e', 0, -9.4], ['#7f868e', 9.4, 0], ['#7f868e', 0, 9.4], ['#7f868e', -9.4, 0]] as [string, number, number][]).map(([c, a, b]) => cut(C(130 + a, 31 + b, 2.2), 0.6, c)), on(B(45, 9, 2.4, 6, 1.2), 'plastic #c9cdd2'), on(B(112.6, 9, 2.4, 6, 1.2), 'plastic #c9cdd2'), ...range(8).map((i) => on(C(73 + (i % 4) * 4.7, 45 + Math.floor(i / 4) * 3, 0.8), 'dark')), on(B(76, 53, 8, 3.4, 1.4), 'plastic #4a4f56')]);
  }
  if (style === 'visor') return d.art([body(S([w * 0.03, h * 0.3], [w * 0.12, h * 0.05], [w * 0.3, 0], [w * 0.5, 0], [w * 0.7, 0], [w * 0.88, h * 0.05], [w * 0.97, h * 0.3], [w, h * 0.55], [w * 0.95, h * 0.86], [w * 0.8, h], [w * 0.62, h * 0.97], [w * 0.5, h * 0.86], [w * 0.38, h * 0.97], [w * 0.2, h], [w * 0.05, h * 0.86], [0, h * 0.55])), cut(S([w * 0.07, h * 0.32], [w * 0.15, h * 0.11], [w * 0.32, h * 0.06], [w * 0.5, h * 0.06], [w * 0.68, h * 0.06], [w * 0.85, h * 0.11], [w * 0.93, h * 0.32], [w * 0.95, h * 0.55], [w * 0.9, h * 0.82], [w * 0.78, h * 0.92], [w * 0.63, h * 0.89], [w * 0.5, h * 0.78], [w * 0.37, h * 0.89], [w * 0.22, h * 0.92], [w * 0.1, h * 0.82], [w * 0.05, h * 0.55]), 0.7), ...[0.25, 0.5, 0.75].flatMap((p) => { const [x, a, b] = [w * p, w * 0.095, h * 0.52]; const y = h * 0.16; return [on(B(x - a / 2, y, a, b, a / 2), 'glass #121519'), cut(B(x - a / 2, y, a, b, a / 2), 0.9, 'metal #aeb4b9'), ...(p === 0.5 ? [on(C(x, y + b / 2, a * 0.26), 'glass #2f3f6a')] : [on(C(x, y + b * 0.27, a * 0.3), 'glass #2f3f6a'), on(C(x, y + b * 0.71, a * 0.3), 'glass #2f3f6a')])]; })]);
  if (style === 'vacuum') { const r = w / 2; return d.art([body(C(r, r, r)), cut(d.arc(r, r, r * 0.9, 3.3, 6.13), 1.6), on(C(r, r * 0.92, r * 0.27), 'plastic #cfd3d6'), cut(C(r, r * 0.92, r * 0.27), 1.6), on(C(r, r * 0.92, r * 0.2), 'plastic #2b2e33'), on(C(r, r * 0.92, r * 0.06), 'lamp #ff6a4a'), on(C(r, r * 0.4, r * 0.075), 'plastic #cfd3d6'), cut(C(r, r * 0.4, r * 0.075), 1.4, 'lamp #7fd8ff'), cut(d.G([r * 0.42, r * 1.38], [r * 1.58, r * 1.38], [r * 1.3, r * 1.86], [r * 0.7, r * 1.86]), 1.4), on(B(r * 0.84, r * 1.44, r * 0.32, r * 0.08, 4), 'plastic #aeb4b9'), on(E(r * 0.2, r * 0.52, 14, 9, -40), '#5a6067', 0.6)]); }
  // Pepper: 1.2 m, big dark eyes, a tablet on its chest and wheels under its skirt
  const x = w / 2;
  const both = (make: (q: number) => Shape[]) => [-1, 1].flatMap(make);
  return d.art([body(S([x, h * 0.62], [x + 60, h * 0.64], [x + 66, h * 0.76], [x + 120, h * 0.9], [x + 206, h * 0.945], [x + 214, h * 0.985], [x + 180, h], [x, h], [x - 180, h], [x - 214, h * 0.985], [x - 206, h * 0.945], [x - 120, h * 0.9], [x - 66, h * 0.76], [x - 60, h * 0.64])), body(S([x, h * 0.53], [x + 78, h * 0.55], [x + 84, h * 0.6], [x + 60, h * 0.655], [x, h * 0.665], [x - 60, h * 0.655], [x - 84, h * 0.6], [x - 78, h * 0.55]), 'joint'),
    ...both((q) => [body(S([x + q * 128, h * 0.28], [x + q * 178, h * 0.3], [x + q * 196, h * 0.36], [x + q * 206, h * 0.5], [x + q * 226, h * 0.62], [x + q * 206, h * 0.655], [x + q * 182, h * 0.6], [x + q * 160, h * 0.48], [x + q * 142, h * 0.38])), body(S([x + q * 212, h * 0.625], [x + q * 234, h * 0.65], [x + q * 236, h * 0.71], [x + q * 214, h * 0.728], [x + q * 194, h * 0.7], [x + q * 194, h * 0.65])), cut(L(x + q * 198, h * 0.505, x + q * 160, h * 0.49), 5), cut(L(x + q * 214, h * 0.7, x + q * 216, h * 0.727), 4)]),
    body(B(x - 34, h * 0.21, 68, h * 0.07, 10), 'joint'), body(S([x, h * 0.25], [x + 100, h * 0.262], [x + 150, h * 0.3], [x + 142, h * 0.4], [x + 104, h * 0.51], [x + 66, h * 0.565], [x, h * 0.575], [x - 66, h * 0.565], [x - 104, h * 0.51], [x - 142, h * 0.4], [x - 150, h * 0.3], [x - 100, h * 0.262])), on(B(x - 123, h * 0.312, 246, 175, 12), GLASS), on(B(x - 108, h * 0.322, 216, 150, 4), 'screen #3f8fd0'), ...d.icons(x - 104, h * 0.33, 208, 130, 2, 4), d.glare(x - 123, h * 0.312, 246, 175),
    ...both((q) => [body(E(x + q * 106, h * 0.115, 20, 42), 'joint'), cut(E(x + q * 106, h * 0.115, 14, 34), 4, 'lamp #6fc8ff')]), body(S([x, 0], [x + 66, h * 0.012], [x + 102, h * 0.06], [x + 104, h * 0.13], [x + 74, h * 0.19], [x, h * 0.215], [x - 74, h * 0.19], [x - 104, h * 0.13], [x - 102, h * 0.06], [x - 66, h * 0.012])), ...both((q) => [on(C(x + q * 48, h * 0.118, 27), 'plain #15181c'), cut(C(x + q * 48, h * 0.118, 25), 4, 'lamp #6fc8ff'), on(C(x + q * 40, h * 0.108, 7), '#ffffff', 0.9)]), on(E(x, h * 0.168, 16, 7), 'dark'), on(E(x, h * 0.03, 24, 8), 'dark', 0.7), cut(L(x - 212, h * 0.965, x + 212, h * 0.965), 5)]);
};

/** Bars of a shop code: a true EAN-13 pattern, 95 modules of 0.33 mm. */
export const barcode = ({ code = '2012345678900' }: P): Art => {
  const L7 = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const R7 = L7.map((s) => s.replace(/./g, (c) => (c === '1' ? '0' : '1')));
  const G7 = R7.map((s) => [...s].reverse().join(''));
  const parity = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'][Number(code[0])];
  const bits = `101${[...code.slice(1, 7)].map((c, i) => (parity[i] === 'L' ? L7 : G7)[Number(c)]).join('')}01010${[...code.slice(7)].map((c) => R7[Number(c)]).join('')}101`;
  const [q, left] = [0.33, 3.63];
  const d = pen(37.29, 29);
  const bars: Shape[] = [];
  for (let i = 0; i < bits.length; i++) if (bits[i] === '1') { let n = 1; while (bits[i + n] === '1') n++; const long = i < 3 || i > 91 || (i > 44 && i < 50); bars.push(d.on(d.B(left + i * q, 1.6, n * q, long ? 24.4 : 22.8), 'ink')); i += n - 1; }
  return d.art([d.body(d.B(0, 0, 37.29, 29, 0.6)), ...bars, d.text(code[0], 1.9, 27.6, 3), ...[...code.slice(1, 7)].map((c, i) => d.text(c, left + (3 + i * 7 + 3.5) * q, 27.6, 3)), ...[...code.slice(7)].map((c, i) => d.text(c, left + (50 + i * 7 + 3.5) * q, 27.6, 3))], { m: ['x', left / 37.29, (left + 95 * q) / 37.29] });
};

/** A card with 80 columns of 12 rows; holes measure 1.4 × 3.2 mm. */
export const punchcard = (): Art => {
  const [w, h] = [187.325, 82.55];
  const d = pen(w, h);
  const r = seeded('punched card');
  const s: Shape[] = [d.body(d.G([6.5, 0], [w, 0], [w, h], [0, h], [0, 11]))];
  range(10).forEach((row) => range(40).forEach((c) => s.push(d.on(d.B(6.7 + c * 4.42, 21.2 + row * 6.35, 0.9, 1.7), '#a8926a', 0.75))));
  range(62).forEach((c) => { const x = 6.38 + c * 2.21; if (c % 9 === 8) return; const digit = Math.floor(r() * 10); s.push(d.on(d.B(x, 18.6 + digit * 6.35, 1.4, 3.18), 'dark')); if (r() < 0.55) s.push(d.on(d.B(x, 5 + Math.floor(r() * 3) * 6.2, 1.4, 3.18), 'dark')); });
  return d.art(s, { m: ['x', 0, 1] });
};

/** The switch in a chip, cut open: the measure is the length of the gate. */
export const transistor = ({ style = 'planar' }: P): Art => {
  const d = pen(100, 62);
  const { B, G, S, body, on, cut, L } = d;
  if (style === 'planar') return d.art([body(B(0, 28, 100, 34, 1)), on(S([4, 28], [36, 28], [35, 40], [28, 44], [10, 44], [5, 40]), 'metal #c98a4a'), on(S([64, 28], [96, 28], [95, 40], [90, 44], [72, 44], [65, 40]), 'metal #c98a4a'), body(B(0, 22, 9, 6.4), 'glass #a9cfe6'), body(B(27, 24.8, 46, 3.6), 'glass #a9cfe6'), body(B(91, 22, 9, 6.4), 'glass #a9cfe6'), body(B(33, 9, 34, 16, 1), 'metal #7fa87a'), body(G([10, 5], [24, 5], [24, 28.2], [10, 28.2]), 'metal #c9ced2'), body(G([76, 5], [90, 5], [90, 28.2], [76, 28.2]), 'metal #c9ced2'), cut(L(2, 52, 98, 52), 0.4)], { m: ['x', 0.33, 0.67] });
  // Thin sheets of silicon run through the gate
  return d.art([body(B(0, 52, 100, 10, 1)), body(B(0, 6, 22, 47, 1.4), 'metal #c98a4a'), body(B(78, 6, 22, 47, 1.4), 'metal #c98a4a'), ...[13, 25, 37].map((y) => body(B(20, y, 60, 5.4, 1), 'metal #8f9ad0')), body(B(32, 2, 36, 50.4, 1.4), 'metal #7fa87a'), ...[13, 25, 37].flatMap((y) => [on(B(32, y - 1.6, 36, 8.6, 1.4), 'glass #a9cfe6'), on(B(32, y, 36, 5.4), 'metal #8f9ad0')]), body(B(24, 2, 6.4, 50, 1), 'glass #cfd8dc'), body(B(69.6, 2, 6.4, 50, 1), 'glass #cfd8dc'), ...[13, 25, 37].flatMap((y) => [body(B(20, y, 12, 5.4), 'metal #8f9ad0'), body(B(68, y, 12, 5.4), 'metal #8f9ad0')])], { m: ['x', 0.32, 0.68] });
};

/** Processors and early chips. */
export const processor = ({ style = 'lid', w = 45, h = 37.5 }: P): Art => {
  const d = pen(w, h);
  const { B, C, G, L, body, on, cut } = d;
  if (style === 'lid') return d.art([body(B(0, 0, w, h, 0.6)), on(G([5, 2.4], [w - 5, 2.4], [w - 5, 6], [w - 2.6, 6], [w - 2.6, h - 6], [w - 5, h - 6], [w - 5, h - 2.4], [5, h - 2.4], [5, h - 6], [2.6, h - 6], [2.6, 6], [5, 6]), 'metal #c3c8cc'), cut(B(7.5, 4.6, w - 15, h - 9.2, 1), 0.3), on(B(11, 9, 17, 2), '#6a7077'), ...range(3).map((i) => on(B(11, 14 + i * 3.4, 22 - i * 4, 1.2), '#7d838a')), on(B(w - 14.5, h - 14, 5, 5), '#5a6067'), on(G([1, h - 1], [1, h - 3], [3, h - 1]), 'gold #d9ae4a'), ...range(10).map((i) => on(B(0.7, 7 + i * 2.4, 1, 1.4), 'metal #c3b8a4')), ...range(10).map((i) => on(B(w - 1.7, 7 + i * 2.4, 1, 1.4), 'metal #c3b8a4'))]);
  if (style === 'wafer') return d.art([body(B(0, 0, w, h, 6)), ...range(84).flatMap((i) => { const [a, b] = [(w - 6) / 12, (h - 6) / 7]; const [x, y] = [3 + (i % 12) * a, 3 + Math.floor(i / 12) * b]; return [on(B(x + 0.5, y + 0.5, a - 1, b - 1), ['#6f7fb8', '#7f78b4', '#5f8fb4', '#8a86a8'][(i * 5 + Math.floor(i / 12)) % 4]), on(B(x + 1.6, y + 2, a - 3.2, b * 0.36), '#c9a86a', 0.4), on(B(x + 1.6, y + b * 0.52, a - 3.2, b * 0.38), '#4a6f8f', 0.45)]; })]);
  // Kilby's first circuit: a sliver of germanium with gold wires, glued to glass
  const y = 3.4;
  return d.art([body(B(0, 0, w, h), 'glass #a9b8b4'), body(B(w * 0.03, y, w * 0.94, 1.6, 0.16), 'metal #7d7a74'), on(B(w * 0.1, y, 1.5, 1.6), 'gold #d0a548'), on(B(w * 0.42, y + 0.3, 1.9, 1), 'plain #2a2622'), on(B(w * 0.74, y, 1.6, 1.6), 'gold #d0a548'), ...[[1.8, 4.6, 1.2], [5.2, 8.6, 0.7], [3.4, 6.4, 5.9], [7.4, 9.8, 5.6]].map(([a, b, z]): Shape => ['s', `M${a * d.u} ${(y + 0.8) * d.u}Q${((a + b) / 2) * d.u} ${(z * 2 - y - 0.8) * d.u} ${b * d.u} ${(y + 0.8) * d.u}`, 0.14 * d.u, 1, 'gold #d9ae4a']), ...[0.6, w - 0.6].map((x) => on(C(x, h / 2, 0.3), 'metal #c3c8cc')), cut(L(0, h - 0.4, w, h - 0.4), 0.05)], { m: ['x', 0.03, 0.97] });
};

/** A deep-sea cable with its layers stripped back: plastic, steel wires, copper and the glass fibres in the middle. */
export const seacable = (): Art => {
  const d = pen(120, 20);
  const { B, L, body, cut } = d;
  const c = 10;
  return d.art([...[-1.2, 0, 1.2].map((y, i) => body(B(96, c + y - 0.45, 24, 0.9, 0.4), ['glass #e8a05a', 'glass #7fc0e8', 'glass #9fdc8a'][i])), body(B(84, c - 2.6, 18, 5.2, 0.6), 'metal #c97a42'), body(B(62, c - 5.4, 24, 10.8, 0.6), 'metal #aeb4b9'), ...range(9).map((i) => cut(L(62 + i * 3, c - 5.4, 60 + i * 3, c + 5.4), 0.5)), body(B(46, c - 6.6, 18, 13.2, 0.6), 'metal #c98a4a'), body(B(0, 0, 48, 20, 0.8), 'plastic #2b2e33'), cut(L(2, 5, 46, 5), 0.5)], { m: ['y', 0, 1] });
};

/** Two tracks of pits on a disc, seen through a microscope; the measure runs from the middle of one to the middle of the next. */
export const tracks = (): Art => {
  const d = pen(100, 86);
  const r = seeded('tracks');
  const rows = [13, 43, 73];
  return d.art([d.body(d.B(0, 0, 100, 86, 3)), ...rows.flatMap((y) => { const out: Shape[] = []; let x = -4 - r() * 10; while (x < 100) { const len = 9 + Math.floor(r() * 5) * 6; out.push(d.on(d.B(x, y - 5, len, 10, 5), 'pits')); x += len + 7 + Math.floor(r() * 3) * 5; } return out; })], { m: ['y', 13 / 86, 43 / 86] });
};
