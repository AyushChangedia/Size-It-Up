// Spiders, scorpions and millipedes from above. Scorpions and millipedes lie along x, head to the right; spiders sit upright, head up.
import { as, brush, chance, dot, ell, f, k, l, near, patch, range, soft, tube } from './pen.mjs';
import { shade } from './upright.mjs';
import { sides } from './insects.mjs';
import { moved, num, place } from './saurians.mjs';

const wings = (...list) => list.flat(3).flatMap((one) => [one, { ...one, segs: one.segs.map(([c, ...n]) => [c, ...n.map((v, i) => (i % 2 ? v : -v))]) }]);
/** Leg of a spider through its joints [x, y]: thigh, knee, shin and foot get thinner by and by; dark rings [stretch, place, length, strength]; hairs [how many, length, thickness]. */
const shanks = (w, pts, { rings = [], hairs: [n = 0, long = w * 0.8, thin = w * 0.09] = [] } = {}) => {
  const last = pts.length - 1; const r = (i) => w * (1 - (0.74 * i) / last);
  const at = (i, t) => pts[i].map((v, j) => v + (pts[i + 1][j] - v) * t);
  const reach = range(last).map((i) => Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])); const all = reach.reduce((a, b) => a + b, 0);
  const hair = (j) => {
    let d = ((j + chance(j + 5)) / n) * all; let i = 0; while (i < last - 1 && d > reach[i]) d -= reach[i++];
    const t = d / reach[i]; const [x, y] = at(i, t); const [u, v] = [0, 1].map((q) => (pts[i + 1][q] - pts[i][q]) / reach[i]); const side = (j % 2 ? 1 : -1) * r(i + t); const far = side * (1 + (long * (0.55 + 0.6 * chance(j + 90))) / r(i + t)); const on = long * (0.4 + 0.5 * chance(j + 40));
    return l(`${num(x + side * 0.7 * v)},${num(y - side * 0.7 * u)}! ${num(x + far * v + u * on)},${num(y - far * u + v * on)}!`, thin);
  };
  return [near([tube(pts.map(([x, y], i) => [x, y, r(i)])), dot(...pts.at(-1), r(last), false), ...pts.slice(1, -1).map(([x, y], i) => dot(x, y, r(i + 1) * 1.08, false))], 0.24 * w),
    rings.map(([i, t, d, a = 0.65]) => { const z = Math.max(reach[i] * d * 0.5, r(i) * 1.15); return [0.1, 0.9].map((q) => soft('band4', ...at(i, t + d * q), z, z, a)); }),
    as('bristle3', range(n).map(hair))].flat(3);
};

/**
 * Scorpion with its tail stretched out: sting at x = 0, front of the head shield at x = 100. tail: where it starts; w: half the width of
 * the body, t: of the tail; chela: [length, width] of the pincers; arm: how far they are held out.
 */
