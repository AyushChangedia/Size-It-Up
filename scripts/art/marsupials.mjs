// Kangaroos and their kin from the side, facing right. Those that stand upright are drawn in percent of their height up to the
// crown (ears not counted), the quokka in percent of head and body. Feet on y = 0.
import { as, brush, dot, ell, f, far, k, near, patch, range, soft, tail, tube } from './pen.mjs';
import { shade } from './upright.mjs';
import { moved, num, place } from './saurians.mjs';

const eyes = (x, y, r) => [as('dark', f(`${num(x - 1.7 * r)},${num(y + 0.2 * r)}! ${num(x - 0.6 * r)},${num(y - 1.05 * r)} ${num(x + 0.7 * r)},${num(y - 0.95 * r)} ${num(x + 1.8 * r)},${num(y + 0.6 * r)}! ${num(x + 0.5 * r)},${num(y + 1.1 * r)} ${num(x - 0.7 * r)},${num(y + r)}`)), patch('hazel', dot(x + 0.06 * r, y, r * 0.92, false)), as('dark', dot(x + 0.12 * r, y, r * 0.6, false)), as('gleam', dot(x - 0.3 * r, y - 0.38 * r, r * 0.27, false))];
const leaf = (q, s, [u, v, len, w, a], tone = 'ear') => { const z = place(...q(u, v), len * s, a); const b = w / len; return [as(tone, ...near(f(moved(z, `-0.1,${num(-b * 0.5)} 0.14,${num(-b)} 0.45,${num(-b * 1.15)} 0.8,${num(-b * 0.8)} 1,0 0.82,${num(b * 0.7)} 0.5,${num(b)} 0.2,${num(b * 0.9)} -0.1,${num(b * 0.6)}`)), 0.4)), patch('earskin', f(moved(z, `0.14,${num(-b * 0.3)} 0.44,${num(-b * 0.7)} 0.76,${num(-b * 0.4)} 0.9,0 0.7,${num(b * 0.4)} 0.42,${num(b * 0.66)} 0.16,${num(b * 0.5)}`)))]; };

