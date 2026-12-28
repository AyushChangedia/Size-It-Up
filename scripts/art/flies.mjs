// Flies, wasps and bees from above, in percent of the body: tip of the abdomen at x = 0, front of the head at x = 100, the middle line
// at y = 0. The left half is written and mirrored. Wings are thin skins between veins, so whatever lies beneath them shows through.
// Dragonflies stand head up, in percent of the wingspan; the locust is seen from the side.
import { as, body, brush, chance, dot, ell, f, k, l, near, patch, range, see, soft, tube } from './pen.mjs';
import { sides } from './insects.mjs';
import { across, both, feeler } from './bugs.mjs';
import { bbox, transform } from './path.mjs';
import { moved, num, place } from './saurians.mjs';

const at = { body: ['x', 0, 100] };
const between = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A leg from the hip over knee and ankle to its tip: thigh and shin swell a little, the foot has five links and two claws. */
export const jointed = (w, [hip, knee, ankle, tip], bristles = 0) => {
  const d = Math.hypot(tip[0] - ankle[0], tip[1] - ankle[1]); const [a, b] = [(tip[0] - ankle[0]) / d, (tip[1] - ankle[1]) / d]; const n = Math.hypot(ankle[0] - knee[0], ankle[1] - knee[1]); const [c, e] = [(ankle[0] - knee[0]) / n, (ankle[1] - knee[1]) / n];
  const link = range(5).map((i) => tube([[...between(ankle, tip, i / 5), w * 0.24], [...between(ankle, tip, (i + 0.84) / 5), w * 0.36]]));
  const claw = [1, -1].map((s) => l(`${num(tip[0])},${num(tip[1])} ${num(tip[0] + a * w * 0.8 - b * s * w * 0.55)},${num(tip[1] + b * w * 0.8 + a * s * w * 0.55)} ${num(tip[0] + a * w * 1.5 - b * s * w * 0.35)},${num(tip[1] + b * w * 1.5 + a * s * w * 0.35)}`, w * 0.2));
  const bristle = range(bristles).map((i) => { const [x, y] = between(knee, ankle, 0.1 + (0.86 * i) / bristles); const s = i % 2 ? 1 : -1; const z = w * (0.9 + 0.7 * chance(i + w)); return l(`${num(x - e * s * w * 0.4)},${num(y + c * s * w * 0.4)}! ${num(x - e * s * (w * 0.4 + z) + c * z * 0.8)},${num(y + c * s * (w * 0.4 + z) + e * z * 0.8)}!`, w * 0.12); });
  return [as('shin', ...claw, ...bristle, ...link, ...near(tube([[...knee, w * 0.42], [...between(knee, ankle, 0.6), w * 0.56], [...ankle, w * 0.44]]), w * 0.14)), as('thigh', ...near([dot(...hip, w * 0.8, false), tube([[...hip, w * 0.84], [...between(hip, knee, 0.45), w * 1.05], [...knee, w * 0.6]])], w * 0.14))];
};

