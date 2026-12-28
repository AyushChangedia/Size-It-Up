// Bats and a sugar glider from above. Bats stand head up in percent of the wingspan; the glider lies along x in percent of its head
// and body, nose at x = 100. The skin is thin: finger bones, folds and light show through it.
import { as, brush, chance, dot, ell, f, k, l, near, patch, range, see, soft, tail, tube } from './pen.mjs';
import { transform } from './path.mjs';
import { moved, num, place } from './saurians.mjs';
import { tufts } from './pawed.mjs';

const flip = (m) => (...list) => { const all = list.flat(Infinity); return [...all, ...all.map((q) => ({ ...q, segs: transform(q.segs, m) }))]; };
const twin = flip([-1, 0, 0, 1, 0, 0]);
const sides = flip([1, 0, 0, -1, 0, 0]);
/** Fur seen from above: short strokes on an ellipse that follow the body, `turn` (dx, dy) long. */
const nap = (tone, [x, y, rx, ry], n, [dx, dy], w, a = 0.5, seed = 0) => tufts(tone, range(n).map((i) => { const t = chance(i + seed) * 6.283; const r = Math.sqrt(chance(i + seed + 300)); return [x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r]; }), dx, dy, w, a);

const FOLDS = { fox: ['3,6 10,12 14,19', '10.6,10.6 12,15.6 10.6,20', '10.6,10.6 8.6,16 5.6,21.6', '20.4,-1.6 18,9 17.4,20.4', '23,-1 26.4,8 28,18.6', '26,-2.6 34,5.6 42.4,12.6', '14,4 16,11 16.6,18'], small: ['3,6 9,12 13,18', '11,9.4 12,14.6 10.8,19', '11,9.4 8.6,15 6,21', '21,-1.4 18.6,8 17.6,18.6', '23.6,-1 27,7 28.6,16.4', '27,-2 35,5 43,11', '14.6,3 16,10 16.4,17'] };
/** Skin, arm and finger bones on the right side. */
const hand = (fox) => {
  const skin = fox ? '2.4,4 9.4,3 16.4,-1.2 21.8,-4.2! 28.6,-5.6 38,-3 46,2.6 50,8! 46.4,9.2 41.6,13.4 38,20.4! 33,17.4 28,19.4 23.8,25.4! 18,21 11,20.4 5.4,24! 4,19 3,12' : '2,4.4 9,3.4 16.6,-1 22.4,-3.8! 30,-4.6 39,-1.4 46,3.6 50,9! 45.6,9.4 40.6,12.4 37.4,18.6! 32.6,15.6 27.6,17 23.4,22.4! 17,18.8 10.4,19 5.2,23.6! 3.6,18 2.6,12';
  const bones = fox ? [[[2.4, 5.2, 1], [6.4, 7.8, 0.72], [10.6, 10.4, 0.62]], [[10.6, 10.4, 0.72], [15.6, 4, 0.6], [22, -3.6, 0.46]], [[22, -3.6, 0.4], [30, -5, 0.2], [34, -4.6, 0.12]], [[22, -3.6, 0.42], [35, -3, 0.3], [43, 1.2, 0.22], [49.6, 7.7, 0.1]], [[22, -3.6, 0.4], [31, 5.4, 0.28], [35, 12.4, 0.2], [37.9, 20, 0.1]], [[22, -3.6, 0.4], [23.6, 9, 0.3], [24, 17, 0.2], [23.8, 25, 0.1]]]
    : [[[2, 5.2, 0.8], [6.6, 7.4, 0.52], [11, 9.2, 0.46]], [[11, 9.2, 0.54], [16.4, 3.4, 0.44], [22.6, -3.2, 0.32]], [[22.6, -3.2, 0.26], [31, -3.8, 0.14], [35, -3, 0.08]], [[22.6, -3.2, 0.3], [35.6, -1.8, 0.2], [43.4, 2.4, 0.14], [49.6, 8.6, 0.07]], [[22.6, -3.2, 0.28], [31, 4.8, 0.18], [34.8, 11.4, 0.13], [37.3, 18.2, 0.06]], [[22.6, -3.2, 0.28], [23.8, 8, 0.18], [24, 15, 0.13], [23.4, 22, 0.06]]];
  return [as('membrane', f(skin)), ...[[14, 13, 6], [25, 8, 7], [36, 5, 6.4], [8, 15, 4.6]].map(([x, y, r]) => soft('gleam', x, y, r, r * 0.8, 0.12)), ...FOLDS[fox ? 'fox' : 'small'].map((q) => ({ ...see(k(q, 0.3), 0.5), tone: 'shade' })), ...range(26).map((i) => { const [x, y] = [6 + 36 * chance(i + 3), 2 + 14 * chance(i + 40)]; const a = chance(i + 80) * 2 - 1; return { ...see(k(`${num(x)},${num(y)} ${num(x + 1.6)},${num(y + 1.4 + a)} ${num(x + 2.2 + a)},${num(y + 3.6)}`, 0.09), 0.5), tone: 'shade' }; }),
    ...bones.slice(1).flatMap((one) => brush('shade', one.map(([x, y, r]) => [x + 0.7, y + 0.8, Math.max(1.5, r * 3)]), 0.12)), ...bones.flatMap((one) => as('fingers', near(tube(one), 0.12), ...one.slice(1, -1).map(([x, y, r]) => dot(x, y, r * 1.5, false)))), as('fingers', dot(...(fox ? [10.6, 10.4, 0.95] : [11, 9.2, 0.7]), false), dot(...(fox ? [22, -3.6, 0.85] : [22.6, -3.2, 0.6]), false)),
    as('claw', ...tail(fox ? [[22, -3.8, 0.4], [22.4, -6.4, 0.34], [21.6, -8.2, 0.12]] : [[22.6, -3.4, 0.26], [22.8, -5, 0.2], [22.2, -6, 0.08]]), ...(fox ? tail([[34, -4.6, 0.16], [35.2, -5, 0.12], [35.6, -4.2, 0.05]]) : []))];
};
const foot = (x, y, s) => as('fingers', near(tube([[x - 0.9 * s, y - 3.4 * s, 0.8 * s], [x, y, 0.42 * s]]), 0.16), ...range(5).map((i) => tube([[x + (i - 2) * 0.2 * s, y - 0.2 * s, 0.2 * s], [x + (i - 2) * 0.42 * s, y + 1.3 * s, 0.15 * s], [x + (i - 2) * 0.5 * s, y + 2.2 * s, 0.05 * s]])));

