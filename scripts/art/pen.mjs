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
export const F = (pts, w = 2.4) => [{ segs: spline(pts), kind: 'k', stroke: w, groove: true }, { segs: spline(pts) }];

/** The same four, from plain SVG path data. */
export const p = (d, o = {}) => ({ segs: parsePath(d), ...o });
export const pc = (d) => p(d, { kind: 'c' });
export const pk = (d, w) => p(d, { kind: 'k', stroke: w });
export const pl = (d, w) => p(d, { stroke: w });

export const ell = (x, y, rx, ry, cut) => p(`M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`, cut ? { kind: 'c' } : {});
export const dot = (x, y, r, cut = true) => ell(x, y, r, r, cut);
/** Names shapes, so that they get a colour and material of their own (TONES in src/art/look.ts): as('glass', …). Grooves stay grooves. */
export const as = (tone, ...shapes) => shapes.flat(3).map((s) => (s.groove ? s : { ...s, tone }));
/** The same, painted only where the drawing already is: markings on a coat, light on a surface. */
export const patch = (tone, ...shapes) => as(tone, ...shapes.flat(3).map((q) => ({ ...q, kind: 'c' })));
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

/** A limb on the near side: a groove around it sets it off from the body. */
export const near = (shape, w = 1.6) => { const all = [shape].flat(3); return [...all.map(({ tone, ...one }) => ({ ...one, kind: 'k', stroke: (one.stroke ?? 0) + w, groove: true })), ...all]; };
/** Whatever lies on the far side, in the shade. */
export const far = (...shapes) => as('far', ...shapes);
/** A tapering tube with a round end. */
export const tail = (pts) => { const [x, y, r] = pts[pts.length - 1]; return [tube(pts), dot(x, y, r, false)]; };
/** A tapering tube with two round ends, for an arm or a leg. */
export const limb = (pts) => [dot(...pts[0], false), ...tail(pts)];
/** Dark bands on a coat, each given as a tapering tube; they only show where the animal is. */
export const stripes = (...bands) => as('black', ...bands.map((pts) => ({ ...tube(pts), kind: 'c' })));
/** Bands around a leg: [from, to, height], a little lower in the middle. */
export const rings = (list, w) => stripes(...list.map(([a, b, y]) => [[a - 1, y - 0.6, w * 0.7], [(a + b) / 2, y + 0.9, w], [b + 1, y - 0.6, w * 0.7]]));
/** A soft stain on what is there already, strongest in the middle of an ellipse and gone at its edge: light, shade or colour without a border. */
export const soft = (tone, x, y, rx, ry = rx, alpha = 0.5) => ({ ...ell(x, y, rx, ry), kind: 'g', tone, alpha });
/** The same as a brush stroke along [x, y, radius]. */
export const brush = (tone, pts, alpha = 0.4) => pts.slice(0, -1).flatMap(([x, y, r], i) => { const [u, v, q] = pts[i + 1]; const n = Math.max(1, Math.round(Math.hypot(u - x, v - y) / (Math.min(r, q) * 0.7))); return range(n + (i === pts.length - 2 ? 1 : 0)).map((j) => soft(tone, x + ((u - x) * j) / n, y + ((v - y) * j) / n, r + ((q - r) * j) / n, r + ((q - r) * j) / n, alpha)); });
/** A steady stand-in for chance: always the same number from 0 to 1 for the same i. */
export const chance = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
/** An outline whose edge runs out into locks of hair: every stretch gets points that lie `out` further from the middle. With `hang` they hang down and the upper edge stays smooth. */
export const locks = (pts, out, hang = false) => {
  const q = pts.split(' ').map((v) => v.split(',').map(Number));
  const [cx, cy] = [q.reduce((s, v) => s + v[0], 0) / q.length, q.reduce((s, v) => s + v[1], 0) / q.length];
  return q.flatMap(([x, y], i) => {
    const [u, v] = q[(i + 1) % q.length];
    return [0, 1 / 3, 2 / 3].flatMap((t, j) => {
      const [n, m] = [chance(i * 3 + j + pts.length), chance(i * 5 + j + 77)]; // no two locks are alike
      const [a, b] = [x + (u - x) * t, y + (v - y) * t];
      const [c, d] = [x + (u - x) * (t + 0.12 + m * 0.18), y + (v - y) * (t + 0.12 + m * 0.18)];
      const r = Math.hypot(c - cx, d - cy);
      const far = out * (0.45 + n * 0.95) * (hang ? Math.max(0.08, (d - cy) / r) : 1);
      return hang ? [`${a.toFixed(1)},${b.toFixed(1)}`, `${(c + ((c - cx) / r) * far * 0.3).toFixed(1)},${(d + far).toFixed(1)}!`] : [`${a.toFixed(1)},${b.toFixed(1)}`, `${(c + ((c - cx) / r) * far).toFixed(1)},${(d + ((d - cy) / r) * far + far * 0.35).toFixed(1)}!`];
    });
  }).join(' ');
};
/** A fleecy outline: every stretch becomes small bulges. */
export const curls = (pts, r) => {
  const q = pts.split(' ').map((v) => v.split(',').map(Number));
  return q.flatMap(([x, y], i) => {
    const [u, v] = q[(i + 1) % q.length];
    const n = Math.max(1, Math.round(Math.hypot(u - x, v - y) / (r * 2.4)));
    const [nx, ny] = [(v - y) / Math.hypot(u - x, v - y), -(u - x) / Math.hypot(u - x, v - y)];
    return range(n).flatMap((j) => { const at = (t) => [x + (u - x) * t, y + (v - y) * t]; const [a, b] = at(j / n); const [c, d] = at((j + 0.28) / n); const [e, g] = at((j + 0.72) / n); return [`${a.toFixed(1)},${b.toFixed(1)}!`, `${(c + nx * r * 0.8).toFixed(1)},${(d + ny * r * 0.8).toFixed(1)}`, `${(e + nx * r * 0.8).toFixed(1)},${(g + ny * r * 0.8).toFixed(1)}`]; });
  }).join(' ');
};

/** Rectangle from its upper left corner, corners rounded by r. */
export const box = (x, y, w, h, r = 0) => (r ? p(`M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`) : p(`M${x} ${y}h${w}v${h}h${-w}z`));
/** Straight drawn line and straight cut line from point to point. */
export const line = (x1, y1, x2, y2, w) => l(`${x1},${y1}! ${x2},${y2}!`, w);
export const cut = (x1, y1, x2, y2, w) => k(`${x1},${y1}! ${x2},${y2}!`, w);
/** A see-through piece. */
export const see = (shape, alpha) => ({ ...shape, alpha });
export const rad = (a) => (a * Math.PI) / 180;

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