/** Wings along u from the root (0) to the tip (1); front edge at negative v: outline, veins as [points, width]. */
const PANES = {
  fly: { edge: '0,-0.025 0.1,-0.085 0.3,-0.122 0.55,-0.13 0.8,-0.1 0.95,-0.04 1,0.03 0.96,0.115 0.84,0.2 0.66,0.255 0.46,0.265 0.28,0.235 0.15,0.17 0.1,0.12! 0.05,0.14 0.01,0.1 0,0.03', veins: [['0,-0.025 0.1,-0.085 0.3,-0.122 0.55,-0.13 0.8,-0.1 0.95,-0.04 1,0.02', 0.011], ['0.02,-0.015 0.2,-0.07 0.4,-0.124', 0.006], ['0.03,-0.01 0.24,-0.048 0.58,-0.128', 0.008], ['0.2,-0.035 0.5,-0.062 0.86,-0.084', 0.006], ['0.2,-0.03 0.5,-0.004 0.8,0.0 0.99,0.0', 0.007], ['0.04,0.01 0.3,0.06 0.6,0.098 0.82,0.115', 0.007], ['0.5,-0.004 0.48,0.086', 0.006], ['0.72,0.108 0.66,0.206', 0.006], ['0.04,0.02 0.26,0.12 0.5,0.176 0.74,0.236', 0.006], ['0.05,0.03 0.2,0.14 0.34,0.21', 0.005]] },
  wasp: { edge: '0,-0.02 0.2,-0.062 0.45,-0.1 0.7,-0.117 0.88,-0.092 0.98,-0.03 1,0.045 0.95,0.125 0.82,0.2 0.64,0.23 0.46,0.196 0.28,0.12 0.12,0.05 0,0.02', veins: [['0,-0.02 0.2,-0.062 0.45,-0.1 0.66,-0.115', 0.014], ['0.02,-0.005 0.24,-0.03 0.44,-0.078', 0.007], ['0.6,-0.108 0.68,-0.108', 0.03], ['0.7,-0.108 0.78,-0.058 0.92,-0.075', 0.007], ['0.02,0 0.26,0.012 0.4,0.0', 0.007], ['0.4,0.0 0.44,-0.082', 0.007], ['0.44,-0.054 0.6,-0.036 0.78,-0.05', 0.006], ['0.4,0.0 0.56,0.05 0.76,0.15', 0.006], ['0.54,-0.044 0.5,0.03', 0.006], ['0.65,-0.038 0.67,0.036', 0.006], ['0.5,0.03 0.67,0.036 0.88,0.05', 0.006], ['0.02,0.008 0.28,0.068 0.52,0.14', 0.006], ['0.42,0.006 0.39,0.1', 0.006]] },
  hind: { edge: '0,-0.02 0.3,-0.06 0.6,-0.082 0.85,-0.052 1,0.02 0.93,0.105 0.7,0.155 0.45,0.145 0.2,0.085 0.04,0.04', veins: [['0,-0.02 0.3,-0.06 0.6,-0.082 0.76,-0.066', 0.012], ['0.02,0 0.34,-0.012 0.62,-0.02 0.9,-0.01', 0.007], ['0.4,-0.014 0.52,0.05 0.74,0.09', 0.007], ['0.02,0.012 0.3,0.05 0.5,0.12', 0.007]] },
};
PANES.midge = { edge: '0,-0.03 0.1,-0.09 0.3,-0.15 0.58,-0.17 0.84,-0.13 0.97,-0.05 1,0.03 0.95,0.12 0.8,0.19 0.55,0.22 0.3,0.17 0.1,0.07 0,0.03', veins: [['0,-0.03 0.1,-0.09 0.3,-0.15 0.58,-0.17', 0.016], ['0.02,0 0.24,-0.05 0.46,-0.09 0.62,-0.165', 0.012], ['0.24,-0.05 0.44,-0.13 0.52,-0.166', 0.009], ['0.03,0.005 0.36,-0.01 0.7,-0.05 0.98,-0.03', 0.006], ['0.4,-0.01 0.7,0.02 0.96,0.09', 0.006], ['0.03,0.01 0.34,0.06 0.56,0.09 0.8,0.18', 0.006], ['0.4,0.07 0.5,0.15 0.56,0.218', 0.006]] };
/** The wing of one side: root, length, direction (180: straight back, 270: straight out), breadth; `alpha` tells how far it hides what is beneath. */
const pane = (kind, [x, y, len, a, wide = 1], alpha = 0.36) => {
  const z = place(x, y, len, a); const q = (u, v) => z(u, -v * wide); const { edge, veins } = PANES[kind];
  return [{ ...see(f(moved(q, edge)), alpha), tone: 'pane' }, as('vein', ...veins.map(([p, w]) => l(moved(q, p), num(len * w)))), ...[[0.3, -0.03, 0.16], [0.5, -0.03, 0.18], [0.7, 0.02, 0.15], [0.52, 0.1, 0.12]].map(([u, v, r]) => { const [a1, b1] = q(u, v); return soft('sheen', a1, b1, len * r, len * r * 0.72, 0.16); })].flat();
};
const wing = (kind, spot, alpha) => sides(pane(kind, spot, alpha));
/** From wing tip to wing tip. */
const spread = (kind, spot) => { const [, y] = bbox(pane(kind, spot)[0].segs); return ['y', y, -y]; };
/** Hairs that stand off from an ellipse, for furry backs. */
const pelt = (tone, [x, y, rx, ry], n, len, seed = 0) => as(tone, ...range(n).map((i) => { const a = chance(i + seed) * 6.283; const r = Math.sqrt(chance(i + seed + 400)); const [p, q] = [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; const z = len * (0.7 + 0.6 * chance(i + seed + 800)); const out = [Math.cos(a) * r - 0.5, Math.sin(a) * r]; const d = Math.hypot(...out) || 1; return see(l(`${num(p)},${num(q)} ${num(p + (out[0] / d) * z)},${num(q + (out[1] / d) * z)}`, 0.34), 0.7); }));

/** Flies: one pair of wings, eyes that fill the head. */
const fly = ({ legs, w = 2.7, bristles = 9, abdomen, on = [], rows, thorax, stripes = [], shield = '35,0 36,-6 40,-9.6 45,-9.8 47.6,0', head, eye, face, wings, alpha, hairs = 16, sets = [], kind = 'fly' }) => ({ at, shapes: [
  sides(...legs.map((one) => jointed(w, one, bristles))), near(both(abdomen), 0.7), as('gaster', both(abdomen)), on, patch('seam2', ...across(0.7, ...rows)), soft('gleam', 24, -7, 12, 5, 0.22),
  as('bristle', ...sides(range(6).map((i) => l(`${2 + i * 5},${-(6 + i * 2.4)}! ${-3 + i * 5},${-(9.6 + i * 2.7)}!`, 0.34)))), near(both(thorax), 0.7), as('back', both(thorax)), patch('stripe2', ...stripes.flatMap((one) => sides(tube(one)))), near(both(shield), 0.6), as('back', both(shield)), soft('gleam', 62, -6, 12, 6, 0.3),
  as('bristle', ...sides(range(hairs).map((i) => { const [x, y] = [38 + 34 * chance(i), -(4 + 14 * chance(i + 50))]; return l(`${num(x)},${num(y)} ${num(x - 3)},${num(y - 1.6)} ${num(x - 6)},${num(y - 1.4)}`, 0.32); }), l('37,-4 31,-6 26,-5', 0.4), l('38,-8 32,-12 27,-12.4', 0.4))),
  as('face2', near(both(head), 0.6)), sides(as('facet', near(ell(...eye), 0.5)), soft('gleam', eye[0] - 1, eye[1] - eye[3] * 0.3, eye[2] * 0.55, eye[3] * 0.42, 0.5), soft('shade', eye[0] + 2, eye[1] + eye[3] * 0.5, eye[2] * 0.7, eye[3] * 0.4, 0.4)), as('stripe2', ...face), sets, wing(kind, wings, alpha),
].flat(Infinity) });

/** Wasps and bees: two pairs of wings, a waist, elbowed feelers. */
const wasp = ({ legs, w = 2.4, bristles = 0, abdomen, rows = [], on = [], waist = [[46, 0, 2], [52, 0, 2.6]], thorax, marks = [], head, eye = '85.6,-12.8 88,-15.2 93,-14.8 96.6,-11 96,-8.6 92.6,-9.2 88.6,-9.8', face = [], jaws, wings: [front, back], alpha = 0.36, feel, links = 10, fw = 1.15, fur = [], extra = [] }) => ({ at: { ...at, wingspan: spread('wasp', front) }, shapes: [
  sides(...legs.map((one) => jointed(w, one, bristles))), extra, sides(jaws ? as('jaw', near(f(jaws), 0.5)) : []), sides(as('feel', ...feeler(links, fw, fw * 0.9, ...feel))), tube(waist), near(both(abdomen), 0.7), as('gaster', both(abdomen)), on, patch('seam2', ...across(0.5, ...rows)), soft('gleam', 26, -6, 12, 4.4, 0.28),
  near(both(thorax), 0.7), as('back', both(thorax)), marks, soft('gleam', 66, -5.6, 9, 4.6, 0.24), fur, near(as('face2', both(head)), 0.6), face, sides(as('facet', near(f(eye), 0.4)), soft('gleam', 91, -13, 2.6, 1.2, 0.6)), as('dark', dot(86, 0, 0.7, false), dot(87.8, -1.6, 0.7, false), dot(87.8, 1.6, 0.7, false)),
  wing('hind', back, alpha), wing('wasp', front, alpha),
].flat(Infinity) });
/** The black band of a wasp's ring at x: h half the width there, with a spike in the middle and a loose dot on each side. */
const ringed = (x, h, spike = 4.4, dots = 1.25) => patch('black', f(`${x + 2},${-h - 4}! ${x - 1},${-h - 4}! ${x - 1.8},${-h * 0.55} ${x - 1.9},-2.6 ${x - 2 - spike},0! ${x - 1.9},2.6 ${x - 1.8},${h * 0.55} ${x - 1},${h + 4}! ${x + 2},${h + 4}!`), ...(dots ? sides(ell(x - 4.2, -h * 0.5, dots * 1.1, dots)) : []));

const VESPID = {
  legs: [[[76, -9], [90, -22], [103, -25], [115, -30]], [[66, -13], [70, -33], [60, -49], [57, -65]], [[56, -11], [44, -31], [20, -41], [1, -53]]], abdomen: '0,0 3.4,-4 9,-9.6 17,-14.2 26,-17 35,-17.2 42,-14.8 46,-9 47.4,0',
  thorax: '47,0 47.6,-3.6 51,-9 57,-13 64,-14.8 72,-14.4 78.6,-11 81.6,-6 82.6,0', head: '82,0 82.4,-9 85,-14 90,-15.2 95.4,-12.6 99,-7 100,0', feel: [[97, -4], [105, -10], [117, -13], [130, -20]], wings: [[70, -13, 86, 219], [63, -12, 60, 207]],
};
/** Bees are short and round, with fur on the back and baskets for pollen on the hind legs. */
const BEE = {
  ...VESPID, w: 2.6, legs: [[[76, -10], [90, -21], [101, -21], [111, -25]], [[66, -13], [68, -31], [58, -42], [55, -54]], [[56, -11], [46, -29], [26, -37], [10, -41]]], waist: [[48, 0, 4], [54, 0, 4]], thorax: '50,0 51,-7 55,-12.6 62,-15.6 70,-15.4 77,-11.6 80.4,-6 81.4,0', head: '80.6,0 81.4,-9.6 85,-13.6 90.4,-13.4 95.6,-9.6 99,-4.6 100,0', eye: '84.4,-11.6 87,-14 91.4,-13.4 95.4,-9.8 94.6,-7.8 91,-8.6 87.4,-9.2',
  feel: [[96, -3], [104, -10], [111, -10.6], [119, -9]], links: 9, fw: 1.1, wings: [[69, -13, 82, 221], [62, -12, 56, 209]],
};

/** The front and the rear edge of a dragonfly's wing: distance from the root as a share of the length, height as a share of the length. */
const FORE = [[[0, -0.012], [0.1, -0.02], [0.3, -0.03], [0.5, -0.036], [0.75, -0.042], [0.93, -0.028], [1, 0.02]], [[0, 0.022], [0.05, 0.07], [0.15, 0.108], [0.3, 0.138], [0.5, 0.16], [0.7, 0.16], [0.87, 0.126], [0.97, 0.072], [1, 0.02]]];
const HIND = [[[0, -0.012], [0.1, -0.018], [0.3, -0.026], [0.5, -0.032], [0.75, -0.038], [0.93, -0.022], [1, 0.024]], [[0, 0.03], [0.02, 0.135], [0.08, 0.2], [0.18, 0.238], [0.34, 0.244], [0.55, 0.22], [0.75, 0.176], [0.9, 0.12], [0.98, 0.062], [1, 0.024]]];
const level = (list, u) => { const i = Math.max(1, list.findIndex(([x]) => x >= u)); const [[a, b], [c, d]] = [list[i - 1], list[i]]; return b + ((d - b) * (u - a)) / (c - a); };
/** Long veins as [distance from the root, height between the two edges]; the cells lie between neighbours. */
const LONG = [[[0, 0.3], [0.1, 0.12], [0.48, 0.06], [0.52, 0]], [[0, 0.5], [0.12, 0.24], [0.5, 0.15], [0.9, 0.17], [0.98, 0.24]], [[0.1, 0.36], [0.4, 0.28], [0.75, 0.33], [0.985, 0.72]], [[0.3, 0.34], [0.6, 0.46], [0.82, 0.62], [0.93, 1]], [[0.1, 0.46], [0.36, 0.5], [0.62, 0.7], [0.8, 1]], [[0.1, 0.54], [0.3, 0.68], [0.56, 1]], [[0.05, 0.6], [0.16, 0.76], [0.33, 1]]];
/** One wing of a dragonfly: root, length, direction in degrees. */
const net = ([front, rear], [x, y, len, a], stigma) => {
  const z = place(x, y, len, a); const height = (u, t) => { const [p, q] = [level(front, u), level(rear, u)]; return p + (q - p) * t; }; const point = (u, v) => z(u, v).map(num).join();
  const cells = range(34).flatMap((i) => { const u = 0.05 + i * 0.0272; const cut = [[0, 0], ...LONG.map((one, j) => (u >= one[0][0] && u <= one.at(-1)[0] ? [level(one, u), j + 1] : null)).filter(Boolean), [1, 9]].sort((p, q) => p[0] - q[0]); return cut.slice(1).flatMap(([t, j], n) => (j > 2 && i % 2 && n > 3 ? [] : [l(`${point(u + 0.012 * chance(i * 9 + j), height(u, cut[n][0]))}! ${point(u + 0.012 * chance(i * 9 + j) + 0.004, height(u, t))}!`, 0.09)])); });
  return [{ ...see(f([...front, ...rear.slice(1, -1).reverse()].map(([u, v]) => point(u, v)).join(' ')), 0.36), tone: 'pane' }, as('vein', ...cells, ...LONG.map((one) => l(one.map(([u, t]) => point(u, height(u, t))).join(' '), 0.17)), l(front.map(([u, v]) => point(u, v)).join(' '), 0.36), l(rear.map(([u, v]) => point(u, v)).join(' '), 0.12)),
    stigma ? as('stigma', f(`${point(0.83, -0.038)}! ${point(0.915, -0.029)}! ${point(0.918, -0.012)}! ${point(0.834, -0.02)}!`)) : [], ...[[0.35, 0.03, 0.12], [0.62, 0.04, 0.13], [0.85, 0.02, 0.09]].map(([u, v, r]) => { const [p, q] = z(u, v); return soft('sheen', p, q, len * r, len * r * 0.5, 0.2); })];
};
const griffin = ({ chest, tail: rump, rows, end, line, stigma, legs }) => {
  const twin = (...list) => { const all = list.flat(Infinity); return [...all, ...all.map((q) => ({ ...q, segs: transform(q.segs, [-1, 0, 0, 1, 0, 0]) }))]; };
  const [near1, near2] = legs ? [[[[2.6, 9.6], [8, 4], [7.4, -4], [8.6, -9]], [[4, 11.6], [13, 6.6], [16.4, -1], [19, -5]]], 1.25] : [[[[2.4, 9.4], [6.2, 5], [6.4, -0.4], [7.4, -3.6]], [[3.4, 11.4], [9.6, 7], [11.4, 1.6], [13, -1.4]]], 0.8];
  return { sym: true, at: { wingspan: ['x', -50, 50], body: ['y', 0, end] }, shapes: [
    ...twin(...near1.map((one) => jointed(near2, one, 7))), ...near(tube(rump), 0.4), as('tail2', tube(rump), ...twin(f(`0.3,${end - 2.6} 1.5,${end - 2.4} 2.1,${end - 0.6} 1.5,${end} 0.7,${end - 0.8}`))),
    ...(line.length ? patch('stripe2', tube(line), ...rows.slice(1).map((y) => f(`-1.9,${y - 0.3} -1,${y - 1.8} 0,${y - 2.6} 1,${y - 1.8} 1.9,${y - 0.3} 1.2,${y + 0.7} 0,${y + 0.9} -1.2,${y + 0.7}`))) : []), ...rows.map((y) => ({ ...k(`-3.4,${y - 0.3} 0,${y + 0.2} 3.4,${y - 0.3}`, 0.24), tone: 'seam2' })), brush('gleam', [[-0.8, 26, 1.4], [-0.8, end - 6, 1.6]], 0.16),
    ...near(body(chest), 0.5), as('back', body(chest)), ...twin(as('seam2', k('1.5,8.8 2.6,12.6 1.8,17.8', 0.24), k('4.9,11.2 3.7,13.6 4.4,17.8', 0.24)), soft('gleam', -1.8, 12, 1.8, 3, 0.3)),
    ...twin(net(HIND, [3.4, 15.6, 45.4, 6.4], stigma), net(FORE, [3, 10.8, 47.05, -4.4], stigma)),
    ...near(f('-1.8,7.6 0,8.8 1.8,7.6 1.8,5.6 -1.8,5.6'), 0.3), as('face2', ell(0, 2.4, 2.2, 2.3)), as('facet', ...twin(near(f('0.15,1.4 1.4,0.9 3.6,1.6 5,3.6 4.9,5.9 3.4,7.5 1.5,7.2 0.2,5.8'), 0.26))), ...twin(soft('gleam', 2.6, 3, 1.4, 1.2, 0.55), soft('shade', 3.4, 6.2, 2, 1.4, 0.4)), as('feel', ...twin(l('0.6,1 1.2,-0.6 2.2,-1.8', 0.16))),
  ].flat(Infinity) };
};

/** Desert locust from the side: a saddle over the neck, spotted wing covers, a feathered thigh, thorny shins. */
const locust = { at: { body: ['x', 0, 100] }, shapes: [
  as('far', ...jointed(2.1, [[77, -10], [84, -14.6], [85, -3], [91, -0.6]]), ...jointed(2.1, [[68, -10], [61, -15], [57, -3], [50.6, -0.6]]), tube([[60, -13, 4], [44, -25, 3.2], [31, -34, 1.7]]), dot(30.6, -34, 1.9, false), tube([[30.6, -34, 1.1], [27, -3, 0.9]]), tube([[27, -3, 0.8], [19, -0.6, 0.7]])),
  as('gaster', ...near(f('62,-24 40,-25 18,-22.4 9,-19 8.4,-16 14,-12.4 28,-10.4 46,-9.4 60,-9.6'), 0.5)), ...range(7).map((i) => ({ ...k(`${54 - i * 6.4},-24 ${52.6 - i * 6.4},-16 ${54 - i * 6.4},-9`, 0.5), tone: 'seam2' })), brush('shade', [[58, -10.4, 3], [16, -13, 2.4]], 0.4),
  as('back', ...near(f('54,-24 66,-27 80,-25 81,-14 76,-8.4 64,-7.4 55,-10.4'), 0.5)), ...['60,-25 62,-16 59,-8.6', '70,-26 69.6,-17 71,-8'].map((q) => ({ ...k(q, 0.5), tone: 'seam2' })),
  as('tegmen', ...near(f('75,-28.4 60,-31 40,-31 20,-28 6,-23.4 0,-19.4! 3,-17 18,-17 42,-18.6 62,-20.6 74,-23.4'), 0.5)), as('vein', ...['74,-26.4 50,-27.6 24,-25 4,-19.6', '74,-25.4 52,-25.4 26,-22.6 4,-18.6', '72,-24.4 50,-23 26,-20 8,-17.6', '66,-23 46,-20.6 26,-18.4', '60,-29.8 36,-29.4 14,-25'].map((q) => k(q, 0.26)), ...range(30).map((i) => { const x = 8 + i * 2.15; return k(`${num(x)},${num(-20 - x * 0.14)} ${num(x + 0.9)},${num(-17.6 - x * 0.05)}`, 0.14); })),
  patch('spots', ...[[58, -27.6, 2.4], [49, -22.6, 2], [45, -28.4, 2.2], [38, -23.4, 2.4], [32, -27.4, 1.9], [27, -21.6, 2], [21, -25, 1.8], [16, -20.6, 1.7], [10, -22.4, 1.5], [65, -24, 1.8], [53, -25.6, 1.3], [35, -20.2, 1.4], [6, -19.6, 1.2]].map(([x, y, r], i) => f(`${x - r},${y} ${x - r * 0.3},${y - r * (0.6 + 0.3 * chance(i))} ${x + r},${y - r * 0.3} ${x + r * 0.8},${y + r * 0.5} ${x - r * 0.2},${y + r * (0.5 + 0.3 * chance(i + 9))}`))),
  as('back', ...near(f('66,-30.4 72,-32 80,-33.4 87.6,-32.6 90,-28 89.4,-20 86,-14.4 80.6,-13.6 77,-17.6 73,-23.6 67.6,-27.4'), 0.6)), ...['78.6,-33 79.6,-26 78,-19', '83,-33 83.6,-24 82.4,-15'].map((q) => ({ ...k(q, 0.6), tone: 'seam2' })), patch('light2', tube([[68, -29, 0.7], [80, -31.2, 0.9], [88.6, -30, 0.7]])), patch('spots', tube([[74, -24, 0.7], [82, -23.4, 1.1], [89, -23, 0.8]])),
  as('face2', ...near(f('87,-32 91,-33.6 95.6,-33 99.2,-29 100,-23 98.8,-15 95.6,-9.4 91.4,-8 88,-11.4 86.6,-20'), 0.6)), { ...k('98.6,-18 94.6,-17 91.4,-13', 0.4), tone: 'seam2' }, { ...k('97.4,-13.4 93.6,-13 90.6,-10.6', 0.4), tone: 'seam2' }, patch('spots', tube([[93.6, -23, 0.7], [93, -17, 0.9], [91.6, -11.6, 0.5]])), as('facet', ...near(ell(94, -27, 2.3, 3.7), 0.4)), as('stripe2', ...[-1.4, -0.5, 0.4, 1.3].map((d) => ({ ...tube([[94 + d, -30, 0.14], [94 + d * 1.1, -27, 0.2], [94 + d, -24, 0.14]]), kind: 'c' }))), soft('gleam', 93.4, -28.6, 1.4, 1.4, 0.7),
  as('feel', ...feeler(16, 0.62, 0.42, [97.4, -30], [104, -36], [111, -40], [118, -41])), as('jaw', ...near(tube([[95.4, -10.4, 0.8], [97.4, -7, 0.8], [96.4, -4.6, 0.7]]), 0.3), ...near(tube([[92, -9.4, 0.8], [93, -5.6, 0.8], [91.4, -3.6, 0.6]]), 0.3)),
  ...jointed(2.2, [[80.4, -12], [88.6, -9.6], [93.4, -3.2], [100, -0.6]], 6), ...jointed(2.2, [[71.4, -9.4], [63.2, -10.2], [59, -3.2], [52, -0.6]], 6),
  as('shin', ...range(9).map((i) => l(`${num(23.4 - i * 0.62)},${num(-29 + i * 2.7)}! ${num(20.4 - i * 0.62)},${num(-27.4 + i * 2.7)}!`, 0.42)), ...near(tube([[24.6, -34.4, 1.2], [21.6, -20, 0.95], [17.4, -3.6, 1.05]]), 0.4), l('17,-3.8 13.4,-3.4', 0.5), ...near(tube([[17.6, -3, 1], [13.4, -1.3, 0.9], [8, -0.9, 0.75]]), 0.4), l('8,-0.9 5.4,-0.2', 0.45)),
  as('thigh', ...near(f('64,-9.4 65.6,-13.6 61,-18.6 50,-25.4 37,-32 27.6,-36.4 23,-37 22,-34 25,-31.4 36,-25.4 47,-17.4 56,-10.4'), 0.6)), ...range(13).map((i) => { const t = i / 13; const [x, y] = [58 - t * 29, -14 - t * 18.6]; const r = 4.6 - t * 3; return { ...k(`${num(x + r * 0.5)},${num(y - r)} ${num(x - r * 0.35)},${num(y)} ${num(x - r * 0.9)},${num(y + r * 0.8)}`, 0.34), tone: 'seam2' }; }), { ...k('60,-13.4 44,-23.4 28,-33.4', 0.4), tone: 'seam2' }, patch('spots', f('30,-38 26.6,-38 25,-31 27.6,-30.6'), f('45,-32 41.6,-31 45,-19 48.6,-19.4')), brush('gleam', [[56, -16.6, 2.4], [34, -30, 1.4]], 0.26),
].flat(Infinity) };

export const flies = {
  // Housefly: grey back with four stripes, brick-red eyes, one long vein of the wing bent sharply upwards.
  housefly: fly({
    legs: [[[70, -12], [88, -27], [102, -38], [113, -50]], [[60, -15], [63, -38], [51, -56], [47, -73]], [[50, -13], [33, -35], [9, -48], [-9, -60]]], abdomen: '0,0 1.6,-8 7,-16 16,-21.6 26,-22.6 35,-19 41,-10 43,0', rows: [[33, 20, 2], [23.6, 22.6, 2.6], [14, 20.6, 3], [6, 14.6, 2.6]],
    on: [soft('buff', 32, -14, 10, 9, 0.8), soft('buff', 32, 14, 10, 9, 0.8), brush('stripe2', [[41, 0, 4], [24, 0, 3.4], [4, 0, 2.6]], 0.6), ...sides(brush('stripe2', [[27, -10, 3], [18, -12, 3]], 0.3))], thorax: '38,0 39,-12 44,-18 54,-20.6 64,-19.6 72,-15 75.4,-8 76,0', stripes: [[[74, -3, 1.2], [60, -3.4, 1.5], [46, -3.2, 1.1]], [[73, -9.4, 1.3], [60, -10.6, 1.8], [46, -10, 1.2]]],
    head: '75,0 75.6,-10 79,-16 86,-18 93,-15 98.4,-8 100,0', eye: [87, -10.6, 9.6, 7.8], face: [f('77,-1.6 88,-2.4 98,-1.8 99.6,0 98,1.8 88,2.4 77,1.6')], wings: [63, -15, 86, 214], alpha: 0.32,
  }),
  // Fruit fly: scarlet eyes, tan body with dark bands, wings longer than the body.
  'fruit-fly': fly({
    legs: [[[70, -10], [86, -24], [99, -33], [112, -43]], [[60, -13], [62, -36], [52, -54], [48, -74]], [[50, -12], [34, -33], [12, -48], [-8, -62]]], w: 2.4, bristles: 5, abdomen: '0,0 1.4,-6 6,-12.4 14,-17 24,-18.6 33,-16.6 39.6,-10 42,0', rows: [],
    on: [patch('stripe2', ...[[31, 17.6, 1.5], [22.6, 18.8, 1.8], [14.4, 17.6, 2.2]].map(([x, y, r]) => tube([[x + 2, -y - 1, r * 0.7], [x - 0.6, 0, r], [x + 2, y + 1, r * 0.7]])), f('8,-15 5.4,-6 5,0 5.4,6 8,15 -3,12 -3,-12'))], thorax: '37,0 38,-10 43,-15.6 53,-18 63,-17.2 70.6,-13 74,-7 74.6,0', hairs: 14, stripes: [], shield: '34,0 35,-5 39,-8.6 44,-8.8 46.6,0',
    head: '73.6,0 74.4,-11 78.6,-17.4 86,-19 93,-15.6 98.4,-8.6 100,0', eye: [86.4, -12, 9, 8.4], face: [], sets: sides(as('face2', ell(98.6, -3, 2.4, 1.6)), as('bristle', l('100,-3.6 105,-8 108,-14', 0.5), ...range(5).map((i) => l(`${101.6 + i * 1.3},${-5 - i * 1.8}! ${105 + i * 1.2},${-4.4 - i * 1.9}!`, 0.3)), ...range(4).map((i) => l(`${101.6 + i * 1.3},${-5 - i * 1.8}! ${99.6 + i * 1.3},${-8 - i * 1.9}!`, 0.3)))), wings: [62, -13, 104, 209, 1.12], alpha: 0.24,
  }),
  // Common wasp: a black anchor of bands and dots on yellow, four yellow marks behind on the back.
  wasp: wasp({ ...VESPID, on: [ringed(42, 16, 3.4, 0), ringed(33.4, 17), ringed(24.4, 16.6), ringed(16, 13.6), ringed(8.6, 9, 3)], marks: patch('yellow', ...sides(tube([[82, -4.4, 1.1], [78.6, -9.4, 1.5], [72.4, -13, 0.9]]), dot(68.4, -14, 1.6, false), ell(58.6, -4.8, 1.5, 3), ell(54, -4.2, 1.2, 2.8), ell(50, -5.4, 1.1, 1.7))), face: patch('yellow', ...sides(f('97,-7 100.4,-5 101,0 98.4,0 98,-3'), tube([[84, -10, 0.8], [83.6, -13, 0.9], [86, -15, 0.7]]))) }),
  // European hornet: chestnut back and head, brown front of the abdomen, brown drops on yellow.
  hornet: wasp({ ...VESPID, w: 2.7, abdomen: '0,0 3.4,-4.6 9,-10.6 17,-15.6 26,-18.6 35,-18.8 42,-16 46,-9.6 47.4,0', on: [patch('black', f('50,-22! 37,-22! 36.4,-10 35.8,-3 32,0! 35.8,3 36.4,10 37,22! 50,22!')), patch('yellow', tube([[38.6, -18, 0.9], [38, 0, 0.9], [38.6, 18, 0.9]])), ringed(29.4, 18.6, 3.6, 1.7), ringed(20.4, 16.6, 3.6, 1.6), ringed(12, 12.6, 3, 1.2)], rows: [], thorax: '47,0 47.6,-4 51,-10 57,-14.4 64,-16.2 72,-15.6 78.6,-12 81.6,-6.6 82.6,0', marks: [brush('black', [[54, 0, 6], [66, 0, 6]], 0.7), ...sides(brush('black', [[56, -10, 3], [68, -12, 3]], 0.5))], head: '81.6,0 81.8,-11 84,-15.6 89.6,-16.8 95.4,-13.8 99,-7.6 100,0', eye: '86,-14 88.6,-16.4 93.4,-15.6 96.6,-11.8 96,-9.4 92.8,-10 89,-11', face: patch('yellow', ...sides(f('96,-8.4 100.4,-6 101,0 97.4,0 97,-3.4'))), alpha: 0.42 }),
  // Asian giant hornet: a head as broad as its body, orange; dark back.
  'giant-hornet': wasp({ ...VESPID, w: 2.8, abdomen: '0,0 3.4,-5 9,-11.4 17,-16.6 26,-19.4 35,-19.6 42,-16.6 46,-10 47.4,0', on: [patch('black', ...[[42.6, 3.6], [32.4, 4], [22.4, 4], [13, 3.6]].map(([x, r]) => tube([[x + 1.4, -22, r], [x, 0, r], [x + 1.4, 22, r]]))), patch('yellow', f('9.4,-14 8,0 9.4,14 -3,12 -3,-12'))], thorax: '47,0 47.6,-4 51,-10 57,-14.8 64,-16.8 71,-16 77,-12 79.6,-6.6 80.4,0', head: '78.6,0 78.6,-12.4 81.4,-18 87.6,-20 94,-16.8 98.6,-9.6 100,0', eye: '86,-17 88.6,-19.4 93.4,-18 96.6,-13.4 96,-11 92.6,-12 89,-13.6', marks: [soft('orange', 56, 0, 5, 9, 0.5)], jaws: '97.6,-9 102,-8 104.4,-4 103.4,0! 100.4,-2 97.6,-3', feel: [[97, -5], [105, -12], [117, -15], [129, -23]], alpha: 0.46 }),
  // Tarantula hawk: blue-black, wings the colour of rust, long legs with thorns and hooked claws, curled feelers.
  'tarantula-hawk': wasp({ ...VESPID, w: 2.5, bristles: 9, legs: [[[77, -8], [96, -26], [114, -34], [134, -44]], [[66, -11], [72, -42], [56, -66], [48, -92]], [[55, -10], [42, -42], [6, -62], [-26, -84]]], abdomen: '0,0 3,-3.4 10,-8.8 19,-12.8 28,-14 36,-11.6 41.6,-6 44.6,0', waist: [[42, 0, 2.4], [49, 0, 2]], thorax: '46,0 47,-6 52,-10.4 60,-12.6 69,-13.2 77,-10.8 81.6,-6 83,0', rows: [[34.6, 11.6, 1.6], [26.6, 13.6, 2], [18.6, 12, 2], [11, 8.8, 1.8]], head: '82.6,0 83,-8.4 86,-12.6 91,-13.4 96,-10.8 99.2,-5.6 100,0', eye: '86,-10.8 88.6,-13.4 93,-12.8 96.4,-9.4 95.6,-7.2 92.4,-8 89,-8.6', feel: [[97, -4], [106, -11], [116, -16], [125, -20], [131.4, -25], [134, -31], [131.6, -36.6], [126, -38.4], [120.8, -36], [119.4, -31], [122, -27.4]], links: 20, fw: 1.2, wings: [[69, -12, 98, 224, 1.08], [62, -11, 72, 211, 1.1]], alpha: 0.8 }),
  // Western honey bee: brown fur on the back, amber bands, a load of pollen on each hind leg.
  'bee-top': wasp({ ...BEE, abdomen: '0,0 3.4,-6.4 9.4,-11.6 18,-15.4 28,-17 38,-16.4 46,-12.6 50.4,-6.4 51.4,0', on: [patch('black', ...[[42.4, 2.4], [32.6, 2.7], [23, 2.9], [13.6, 3]].map(([x, r]) => tube([[x + 1.6, -20, r], [x, 0, r], [x + 1.6, 20, r]])), f('5.4,-12 4.4,0 5.4,12 -3,12 -3,-12')), as('fuzz', ...[45.4, 36, 26.4, 17].map((x) => see(tube([[x + 1.4, -18, 0.6], [x, 0, 0.7], [x + 1.4, 18, 0.6]]), 0.6)).map((one) => ({ ...one, kind: 'c' })))], extra: sides(as('pollen', near(ell(35, -33.4, 6.4, 3.6), 0.6))), fur: [pelt('fuzz', [65, 0, 15, 14], 260, 4.4), pelt('fuzz2', [65, 0, 14, 12], 90, 4, 900)] }),
  // Buff-tailed bumblebee: round and shaggy, two yellow bands, a pale tail.
  bumblebee: wasp({ ...BEE, w: 3, legs: [[[76, -13], [91, -27], [102, -28], [112, -32]], [[66, -18], [70, -38], [60, -50], [57, -62]], [[54, -18], [44, -39], [24, -46], [9, -50]]], abdomen: '0,0 2.6,-10 9,-18 19,-23.6 31,-25.4 43,-23.4 52,-16 55.4,-8 56,0', thorax: '50,0 50.6,-10 55,-17.4 63,-21.4 72,-20.6 79,-15.4 82.4,-8 83.4,0', head: '82,0 82.4,-9 85.6,-13.4 91,-13.6 96,-9.8 99.2,-4.8 100,0', on: [patch('tail3', f('-4,-24! 10,-30! 7.4,0 10,30! -4,24!')), patch('yellow3', tube([[42, -30, 4.6], [39.6, 0, 4.8], [42, 30, 4.6]]))], marks: patch('yellow3', f('72,-19.4! 76,-17.6! 79.4,-14.8! 82,-8 83,0 82,8 79.4,14.8! 76,17.6! 72,19.4! 74.8,10 75.6,0 74.8,-10')),
    extra: sides(as('pollen', near(ell(33, -42.4, 6, 3.8), 0.6))), wings: [[70, -17, 76, 222], [62, -16, 52, 210]], fur: [pelt('fuzz', [28, 0, 27, 23], 340, 4.6, 2000), pelt('fuzz', [65, 0, 14, 19], 220, 4.4), pelt('yellow3', [78, 0, 3.4, 15], 70, 4.2, 1200), pelt('yellow3', [41, 0, 4, 21], 110, 4.4, 1500), pelt('tail3', [5, 0, 6, 11], 90, 4, 1700)] }),
  // Wallace's giant bee: black, one white band, jaws like a stag beetle's.
  'giant-bee': wasp({ ...BEE, w: 2.6, abdomen: '0,0 3,-8 10,-15 20,-19 31,-20.4 42,-18.4 50,-12 53.4,-6 54,0', rows: [[32, 20.2, 2], [22, 19.2, 2.4], [12.6, 16, 2.4]], on: [patch('band2', tube([[42, -22, 2.2], [40.4, 0, 2.2], [42, 22, 2.2]]))], thorax: '50,0 50.6,-8 55,-14 63,-17.4 71,-16.8 78,-12.6 81.4,-6.4 82.4,0', head: '78,0 78.4,-11 82,-15.4 88,-15.4 93.6,-11 96.4,-5 97,0', eye: '81.4,-13 84,-15.8 88.6,-15 92.4,-11 91.6,-9 88,-9.8 84.4,-10.6', jaws: '92,-8.6 99,-9.6 106,-6 109,-1 107,0.4! 103,-3.4 96,-4.6 92,-4', wings: [[69, -14, 92, 219], [62, -13, 62, 207]], alpha: 0.6, fur: [pelt('fuzz', [66, 0, 13, 14], 160, 3.4)] }),
  // Biting midge: short legs, a humped back, spotted wings, feathery feelers.
  midge: fly({
    legs: [[[80, -10], [92, -24], [106, -32], [120, -38]], [[70, -13], [72, -34], [62, -50], [58, -66]], [[58, -12], [44, -32], [22, -44], [4, -52]]], w: 2.4, bristles: 6, abdomen: '0,0 2,-5 9,-9.4 20,-11.6 32,-11.6 43,-9.6 50,-6 52,0', rows: [[43, 9.4, 1.4], [34.6, 11.4, 1.6], [26, 11.6, 1.8], [17.6, 11, 1.8], [9.6, 9, 1.6]],
    thorax: '46,0 46.6,-8 51,-14.6 60,-18.4 71,-18.4 81,-14.4 86.6,-7.4 87.6,0', shield: '44,0 44.8,-5.4 48,-8 52.4,-8 54.6,0', stripes: [[[82, -3.4, 1.6], [70, -4.4, 2.2], [58, -3.6, 1.4]], [[78, -10.6, 1.2], [68, -12.4, 1.8], [58, -10.6, 1.2]]], hairs: 22,
    head: '86,0 86.4,-6.4 89,-9.8 94,-10 98.4,-6.4 100,0', eye: [92.6, -5.4, 5, 4.6], face: [], kind: 'midge', wings: [66, -14, 82, 216], alpha: 0.34,
    sets: sides(as('face2', ...near(dot(98.6, -5, 2.6, false), 0.4), ...feeler(14, 1.2, 0.9, [100, -6], [112, -13], [126, -17], [142, -24])), as('bristle', ...range(13).flatMap((i) => { const [x, y] = [102.6 + i * 2.9, -(7 + i * 1.24)]; return [-1, 1].map((d) => l(`${num(x)},${num(y)} ${num(x + 1.4)},${num(y + d * 2.6)} ${num(x + 4.4)},${num(y + d * 4.6 - 1)}`, 0.3)); }))),
  }),
  // Emperor dragonfly: green chest, blue tail with a jagged black line; the wings are nets of small cells.
  dragonfly: griffin({ chest: '0,8.6 3.4,8.2 5.2,11 5.4,15 4.2,19.4 2.6,21.4 0,21.8', tail: [[0, 20, 2.7], [0, 23.4, 2.8], [0, 28, 1.75], [0, 44, 2], [0, 58, 2.5], [0, 68, 2.3], [0, 72.4, 1.5]], rows: [25, 30.6, 37, 43.6, 50.2, 56.6, 62.4, 67.2, 70.4], end: 74.3, line: [[0, 24, 0.5], [0, 34, 0.8], [0, 52, 1.1], [0, 70, 1.2]], stigma: true }),
  // Meganeura: a relative from the Carboniferous without the dark wing marks, on strong thorny legs.
  griffinfly: griffin({ chest: '0,8 3.8,7.6 6,10.6 6.2,15.4 4.8,20 3,22.2 0,22.6', tail: [[0, 20.6, 3.1], [0, 25, 2.9], [0, 34, 2.4], [0, 46, 2.3], [0, 57, 1.9], [0, 60.4, 1.2]], rows: [27, 32, 37, 42, 47, 51.6, 55.8, 59], end: 63.4, line: [], stigma: false, legs: true }),
  locust,
};