/** Flying fox: a dog's face, big eyes, a golden mantle, no tail. */
const fox = { at: { wingspan: ['x', -50, 50], length: ['y', -7.6, 21.6] }, sym: true, shapes: [
  ...twin(hand(true), foot(4.4, 23, 1)), as('fur', f('0,2 3.4,3.6 5,7.6 5.2,12 4.4,17 2.8,20.8 0,21.6 -2.8,20.8 -4.4,17 -5.2,12 -5,7.6 -3.4,3.6')), nap('hairlight', [0, 13, 4.4, 7.6], 90, [0.1, 1.5], 0.13, 0.5), ...twin(brush('shade', [[4.8, 8, 1.4], [4.6, 16, 1.4]], 0.3)),
  as('hood', f('0,-3 2.6,-1.6 3.8,1.6 4.4,4.6 4,7.4 2.4,9 0,9.6 -2.4,9 -4,7.4 -4.4,4.6 -3.8,1.6 -2.6,-1.6')), nap('hoodlight', [0, 3.6, 3.6, 5], 80, [0.1, 1.3], 0.13, 0.6, 50), ...twin(as('ear', near(f('1.6,-2.4 2,-4.2 3.2,-5.4! 3.8,-3.8 3.2,-1.8 2.2,-1.2'), 0.2)), soft('shade', 2.8, -3.2, 0.5, 1, 0.6)),
  as('mask', near(f('0,-7.6 0.9,-7.3 1.2,-6 1.5,-4.8 2.3,-3.4 2.4,-1.8 1.4,-0.6 0,-0.2 -1.4,-0.6 -2.4,-1.8 -2.3,-3.4 -1.5,-4.8 -1.2,-6 -0.9,-7.3'), 0.2)), nap('hairlight', [0, -2.6, 1.7, 1.8], 40, [0.05, 0.8], 0.1, 0.5, 90), ...twin(as('iris', ell(1.42, -3.7, 0.46, 0.56)), as('dark', ell(1.46, -3.72, 0.24, 0.4)), as('white', dot(1.36, -3.92, 0.09, false)), as('dark', ell(0.34, -7.3, 0.16, 0.2))),
].flat(Infinity) };
/** Small bats: a short face, ears with an inner lobe, skin between the legs, with or without a tail. */
const small = ({ ears, tailed = true, leaf = false }) => ({ at: { wingspan: ['x', -50, 50], length: ['y', -2.4, 17.6] }, sym: true, shapes: [
  as('membrane', f(tailed ? '-5.2,23.4! -3.4,16 3.4,16 5.2,23.4! 2.6,25 0,28.4! -2.6,25' : '-5.2,23.4! -3.4,16 3.4,16 5.2,23.4! 2.4,19.8 0,18.8 -2.4,19.8')), ...(tailed ? [as('fingers', near(tube([[0, 16.8, 0.6], [0, 22, 0.36], [0, 28.6, 0.12]]), 0.12))] : []),
  ...twin(hand(false), foot(4.6, 23.2, 0.7)), as('fur', f('0,1.6 2.8,3 4.2,6.4 4.3,10.6 3.4,14.6 1.8,17 0,17.6 -1.8,17 -3.4,14.6 -4.3,10.6 -4.2,6.4 -2.8,3')), nap('hairlight', [0, 10, 3.6, 6.6], 90, [0.1, 1.2], 0.12, 0.5), ...twin(brush('shade', [[4, 6.6, 1.2], [3.6, 13.6, 1.2]], 0.3)),
  ...twin(as('ear', near(f(ears), 0.2)), as('lip', patch('lip', f(moved((u, v) => [1.9 + (u - 1.9) * 0.62, -0.4 + (v + 0.4) * 0.72], ears)))), as('ear', tube([[1.9, -0.4, 0.34], [2.1, -1.4, 0.26], [2.2, -2.2, 0.1]]))),
  as('hood', f('0,-2.4 1,-2 1.7,-0.9 2.6,0.6 2.7,2.4 1.8,4.2 0,4.8 -1.8,4.2 -2.7,2.4 -2.6,0.6 -1.7,-0.9 -1,-2')), nap('hairlight', [0, 1.8, 2, 2.4], 60, [0.05, 0.9], 0.1, 0.5, 70), as('mask', f('0,-2.4 0.9,-2 1.2,-1 0,-0.5 -1.2,-1 -0.9,-2')), ...(leaf ? [as('lip', near(f('0,-1 0.5,-1.5 0.3,-2.1 0,-2.6! -0.3,-2.1 -0.5,-1.5'), 0.1))] : []), ...twin(as('dark', dot(1.2, -0.3, 0.3, false), ell(0.36, -2.1, 0.14, 0.12)), as('white', dot(1.12, -0.42, 0.08, false))),
].flat(Infinity) });

