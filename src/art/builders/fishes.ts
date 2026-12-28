import { circle, ellipse, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
const piece = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];

/** Where a fin starts, how long its base is and how far it stands out, all as shares of the fish's length from the snout. */
type Fin = [number, number, number];
interface Fish {
  /** Depth of the body and length of the tail fin, as shares of the whole length. */
  a?: number;
  tail?: 'fork' | 'lunate' | 'square' | 'round' | 'fan' | 'taper';
  tl?: number;
  /** Height of the tail fin and depth of its notch (0 to 1). */
  th?: number;
  notch?: number;
  back?: Fin[];
  under?: Fin[];
  /** Small fat fin before the tail, as salmon have it. */
  adipose?: number;
  pelvic?: number;
  pectoral?: Fin | null;
  /** Shape of the head: 1 is usual, less is blunter, more is more pointed. */
  snout?: number;
  jaw?: 'even' | 'under' | 'overhang' | 'long';
  eye?: number;
  mark?: 'lines' | 'neon' | 'flank' | 'lateral' | 'dots' | 'gills';
  barbel?: boolean;
}

/** A fish seen from its right side: one body, and the fins, tail and markings that tell the species apart. */
export const fish = ({ a = 0.24, tail = 'fork', tl = 0.16, th = 0.24, notch = 0.5, back = [[0.42, 0.14, 0.08]], under = [[0.7, 0.1, 0.06]], adipose, pelvic = 0.5, pectoral = [0.26, 0.05, 0.1], snout = 1, jaw = 'even', eye = 0.022, mark, barbel }: Fish): Art => {
  const L = 1000;
  const reach = Math.max(...back.map(([, , h]) => h), 0) * L * 0.96;
  const drop = Math.max(...under.map(([, , h]) => h), pelvic ? 0.07 : 0, 0.02) * L;
  const D = a * L;
  const y0 = Math.max(reach + D / 2, (th * L) / 2);
  const H = y0 + Math.max(D / 2 + drop, (th * L) / 2);
  const X = (u: number) => L - u * L;
  const end = 1 - tl;
  // Half the depth of the body along the fish, from the snout to the root of the tail
  const stem = tail === 'taper' ? 0.03 : Math.min(0.5, 0.05 / a);
  const shape: Pt[] = [[0, 0.04], [0.04 * snout, 0.3], [0.13 * snout, 0.66], [0.26, 0.93], [0.4, 1], [0.58, 0.9], [0.75, 0.62], [0.9, stem * 1.15], [1, stem]];
  const half = (u: number) => {
    const t = Math.min(1, Math.max(0, u / end));
    const i = Math.max(1, shape.findIndex(([v]) => v >= t));
    const [[p, q], [r, s]] = [shape[i - 1], shape[i]];
    const k = (t - p) / (r - p || 1);
    return (D / 2) * (q + (s - q) * (k * k * (3 - 2 * k)) * 0.35 + (s - q) * k * 0.65);
  };
  const bend = jaw === 'under' ? 0.28 : jaw === 'overhang' ? -0.3 : 0;
  const top = shape.map(([v, h]): Pt => [X(v * end), y0 - (h * D) / 2 + bend * D * 0.2 * Math.max(0, 1 - v * 7)]);
  const low = [...shape].reverse().map(([v, h]): Pt => [X(v * end), y0 + (h * D) / 2 + bend * D * 0.2 * Math.max(0, 1 - v * 7)]);
  const s: Shape[] = [];
  const m = Math.max(D, 120) / 240;

  // The tail
  const [x1, t] = [X(end) + 6, (th * L) / 2];
  const q = stem * (D / 2) * 0.92;
  const x0 = tl * L * notch * 0.8;
  if (tail === 'fork') s.push(piece(smooth([[x1, y0 - q], [tl * L * 0.55, y0 - t * 0.62], [0, y0 - t], [x0 * 0.62, y0 - t * 0.4], [x0, y0], [x0 * 0.62, y0 + t * 0.4], [0, y0 + t], [tl * L * 0.55, y0 + t * 0.62], [x1, y0 + q]], true, 0.09), 'fin'));
  else if (tail === 'lunate') s.push(piece(smooth([[x1, y0 - q], [tl * L * 0.6, y0 - t * 0.5], [0, y0 - t], [tl * L * 0.42, y0 - t * 0.45], [tl * L * 0.66, y0], [tl * L * 0.42, y0 + t * 0.45], [0, y0 + t], [tl * L * 0.6, y0 + t * 0.5], [x1, y0 + q]], true, 0.11), 'fin'));
  else if (tail === 'square') s.push(piece(smooth([[x1, y0 - q], [tl * L * 0.5, y0 - t * 0.72], [4, y0 - t], [0, y0 - t * 0.9], [tl * L * 0.1, y0], [0, y0 + t * 0.9], [4, y0 + t], [tl * L * 0.5, y0 + t * 0.72], [x1, y0 + q]], true, 0.09), 'fin'));
  else if (tail === 'round') s.push(piece(smooth([[x1, y0 - q], [tl * L * 0.55, y0 - t * 0.94], [tl * L * 0.16, y0 - t * 0.72], [0, y0], [tl * L * 0.16, y0 + t * 0.72], [tl * L * 0.55, y0 + t * 0.94], [x1, y0 + q]], true, 0.16), 'fin'));
  else if (tail === 'fan') s.push(piece(smooth([[x1, y0 - q], [tl * L * 0.6, y0 - t * 0.66], [tl * L * 0.16, y0 - t], [0, y0 - t * 0.5], [tl * L * 0.05, y0], [0, y0 + t * 0.5], [tl * L * 0.16, y0 + t], [tl * L * 0.6, y0 + t * 0.66], [x1, y0 + q]], true, 0.13), 'fin'));
  else s.push(piece(smooth([[x1 + 20, y0 - q - 5], [tl * L * 0.4, y0 - t], [0, y0], [tl * L * 0.4, y0 + t], [x1 + 20, y0 + q + 5]], true, 0.13), 'fin'));
  const spread = tail === 'taper' ? 0 : 5;
  s.push(...range(spread * 2 + 1).map((i): Shape => { const v = (i - spread) / (spread || 1); const out = tail === 'fork' || tail === 'lunate' ? x0 * (1 - Math.abs(v)) + tl * L * 0.05 : tl * L * 0.1; return ['k', `M${x1 - 16} ${y0 + v * q * 0.7}L${out + tl * L * 0.08} ${y0 + v * t * 0.86}`, 2.4, 'ray']; }));

  // The fins along the back and the belly, leaning towards the tail
  const fin = ([u, l, h]: Fin, side: -1 | 1) => {
    const [p, r] = [half(u) * 0.8, half(u + l) * 0.8];
    const hem = half(u + l * 0.3) + h * L * 0.96;
    s.push(piece(smooth([[X(u), y0 + side * p], [X(u + l * 0.14), y0 + side * (half(u + l * 0.14) + h * L * 0.62)], [X(u + l * 0.4), y0 + side * hem], [X(u + l * 0.8), y0 + side * (half(u + l * 0.8) + h * L * 0.6)], [X(u + l * 1.16), y0 + side * (half(Math.min(end, u + l * 1.16)) + h * L * 0.36)], [X(u + l), y0 + side * r]], true, 0.1), 'fin'));
    const c = Math.max(3, Math.round(l * 46));
    s.push(...range(c).map((i): Shape => { const w = (i + 0.7) / (c + 0.4); const v = u + l * w; return ['k', `M${X(v)} ${y0 + side * half(v) * 0.98}L${X(v + l * 0.12 + 0.006)} ${y0 + side * (half(v) + h * L * (0.85 - 0.45 * Math.abs(w - 0.3)))}`, 2, 'ray']; }));
  };
  back.forEach((f) => fin(f, -1));
  under.forEach((f) => fin(f, 1));
  if (adipose) s.push(piece(smooth([[X(adipose), y0 - half(adipose) * 0.8], [X(adipose + 0.024), y0 - half(adipose) - L * 0.026], [X(adipose + 0.05), y0 - half(adipose) - L * 0.022], [X(adipose + 0.036), y0 - half(adipose + 0.036) * 0.8]]), 'fin'));
  if (pelvic) s.push(piece(smooth([[X(pelvic), y0 + half(pelvic) * 0.8], [X(pelvic + 0.03), y0 + half(pelvic) + L * 0.062], [X(pelvic + 0.062), y0 + half(pelvic) + L * 0.05], [X(pelvic + 0.05), y0 + half(pelvic) * 0.8]], true, 0.12), 'fin'));
  if (barbel) s.push(['s', `M${X(0.045)} ${y0 + half(0.045) * 0.8}q-3 ${18 * m} -14 ${26 * m}`, 5]);
  if (jaw === 'long') s.push(['p', smooth([[X(0.12), y0 - half(0.12) * 0.7], [X(0.05), y0 - D * 0.12], [L, y0 + D * 0.02], [X(0.004), y0 + D * 0.12], [X(0.12), y0 + half(0.12) * 0.8]], true, 0.1)]);

  // The body, with a snout that ends exactly at the end of the ruler
  s.push(['p', smooth([[L, y0 + bend * D * 0.2], ...top.slice(1), ...low.slice(0, -1)], true, 0.14)]);

  if (mark === 'lines') range(5).forEach((i) => { const y = (i - 2) * 0.32; s.push(inlay(smooth([...range(13).map((j): Pt => { const u = 0.2 + j * (end - 0.17) / 12; return [X(u), y0 + y * half(u) - D * 0.045]; }), ...range(13).map((j): Pt => { const u = end + 0.03 - (j * (end - 0.17)) / 12; return [X(u), y0 + y * half(u) + D * 0.045]; })], true, 0.1), 'stripe')); });
  if (mark === 'neon') s.push(inlay(smooth([[X(0.42), y0 + D * 0.02], [X(0.6), y0 - D * 0.02], [X(end + 0.02), y0 - D * 0.02], [X(end + 0.02), y0 + D * 0.3], [X(0.6), y0 + D * 0.6], [X(0.42), y0 + D * 0.5]], true, 0.1), 'red'), inlay(smooth([[X(0.05), y0 - D * 0.14], [X(0.3), y0 - D * 0.24], [X(0.6), y0 - D * 0.16], [X(0.76), y0 - D * 0.1], [X(0.6), y0 - D * 0.02], [X(0.3), y0 - D * 0.02], [X(0.05), y0 - D * 0.02]], true, 0.14), 'stripe'));
  if (mark === 'flank') s.push(inlay(smooth([[X(0.12), y0 - D * 0.1], [X(0.4), y0 - D * 0.12], [X(end), y0 - D * 0.05], [X(end), y0 + D * 0.05], [X(0.4), y0 + D * 0.12], [X(0.12), y0 + D * 0.1]], true, 0.14), 'stripe', 0.75));
  if (mark === 'dots') range(9).forEach((i) => s.push(inlay(circle(X(0.24 + i * 0.062), y0 - half(0.24 + i * 0.062) * 0.28, D * 0.035), 'dark', 0.7)));
  if (mark === 'gills') range(7).forEach((i) => s.push(['k', `M${X(0.13 + i * 0.024)} ${y0 - half(0.13) * 0.35}q-6 ${half(0.13) * 0.4} 0 ${half(0.13) * 0.8}`, 3.6 * m, 'shade']));
  // Side line, gill cover, mouth and eye
  if (mark !== 'gills') s.push(['k', smooth(range(12).map((i): Pt => { const u = 0.22 + (i * (end - 0.24)) / 11; return [X(u), y0 - half(u) * (0.3 - 0.026 * i)]; }), false), (mark === 'lateral' ? 6 : 2) * m, mark === 'lateral' ? 'pale' : 'ray']);
  if (mark !== 'gills') s.push(['k', smooth([[X(0.17 * Math.sqrt(snout)), y0 - half(0.17) * 0.62], [X(0.205 * Math.sqrt(snout)), y0], [X(0.18 * Math.sqrt(snout)), y0 + half(0.17) * 0.72]], false), 4.5 * m, 'shade']);
  if (jaw === 'long') s.push(['k', `M${L - 4} ${y0 + D * 0.045}L${X(0.1)} ${y0 + D * 0.1}`, 5 * m, 'dark']);
  else if (mark !== 'gills') { const dip = y0 + bend * D * 0.2; s.push(['k', jaw === 'overhang' ? `M${X(0.02)} ${dip + D * 0.14}Q${X(0.08)} ${y0 + D * 0.16} ${X(0.12)} ${y0 + D * 0.22}` : `M${X(0.004)} ${dip}Q${X(0.03)} ${dip + D * (jaw === 'under' ? -0.02 : 0.07)} ${X(0.056)} ${dip + D * (jaw === 'under' ? -0.02 : 0.1)}`, 4.5 * m, 'shade']); }
  if (pectoral) { const [u, w, l] = pectoral; const y = y0 + half(u) * 0.34; s.push(inlay(smooth([[X(u), y - L * w * 0.42], [X(u + l * 0.7), y - L * w * 0.1], [X(u + l), y + L * w * 0.75], [X(u + l * 0.45), y + L * w * 0.8], [X(u), y + L * w * 0.42]], true, 0.13), 'fin'), ...range(4).map((i): Shape => ['k', `M${X(u + 0.008)} ${y + L * w * (i - 1.5) * 0.16}L${X(u + l * 0.8)} ${y + L * w * (0.02 + i * 0.2)}`, 1.8, 'ray'])); }
  const [ex, ey] = [X(jaw === 'long' ? 0.14 : 0.075 * snout + eye * 0.6), y0 - half(0.085) * 0.32];
  s.push(inlay(ellipse(ex, ey, eye * L * 0.62, eye * L * 0.62), 'eyeball'), inlay(circle(ex, ey, eye * L * 0.34), 'pupil'));
  return { w: L, h: H, s, m: ['x', 0, 1] };
};