const scorpion = ({ tail: T, w, t, chela: [len, wide], arm = 1, legs = 1.5, eye = 0.9, side = 0 }) => {
  const P = T + (100 - T) * 0.62; const joints = [0, 0.27, 0.49, 0.68, 0.85, 1].map((q) => 10 + (T - 10) * q);
  const seg = range(5).map((i) => { const [a, b] = [joints[i], joints[i + 1]]; const h = t * (0.9 + 0.06 * i); return [...near(f(`${num(a - 0.4)},${num(-h * 0.66)} ${num(a + 1)},${num(-h)} ${num(b - 1.4)},${num(-h * 1.02)} ${num(b + 0.5)},${num(-h * 0.7)} ${num(b + 0.5)},${num(h * 0.7)} ${num(b - 1.4)},${num(h * 1.02)} ${num(a + 1)},${num(h)} ${num(a - 0.4)},${num(h * 0.66)}`), 0.4), shade(...[-0.5, 0.5].map((s) => k(`${num(a + 1)},${num(s * h)} ${num((a + b) / 2)},${num(s * h * 1.1)} ${num(b - 1)},${num(s * h)}`, 0.22))), soft('tint', (a + b) / 2, -h * 0.1, (b - a) * 0.36, h * 0.3, 0.35)]; });
  const span = (P - T) / 7; const W = (i) => w * [0.66, 0.84, 0.96, 1, 1, 0.98, 0.94, 0.9][i];
  const claw = (() => { const q = place(100 + 20 * arm, -17 * arm - w * 0.4, len, 8); const v = wide / len; const go = (pts) => moved((a, b) => q(a, b * v), pts);
    return [as('claw4', ...near(f(go('0.42,0.2 0.52,0.44 0.7,0.42 0.88,0.26 0.99,0.06! 0.86,0.14 0.68,0.18 0.54,0.12')), 0.4), ...near(f(go('0,-0.16 0.07,-0.36 0.22,-0.52 0.4,-0.5 0.56,-0.36 0.76,-0.24 0.92,-0.1 1,0.03! 0.84,0 0.66,0 0.53,0.06! 0.5,0.28 0.38,0.46 0.2,0.46 0.05,0.24')), 0.4)), shade(k(go('0.1,-0.24 0.3,-0.3 0.5,-0.22 0.7,-0.13'), 0.24), k(go('0.12,0.12 0.28,0.16 0.42,0.12'), 0.2)), soft('tint', ...q(0.26, -0.06 * v), len * 0.16, wide * 0.14, 0.4)]; })();
  const [ax, ay] = [100 + 20 * arm, -17 * arm - w * 0.4]; const limb = (a, b, r0, r1) => near([tube([[...a, r0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (r0 + r1) * 0.56], [...b, r1]]), dot(...b, r1 * 1.05, false)], 0.4);
  const foot = (x, pts) => shanks(legs, [[x, -w * 0.7], ...pts], { rings: [] });
  return { at: { body: ['x', 0, 100] }, shapes: [
    sides(foot(P + 1, [[P - 7, -w - 11], [P - 20, -w - 17], [P - 30, -w - 27]]), foot(P + 5, [[P + 1, -w - 13], [P - 7, -w - 22], [P - 13, -w - 33]]), foot(P + 9, [[P + 10, -w - 12], [P + 7, -w - 22], [P + 5, -w - 32]]), foot(P + 13, [[P + 19, -w - 8], [P + 21, -w - 17], [P + 24, -w - 25]])),
    sides(limb([97, -w * 0.5], [100 + 6 * arm, -11 * arm - w * 0.5], 1.7, 2), limb([100 + 6 * arm, -11 * arm - w * 0.5], [ax + 1, ay], 2.1, Math.min(3, wide * 0.26)), claw),
    f(`0,${num(-t * 0.1)}! 2,${num(t * 0.42)} 4.4,${num(t * 0.38)} 6,${num(t * 0.9)} 9,${num(t * 0.86)} 10.6,${num(t * 0.4)} 10.6,${num(-t * 0.4)} 9,${num(-t * 0.9)} 6,${num(-t * 0.96)} 3.6,${num(-t * 0.42)}`), patch('sting', f(`-1,${-t} 3.4,${-t} 4.6,0 3.4,${t} -1,${t}`)), soft('tint', 7.4, -t * 0.3, 1.8, t * 0.3, 0.5), seg,
    range(7).map((i) => { const [a, b] = [T - 0.6 + i * span, T + 0.9 + (i + 1) * span]; const [p, q] = [i ? W(i) : t * 1.5, W(i + 1)]; return [...near(f(`${num(a)},${num(-p * 0.94)} ${num(a + 1)},${num(-p * (i ? 1 : 1.25))} ${num(b - 0.8)},${num(-q)} ${num(b)},${num(-q * 0.8)} ${num(b + 0.5)},0 ${num(b)},${num(q * 0.8)} ${num(b - 0.8)},${num(q)} ${num(a + 1)},${num(p * (i ? 1 : 1.25))} ${num(a)},${num(p * 0.94)} ${num(a + 0.5)},0`), 0.4), ...(side ? [soft('stripe5', (a + b) / 2, 0, span * 0.8, p * 0.24, 0.75), soft('stripe5', (a + b) / 2, -p * 0.62, span * 0.8, p * 0.2, 0.7), soft('stripe5', (a + b) / 2, p * 0.62, span * 0.8, p * 0.2, 0.7)] : [])]; }),
    ...near(f(`${num(P - 0.6)},${num(-w * 0.9)} ${num(P + 5)},${num(-w * 0.94)} 94,${num(-w * 0.76)} 99.4,${num(-w * 0.56)} 100,${num(-w * 0.34)} 98.8,0 100,${num(w * 0.34)} 99.4,${num(w * 0.56)} 94,${num(w * 0.76)} ${num(P + 5)},${num(w * 0.94)} ${num(P - 0.6)},${num(w * 0.9)} ${num(P)},0`), 0.4),
    shade(k(`${num(P + 2)},0 ${num(P + 8)},0`, 0.4), ...sides(k(`98.6,${num(-w * 0.2)} 92,${num(-w * 0.34)} ${num(P + 9)},${num(-w * 0.3)} ${num(P + 3)},${num(-w * 0.6)}`, 0.34))), brush('tint', [[T + 3, -w * 0.3, 1.2], [P - 3, -w * 0.4, 1.8], [96, -w * 0.3, 1.2]], 0.3), as('dark', ...sides(dot(P + 11, -0.9 * eye, 0.72 * eye, false)), ...sides(dot(97.6, -w * 0.5, 0.42 * eye, false), dot(96.6, -w * 0.58, 0.36 * eye, false))), as('gleam', ...sides(dot(P + 11.2, -1.1 * eye, 0.2 * eye, false))),
    shade(...range(26).map((i) => k(`${num(T + 1 + (99 - T) * chance(i))},${num((chance(i + 40) * 1.5 - 0.75) * w)} ${num(T + 1.3 + (99 - T) * chance(i))},${num((chance(i + 40) * 1.5 - 0.75) * w)}`, 0.24))),
  ].flat(Infinity) };
};