/** Sugar glider: skin from the little finger to the first toe, a dark line from the nose down its back, a bushy tail. */
const glider = () => {
  const paw = (x, y, a, n, s) => { const z = place(x, y, s, a); return as('pinkskin', near(ell(x, y, s * 0.42, s * 0.42), 0.4), ...range(n).map((i) => { const [p, q] = [-60 + (120 * i) / (n - 1), 1]; const c = (p * Math.PI) / 180; return tail([[...z(0.2 * Math.cos(c), 0.2 * Math.sin(c)), s * 0.16], [...z(q * Math.cos(c), q * Math.sin(c)), s * 0.11]]); })); };
  const skin = '72,-13 82,-30 87,-50! 70,-46 46,-43 22,-46 -4,-53! -7,-34 -5,-16 6,-8';
  return { sym: true, at: { hb: ['x', 0, 100], length: ['x', -128, 100] }, shapes: [
    as('fur', near(tube([[8, 0, 7.6], [-14, 1, 9.4], [-50, 3, 10.6], [-88, 1, 9.6], [-114, -3, 6.4], [-128, -5, 1.6]]), 0.6)), nap('hairlight', [-54, 1, 62, 8], 130, [-6, 0.6], 0.4, 0.5), nap('stripe2', [-104, -2, 20, 6], 80, [-6, 0.4], 0.5, 0.7, 40), brush('stripe2', [[-84, 0.6, 8], [-122, -4.6, 5]], 0.4), nap('fur', [-54, 1, 64, 9.6], 60, [-7, 0], 0.5, 0.9, 500),
    ...sides(as('pinkskin', tube([[78, -40, 3.4], [86, -48.6, 2.6], [89.6, -54, 2.2]]), tube([[4, -44, 3.6], [-4, -52, 2.6], [-7.4, -57, 2.2]])), paw(90, -55, -44, 5, 7.6), paw(-8, -57.6, 226, 5, 7.6), as('fringe', f(skin)), as('fur', f(moved((u, v) => [36 + (u - 36) * 0.955, v * 0.935], skin))), brush('stripe2', [[78, -44, 2.4], [46, -38, 2.4], [2, -46, 2.4]], 0.45), brush('shade', [[66, -20, 6], [40, -26, 6], [14, -20, 6]], 0.18), ...['74,-16 80,-34 85,-48', '14,-14 4,-32 -3,-49', '60,-16 58,-30 60,-42', '34,-16 34,-28 30,-42'].map((q) => ({ ...see(k(q, 0.4), 0.22), tone: 'shade' }))),
    nap('hairlight', [38, 0, 44, 38], 200, [-3.6, 0.3], 0.34, 0.4), as('fur', near(f('4,0 6,-9 18,-15 36,-17 54,-15.6 68,-12.6 78,-12 88,-9.6 96,-4.6 100,0 96,4.6 88,9.6 78,12 68,12.6 54,15.6 36,17 18,15 6,9'), 0.5)), nap('hairlight', [44, 0, 40, 13], 140, [-4, 0.2], 0.34, 0.5, 700), ...sides(brush('shade', [[60, -14, 3.4], [20, -14, 3.4]], 0.3)),
    ...brush('stripe2', [[97, 0, 1.6], [84, 0, 2.4], [50, 0, 3], [10, 0, 2.4]], 0.62), ...sides(as('ear', near(f('70,-9 66,-17 69,-25 76,-26.6 81,-21 81,-12 77,-8'), 0.5)), as('earskin', patch('earskin', f('72.4,-11 70,-17.4 72,-23 76,-24 79,-19.6 78.6,-12.6'))), soft('shade', 75, -14, 4, 5, 0.4), soft('stripe2', 70, -9, 4, 3, 0.7), soft('stripe2', 88, -7.4, 4.6, 4, 0.8), as('dark', near(ell(88.6, -7.6, 3, 3.3), 0.4)), as('white', dot(89.6, -8.9, 0.8, false)), soft('fringe', 95, -5, 3, 2.4, 0.7)), as('rose', ell(100, 0, 1.5, 1.9)),
    as('whisker', ...sides(range(4).map((i) => l(`96,-3.4 ${100 - i * 2.4},${-9 - i * 1.4} ${100 - i * 6},${-15 - i}`, 0.22)))),
  ].flat(Infinity) };
};

export const skinwings = {
  'flying-fox': fox,
  pipistrelle: small({ ears: '1,0 1.2,-2.2 2.2,-3.8 3.2,-3.4 3.6,-1.4 2.9,0.8' }),
  // The vampire bat has a leaf on its nose; the bumblebee bat big ears; neither has a tail.
  'vampire-bat': small({ ears: '1.1,0 1.4,-2.8 2.6,-4.8! 3.6,-3 3.6,-0.8 2.8,1', tailed: false, leaf: true }),
  'bumblebee-bat': small({ ears: '0.8,-0.2 1,-3.4 2.2,-5.6 3.6,-4.4 3.9,-1.6 2.9,0.8', tailed: false }),
  'sugar-glider': glider(),
};