/** Heads in shares of their length: outline, eye, nose pad, mouth, ear. */
const HEADS = {
  roo: { line: '-0.04,-0.06 0.04,-0.21 0.17,-0.27 0.32,-0.245 0.48,-0.19 0.66,-0.155 0.82,-0.15 0.94,-0.125 1,-0.03 0.985,0.055 0.93,0.105! 0.88,0.145 0.76,0.15 0.6,0.175 0.44,0.215 0.27,0.235 0.1,0.21', eye: [0.37, -0.115, 0.05], pad: '0.885,-0.16 0.95,-0.14 1.02,-0.03 0.99,0.035 0.935,0.02 0.9,-0.05', nostril: [0.965, -0.035], mouth: '0.93,0.105 0.82,0.1 0.7,0.07 0.62,0.085', ears: [0.12, -0.2, 0.56, 0.12, -112] },
  // deep, blunt face, eyes looking forward
  short: { line: '-0.04,-0.08 0.02,-0.3 0.16,-0.41 0.34,-0.42 0.52,-0.37 0.7,-0.31 0.86,-0.27 0.97,-0.19 1,-0.05 0.985,0.08 0.92,0.17! 0.88,0.24 0.74,0.28 0.56,0.31 0.38,0.33 0.2,0.31 0.04,0.23', eye: [0.5, -0.17, 0.058], pad: '0.86,-0.29 0.95,-0.24 1.02,-0.06 0.99,0.03 0.93,0.0 0.88,-0.1', nostril: [0.955, -0.08], mouth: '0.92,0.17 0.8,0.165 0.68,0.13 0.6,0.15', ears: [0.12, -0.34, 0.52, 0.13, -116] },
};
const head = (kind, x, y, s, a, cheek) => {
  const h = HEADS[kind]; const q = place(x, y, s, a); const far2 = place(x + s * 0.11, y - s * 0.02, s, a + 14); const e = q(h.eye[0], h.eye[1]);
  return [far(leaf(far2, s, h.ears, 'far').filter((one) => one.kind !== 'c')), f(moved(q, h.line)), soft('shade', ...q(0.42, 0.2), 0.26 * s, 0.09 * s, 0.35), soft('shade', ...q(0, 0.12), 0.14 * s, 0.16 * s, 0.35), cheek ? cheek(q, s) : [], patch('pad', f(moved(q, h.pad))), as('dark', ell(...q(...h.nostril), 0.018 * s, 0.024 * s), k(moved(q, h.mouth), 0.014 * s)), soft('shade', ...e, 0.13 * s, 0.11 * s, 0.4), eyes(...e, h.eye[2] * s), leaf(q, s, h.ears)];
};
/** Long flat hind foot with its heel at x: length, number of large toes. */
const foot = (x, len, one) => { const z = (u, v) => `${num(x + u * len)},${num(v)}`; return [...near(f(`${z(-0.04, -4.4)} ${z(0.04, -7.4)} ${z(0.22, -6.8)} ${z(0.46, -4.8)} ${z(0.76, -3.9)} ${z(0.95, -2.9)} ${z(0.99, -0.9)} ${z(0.94, 0)}! ${z(0.06, 0)}! ${z(-0.04, -1.6)}`), 0.35), as('claw', one ? f(`${z(0.93, -3.6)} ${z(1.06, -2.4)} ${z(1.13, 0)}! ${z(0.92, 0)}!`) : tube([[x + 0.94 * len, -1.7, 0.95], [x + 1.02 * len, -1.2, 0.7], [x + 1.09 * len, -0.3, 0.15]])), one ? [] : [shade(k(`${z(0.62, -1.5)} ${z(0.8, -1.4)} ${z(0.93, -1.3)}`, 0.3)), as('claw', tube([[x + 0.7 * len, -0.9, 0.6], [x + 0.77 * len, -0.5, 0.4], [x + 0.81 * len, -0.1, 0.12]]))]]; };
/** A hand at the end of the arm: `n` claws, `long` how far they reach. */
const hand = (x, y, a, s, n, long) => { const q = place(x, y, s, a); return [as('palm', f(moved(q, '-0.3,-0.4 0.4,-0.5 1,-0.42 1.2,0 1,0.42 0.4,0.5 -0.3,0.4'))), as('palm', ...range(n).flatMap((i) => { const v = n === 1 ? 0 : -0.34 + (0.68 * i) / (n - 1); return tube([[...q(0.9, v), 0.24 * s], [...q(0.9 + long * 0.5, v * (1.1 + 0.2 * long)), 0.2 * s], [...q(0.9 + long, v * (1.1 + 0.34 * long) + 0.08), 0.14 * s]]); })), as('claw', ...range(n).flatMap((i) => { const v = n === 1 ? 0 : -0.34 + (0.68 * i) / (n - 1); return tube([[...q(0.88 + long, v * (1.1 + 0.34 * long) + 0.08), 0.15 * s], [...q(1.2 + long * 1.04, v * (1.1 + 0.36 * long) + 0.16), 0.11 * s], [...q(1.5 + long * 1.1, v * (1.1 + 0.36 * long) + 0.4), 0.02 * s]]); }))]; };

/** Standing on hind legs and tail. arm: [thickness, elbow, wrist, claws, their reach]. */
const upright = ({ body, thigh, hip = [27, -45.6, 9, 7.6], shank, foot: [hx, len, one], tailed, arm: { upper, fore, w: hw, n, long, turn }, face, front = [], front2 = [] }) => ({ at: { standing: ['y', -100, 0] }, shapes: [
  tail(tailed), far(tube(shank.map(([x, y, r], i) => [x + Math.min(3.6, i * 1.8), y, r * (i ? 1 : 0.8)])), foot(hx + 3.6, len, one)), far(tail(upper.map(([x, y, r], i) => [x + 2.2 * i, y - 0.8 * i, r])), tail(fore.map(([x, y, r]) => [x + 4.4, y - 1.6, r]))), hand(fore.at(-1)[0] + 4.4, fore.at(-1)[1] - 1.6, turn, hw, n, long),
  f(body), front, soft('shade', 40, -26, 14, 8, 0.4), ...near(tube(shank), 0.4), dot(...shank[0], false), ...near(f(thigh), 0.4), ell(...hip), soft('tint', 32, -42, 13, 8, 0.25), soft('shade', 27, -26, 12, 5, 0.3), foot(hx, len, one), front2,
  ...near([...tail(upper), dot(...upper[0], false)], 0.4), ...near(tail(fore), 0.4), dot(fore[0][0], fore[0][1], fore[0][2] * 1.02, false), ell(upper[0][0] - 0.6, upper[0][1], upper[0][2] * 1.24, upper[0][2] * 1.5), hand(...fore.at(-1).slice(0, 2), turn, hw, n, long), face,
].flat(Infinity) });