export const crawlers = {
  // Giant huntsman: flat, legs turned to the sides like a crab's; the widest pair reaches 50 to each side.
  huntsman: { sym: true, at: { legspan: ['x', -50, 50] }, shapes: [
    ...wings(...[[1.25, [[3, 5.4], [15, 14], [25, 24.6], [31, 35], [33.4, 41]]], [1.3, [[3.2, 3.4], [18.6, 5], [32, 12.4], [40.4, 23], [43, 29.4]]], [1.35, [[3, -1.4], [19.6, -17], [31, -31], [35.6, -42.6], [35, -48.6]]], [1.4, [[3.4, 0.8], [22, -8.6], [37.4, -17], [47, -27.6], [49.6, -34]]]].map(([w, pts]) => shanks(w, pts, { hairs: [34, 1.3, 0.1], rings: [[0, 0.8, 0.2], [1, 0.06, 0.16], [1, 0.5, 0.14, 0.45], [1, 0.86, 0.14], [2, 0.4, 0.2, 0.45]] }))),
    ...wings(shanks(0.8, [[1.8, -3.8], [4.6, -8], [4.8, -12.4]], { hairs: [10, 0.8, 0.08] })), ...near(f('0,4.6 3,5 5,8.4 5.2,12.6 3.6,16.8 1.2,18.6 0,18.8 -1.2,18.6 -3.6,16.8 -5.2,12.6 -5,8.4 -3,5'), 0.4),
    soft('tint', 0, 9, 2, 3.4, 0.4), as('band4', ...wings(ell(1.7, 8, 0.4, 0.6), ell(2, 10.6, 0.4, 0.6))).map((q) => ({ ...q, kind: 'c' })), soft('band4', 0, 15.4, 2.6, 2.4, 0.5), ...range(4).map((i) => shade(k(`${-3.4 + i * 0.4},${11.4 + i * 1.6} 0,${12.4 + i * 1.6} ${3.4 - i * 0.4},${11.4 + i * 1.6}`, 0.18))), ...wings(l('0.7,18.4 1,20.2', 0.6)),
    ...near(f('0,-4.4 2.4,-4.1 4.6,-2 5.2,1.2 4,4.2 1.6,5.4 0,5.6 -1.6,5.4 -4,4.2 -5.2,1.2 -4.6,-2 -2.4,-4.1'), 0.4), soft('band4', 0, 1.6, 3.4, 2.6, 0.45), shade(k('0,4.6 0,2.4', 0.3), ...wings(k('0.4,1.8 2.6,0', 0.16), k('0.4,2.4 3.4,2.4', 0.16), k('0.4,3 2.6,4.6', 0.16))), ...wings(as('jaw3', ...near(f('0.2,-3.8 2.2,-3.8 2.4,-6 1.4,-7 0.2,-6.4'), 0.24))), as('dark', ...wings(dot(0.6, -3.5, 0.34, false), dot(1.7, -3.3, 0.34, false), dot(0.7, -2.5, 0.3, false), dot(2.2, -2.3, 0.34, false))),
  ].flat(Infinity) },
  // Black widow as she hangs in her web, belly up: a black globe with a red hourglass. Head and body are 100 long.
  widow: { sym: true, at: { body: ['y', -33, 67] }, shapes: [
    ...wings(...[[3.4, [[9, -14], [34, -58], [40, -96], [28, -132], [23, -146]]], [2.9, [[11, -9], [48, -34], [68, -62], [78, -94], [80, -104]]], [2.5, [[11, -4], [40, 6], [56, 24], [64, 46], [65, 54]]], [3.2, [[9, 1], [46, 28], [62, 66], [60, 108], [57, 122]]]].map(([w, pts]) => shanks(w, pts, { hairs: [30, 2, 0.24] }))),
    ...wings(shanks(2, [[5, -26], [12, -38], [9, -48]])), ...near(f('0,-33 7,-31 12.4,-23 13.4,-12 9.4,-2 4,3 0,4 -4,3 -9.4,-2 -13.4,-12 -12.4,-23 -7,-31'), 0.9), soft('tint', -4, -24, 4, 5, 0.5), as('jaw3', ...wings(...near(f('0.4,-32 5.6,-31 6,-37 3.4,-41 0.8,-38'), 0.6))), shade(k('0,-22 8,-14 6,-4 0,1 -6,-4 -8,-14 0,-22', 0.6), ...wings(k('8,-18 13,-20', 0.6), k('9,-12 14,-12', 0.6), k('8,-6 12,-4', 0.6))),
    ...near(f('0,2 8,3 21,10 29.4,23 30.6,38 25,53 14,63.6 4,67 0,67 -4,67 -14,63.6 -25,53 -30.6,38 -29.4,23 -21,10 -8,3'), 1), soft('tint', -13, 24, 9, 12, 0.75), soft('gleam', -15, 19, 4, 6, 0.6), soft('tint', 17, 46, 7, 12, 0.3),
    patch('hourglass', f('-7.6,24! 0,26 7.6,24! 5.4,31 1.8,36.4 5.6,42 7.8,49.4! 0,47.6 -7.8,49.4! -5.6,42 -1.8,36.4 -5.4,31')), shade(k('-9,12 0,14.4 9,12', 0.7)), ...near([ell(0, 61, 3.4, 3), ...wings(ell(2.6, 64.6, 1.6, 2.4))], 0.6),
  ].flat(Infinity) },
  // Goliath birdeater: as heavy as a puppy, thick legs, long rusty hairs; the widest pair of legs reaches 50 to each side.
  tarantula: { sym: true, at: { legspan: ['x', -50, 50] }, shapes: [
    ...wings(...[[3.5, [[4, 5], [18, 20], [25, 32], [31, 42.6], [33, 47]]], [3.4, [[5, 2.4], [24, 4], [36, 9.6], [44.6, 17], [46.4, 20]]], [3.5, [[5, -4], [24, -15.6], [36, -20], [46, -28], [48.9, -31]]], [3.7, [[4, -8], [16.4, -28], [23, -40], [30, -50], [32.4, -54.6]]]].map(([w, pts]) => shanks(w, pts, { hairs: [190, 1.9, 0.13], rings: [[0, 0.86, 0.1, 0.5], [1, 0.02, 0.1, 0.5], [1, 0.9, 0.1, 0.5], [2, 0.02, 0.1, 0.5]] }))),
    ...wings(shanks(2.5, [[2.6, -15], [8.4, -24], [9.6, -31], [8.6, -36]], { hairs: [60, 1.5, 0.12] })), ...wings(as('jaw3', near([f('0.3,-16 4.6,-16.6 6,-22 5,-27 2.6,-28.6 0.6,-26.6')], 0.6)), as('bristle3', range(22).map((i) => l(`${num(0.7 + i * 0.24)},${num(-27 + Math.abs(i - 8) * 0.24)}! ${num(0.5 + i * 0.3)},${num(-29.4 + Math.abs(i - 8) * 0.3 - chance(i))}!`, 0.13)))),
    as('bristle3', range(230).map((i) => { const a = ((i + chance(i)) / 230) * 6.2832; const [x, y] = [11.6 * Math.cos(a), 20.6 + 14.6 * Math.sin(a)]; const q = 1.8 + 2.2 * chance(i + 7); return l(`${num(x)},${num(y)}! ${num(x + q * Math.cos(a + 0.3 * chance(i + 60)) * 0.8)},${num(y + q * (Math.sin(a) * 0.8 + 0.34))}!`, 0.13); })),
    ...near(f('0,4 5,5 10,9.4 12.6,16 13,23 10.6,30.6 5.4,35.2 0,36.4 -5.4,35.2 -10.6,30.6 -13,23 -12.6,16 -10,9.4 -5,5'), 0.7), soft('band4', 0, 22, 7, 11, 0.4), as('bristle3', range(260).map((i) => { const a = chance(i) * 6.2832; const q = Math.sqrt(chance(i + 300)); const [x, y] = [11 * q * Math.cos(a), 20 + 14.6 * q * Math.sin(a)]; return { ...k(`${num(x)},${num(y)} ${num(x + 1.2 * Math.cos(a) * q)},${num(y + 1.6 + 1.6 * chance(i + 9))}`, 0.13), groove: false }; })),
    ...wings(l('1,36 1.8,39.4', 1.2)), ...near(f('0,-17.6 5,-17 9,-13.4 10.8,-7 10,0 6.4,5.2 0,6.8 -6.4,5.2 -10,0 -10.8,-7 -9,-13.4 -5,-17'), 0.7), shade(k('0,-2 0,1.6', 1), ...wings(k('1,-3.4 6.6,-10', 0.4), k('1.6,-2.4 9,-4.6', 0.4), k('1.6,-0.8 8.6,1', 0.4), k('1,0.6 5,4.2', 0.4))), soft('tint', -4, -10, 4, 4, 0.45), ...near(ell(0, -14.6, 2.6, 1.5), 0.3), as('dark', ...wings(dot(0.9, -14.9, 0.5, false), dot(2, -14.4, 0.36, false))), as('gleam', ...wings(dot(0.75, -15.1, 0.16, false))),
  ].flat(Infinity) },
  // Emperor scorpion: broad and black with huge rough pincers.
  'emperor-scorpion': scorpion({ tail: 47, w: 9.6, t: 2.9, chela: [33, 15.4], arm: 0.9, legs: 1.7 }),
  // Deathstalker: slim pincers, a long tail that does the work, dark stripes along the back.
  deathstalker: scorpion({ tail: 55, w: 6.6, t: 2.4, chela: [21, 4.8], arm: 0.86, legs: 1.15, eye: 0.8, side: 1 }),
  // Pulmonoscorpius: a broad body, long slender pincers and large eyes at the corners of the head.
  pulmonoscorpius: (() => { const one = scorpion({ tail: 46, w: 9, t: 3.4, chela: [24, 7], arm: 0.86, legs: 1.6, eye: 0.8 }); return { ...one, shapes: [...one.shapes, as('dark', ...sides(ell(96.4, -5.4, 1.5, 1)))].flat(Infinity) }; })(),
  // Giant centipede: 21 plates and 21 pairs of legs, the last pair trailing behind like a second pair of feelers.
  'giant-centipede': { at: { body: ['x', 0, 100] }, shapes: (() => {
    const n = 21; const from = (i) => 2 + i * 4.36; const half = (i) => 4.7 * [0.72, 0.8, 0.88, 0.94][i] || 4.7 * Math.min(1, 1.14 - (i - 14) * 0.05);
    return [sides(range(n - 1).map((i) => { const x = from(i + 1) + 2; const h = half(i + 1); const lean = -2.6 + Math.sin(i * 0.9) * 2.4; return as('leg5', near([tube([[x, -h * 0.8, 0.92], [x + 0.8, -h - 3.2, 0.8], [x + lean * 0.5, -h - 6.6, 0.56], [x + lean, -h - 9.6, 0.16]])], 0.26)); }), as('leg5', near([tube([[4, -2.2, 1.15], [-6, -5.4, 1.1], [-14, -7, 0.8], [-22, -6.6, 0.24]])], 0.3)), as('leg5', near([tube([[97.6, -1.9, 0.8], [104, -6, 0.66], [112, -8.4, 0.5], [121, -8, 0.24]])], 0.3)), as('jaw3', near([f('95.4,-3.6 98,-4 100.4,-2.6 101,-0.6! 99.6,-1.6 97.4,-1.6')], 0.26))),
      as('head5', near([f('93.2,-3.2 95.4,-3.9 98.4,-3.3 100,-1.4 100,1.4 98.4,3.3 95.4,3.9 93.2,3.2 92.6,0')], 0.34)), as('dark', sides(dot(98.3, -2.4, 0.42, false), dot(97.3, -2.9, 0.38, false))), shade(k('100,0 97,0', 0.24)),
      range(n).map((i) => { const [a, b, h] = [from(i) - 0.5, from(i + 1) + 0.3, half(i)]; const g = half(Math.min(n - 1, i + 1)); return [near([f(`${num(a + 0.6)},${num(-h * 0.92)} ${num(b - 0.9)},${num(-g)} ${num(b)},${num(-g * 0.72)} ${num(b + 0.24)},0 ${num(b)},${num(g * 0.72)} ${num(b - 0.9)},${num(g)} ${num(a + 0.6)},${num(h * 0.92)} ${num(a)},${num(h * 0.6)} ${num(a + 0.3)},0 ${num(a)},${num(-h * 0.6)}`)], 0.34), shade(...sides(k(`${num(a + 0.8)},${num(-h * 0.34)} ${num(b - 0.4)},${num(-g * 0.34)}`, 0.2))), soft('rim5', b - 0.5, 0, 0.9, g * 0.9, 0.55)]; })];
  })().flat(Infinity) },
  // House centipede: fifteen pairs of banded legs, each pair longer than the one before it.
  'house-centipede': { at: { body: ['x', 0, 100] }, shapes: (() => {
    const rung = (i) => {
      const [x, turn, long] = [91 - i * 6, ((58 + i * 8 + 7 * Math.sin(i * 2.3)) * Math.PI) / 180, i === 14 ? 132 : 40 + i * 3.4]; const go = (d, a) => [x + long * d * Math.cos(turn + a), -4.6 - long * d * Math.sin(turn + a)];
      return shanks(i === 14 ? 1 : 1.15, i === 14 ? [[5, -2.4], [-16, -10], [-58, -15], [-122, -13]] : [[x, -4.4], go(0.3, -0.2), go(0.62, 0.02), go(1, 0.24)], { rings: [[0, 0.3, 0.24, 0.8], [0, 0.84, 0.2, 0.8], [1, 0.3, 0.2, 0.8], [1, 0.84, 0.2, 0.8], [2, 0.3, 0.12, 0.7]] });
    };
    return [sides(range(15).map(rung)), sides(shanks(0.7, [[97, -2], [116, -12], [146, -20], [184, -18]])), near([f('0,-2 2,-4.4 12,-6 40,-7 70,-7 90,-6.4 92,0 90,6.4 70,7 40,7 12,6 2,4.4 0,2')], 0.5),
      range(8).map((i) => { const a = 3 + i * 11; const b = a + 11.8; return [near([f(`${num(a)},${num(-5.4 - Math.min(i, 3) * 0.4)} ${num(b - 1.4)},${num(-5.8 - Math.min(i, 3) * 0.4)} ${num(b)},-3 ${num(b - 0.8)},0 ${num(b)},3 ${num(b - 1.4)},${num(5.8 + Math.min(i, 3) * 0.4)} ${num(a)},${num(5.4 + Math.min(i, 3) * 0.4)} ${num(a + 0.4)},0`)], 0.4), brush('band4', [[a + 1.5, 0, 1.1], [b - 1.6, 0, 1.1]], 0.5), sides(brush('band4', [[a + 1.5, -4.5, 0.9], [b - 1.6, -4.7, 0.9]], 0.5))]; }),
      near([f('90,-5 94,-6 98.4,-4.4 100,-1.6 100,1.6 98.4,4.4 94,6 90,5 89.4,0')], 0.5), as('dark', sides(ell(96.4, -4, 1.5, 1.2))), as('gleam', sides(dot(96.8, -4.4, 0.34, false))), shade(k('99.6,0 92,0', 0.3))];
  })().flat(Infinity) },
  // Giant African millipede from the side: a shiny tube of rings; its legs move in waves.
  'giant-millipede': { at: { body: ['x', 0, 100] }, shapes: (() => {
    const n = 54; const r = (x) => (x < 7 ? 1.1 + 2.1 * Math.sqrt(x / 7) : x > 90 ? 3.2 - 0.05 * (x - 90) : 3.2); const y = (x) => 0.5 * Math.sin(x / 13);
    return [as('leg5', range(104).map((i) => { const x = 6.5 + i * 0.84; const s = Math.sin(i * 0.62); const foot = 2.6 - 0.7 * Math.max(0, Math.cos(i * 0.62)); return l(`${num(x)},${num(y(x) + r(x) * 0.7)} ${num(x + 0.5 * s + 0.3)},${num(y(x) + r(x) + foot * 0.5)} ${num(x + 1.3 * s)},${num(y(x) + r(x) + foot)}`, 0.34); })),
      as('leg5', near([tube([[97.4, 1.4, 0.44], [100.6, 2.6, 0.5], [102.6, 4.4, 0.56], [103, 5.2, 0.4]])], 0.3)), near([ell(98.2, 0.9, 1.8, 2.5)], 0.4), as('dark', ell(98.7, 0, 0.5, 0.7)), tube([[0, y(0) - 0.4, 0.4], ...range(33).map((i) => [1 + i * 3, y(1 + i * 3), r(1 + i * 3)])]), near([f('94.6,-3.1 97.4,-2.9 98.8,-1.6 98.6,0.4 97.2,2.2 94.6,3.3 95.4,0')], 0.4),
      range(n).map((i) => { const x = 3 + i * 1.7; const h = r(x); return [k(`${num(x + 0.3)},${num(y(x) - h)} ${num(x - 0.34)},${num(y(x))} ${num(x + 0.3)},${num(y(x) + h)}`, 0.24)]; }), as('rim5', range(n).map((i) => { const x = 3.6 + i * 1.7; const h = r(x); return { ...k(`${num(x + 0.3)},${num(y(x) - h * 0.9)} ${num(x - 0.3)},${num(y(x))} ${num(x + 0.3)},${num(y(x) + h * 0.9)}`, 0.36), groove: false }; })), shade(range(n).map((i) => dot(3.9 + i * 1.7, y(3.9 + i * 1.7) + 0.7, 0.13, false)).map((q) => ({ ...q, kind: 'c' })))];
  })().flat(Infinity) },
  // Eumillipes persephone: a blind thread with 1,306 legs, a hundred times as long as it is thick.
  'thread-millipede': { at: { body: ['x', 0, 100] }, shapes: (() => {
    const y = (x) => 0.9 * Math.sin(x / 7.4); const r = (x) => (x < 2 ? 0.26 + x * 0.12 : x > 97.6 ? 0.5 - (x - 97.6) * 0.11 : 0.5);
    return [as('leg5', ...range(110).flatMap((i) => { const x = 1.6 + i * 0.87; return [l(`${num(x)},${(y(x) + 0.3).toFixed(2)}! ${num(x - 0.2)},${(y(x) + 0.94).toFixed(2)}!`, 0.12), l(`${num(x)},${(y(x) - 0.3).toFixed(2)}! ${num(x - 0.2)},${(y(x) - 0.94).toFixed(2)}!`, 0.12)]; })), tube(range(51).map((i) => [i * 2, y(i * 2), r(i * 2)])), shade(...range(96).map((i) => { const x = 1.4 + i; return k(`${num(x)},${(y(x) - 0.5).toFixed(2)} ${num(x + 0.1)},${(y(x) + 0.5).toFixed(2)}`, 0.1); })), ...[-1, 1].map((s) => l(`99.4,${(y(99.4) + 0.14 * s).toFixed(2)} 100.6,${(y(99.4) + 0.7 * s).toFixed(2)} 101.8,${(y(99.4) + 0.62 * s).toFixed(2)}`, 0.24))];
  })().flat(Infinity) },
  // Arthropleura: flat and as broad as a door is thick is long; each plate has a raised middle and two lobes with knobs.
  arthropleura: { at: { body: ['x', 0, 100] }, shapes: (() => {
    const n = 26; const step = 91 / n; const half = (x) => 10.4 * Math.min(1, 0.52 + x / 26, 0.6 + (97 - x) / 24);
    return [sides(range(24).map((i) => { const x = 7 + i * 3.6; return as('leg5', ...near(tube([[x, -half(x) * 0.8, 0.7], [x + 0.6, -half(x) - 0.9, 0.55], [x + 1.6, -half(x) - 1.9, 0.2]]), 0.24)); })), sides(as('leg5', ...near(tube([[97.6, -1.6, 0.7], [101, -3.4, 0.8], [104, -3.2, 1.05], [105, -3, 0.5]]), 0.3))), ...near(ell(96.8, 0, 3.2, 3.4), 0.4), as('dark', ...sides(dot(98.6, -2, 0.5, false))), f('0,-3 3,-5.2 6,-5.6 6,5.6 3,5.2 0,3 0.6,0'), shade(k('1,-1.4 5,-1.6', 0.3), k('1,1.4 5,1.6', 0.3)),
      range(n).map((i) => { const a = 4 + i * step; const b = a + step * 1.24; const h = half((a + b) / 2); return [...near(f(`${num(a + 0.5)},${num(-h * 0.98)} ${num(b - 0.3)},${num(-h)} ${num(b)},${num(-h * 0.9)} ${num(b - 0.2)},${num(-h * 0.36)} ${num(b + 0.5)},0 ${num(b - 0.2)},${num(h * 0.36)} ${num(b)},${num(h * 0.9)} ${num(b - 0.3)},${num(h)} ${num(a + 0.5)},${num(h * 0.98)} ${num(a - 0.3)},${num(h * 0.86)} ${num(a)},${num(h * 0.36)} ${num(a + 0.5)},0 ${num(a)},${num(-h * 0.36)} ${num(a - 0.3)},${num(-h * 0.86)}`), 0.36),
        sides(shade(k(`${num(a + 0.2)},${num(-h * 0.36)} ${num(b - 0.4)},${num(-h * 0.36)}`, 0.34)), as('knob3', ell(a + step * 0.34, -h * 0.58, 0.5, 0.62), ell(a + step * 0.34, -h * 0.8, 0.46, 0.6), ell(a + step * 0.8, -h * 0.68, 0.42, 0.52), ell(a + step * 0.4, -h * 0.14, 0.5, 0.6))), soft('tint', (a + b) / 2, -h * 0.05, step * 0.4, h * 0.22, 0.35)]; }), brush('tint', [[10, -4, 1.6], [50, -5, 2], [90, -4, 1.6]], 0.2)];
  })().flat(Infinity) },
};
