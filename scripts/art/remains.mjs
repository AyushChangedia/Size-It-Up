// Teeth, tusks, claws, horns and bones on their own. Whatever is measured along its curve has that curve as its measured
// stretch (`along` in `at`): the ruler in the game follows it, and the drawing keeps its true size.
import { as, brush, chance, ell, f, k, near, patch, range, soft, tube } from './pen.mjs';
import { shade } from './upright.mjs';
import { num } from './saurians.mjs';

/** Points on a smooth curve through `pts` (any number of coordinates), n to each piece, the last one included. */
const smooth = (pts, n = 7) => [...pts.slice(0, -1).flatMap((p1, i) => { const [p0, p2, p3] = [pts[Math.max(0, i - 1)], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; return range(n).map((j) => { const t = j / n; return p1.map((_, c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t ** 3)); }); }), pts.at(-1)];
const join = (pts, corners = []) => pts.map(([x, y], i) => `${num(x)},${num(y)}${corners.includes(i) ? '!' : ''}`).join(' ');

/**
 * Something bent that tapers along [x, y, half thickness on the left of the way, on the right]. on(t, s) is the point at the
 * share t of the way and s of the thickness (1 = left edge, -1 = right edge); edge = its left side, the outer curve.
 */
const bent = (axis, n) => {
  const q = smooth(axis, n); const last = q.length - 1;
  const at = (i, s) => { const [a, b] = [q[Math.max(0, i - 1)], q[Math.min(last, i + 1)]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const r = s > 0 ? s * q[i][2] : s * q[i][3]; return [q[i][0] + (r * (b[1] - a[1])) / d, q[i][1] - (r * (b[0] - a[0])) / d]; };
  const on = (t, s = 0) => { const v = Math.max(0, Math.min(last, t * last)); const i = Math.min(last - 1, Math.floor(v)); const [a, b] = [at(i, s), at(i + 1, s)]; return [a[0] + (b[0] - a[0]) * (v - i), a[1] + (b[1] - a[1]) * (v - i)]; };
  const edge = q.map((_, i) => at(i, 1));
  return { on, edge, shape: f(join([...edge, ...q.map((_, i) => at(i, -1)).reverse()], [0, last, last + 1, 2 * last + 1])),
    /** Line along the way at a share s of the thickness. */
    line: (s, from, to, w, m = 9) => k(join(range(m + 1).map((j) => on(from + ((to - from) * j) / m, typeof s === 'function' ? s(j / m) : s))), w),
    /** Line across it, from edge to edge or part of the way, bowed by `bow` shares of the way. */
    across: (t, w, bow = 0.01, a = -1, b = 1) => k(join(range(6).map((j) => { const s = a + ((b - a) * j) / 5; return on(t + bow * (1 - s * s), s); })), w),
    /** A part of it: from one share of the way to another, over the whole thickness, the first border bowed. */
    part: (from, to, bow = 0) => f([join(range(9).map((j) => { const s = -1.1 + (2.2 * j) / 8; return on(from + bow * (1 - Math.min(1, s * s)), s); }), [0, 8]), join(range(12).map((j) => on(from + ((to - from) * (j + 1)) / 12, 1.12))), join(range(12).map((j) => on(to - ((to - from) * j) / 12, -1.12)))].join(' ')) };
};
/** A claw bone in one outline: the bent blade from its second point on, the heel where the sinew pulled, and the joint. */
const hooked = (one, from, heel, joint) => f(`${join(one.edge.slice(3), [one.edge.length - 4])} ${join(range(22).map((i) => one.on(1 - ((1 - from) * i) / 21, -1)), [0])} ${heel} ${joint}`);
/** Cracks along the grain: n of them between two shares of the way. */
const cracks = (one, n, from, to, w, seed = 0, wide = 0.75) => as('crack', ...range(n).map((i) => { const a = from + (to - from) * chance(i + seed); const s = (chance(i + seed + 40) * 2 - 1) * wide; const len = (0.08 + 0.2 * chance(i + seed + 80)) * (to - from); return one.line((t) => s + 0.035 * Math.sin(t * 4 + i), a, Math.min(to, a + len), w * (0.6 + 0.8 * chance(i + seed + 120)), 5); }));
/** Little teeth along a cutting edge. */
const serrated = (one, side, n, from, to, w) => shade(...range(n).map((i) => { const t = from + ((to - from) * i) / (n - 1); return k(join([one.on(t, side * 1.02), one.on(t + 0.002, side * 0.86)], [0, 1]), w); }));
/** Pores in the root of a shark's tooth, more of them towards the crown. */
const pores = (n, top, bottom, seed) => as('hollow3', ...range(n).map((i) => ell(num(-36 + 72 * chance(i + seed)), num(top + (bottom - top) * Math.sqrt(chance(i + seed + 200))), 0.26, 0.2))).map((q) => ({ ...q, kind: 'c' }));
const curve = (pts) => ['along', pts];

const fang = bent([[10, 0, 6, 6], [12.4, 14, 5.6, 5.6], [12.6, 30, 4.8, 4.8], [9.6, 48, 3.9, 3.9], [3, 66, 2.9, 2.9], [-6, 84, 1.8, 1.8], [-16, 100, 0.12, 0.12]]);
const sickle = bent([[0, 0, 7.4, 6], [8, -3.4, 7, 6.6], [18, -5.6, 6.2, 6], [28.6, -3.4, 5.2, 5], [37.6, 3, 4.1, 3.9], [43.6, 12, 2.9, 2.7], [46.6, 22, 1.6, 1.4], [47, 31, 0.14, 0.14]]);
const thumb = bent([[0, 0, 8.6, 6], [8, -4.4, 8.6, 7.4], [19, -7.6, 7.9, 7.3], [31, -6.8, 6.9, 6.3], [42, -1.6, 5.6, 5], [51, 7.4, 4, 3.6], [57, 18.6, 2.2, 2], [59.6, 30, 0.16, 0.16]]);
const scythe = bent([[0, 0, 3.2, 2.8], [7, -1.4, 3.4, 3.1], [17, -2.7, 3.1, 2.8], [28, -2.8, 2.5, 2.3], [38, -1.6, 1.9, 1.7], [46.4, 0.7, 1.1, 1], [52, 3, 0.07, 0.07]]);
const brow = bent([[0, 0, 12.4, 13.4], [14, -1, 12, 12.8], [33, -5, 10, 10.4], [53, -11.4, 7.7, 7.9], [73, -17.8, 5.3, 5.3], [89, -21.4, 2.9, 2.9], [100, -22.4, 0.3, 0.3]]);
const rexTooth = bent([[5, 0, 3.4, 3.4], [6.6, 6, 7, 7], [7.6, 20, 9.2, 9], [7.4, 38, 9.5, 9.4], [5.6, 55, 8.8, 8.8], [1.6, 71, 7.1, 7.3], [-4.4, 86, 4.5, 4.8], [-10, 96.6, 1.7, 1.8], [-12, 100, 0.2, 0.2]]);
const sabre = bent([[0, 0, 2.6, 2.6], [1.6, 7, 5.4, 5.4], [3, 22, 7.4, 7.4], [3, 38, 7.8, 7.8], [0.8, 54, 7.3, 7.3], [-4, 69, 6.2, 6.2], [-11, 83, 4.4, 4.4], [-19, 94, 2, 2], [-24, 100, 0.16, 0.16]]);
const whaleTooth = bent([[-1.6, 0, 8, 8], [-0.4, 5, 11.6, 11.6], [1.6, 20, 14.6, 14.6], [2.6, 39, 16, 16], [1.8, 58, 14.8, 14.8], [-1.4, 75, 11.2, 11.2], [-5.8, 89, 6.6, 6.6], [-9, 97, 3, 3], [-10.4, 100, 1, 1]]);
const arc = (r, degrees, tilt, thick, n = 9) => range(n).map((i) => { const t = i / (n - 1); const a = ((tilt - 90 - degrees / 2 + degrees * t) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a), thick(t), thick(t)]; });
const ivory = bent(arc(267, 75, 0, (t) => 8.6 * (1 - t ** 2.4) ** 0.72 + 0.4 * (1 - t) + 0.1));
const curled = bent(range(11).map((i) => { const t = i / 10; const a = ((-176 + 190 * t ** 0.92) * Math.PI) / 180; const r = 92 - 22 * t ** 2; const w = 8.4 * (1 - t ** 2.2) ** 0.75 + 0.12; return [r * Math.cos(a), r * Math.sin(a), w, w]; }));
/** Edges of a shark's tooth with fine serrations, from the shoulder to the tip. */
const saw = (pts, n, out) => { const q = smooth(pts, 30); return range(n + 1).flatMap((i) => { const p = q[Math.round((i / n) * (q.length - 1))]; const g = q[Math.min(q.length - 1, Math.round(((i + 0.5) / n) * (q.length - 1)))]; return i < n ? [`${num(p[0])},${num(p[1])}!`, `${num(g[0] + out)},${num(g[1])}!`] : [`${num(p[0])},${num(p[1])}!`]; }); };

export const remains = {
  // Gaboon viper: a hollow needle; venom leaves through the slit in front of its tip.
  fang: { at: { length: ['y', 0, 100] }, shapes: [fang.shape, soft('root', 10, 3, 9, 13, 0.75), brush('tint', [fang.on(0.18, 0.3).concat(1.6), fang.on(0.5, 0.3).concat(1.2), fang.on(0.8, 0.3).concat(0.7)], 0.4), as('crack', fang.line(0.5, 0.06, 0.7, 0.22)), as('hollow3', tube([[...fang.on(0.8, 0.5), 0.24], [...fang.on(0.86, 0.45), 0.42], [...fang.on(0.92, 0.35), 0.12]])), as('hollow3', ell(10, 0.7, 3.4, 0.9))] },
  // Shridhar Chillal's thumb with its nail, uncurled but still twisted.
  fingernail: { at: { length: ['x', 0, 198] }, shapes: (() => {
    const way = (x) => [x, 6.4 * Math.sin(x / 13.5) * (0.12 + (0.88 * x) / 198)]; const half = (x) => 0.6 + 1.2 * Math.abs(Math.cos(x / 18)); const pts = range(67).map((i) => { const x = i * 3; return [...way(x), half(x), half(x)]; });
    const nail = bent(pts, 1);
    return [as('thumb', f('-9,-4.6! -5,-4.4 -1.4,-3.6 1.6,-2.4 2.8,-0.4 2.4,1.4 0,2.6 -4,3.4 -9,3.8!')), shade(k('-6.6,-2.6 -6.2,-0.6 -6.8,1.6', 0.2), k('-5.6,-2.2 -5.4,-0.6 -5.8,1.2', 0.16)), patch('nailbed', f('-1.6,-2.6 1.4,-2 2.6,-0.4 2.2,1 -1.4,1.6 -2.2,-0.4')), nail.shape, ...range(13).map((i) => soft(i % 2 ? 'shade' : 'tint', ...way(8 + i * 15), 6, 2.4, 0.4)), as('crack', ...[-0.6, -0.1, 0.45].map((s, j) => k(join(range(40).map((i) => nail.on(0.01 + (i / 40) * 0.98, s + 0.1 * Math.sin(i + j)))), 0.12)))];
  })() },
  // Velociraptor: bone of the claw on its second toe, with the groove that held the horny sheath.
  'sickle-claw': { at: { length: curve([[-0.4, -8], ...sickle.edge.slice(3)]) }, shapes: [hooked(sickle, 0.3, '13,3.2 10.4,6.6 6.6,9.2 2.6,9.6 -0.4,7.8', '-1.8,4.4 -1.1,1 -1.7,-2.4 -2.2,-5.6 -0.4,-8'), soft('shade', -0.6, 0, 3, 7.4, 0.5), soft('tint', 5, 7.4, 3.4, 1.8, 0.35), sickle.line(-0.12, 0.1, 0.93, 0.7), brush('tint', [sickle.on(0.12, 0.55).concat(1.6), sickle.on(0.45, 0.55).concat(1.4), sickle.on(0.75, 0.5).concat(0.8)], 0.4), cracks(sickle, 9, 0.08, 0.8, 0.16, 3), ].flat(Infinity) },
  // Baryonyx: the great hook on its thumb.
  'thumb-claw': { at: { length: curve([[-0.6, -9.6], ...thumb.edge.slice(3)]) }, shapes: [hooked(thumb, 0.3, '17,4.6 13,8.8 8.4,11.6 3.4,11.8 -0.4,9.4', '-2,5.4 -1.3,1.4 -2,-2.8 -2.6,-6.6 -0.6,-9.6'), soft('shade', -0.4, 0, 3.6, 9, 0.5), soft('tint', 6.6, 9, 4, 2.2, 0.35), thumb.line(-0.1, 0.12, 0.93, 0.8), brush('tint', [thumb.on(0.12, 0.55).concat(2), thumb.on(0.45, 0.55).concat(1.8), thumb.on(0.75, 0.5).concat(1)], 0.35), cracks(thumb, 14, 0.06, 0.85, 0.2, 9), as('crack', thumb.across(0.36, 0.3, 0.02), thumb.across(0.62, 0.26, -0.015))].flat(Infinity) },
  // Therizinosaurus: long, narrow and almost straight.
  'scythe-claw': { at: { length: ['x', 0, 52] }, shapes: [hooked(scythe, 0.16, '6.6,2.6 5,3.8 3.2,4.6 1.4,4.4 0.3,3.2', '0,1.6 0.35,-0.2 0,-2 0.3,-3.2'), soft('shade', 0.8, 0, 1.6, 3.4, 0.5), scythe.line(-0.05, 0.07, 0.94, 0.42), brush('tint', [scythe.on(0.1, 0.55).concat(0.9), scythe.on(0.5, 0.55).concat(0.7), scythe.on(0.8, 0.5).concat(0.4)], 0.4), cracks(scythe, 16, 0.04, 0.9, 0.1, 21), as('crack', scythe.across(0.31, 0.16, 0.006), scythe.across(0.57, 0.16, -0.006), scythe.across(0.73, 0.13, 0.004))].flat(Infinity) },
  // Triceratops: bone core of a horn above the eye, furrowed by the vessels that fed its sheath.
  'brow-horn': { at: { length: ['x', 0, 100] }, shapes: [brow.shape, soft('shade', 2, 1, 9, 16, 0.35), ...range(15).map((i) => { const s = -0.86 + (1.72 * (i + 0.5)) / 15; const a = 0.02 + 0.3 * chance(i + 3); return brow.line((t) => s + 0.05 * Math.sin(t * 6 + i * 2), a, a + 0.3 + 0.34 * chance(i + 30), 0.22 + 0.3 * chance(i + 60), 7); }), brush('tint', [brow.on(0.1, 0.55).concat(4), brow.on(0.5, 0.55).concat(3), brow.on(0.85, 0.4).concat(1.4)], 0.35), as('crack', brow.across(0.29, 0.4, 0.02), brow.across(0.55, 0.34, -0.012)), patch('break', f(join(range(9).map((j) => { const [x, y] = brow.on(0, -1.1 + (2.2 * j) / 8); return [x + 2.2 + 1.6 * chance(j + 5), y]; }).concat([[-3, -16], [-3, 16]]), [0, 8, 9, 10])))].flat(Infinity) },
  // Tyrannosaurus: root as long as a hand and a half, crown with two saw edges.
  'trex-tooth': { at: { length: ['y', 0, 100] }, shapes: [rexTooth.shape, patch('enamel', rexTooth.part(0.53, 1, 0.03)), soft('shade', ...rexTooth.on(0.54), 11, 4, 0.35), brush('tint', [rexTooth.on(0.6, 0.3).concat(1.8), rexTooth.on(0.8, 0.3).concat(1.2), rexTooth.on(0.92, 0.2).concat(0.6)], 0.5), brush('tint', [rexTooth.on(0.14, 0.35).concat(2.6), rexTooth.on(0.5, 0.4).concat(2.4)], 0.3), cracks(rexTooth, 14, 0.04, 0.5, 0.22, 31), serrated(rexTooth, 1, 44, 0.57, 0.985, 0.24), serrated(rexTooth, -1, 44, 0.57, 0.985, 0.24)].flat(Infinity) },
  // Smilodon: a flat, bowed blade, a good third of it root.
  'sabre-tooth': { at: { length: ['y', 0, 100] }, shapes: [sabre.shape, patch('enamel', sabre.part(0.4, 1, 0.05)), soft('shade', ...sabre.on(0.4), 9, 5, 0.3), brush('tint', [sabre.on(0.46, 0.35).concat(1.8), sabre.on(0.7, 0.35).concat(1.5), sabre.on(0.9, 0.3).concat(0.7)], 0.55), soft('stain', ...sabre.on(0.62, -0.4), 5, 12, 0.35), cracks(sabre, 9, 0.03, 0.38, 0.22, 47), cracks(sabre, 6, 0.44, 0.92, 0.14, 52), serrated(sabre, -1, 30, 0.45, 0.97, 0.16)].flat(Infinity) },
  // Livyatan: a peg as thick as a leg, its tip worn by other teeth.
  'whale-tooth': { at: { length: ['y', 0, 100] }, shapes: [whaleTooth.shape, patch('enamel', whaleTooth.part(0.66, 1, 0.02)), soft('shade', ...whaleTooth.on(0.67), 16, 5, 0.3), brush('tint', [whaleTooth.on(0.08, 0.4).concat(4), whaleTooth.on(0.5, 0.42).concat(4.4), whaleTooth.on(0.86, 0.3).concat(2)], 0.35), ...range(9).map((i) => brush('stain', [whaleTooth.on(0.06 + 0.1 * chance(i), -0.85 + i * 0.21).concat(0.8), whaleTooth.on(0.6 - 0.2 * chance(i + 9), -0.85 + i * 0.21).concat(1.1)], 0.3)), ...[0.2, 0.37, 0.52].map((t, i) => brush('shade', range(6).map((j) => whaleTooth.on(t + 0.012 * (1 - ((j - 2.5) / 2.5) ** 2), -0.95 + 0.38 * j).concat(1.2)), 0.16 + 0.03 * i)), cracks(whaleTooth, 18, 0.02, 0.62, 0.26, 61, 0.86), as('crack', whaleTooth.across(0.44, 0.3, 0.01, -1, 0.3)), soft('tint', ...whaleTooth.on(0.985, 0.2), 2.4, 3, 0.7)].flat(Infinity) },
  // Great white: broad triangle of the upper jaw, sawn on both sides, on a root with two shallow lobes.
  'shark-tooth': { m: ['y', 0, 1], shapes: (() => {
    const [left, right] = [saw([[-41, 27], [-33, 40], [-22.6, 60], [-10.4, 82], [0.6, 99.6]], 40, -0.9), saw([[42.6, 27], [34.6, 41], [25, 61], [13, 83], [1.4, 100]], 40, 0.9)];
    const foot = '42.6,27! 27,24.6 12,28.4 0,31 -12,28.4 -26,24.6 -41,27!';
    return [f('-41,28! -42.4,20 -38,9 -30,1.4 -21,0 -12,5 -3,10.6 5,10.4 13,4.8 22,0.4 31,2 39,9.6 44,20 42.6,28! 20,36 0,38 -20,36'), pores(40, 2, 24, 5), as('enamel', f(`${[...left, ...right.reverse()].join(' ')} ${foot}`)), k(foot, 0.7), soft('shade', 0, 31, 34, 5, 0.35), as('crack', ...[-22, -9, 6, 19].map((x, i) => k(`${x},${36 + 2 * chance(i)} ${num(x * 0.8)},48 ${num(x * 0.56 + 0.4)},${60 + 8 * chance(i + 5)}`, 0.18))), as('hollow3', ell(1, 18.6, 1.1, 0.8), ell(-15, 13, 0.6, 0.5), ell(19, 14, 0.7, 0.5)), soft('tint', -9, 56, 9, 24, 0.45)].flat(Infinity);
  })() },
  // Megalodon: thicker root in the shape of a V and a dark band above it; measured along the slanted edge.
  'megalodon-tooth': { at: { length: curve([[-43, 9], [-20.4, 57], [0.6, 100]]) }, shapes: (() => {
    const [left, right] = [saw([[-39.6, 27], [-31, 42], [-20.4, 63], [-9, 84], [0.4, 99.6]], 52, -0.6), saw([[41, 27], [32.6, 42.6], [22.6, 63.6], [11, 84.6], [1, 100]], 52, 0.6)];
    const [low, high] = ['38.4,33! 24,42 10,49.6 1,52.4 -8,49.6 -22,42 -37,33!', '-39.6,27! -22,33.4 -8,41 1,44 10,41 24,33.4 41,27!'];
    return [f('-39.6,30! -44.6,20 -44.6,9 -38,1.4 -29,0 -20,6 -10,14.6 0,18.6 10,14.8 20,6.2 29.6,0.4 39,2 45.6,9.6 46,20 41,30! 24,46 1,56 -22,46'), pores(70, 2, 34, 45), as('enamel', f([...left, ...right.reverse()].join(' ').split(' ').filter((q) => +q.split(',')[1].replace('!', '') > 33).join(' ') + ' ' + low)), as('band3', f(`${high} ${low}`)), k(high, 0.7), k(low, 0.4), soft('shade', 0, 36, 30, 7, 0.3), soft('stain', 9, 68, 14, 18, 0.45), soft('tint', -9, 66, 8, 22, 0.4), as('crack', ...range(9).map((i) => { const x = -22 + i * 5.4; return k(`${num(x)},${num(55 - Math.abs(x) * 0.42)} ${num(x * 0.84)},${num(64 + 5 * chance(i))} ${num(x * 0.6)},${num(74 + 8 * chance(i + 9))}`, 0.2); })), as('hollow3', ell(1, 30, 1.2, 0.9))].flat(Infinity);
  })() },
  // African elephant: the part that sat in the skull is rough and hollow, the rest polished by use.
  tusk: { at: { length: curve(ivory.edge) }, shapes: [ivory.shape, patch('root', ivory.part(-0.02, 0.2, 0)), soft('root', ...ivory.on(0.21), 20, 14, 0.7), brush('tint', [ivory.on(0.24, 0.4).concat(3), ivory.on(0.6, 0.4).concat(2.6), ivory.on(0.92, 0.3).concat(1)], 0.5), cracks(ivory, 14, 0.2, 0.8, 0.5, 91), cracks(ivory, 12, 0.0, 0.18, 0.8, 99, 0.9), patch('hollow3', ivory.part(-0.02, 0.006, 0))].flat(Infinity) },
  // Woolly mammoth: a spiral from permafrost, stained by minerals and split along the grain.
  'mammoth-tusk': { at: { length: curve(curled.edge) }, shapes: [curled.shape, patch('root', curled.part(-0.02, 0.16, 0)), soft('root', ...curled.on(0.18), 12, 14, 0.7), ...range(9).map((i) => soft(i % 3 ? 'stain' : 'stain2', ...curled.on(0.16 + i * 0.09, chance(i) - 0.5), 9 + 6 * chance(i + 4), 6 + 3 * chance(i + 8), 0.45)), brush('tint', [curled.on(0.2, 0.45).concat(2.6), curled.on(0.5, 0.45).concat(2.4), curled.on(0.75, 0.4).concat(1.8), curled.on(0.94, 0.3).concat(0.8)], 0.5), cracks(curled, 34, 0.02, 0.9, 0.5, 111, 0.85), patch('hollow3', curled.part(-0.02, 0.008, 0))].flat(Infinity) },
  // Patagotitan: a straight, flat column, without the long neck of a human thigh bone.
  'titan-femur': { at: { length: ['y', 0, 100] }, shapes: [
    f('-14.6,3.4 -9,0 -2,0.8 5,3.2 11,4.4 14.6,8 15,14 13.6,22 11.4,31 9.2,41 8.4,52 8.8,64 10.4,75 13.4,85 14.8,92 12.4,98 7.4,100 2.6,98.4 0.4,95.6 -2.6,98.6 -8,100 -13,97.8 -14.8,91.4 -13,83.6 -9.8,74 -8.4,62 -8.4,52 -9.4,44 -10,35 -10,25 -12,17 -15.6,10'),
    ...near(f('-14.8,4 -9,0.4 -3,2 -1.6,7 -5,12 -11,12.4 -15.6,9'), 0.4), soft('shade', -3, 12, 9, 5, 0.4), soft('shade', 0.6, 92, 4, 9, 0.5), k('0.4,95.4 0.8,90 0.2,85', 0.5), brush('tint', [[4, 12, 3], [3, 30, 3], [2.6, 55, 2.6], [5, 80, 3]], 0.35), brush('shade', [[-8, 36, 2], [-6.6, 46, 2.2], [-6.8, 56, 1.6]], 0.45),
    cracks(bent([[0, 8, 9, 9], [0, 50, 7, 7], [0, 90, 10, 10]], 7), 26, 0, 1, 0.24, 131, 0.9), as('crack', k('-9.8,33 -4,34.6 2,33 11,34', 0.34), k('-8.6,60 -2,58.4 4,60.4 8.8,59.4', 0.3)), soft('stain', 6, 24, 6, 9, 0.35), soft('stain', -5, 72, 5, 10, 0.35),
  ].flat(Infinity) },
};