export const marsupials = {
  // Red kangaroo, an old male at ease: weight on the long feet and the tail, muscular arms, white stripe on the cheek.
  kangaroo: upright({
    body: '22,-26 17.6,-34 17.4,-45 21.4,-57 27.6,-68.6 33.4,-78 37.4,-86 40,-93 48.6,-90 49,-83 52.6,-75.6 54.6,-67 53,-56.6 51.4,-47 48,-36 40,-27 31,-22.6',
    thigh: '18.6,-40 25,-49.6 36,-50 46,-42.6 52,-33.6 50.4,-28 43,-25 34,-22.4 25,-22.6 19.6,-30', shank: [[47.4, -30.6, 4.6], [41, -21.6, 3.7], [33.4, -12.4, 2.6], [28, -6.4, 2.3]], foot: [25.6, 21],
    tailed: [[25, -33, 7.4], [15, -24.4, 5.9], [6, -15.8, 4.5], [-4, -8.6, 3.4], [-15, -4.8, 2.6], [-26, -2.8, 1.9], [-34, -1.9, 1]],
    arm: { upper: [[44.4, -74.6, 4.8], [45, -67.6, 4.6], [46.4, -61, 3.3]], fore: [[46.4, -61.4, 3.3], [51.6, -57, 2.7], [57, -53.6, 1.7]], w: 2.3, n: 4, long: 0.7, turn: 34 },
    front: brush('fair', [[47.6, -86, 4], [52.6, -76, 5], [55, -64, 6], [53.6, -52, 7], [50, -40, 6]], 0.75), front2: brush('fair', [[48, -29, 3], [40, -19.6, 2.4], [32.6, -10.6, 2]], 0.3),
    face: head('roo', 41.4, -92.6, 18, 14, (q, s) => [brush('fair', [[...q(0.3, 0.08), 0.06 * s], [...q(0.52, 0.03), 0.06 * s], [...q(0.74, 0.01), 0.07 * s]], 0.85), soft('fair', ...q(0.7, 0.13), 0.2 * s, 0.07 * s, 0.8), soft('dark', ...q(0.8, -0.03), 0.09 * s, 0.06 * s, 0.55)]),
  }),
  // Procoptodon: heavier, face as short as a koala's, two very long clawed fingers on each hand and a single toe on each foot.
  procoptodon: upright({
    body: '20,-26 14.6,-35 14,-47 18,-59 24.6,-70 31,-79 35,-86.6 36.6,-93 48,-90 50.6,-83 55.6,-75 58,-66 57,-55 55,-46 51,-35 42,-26.6 31,-22',
    thigh: '15,-41 22,-51 35,-52 47,-44 54,-34.6 52.4,-28.4 45,-24.6 35,-21.6 24.6,-22 17,-30', shank: [[48.6, -31, 5.8], [42, -21.8, 4.9], [35, -13, 3.7], [30, -6.6, 3.2]], foot: [27, 19, true],
    tailed: [[24, -32, 8.6], [14, -23.4, 7.2], [5, -15, 5.7], [-4, -8.8, 4.4], [-13, -5.4, 3.3], [-22, -3.4, 2.4], [-28, -2.4, 1.4]],
    arm: { upper: [[46, -75, 5.4], [47, -66.6, 5], [49, -58.6, 3.6]], fore: [[49, -59, 3.6], [57, -56.6, 2.9], [65.6, -58.6, 1.9]], w: 2.1, n: 2, long: 3.2, turn: -26 },
    front: brush('fair', [[49, -85, 4], [56, -75, 5], [59, -64, 6], [57, -52, 7], [53, -40, 6]], 0.6),
    face: head('short', 37.4, -89.8, 16.6, 10, (q, s) => [soft('fair', ...q(0.7, 0.2), 0.24 * s, 0.11 * s, 0.7), soft('shade', ...q(0.66, -0.16), 0.1 * s, 0.1 * s, 0.3)]),
  }),
  // Quokka: round body, short round ears, a thin tail and corners of the mouth that point upwards.
  quokka: { at: { hb: ['x', 0, 100] }, shapes: [
    ...tail([[8, -17, 4], [-3, -10, 3.1], [-16, -5.4, 2.4], [-30, -3, 1.9], [-44, -2, 1.3], [-52, -1.6, 0.7]]), far(f('24,-9 34,-9 46,-6 56,-3.6 58,-1.4 57,0! 26,0!'), f('73,-30 82,-28 83,-16 82,-8 85,-4 88.6,-2.4 89,0! 79,0! 77.6,-8 74,-18')),
    f('0,-24 1,-38 8,-51 20,-60 34,-63.6 48,-61.6 60,-56.6 70,-53 80,-46 82,-34 76,-23 64,-15.6 48,-12 30,-10 12,-11 3,-16'), soft('fair', 62, -15, 22, 9, 0.75), soft('shade', 40, -13, 16, 8, 0.35), soft('tint', 30, -58, 20, 8, 0.25),
    ...near(f('6,-28 13,-42 28,-47 41,-38 43,-24 36,-13 24,-8 12,-11 6,-18'), 0.6), ell(17, -37, 12, 11), ...near(f('14,-3.4 17,-8.6 25,-9.6 34,-7.4 44,-5 50.6,-2.8 51,-1 50,0! 16,0!'), 0.6), soft('tint', 20, -38, 9, 7, 0.25),
    ...near(f('62,-34 72,-34 76,-24 74.6,-14 74,-8 77,-4 81.6,-2.4 82,0! 70,0! 69,-8 66,-16 62,-24'), 0.7), ell(66.6, -35, 7, 7),
    far(f('80.1,-60 79.4,-65.2 81.6,-69.3 85.3,-69.6 87.1,-66.4 86.1,-60.7')), f('66,-46 68.6,-55.6 75,-62.6 83,-63.6 89.6,-59 94.6,-53 99,-49 100,-45.4 99.4,-41.4 96.4,-38.4 90,-35.4 81,-33 72.6,-34 67,-39'),
    soft('fair', 88, -36.4, 9, 4.4, 0.7), soft('shade', 70, -38, 7, 7, 0.35), patch('pad', f('101,-51 97.4,-49.6 95.6,-46.4 97,-43.8 101,-43')), as('dark', k('98.4,-43.4 97.2,-41 93,-39.6 88.6,-41 86.4,-43.4', 0.5), ell(98.6, -46.4, 0.7, 0.8)), soft('shade', 87, -51.4, 5, 4.4, 0.4), eyes(87, -51.6, 2.3),
    as('ear', ...near(f('72.3,-58 70.8,-63.1 72.3,-68.3 76,-70.5 79.7,-68.9 80.9,-64.6 79.4,-59.7'), 0.8)), patch('earskin', f('74.2,-59.7 73,-63.4 74.2,-67.1 76.4,-68.3 78.7,-66.8 79.1,-63.7 77.9,-60.8')),
    as('claw', ...[49, 45.4, 81, 78, 75.4].map((x) => tube([[x - 1.6, -1.6, 0.7], [x + 0.4, -1.2, 0.5], [x + 2, -0.2, 0.16]]))), as('streak', ...[[93, -43, 103, -46], [93, -42, 104, -42], [92.6, -41, 102, -37.6]].map(([a, b, c, d]) => k(`${a},${b}! ${(a + c) / 2},${b - 0.8} ${c},${d}!`, 0.24))),
  ].flat(Infinity) },
};
