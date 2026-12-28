// Salamanders, worms, eels, otters and the weasel, facing right, in percent of their measured length (rear x = 0, front x = 100).
// Salamanders are seen from above and symmetrical about y = 0; the newt, the eels and the furry ones stand sideways.
import { as, chance, dot, ell, f, far, k, l, near, patch, range, see, tail, tube } from './pen.mjs';
import { bead, eye, toes, whiskers } from './furry.mjs';
import { sides } from './insects.mjs';
import { both } from './bugs.mjs';
import { shade } from './upright.mjs';

const at = { length: ['x', 0, 100] };
/** A limb with toes seen from above: points [x, y, r] from the trunk to the foot, then where each toe ends. */
const paw = (w, pts, ends, r) => { const [x, y] = pts.at(-1); return [...near(ends.map(([a, b]) => tail([[x, y, r * 1.25], [(x + a) / 2, (y + b) / 2, r], [a, b, r * 0.62]])), w), ...near(tail(pts), w), ...ends.map(([a, b]) => tail([[x, y, r * 1.1], [(x + a) / 2, (y + b) / 2, r * 0.9], [a, b, r * 0.6]]))]; };
/** Rings across a worm that lies along `mid` (a function of x) with radius `r` (a function of x). */
const ringed = (n, w, mid, r, from = 1, to = 99) => shade(...range(n).map((i) => { const x = from + ((to - from) * (i + 0.5)) / n; const [y, h] = [mid(x), r(x)]; return k(`${x + 0.15},${(y - h).toFixed(2)} ${x - 0.12},${y.toFixed(2)} ${x + 0.15},${(y + h).toFixed(2)}`, w); }));
const wormy = (mid, r, n = 60) => tube(range(n + 1).map((i) => { const x = (100 * i) / n; return [x, mid(x), Math.max(0.02, r(x))]; }));

