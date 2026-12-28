// The drawing tools shared by every hand-made silhouette. Points are written "x,y x,y!", where ! makes a corner.
// Kinds: filled outline, 'c' = cut-out shape, 'k' = cut line, stroke without a kind = drawn line.
import { spline, parsePath } from './path.mjs';

/** Filled smooth outline. */
export const f = (pts, o) => ({ segs: spline(pts, o) });
/** Cut line. */
export const k = (pts, w = 2, o = {}) => ({ segs: spline(pts, { closed: false, ...o }), kind: 'k', stroke: w });
/** Cut-out shape. */
export const c = (pts, o) => ({ segs: spline(pts, o), kind: 'c' });
/** Drawn line. */
export const l = (pts, w, o = {}) => ({ segs: spline(pts, { closed: false, ...o }), stroke: w });
/** Filled outline with a separating gap behind it, for near limbs. */
export const F = (pts, w = 2.4) => [{ segs: spline(pts), kind: 'k', stroke: w }, { segs: spline(pts) }];

/** The same four, from plain SVG path data. */
export const p = (d, o = {}) => ({ segs: parsePath(d), ...o });
export const pc = (d) => p(d, { kind: 'c' });
export const pk = (d, w) => p(d, { kind: 'k', stroke: w });
export const pl = (d, w) => p(d, { stroke: w });

export const ell = (x, y, rx, ry, cut) => p(`M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`, cut ? { kind: 'c' } : {});
export const dot = (x, y, r, cut = true) => ell(x, y, r, r, cut);
/** Names shapes, so that they get a colour and material of their own (TONES in src/art/look.ts): as('glass', …). */
export const as = (tone, ...shapes) => shapes.flat(3).map((s) => ({ ...s, tone }));
export const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Mirror a right-hand half outline ("x,y" from the centre line, top to bottom). */
export const mirror = (half) => {
  const pts = half.trim().split(/\s+/);
  const inv = [...pts].reverse().filter((q) => !/^-?0[,]/.test(q)).map((q) => `-${q}`.replace('--', ''));
  return [...pts, ...inv].join(' ');
};
export const body = (half) => f(mirror(half));

/** Tapering tube along a curve: points are [x, y, radius]. */
export const tube = (pts) => {
  const side = (sign) => pts.map(([x, y, r], i) => {
    const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return `${x - (sign * r * (b[1] - a[1])) / d},${y + (sign * r * (b[0] - a[0])) / d}${i % (pts.length - 1) ? '' : '!'}`;
  });
  return f([...side(-1), ...side(1).reverse()].join(' '));
};

// Buildings are entered in real metres from the ground up, so their proportions are true.
/** Symmetric tower: list of [half-width, height] from the ground up, straight edges. */
export const T = (pts, cx = 0) => {
  const r = pts.map(([x, y]) => `${cx + x} ${-y}`);
  const q = [...pts].reverse().map(([x, y]) => `${cx - x} ${-y}`);
  return p(`M${[...r, ...q].join('L')}z`);
};
/** Rectangle from its lower left corner. */
export const R = (x, y, w, h) => p(`M${x} ${-y}h${w}v${-h}h${-w}z`);
export const Rc = (x, y, w, h) => ({ ...R(x, y, w, h), kind: 'c' });
/** Horizontal and vertical cut lines. */
export const hl = (ys, x, w) => ys.map((y) => pk(`M${-x} ${-y}H${x}`, w));
export const vl = (xs, y0, y1, w) => xs.map((x) => pk(`M${x} ${-y0}V${-y1}`, w));
export const arch = (x, y, w, h) => pc(`M${x} ${-y}v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`);
export const dome = (cx, y, r, h, pointed = 0) => p(`M${cx - r} ${-y}C${cx - r * 1.12} ${-y - h * 0.62} ${cx - r * 0.5} ${-y - h * (0.95 - pointed * 0.1)} ${cx} ${-y - h}C${cx + r * 0.5} ${-y - h * (0.95 - pointed * 0.1)} ${cx + r * 1.12} ${-y - h * 0.62} ${cx + r} ${-y}z`);