export const slippery = {
  // ───────── salamanders ─────────
  // Chinese giant salamander: flat broad head, tiny eyes, folds of skin along the flanks.
  'giant-salamander': { at, shapes: [
    sides(paw(0.4, [[72, -5, 2.3], [75, -10.6, 1.9], [80, -13, 1.5]], [[84.6, -15.4], [85.4, -13], [84, -10.6], [80.6, -16.6]], 0.55), paw(0.4, [[43, -4.6, 2.4], [39, -10.2, 2], [42, -13.6, 1.6]], [[46.8, -15.6], [46, -17.4], [43, -18.2], [39.6, -17.4], [47.4, -13.2]], 0.55)),
    both('0,0 3,-1.8 10,-2.8 20,-3.2 30,-3.6 38,-4.4! 42,-6 50,-6.8 58,-6.9 66,-6.7 74,-6 79,-5.8 84,-7.8 90,-8.6 95.4,-7.4 99,-4 100,0'), as('fold2', ...sides(near(f('44,-6 50,-7.7 54,-6.8 58,-8 63,-6.9 67,-7.7 73,-6 66,-5.4 56,-5.2 48,-5'), 0.3))),
    shade(k('2,0 20,0 38,0', 0.6), k('44,0 60,0 76,0', 0.3), ...sides(k('82,-6 88,-4.6 95,-4.8', 0.3)), ...range(12).map((i) => k(`${8 + i * 2.6},-2.8 ${7.4 + i * 2.6},-1.4`, 0.25)), ...range(12).map((i) => k(`${8 + i * 2.6},2.8 ${7.4 + i * 2.6},1.4`, 0.25))), as('knob', ...range(40).map((i) => dot(82 + chance(i) * 15, (chance(i + 50) * 2 - 1) * 5.6, 0.22, false))),
    ...sides(as('dark', dot(94, -4.5, 0.5, false)), as('dark', dot(98.6, -1.4, 0.2, false))),
  ] },
  // Fire salamander: black with yellow, glands behind the eyes, a round tail.
  'fire-salamander': { at, shapes: [
    sides(paw(0.4, [[75, -4, 1.9], [79, -9.6, 1.6], [84.4, -10.6, 1.2]], [[88.4, -13.6], [89.6, -11.4], [88.8, -8.8], [85, -14]], 0.6), paw(0.4, [[47, -4, 2], [42, -10, 1.7], [44.6, -14, 1.3]], [[49.6, -15.8], [48.4, -18], [45, -18.8], [41.4, -17.6], [49.6, -13.2]], 0.6)),
    both('0,0 4,-1 14,-2 26,-2.7 36,-3 43,-3.4! 47,-4.8 54,-5.7 62,-5.8 70,-5.2 77,-4.3 81,-4.5 85,-6.4 90,-6.8 95,-5.6 99,-2.8 100,0'),
    patch('flame', ...sides(f('90,-8 91,-4.4 86,-3 82.4,-4.4 82,-8'), f('78,-6 79,-3 71,-1.6 60,-2.2 55,-3.6 57,-5.2 66,-4.4 72,-6.4'), f('50,-6.6 52,-2.8 46,-1.4 41,-2.2 42,-6'), ell(33, -1.6, 4, 1), ell(21, -1.2, 3.4, 0.9), ell(11, -0.8, 2.4, 0.7), ell(79.6, -9.6, 1.4, 1), ell(42.6, -10.6, 1.4, 1.2))), shade(...range(11).map((i) => k(`${50 + i * 2.6},-5.6 ${49.6 + i * 2.6},-3.8`, 0.28)), ...range(11).map((i) => k(`${50 + i * 2.6},5.6 ${49.6 + i * 2.6},3.8`, 0.28))), as('knob', ...sides(range(6).map((i) => dot(83 + i * 1, -4.4 + Math.abs(i - 2.5) * 0.12, 0.24, false)))),
    ...sides(near(as('eye', ell(93.2, -4.7, 1.5, 1.1)), 0.4), as('gleam', dot(92.9, -5.1, 0.3, false)), as('dark', dot(98.6, -1.3, 0.22, false))),
  ] },
  // Olm: blind cave dweller, red gills, legs like matchsticks with three and two toes.
  olm: { at, shapes: [
    sides(paw(0.3, [[80, -1.6, 0.75], [82.4, -4.6, 0.62], [86, -5.8, 0.5]], [[88.6, -7], [89, -5.6], [87.6, -4.6]], 0.3), paw(0.3, [[32, -1.4, 0.75], [30, -4.6, 0.62], [32.4, -6.8, 0.5]], [[35, -7.6], [33.8, -8.8]], 0.3)), sides(as('gill', ...range(3).flatMap((i) => near([tail([[86, -1.8, 0.6], [84.4 - i * 1.3, -3.6 - i * 0.2, 0.55], [82.4 - i * 2.1, -4.8 + i * 0.7, 0.3]]), ...range(5).map((j) => l(`${84.8 - j * 0.7 - i * 1.4},${-3.1 - j * 0.4 + i * 0.5}! ${83.4 - j * 0.8 - i * 1.5},${-4.8 - j * 0.36 + i * 0.6}!`, 0.36))], 0.2)))),
    both('0,0 1.6,-1.5 6,-2.1 14,-1.9 22,-1.6 30,-1.6 40,-1.8 52,-1.9 64,-1.9 74,-1.8 82,-1.8 86,-2.3 90,-2.5 94,-1.9 98,-1.3 99.8,-0.7 100,0'), shade(k('2,0 12,0 26,0', 0.3), ...range(24).map((i) => k(`${34 + i * 1.9},-1.8 ${33.8 + i * 1.9},-0.9`, 0.14)), ...range(24).map((i) => k(`${34 + i * 1.9},1.8 ${33.8 + i * 1.9},0.9`, 0.14))), ...sides(as('dark', dot(93.4, -1.3, 0.16, false))),
  ] },
  // Smooth newt, male in spring: wavy crest, dark spots, orange belly.
  newt: { at, shapes: [
    far(...near(tail([[77, 3, 1.5], [80, 7, 1.1], [83.6, 10.2, 0.9]]), 0), tail([[83.6, 10.2, 0.7], [87.6, 10.6, 0.3]]), tail([[83.6, 10.2, 0.7], [86.8, 12.2, 0.3]]), ...near(tail([[49, 3, 1.7], [54, 7.4, 1.2], [58, 10.2, 0.9]]), 0), tail([[58, 10.2, 0.7], [62.4, 10.4, 0.3]]), tail([[58, 10.2, 0.7], [61.4, 12.2, 0.3]])),
    as('crest2', f('0,1.2 6,-2.6 14,-5.4 22,-6.2 30,-6.2 36,-5.4 40,-4.8! 44,-6.6 47,-5.6 51,-8 54,-6.8 58,-9.2 61,-7.6 65,-9.6 68,-7.6 72,-8.8 75,-6.8 79,-7 83,-4.6! 80,0 44,2 38,4.6 28,5.8 18,5.4 8,3.4')),
    f('4,1 14,-1 26,-2 38,-3 48,-4.4 58,-5.2 68,-5 76,-4.4 82,-4.6 88,-4.8 93,-3.8 98,-1.4 100,0.6 98.6,2 93,2.8 87,3.2 81,3.6 74,4.6 64,5.4 54,5.2 46,4 36,2.8 24,2.4 12,2'),
    patch('flame', f('100,1.4 92,1.8 84,2 74,2.8 62,3.4 50,2.6 45,2.8 47,4.3 55,5.4 65,5.5 75,4.6 83,3.4 93,2.9 99,2.2')), patch('flame', f('38,3.4 28,4.2 18,3.8 8,2.4 8,4 18,6.4 30,6.8 38,5.6')), patch('spots', ...range(46).map((i) => { const x = 4 + chance(i) * 84; const top = x < 40 ? -5 : -5; return ell(x, top + 1 + chance(i + 60) * 8.6, 0.7 + chance(i + 20) * 0.7, 0.6 + chance(i + 21) * 0.5); })),
    ...near(tail([[74, 2.4, 1.9], [71.6, 7.4, 1.4], [75, 11.4, 1]]), 0.5), ...[[79.4, 11], [79.4, 12.8], [77, 14.2], [74, 14.2]].flatMap(([x, y]) => tail([[75, 11.4, 0.8], [x, y, 0.35]])), ...near(tail([[46, 2.4, 2.1], [41, 6.6, 1.5], [44.6, 11.2, 1.1]]), 0.5), ...[[49.6, 10.4], [50, 12], [48.4, 13.8], [45.6, 14.6], [42.8, 13.8]].flatMap(([x, y]) => tail([[44.6, 11.2, 0.8], [x, y, 0.35]])),
    patch('stripe2', tube([[100, -0.6, 0.4], [94, -1.8, 0.7], [86, -1.8, 0.4]])), ...eye(92.4, -2.4, 1.15, 0.6, 1.25), as('dark', k('99.6,1 95,1.2 90,1', 0.35), dot(99, -0.4, 0.2, false)),
  ] },
  // Axolotl from above: a wide smiling head, six feathery gills, a fin along the tail.
  axolotl: { at, shapes: [
    sides(paw(0.4, [[62, -5, 1.9], [60.6, -11.4, 1.5], [63, -15.6, 1.1]], [[67, -17.6], [66, -19.8], [62.6, -20.4], [67.4, -15.2]], 0.5), paw(0.4, [[41, -4.6, 2.1], [37, -10, 1.6], [39.6, -14, 1.2]], [[44, -16.2], [43, -18.2], [39.6, -19], [36, -17.6], [44.4, -13.8]], 0.5)),
    sides(as('gill', ...[[80, -11.4, 74, -17.6], [79, -9.6, 69, -13.4], [78, -8, 66.6, -8.6]].flatMap(([x, y, a, b], i) => near([tail([[84 - i * 0.6, -6.4, 1.2], [x, y, 0.9], [a, b, 0.4]]), ...range(9).flatMap((j) => { const t = 0.16 + j * 0.095; const p = [x + (a - x) * t, y + (b - y) * t]; const n = Math.hypot(a - x, b - y); const u = [(a - x) / n, (b - y) / n]; return [1, -1].map((s) => l(`${p[0].toFixed(2)},${p[1].toFixed(2)}! ${(p[0] + u[0] * 1.8 - s * u[1] * 2).toFixed(2)},${(p[1] + u[1] * 1.8 + s * u[0] * 2).toFixed(2)}!`, 0.5)); })], 0.25)))),
    both('0,0 5,-1 16,-2 28,-3.2 37,-4.4 45,-6 55,-6.6 65,-6.4 73,-5.8 78,-6 83,-8.2 89,-9.4 95,-8 99,-4.4 100,0'), as('fin3', ...sides(see(f('0,0 6,-1.8 16,-3 26,-3.4 34,-2.6 26,-1 12,-0.4'), 0.4))), shade(k('4,0 24,0 44,0', 0.5), ...range(10).map((i) => k(`${46 + i * 2.7},-6.2 ${45.6 + i * 2.7},-4.2`, 0.26)), ...range(10).map((i) => k(`${46 + i * 2.7},6.2 ${45.6 + i * 2.7},4.2`, 0.26))), patch('fleck2', ...range(50).map((i) => ell(12 + chance(i) * 84, (chance(i + 60) * 2 - 1) * 5, 0.24, 0.24))),
    ...sides(near(as('dark', dot(93.6, -5.7, 0.9, false)), 0.5), as('gleam', dot(93.3, -6, 0.25, false)), as('dark', dot(98.8, -1.9, 0.2, false))), shade(k('97.4,-5 99,-2.4 99.4,0 99,2.4 97.4,5', 0.3)),
  ] },
  // ───────── worms ─────────
  earthworm: { at, shapes: (() => { const mid = (x) => 0.9 * Math.sin(x / 9); const r = (x) => (x < 6 ? 0.5 + x * 0.2 : x > 93 ? 1.75 - ((x - 93) / 7) ** 2 * 1.35 : 1.75) + (x > 66 && x < 75 ? 0.24 : 0); return [wormy(mid, r), as('saddle2', tube(range(8).map((i) => { const x = 66.4 + i * 1.2; return [x, mid(x), r(x) * 1.02]; }))), ringed(110, 0.16, mid, r), patch('line3', tube(range(40).map((i) => { const x = 3 + i * 2.4; return [x, mid(x) - r(x) * 0.4, 0.12]; })))]; })() },
  // Giant Gippsland earthworm: fifty times as long as it is thick, blue-grey with a dark purple front third.
  'giant-earthworm': { at, shapes: (() => { const mid = (x) => 1.9 * Math.sin(x / 7.4) + 0.5 * Math.sin(x / 3.1 + 1); const r = (x) => (x < 5 ? 0.3 + x * 0.14 : x > 95 ? 1 - ((x - 95) / 5) ** 2 * 0.72 : 1); const part = (tone, from, to) => patch(tone, tube(range(24).map((i) => { const x = from + ((to - from) * i) / 23; return [x, mid(x), r(x) * 1.1]; }))); return [wormy(mid, r, 120), ...range(9).map((i) => part('front5', 62 + i * 1.2, 100)).map((q) => ({ ...q[0], alpha: 0.24 })), part('saddle2', 82, 87.6), ringed(230, 0.09, mid, r), patch('line3', tube(range(48).map((i) => { const x = 2 + i * 2; return [x, mid(x) - r(x) * 0.42, 0.07]; })))]; })().flat(Infinity) },
  // Medicinal leech: olive with orange lines, a sucker at either end.
  leech: { at, shapes: (() => { const r = (x) => 6.2 * Math.sin(Math.PI * Math.min(1, (x * 0.92 + 9) / 112)) ** 0.7 * (x > 78 ? 1 - ((x - 78) / 22) ** 1.6 * 0.68 : 1); const mid = (x) => 0.8 * Math.sin(x / 13); return [as('sucker', ...near(ell(3.6, mid(3), 3.6, 4.4), 0.6)), tube(range(41).map((i) => { const x = 3 + i * 2.4; return [x, mid(x), r(x)]; })), dot(97.4, mid(98), 2.6, false), ...[-0.62, -0.26, 0.26, 0.62].map((q) => patch('line3', tube(range(38).map((i) => { const x = 5 + i * 2.4; return [x, mid(x) + r(x) * q, 0.42]; })))).flat(), patch('spots', ...range(36).map((i) => { const x = 8 + i * 2.4; return ell(x, mid(x) + r(x) * (i % 2 ? 0.44 : -0.44), 0.6, 0.45); })), ringed(74, 0.2, mid, r, 5, 98), as('dark', ...sides(dot(97.6, -1.2, 0.24, false), dot(96, -1.7, 0.24, false)))]; })() },
  // Beef tapeworm: a head no larger than a pinhead, then ever wider links. Drawn wider than life.
  tapeworm: { at, shapes: (() => { const mid = (x) => 1.5 * Math.sin(x / 6.4) + 0.5 * Math.sin(x / 2.3); const r = (x) => 0.18 + 1.25 * Math.min(1, (99 - x) / 62); return [wormy(mid, (x) => (x > 97.6 ? 0.5 * Math.sqrt(Math.max(0, 1 - ((x - 98.8) / 1.2) ** 2)) + 0.06 : r(x)), 140), ringed(96, 0.2, mid, r, 0.6, 92), patch('line3', tube(range(56).map((i) => { const x = 1 + i * 1.5; return [x, mid(x) + r(x) * (i % 2 ? 0.3 : -0.3), 0.14]; }))), as('dark', dot(99.2, mid(99.2) - 0.18, 0.11, false), dot(99.2, mid(99.2) + 0.2, 0.11, false))]; })() },
  // Bootlace worm: black, flat and endlessly long. Drawn wider than life.
  bootlace: { at, shapes: (() => { const mid = (x) => 1.8 * Math.sin(x / 5.2) + 0.7 * Math.sin(x / 2.1 + 1); const r = (x) => Math.min(0.75, 0.2 + x * 0.1) * (x > 97.4 ? 1.25 - (x - 97.4) * 0.22 : 1); return [wormy(mid, r, 160), patch('line3', tube(range(66).map((i) => { const x = 1 + i * 1.5; return [x, mid(x) - r(x) * 0.36, 0.1]; }))), patch('pale', ell(100, mid(100), 1, 1)), as('dark', dot(99, mid(99) - 0.3, 0.1, false))]; })() },
  // Caenorhabditis elegans: clear as glass, with gullet, gut and eggs.
  nematode: { at, shapes: (() => { const mid = (x) => 4.4 * Math.sin(x / 13.4 + 0.5); const r = (x) => 3.3 * (x < 34 ? (x / 34) ** 0.75 : x > 82 ? 1 - ((x - 82) / 18) ** 1.7 * 0.66 : 1); const run = (a, b, n, q, w) => tube(range(n).map((i) => { const x = a + ((b - a) * i) / (n - 1); return [x, mid(x) + r(x) * q, w(x)]; })); return [wormy(mid, r, 80), dot(99.2, mid(99.2), 1.05, false), patch('gut', run(12, 80, 40, -0.2, (x) => r(x) * 0.42)), patch('egg2', ...range(9).map((i) => { const x = 42 + i * 3; return ell(x, mid(x) + r(x) * 0.42, 1.35, 1); })), patch('gullet', run(82, 98.6, 14, 0, () => 0.42), ell(92, mid(92), 2, 1.2), ell(83, mid(83), 1.7, 1.4)), shade(ringed(90, 0.08, mid, r, 4, 97)), as('dark', k(`99.6,${mid(99.6).toFixed(2)} 97.6,${mid(97.6).toFixed(2)}`, 0.2))]; })() },
  // Giant siphonophore: swimming bells at the front, then a cord of stomachs and stinging threads. Drawn wider than life.
  siphonophore: { at, shapes: (() => { const mid = (x) => 0.9 * Math.sin(x / 11); return [as('thread', ...range(150).map((i) => { const x = 0.4 + (i / 150) * 90; const h = 2.4 + chance(i) * 3.4; return l(`${x.toFixed(2)},${mid(x).toFixed(2)} ${(x - 0.5 + chance(i + 7) * 0.8).toFixed(2)},${(mid(x) + h * 0.5).toFixed(2)} ${(x - 1.3 + chance(i + 9) * 1.6).toFixed(2)},${(mid(x) + h).toFixed(2)}`, 0.16); })), wormy(mid, () => 0.34, 80), as('stomach', ...range(60).map((i) => { const x = 1 + (i / 60) * 88; return ell(x, mid(x) + 0.6, 0.42, 0.8); })), as('bells', ...range(9).flatMap((i) => [1, -1].map((s) => { const x = 91 + i * 0.92; const y = mid(94); const h = 2.7 - i * 0.12; return near(f(`${x},${y} ${x - 0.7},${y + s * h * 0.5} ${x - 0.3},${y + s * h}! ${x + 0.5},${y + s * h * 1.02} ${x + 0.8},${y + s * h * 0.5} ${x + 0.6},${y}`), 0.18); }))), as('stomach', ell(99.2, mid(99), 0.8, 0.5))]; })() },
  // Giant tube worms at a hot spring: white tubes, red plumes. The tallest one is measured.
  'tube-worm': { at: { length: ['y', -100, 0] }, shapes: (() => {
    const plume = (x, y, h, lean) => { const w = h * 0.2; const at2 = (u, t) => `${(x + lean * t + u * w * Math.sin(Math.PI * (0.14 + t * 0.78)) ** 0.8).toFixed(2)},${(y - h * t).toFixed(2)}`; return [as('plume2', ...range(11).flatMap((i) => { const u = (i - 5) / 5; return near(tube([[x + u * w * 0.34, y + 1, 0.5], [x + lean * 0.5 + u * w, y - h * 0.5, 0.75], [x + lean + u * w * 0.62, y - h * (0.99 - Math.abs(u) * 0.12), 0.24]]), 0.16); })), as('plume3', ...range(8).flatMap((j) => { const t = 0.12 + j * 0.1; return k(`${at2(-0.9, t + 0.05)} ${at2(0, t)} ${at2(0.9, t + 0.05)}`, 0.16); }))]; };
    const one = (x0, x1, y, r, h, lean) => [plume(x1, y, h, lean), ...near(tube([[x0, 0, r * 0.8], [x0 + (x1 - x0) * 0.3 + 0.8, y * 0.34, r], [x0 + (x1 - x0) * 0.72 - 0.6, y * 0.7, r * 1.06], [x1, y, r * 1.2]]), 0.4), as('collar3', ...near(ell(x1, y, r * 1.3, r * 0.5), 0.3)), shade(...range(Math.round(-y / 7)).map((i) => { const t = (i + 0.7) / Math.round(-y / 7); const cx = x0 + (x1 - x0) * t; return k(`${(cx - r).toFixed(2)},${(y * t - 0.4).toFixed(2)} ${cx.toFixed(2)},${(y * t + 0.6).toFixed(2)} ${(cx + r).toFixed(2)},${(y * t - 0.4).toFixed(2)}`, 0.3); }))];
    return [one(-9, -18, -44, 1.5, 13, -3), one(9, 18.6, -52, 1.6, 14, 3), one(-5, -10, -63, 1.8, 15, -1.6), one(5, 10.4, -73, 1.9, 16, 1.6), one(0, 0, -80.4, 2.2, 19.8, 0.2)].flat(3);
  })() },
  // ───────── eels ─────────
  'european-eel': { at, shapes: [
    as('fin3', f('66,-2.5 60,-3.8 46,-4.2 30,-4 16,-3.2 6,-1.8 0,0.1 5,2 16,3.3 30,3.9 44,3.6 52,2.4! 40,0 20,0 60,-1')), f('0.6,0.1 10,-1.5 24,-2.5 40,-3 56,-3.2 72,-3.2 84,-2.9 91,-2.6 96,-1.7 99.6,-0.3 100,0.4 97.4,1.3 92,1.9 86,2.7 72,3.1 56,3 40,2.6 24,2 10,1.2'),
    ...near(f('83,-0.6 79.6,-1.9 76.4,-1.5 75.6,0 77.4,1.5 80.6,1.5 83,0.8'), 0.3), shade(k('84.6,-1.2 84,0.4 84.8,1.4', 0.3), ...range(3).map((i) => k(`${81.6 - i * 0.2},${-0.7 + i * 0.7} 77.4,${-1 + i * 0.9}`, 0.14)), k('83,-0.2 60,0 30,-0.2 6,0.1', 0.14)), as('dark', k('99.7,0.7 97,0.5 94.6,0.7', 0.22), dot(98.8, -0.4, 0.14, false)), ...eye(95.4, -0.8, 0.62, 0.55, 1.2),
  ] },
  // Electric eel: no fin on the back, one long ruffle below, blunt flat head.
  'electric-eel': { at, shapes: [
    as('fin3', f('0,0.4 10,2 24,3.8 42,5.6 60,6.8 74,6.8 79,5! 60,2 30,1')), shade(...range(52).map((i) => k(`${4 + i * 1.42},${0.9 + i * 0.075} ${3.2 + i * 1.42},${1.8 + i * 0.1}`, 0.16))), f('0,0.3 8,-0.8 20,-2 36,-3.2 52,-4 68,-4.4 80,-4.4 88,-4.2 94,-3.4 98.6,-1.6 100,0.4 98.8,1.8 95,2.8 90,3.6 82,4.6 70,4.6 54,4 36,2.8 20,1.7 8,0.9'),
    patch('flame', f('100,1 94,1.2 88,1.8 80,2.8 68,3.5 56,3.5 40,3! 56,4.2 70,4.65 82,4.65 90,3.6 98,2.2')), ...near(f('86,0.2 82.4,-1 79.6,-0.4 79.4,1 81.6,2.2 84.6,1.8'), 0.4), shade(k('87.4,-0.8 87,0.8 87.6,2', 0.35), k('86,-1.4 60,-1.6 30,-0.8 6,0', 0.2)), as('dark', k('99.6,0.9 96,1.1 92,0.7', 0.3), dot(99, -0.6, 0.2, false), ...range(16).map((i) => dot(88 + chance(i) * 9, -3 + chance(i + 30) * 3, 0.13, false))), ...bead(94.4, -1.6, 0.42),
  ] },
  // Giant moray: deep body, mouth agape, black freckles that grow into rosettes.
  moray: { at, shapes: [
    as('fin3', f('86,-5.4 78,-7.6 62,-8.2 44,-7.8 26,-6 12,-3.6 0,0.3 8,2.2 20,3.6 34,4.6 46,4.6! 40,0 70,-2')), f('0.6,0.3 10,-2 24,-4 40,-5.3 56,-5.8 70,-5.9 80,-5.7 88,-5.2 93,-4.4 97.4,-2.8 100,-1.4 99.6,-0.6 95,-0.2 91,0.3 90.4,1 94,1.7 98.4,1.9 98.8,2.6 96,3.6 90,4.4 82,5.2 70,5.4 56,5.2 40,4.4 24,3 10,1.6'),
    as('gape', f('98.8,-0.6 95,-0.2 91,0.4 90.6,0.9 94,1.6 98,1.8! 96.4,0.6')), as('fang', ...range(6).map((i) => f(`${98.4 - i * 1.2},${-0.6 + i * 0.12}! ${98.9 - i * 1.2},${-0.6 + i * 0.12}! ${98.5 - i * 1.2},${0.4 + i * 0.02}!`)), ...range(5).map((i) => f(`${97 - i * 1.2},1.8! ${97.5 - i * 1.2},1.85! ${97.2 - i * 1.2},0.95!`))),
    patch('spots', ...range(120).map((i) => { const x = 3 + chance(i) * 88; const h = x < 40 ? 1.4 + x * 0.12 : 6; const s = x > 80 ? 0.45 : 0.6 + chance(i + 5) * 0.75; return ell(x, -0.6 + (chance(i + 200) * 2 - 1) * h, s * 1.15, s * 0.85); })), as('dark', ell(80.4, 0.4, 1, 0.8)), shade(k('84,-3.4 83,-0.6 84,2.6', 0.25), k('88,3.8 92,2.9 96,3', 0.2)), as('dark', dot(98.6, -2, 0.2, false)), l('99.2,-1.9 100.4,-2.9', 0.4), ...eye(93.8, -2.3, 0.72, 0.5, 1.25),
  ] },
  // Pikaia: a swimming leaf with bands of muscle, one of the first animals with a rod in its back.
  pikaia: { at, shapes: [
    as('fin3', f('0,-0.4 6,-3.6 14,-5.6 26,-6.2 44,-6.8 62,-6.6 76,-5 86,-2.6! 80,1 60,5.4 40,5.6 20,4.8 8,3')), f('1.4,-0.2 8,-2 18,-3.8 32,-4.9 48,-5.3 64,-4.9 78,-3.6 88,-2.2 94,-1.7 98,-1.5 100,-0.3 98.4,0.8 94,1.1 88,1.6 78,2.9 64,4.1 48,4.6 32,4.2 18,3 8,1.4'),
    shade(...range(26).map((i) => { const x = 8 + i * 3; const h = 1.5 + 3.4 * Math.sin((Math.PI * (x + 4)) / 100); return k(`${x - 1.6},${-h} ${x + 1.4},${-h * 0.2} ${x - 1},${h * 0.86}`, 0.3); })), patch('line3', tube([[96, -0.7, 0.2], [70, -1.6, 0.5], [40, -1.7, 0.5], [6, -0.4, 0.15]])), as('gill', ...range(9).map((i) => l(`${88 - i * 1.4},${1.4 + i * 0.16} ${87 - i * 1.4},${3 + i * 0.16}`, 0.42))), as('feeler2', l('98,-1.2 101.4,-3.6 104.6,-3.4', 0.42), l('98.4,-0.8 102.4,-1.6 105,-0.4', 0.42)),
  ] },
  // ───────── otters and weasel ─────────
  // Sea otter on its back, as it eats and sleeps.
  'sea-otter': { at, shapes: [
    ...near(f('12,-3 4,-6 0,-5 0.4,-1.4 6,1.4 14,2.4'), 0.6), as('paddle', ...near(f('17,-6 11,-13 7,-19 9,-22 14,-20.6 19,-15 23,-8'), 0.7), ...near(f('24,-8 20,-16 18.6,-23 21.4,-25.4 26,-22.6 29,-15 30,-8'), 0.7)), shade(k('12,-12 9.6,-18.6', 0.4), k('15,-11 13,-18', 0.4), k('23,-13 21.4,-22', 0.4), k('26,-12 25,-20', 0.4)),
    f('10,-1 16,-6.6 26,-10.6 38,-13.4 52,-14.6 64,-14 72,-12.6 78,-10.4! 80,2 74,9 62,12 46,12 30,9.4 18,5.4 11,2'),
    ...near(f('76,-11 78.6,-17.6 84,-21 90.6,-20.4 96.4,-16.4 99.4,-10.4 100,-3.6 98,2.6 93,7 86,8.4 79.6,6.4 75.6,1 74.6,-5'), 0.8), patch('pale', f('74,-9 79,-19 85,-22 98,-19 101,-8 101,4 92,9 82,9 75,3')), ...near(f('95,-14.6 98.6,-16 100,-13 98.4,-10.6 96,-10.8'), 0.4), ...near(f('95.4,3 98.4,5.6 97.6,8 95,7.4 93,5'), 0.4),
    patch('light3', ell(82.6, -6.4, 6.4, 6)), as('nose', ...near(f('82.4,-10 85.4,-8.6 85.8,-5.8 83.4,-4 80.8,-5.8 80.4,-8.6'), 0.4)), as('dark', k('80.6,-6.8 77.4,-7 75.6,-9.4', 0.45), k('77.4,-7 76.4,-4', 0.45)), whiskers(0.2, [83, -12, 3, -6], [81, -12.4, 0.6, -6.4], [79, -11.6, -2, -6], [84, -2.4, 3.6, 6], [82, -1.8, 1, 6.4], [79.6, -2.4, -1.6, 6]), ...bead(89.6, -11.6, 1.25), ...bead(90.4, -1.6, 1.25),
    as('paw', ...near(f('66,-12 62,-18.6 63,-22 67,-22.4 70.4,-18.4 73,-12.6'), 0.7), ...near(f('56,-12.6 53,-18.6 54.6,-22 58.6,-21.6 61.4,-17.4 63,-12.6'), 0.7)), as('shell2', ...near(f('57,-21.4 60,-25.4 64.6,-25.4 67.6,-21.6 62.4,-20'), 0.5), ...range(4).map((i) => k(`${59.4 + i * 1.9},-24.6 62.4,-20.6`, 0.3))),
  ] },
  // Giant otter: a long swimmer with a flat tail and a cream bib.
  'river-otter': { at, shapes: [
    far(f('45,-9 52,-10 53,-5 55,-1.4 55,0! 47.4,0! 46,-4'), f('77,-11 83,-11 83.6,-5 86,-1.4 86,0! 78,0! 77,-5')), ...near(f('38,-13 30,-11 20,-6.4 10,-2.6 1,-1.4 0,-0.4 6,0! 18,-0.6 28,-3 38,-6'), 0.7), shade(k('30,-8 18,-4 6,-1.2', 0.3)),
    f('31,-10 34,-15.6 41,-19 50,-19.6 60,-18.2 69,-18.6 76,-21 82,-24.6 87,-27 92,-27.2 96.4,-25.2 99.4,-22 100,-19.6 98,-17.6 93.6,-16.6 88.4,-15 84,-11.4 78,-8.4 68,-6.6 56,-6 44,-5.6 35,-6'),
    patch('pale', f('97,-17 92,-18.6 87,-18 83,-14 80,-10 84,-10.6 88,-14 93,-16')), ...near(f('38,-17 44,-16.4 47,-11.6 46.4,-7 44.4,-3.6 47.4,-1.4 47.4,0! 37,0! 36.6,-3.4 34,-8 34.4,-13.4'), 0.8), ...near(f('72,-15 78,-14 79.4,-9 77,-4 80.4,-1.4 80.4,0! 70.4,0! 70.6,-4.4 68.6,-9'), 0.8), toes(0.4, 46, 43.6, 79, 76.6), ...near(f('84.8,-25 85.4,-28 87.6,-28 88,-25.4'), 0.4), as('nose', f('98.2,-23 100,-21.6 100,-19.8 98,-20.4')), as('dark', k('99,-19 95,-19 92.4,-20', 0.4)), whiskers(0.2, [96.6, -20, 3, 4.6], [95.4, -19.8, 1, 5], [94, -19.6, -1.4, 4.6]), ...bead(93, -23.6, 0.85),
  ] },
  // Least weasel: hardly thicker than a finger, white below, a short tail.
  weasel: { at, shapes: [
    far(f('20,-14 27,-15 28,-7 31,-1.6 31,0! 23,0! 22,-6'), f('70,-14 76,-14 76,-7 79,-1.6 79,0! 71.6,0! 71,-7')), ...near(f('8,-20 0,-18.4 -10,-13 -20,-8 -23,-5.6 -20,-5 -10,-8.6 0,-13 9,-13.4'), 0.6),
    f('2,-14 4,-22 11,-28 21,-30.6 33,-29.4 45,-26 56,-24.4 65,-26 72,-30.4 78,-35.6 84,-39.4 90,-39.4 96,-36 99.6,-31.6 100,-29.6 97.4,-27.4 92,-26.2 87,-24.4 83,-19 78,-13.6 70,-10.6 58,-10 44,-11.6 30,-13.6 18,-13 8,-10'),
    patch('belly2', f('101,-29 95,-29.4 88,-28 82,-24 76,-17.6 68,-15 56,-14.6 42,-16.4 30,-17 30,-8 70,-6 90,-20')), ...near(f('8,-24 16,-26 23,-21.6 23.6,-14 20,-8 18,-3.6 22,-1.4 22,0! 11.6,0! 11,-5 8,-10 5,-16'), 0.8), ...near(f('62,-20 69,-19.6 72,-14.6 69.6,-7.6 68.4,-3.4 72,-1.4 72,0! 62,0! 62.4,-5 59.4,-12'), 0.8), patch('belly2', f('10,-5 20,-5 24,2 8,2'), f('60,-8 72,-8 74,2 60,2')), toes(0.45, 20.6, 18, 70.6, 68),
    ...near(f('80.6,-36 79,-41 81.4,-43.4 85,-42 86.4,-38'), 0.5), patch('ear', f('82,-37 81,-40.4 83,-41.4 84.8,-38.4')), as('nose', f('98,-32.6 100.2,-31.2 99.8,-29.4 98,-29.8')), as('dark', k('99,-28.8 95.4,-28.8 92.6,-29.8', 0.45)), whiskers(0.24, [96.4, -30, 4, -3], [96, -29.6, 4.4, 1.4], [95.4, -29.4, 3, 5]), ...bead(91.6, -34.2, 1.5),
  ] },
};
