// Frogs and toads, sea turtles, sawfish, elephant seal and oarfish.
import { as, chance, dot, ell, f, k, l, limb, near, patch, range, see, tail } from './pen.mjs';
import { transform } from './path.mjs';
import { shade } from './upright.mjs';

/** Seen from above: everything once more on the other side of the middle line y = 0. */
const sides = (...shapes) => { const all = shapes.flat(4); return [...all, ...all.map((q) => ({ ...q, segs: transform(q.segs, [1, 0, 0, -1, 0, 0]) }))]; };
/** Closed outline from its upper half, given from left to right. */
const both = (half) => { const q = half.split(' '); return [...q, ...[...q].reverse().filter((v) => !/,-?0!?$/.test(v)).map((v) => v.replace(/,-/, ','))].join(' '); };

/** Frog from above in percent of its length from rump (0) to snout (100), legs folded beside it.
 * w = width of the trunk, head = width of the head, thin = thickness of the legs, pad = size of the discs on fingers and toes. */
const frog = ({ w = 1, head = 1, thin = 1, reach = 1, pad = 0, web = true, eye = 5.6, pupil = [2.9, 1.7], marks = [], over = [], glands = [] }) => {
  const out = (y) => -(y * reach + 22 * (w - 1));
  const digit = (from, to, r, tone) => near([...tail([[...from, r], [(from[0] + to[0]) / 2 + 1, (from[1] + to[1]) / 2, r * 0.8], [...to, r * 0.55]]), ...(pad ? [dot(...to, pad, false)] : [])].map((q) => (tone ? { ...q, tone } : q)), 0.7);
  const toes = [[13, 67], [24, 70.6], [34.6, 68.6], [41, 61.4], [37, 53.4]].map(([x, y]) => [x, out(y)]);
  const fingers = [[69, 54.6], [77.6, 56.4], [85, 52.6], [84.6, 45.4]].map(([x, y]) => [x, out(y)]);
  return { at: { body: ['x', 0, 100] }, shapes: [
    ...sides(
      ...(web ? as('web', f([[13, out(47)], ...toes.flatMap(([x, y], n) => { const pull = ([a, b], q) => [14 + (a - 14) * q, out(48) + (b - out(48)) * q]; const next = toes[n + 1]; return [[...pull([x, y], 0.9), '!'], ...(next ? [pull([(x + next[0]) / 2, (y + next[1]) / 2], 0.7)] : [])]; }), [20, out(46)]].map(([a, b, corner = '']) => `${a.toFixed(1)},${b.toFixed(1)}${corner}`).join(' '))) : []),
      ...toes.flatMap((q) => digit([15, out(48.4)], q, 1.9 * thin, 'foot2')), near(limb([[2, out(35), 4 * thin], [8, out(42), 3.7 * thin], [17, out(49), 3 * thin]]), 0.9),
      near(limb([[11, -9 * w, 8.6 * thin], [23, out(26), 9.6 * thin], [36, out(38), 6.6 * thin]]), 1), near(limb([[36, out(39), 6.4 * thin], [21, out(38.4), 6.6 * thin], [2.6, out(34.4), 4.4 * thin]]), 1),
      ...fingers.flatMap((q) => digit([70.6, out(44.6)], q, 1.8 * thin, 'foot2')), near(tail([[64, -17 * w, 6.4 * thin], [55, out(34), 5.6 * thin], [59, out(40.6), 4.6 * thin], [72, out(45), 3.2 * thin]]), 1),
    ),
    ...near(f(both(`0,0 1.4,${-6 * w} 8,${-14 * w} 20,${-21 * w} 34,${-24.6 * w} 48,${-25 * w} 60,${-(12.4 * w + 12.4 * head)} 70,${-25 * head} 79,${-23.6 * head} 87,${-19 * head} 94,${-12.4 * head} 98.6,${-5.4 * head} 100,0`)), 1.1),
    ...marks, ...sides(...glands), 
    ...sides(near(ell(80, -17.4 * head, eye * 1.12, eye * 0.98), 0.9), as('eyeball', ell(80.6, -18.6 * head, eye * 0.86, eye * 0.74)), as('dark', ell(80.6, -19 * head, eye * 0.86 * (pupil[0] / 5), eye * 0.74 * (pupil[1] / 3))), as('gleam', dot(79, -20.6 * head, eye * 0.14, false)), shade(dot(97, -3.4, 0.8, false)), shade(see(k(`98.6,${-6.4 * head} 90,${-18 * head} 78,${-25.6 * head}`, 0.6), 0.5))), ...over,
  ] };
};
const warts = (n, seed, w = 1) => as('wart', ...range(n).map((i) => { const x = 6 + chance(i + seed) * 66; const half = 22 * w * Math.sin(Math.PI * Math.min(0.5, (x + 8) / 70)); return near(dot(x, (chance(i * 3 + seed + 40) * 2 - 1) * half, 0.9 + chance(i * 7 + seed) * 1.3, false), 0.45); }).flat());

/** Sea turtle from above in percent of the length of its shell: tail end 0, front edge 100. */
const turtle = ({ shell, scutes = [], flipper, hind = '12,-20 2,-31 -9,-38 -17,-37 -18,-30 -11,-21 -1,-12', head, eyes, tailTo = -9, at = {}, plates = true }) => ({ at: { shell: ['x', 0, 100], ...at }, shapes: [
  ...tail([[4, 0, 4], [tailTo * 0.5, 0, 2.6], [tailTo + 0.8, 0, 0.8]]), ...sides(near(f(hind), 1), near(f(flipper), 1.2)),
  ...(plates ? sides(shade(...flipperScales(flipper))) : []), ...near(f(both(head)), 1.1), ...sides(as('eyeball', dot(...eyes, 1.5, false)), as('dark', dot(eyes[0], eyes[1] - 0.2, 0.9, false))),
  as('shellrim', ...near(f(both(shell)), 1.3)), ...scutes,
] });
/** Rows of small scales along the leading edge of a flipper. */
function flipperScales(pts) { const q = pts.split(' ').map((v) => v.split(',').map(parseFloat)); return range(3).flatMap((i) => { const [a, b] = [q[i], q[i + 1]]; return range(4).map((j) => { const [x, y] = [a[0] + (b[0] - a[0]) * (j / 4), a[1] + (b[1] - a[1]) * (j / 4)]; const [nx, ny] = [-(b[1] - a[1]), b[0] - a[0]]; const d = Math.hypot(nx, ny) || 1; const h = 5.4 - i; return see(k(`${(x + (nx / d) * 0.6).toFixed(1)},${(y + (ny / d) * 0.6).toFixed(1)} ${(x + (nx / d) * h).toFixed(1)},${(y + (ny / d) * h).toFixed(1)}`, 0.5), 0.5); }); }); }
/** Hard shell: a row of plates down the middle, `n` pairs beside it and small ones along the rim. */
const plates = (n, shell) => {
  const q = shell.split(' ').map((v) => v.split(',').map(parseFloat));
  const edge = (x) => { const i = Math.max(1, q.findIndex((v) => v[0] >= x)); const [a, b] = [q[i - 1], q[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
  const inner = q.map(([x, y]) => [50 + (x - 50) * 0.92, y * 0.85]);
  const mid = range(5).map((i) => 11 + i * 15.6); const rib = range(n + 1).map((i) => 12 + (i * 78) / n);
  return [as('scute', ...near(f(both(inner.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '))), 0.8)),
    shade(...mid.slice(1).map((x) => k(`${x},-8.4! ${x + 1.6},0 ${x},8.4!`, 0.9)), ...sides(k(`6,-2.6! ${mid.map((x, i) => `${(x + 7.8).toFixed(1)},${i > 3 ? -8 : -11.6}! ${(x + 15.6).toFixed(1)},${i > 3 ? -4 : -8.4}!`).join(' ')}`, 0.9), ...rib.slice(1, n).map((x) => k(`${x},-10! ${x - 1.6},${edge(x) * 0.84}`, 0.9))),
      ...sides(...range(11).map((i) => { const x = 7 + i * 8.4; return k(`${x},${edge(x) * 0.87} ${x - 0.4},${edge(x) * 0.985}`, 0.7); })))];
};
const HARD = '0,0 3,-6 12,-20 26,-32 44,-38.6 62,-39.4 78,-35 90,-26 97.4,-13 100,0';
const KEMP = '0,0 1.4,-8 8,-23 21,-36.4 38,-44.6 55,-46.6 71,-43.4 85,-34 95.6,-19 100,0';
const LOG = '0,0 2,-6 9,-17 24,-30 44,-37.6 64,-38.6 80,-34.6 91,-26 98,-13 100,0';

export const waterside = {
  frog: frog({ marks: [...sides(shade(see(k('72,-19 56,-18.6 38,-17.6 18,-13', 0.9), 0.55))), patch('band', ...sides(...[[24, 41, 5], [30, 33, 4.6], [12, 41, 4.4]].map(([x, y, r]) => tube2([[x, -y - 9, r * 0.6], [x + 1.6, -y, r * 0.55], [x, -y + 9, r * 0.4]]))))] }),
  // Toad: broad, warty, with a gland behind each eye and short toes.
  toad: frog({ w: 1.1, head: 1.02, thin: 0.98, reach: 0.94, web: false, eye: 5.2, marks: warts(70, 5, 1.1), glands: as('gland', ...near(ell(66.4, -16.4, 7.4, 3.8), 0.8)) }),
  // Tree frog: slim, long-limbed, discs on fingers and toes, slit pupils.
  'tree-frog': frog({ w: 0.8, head: 0.94, thin: 0.78, reach: 1.04, pad: 2.5, eye: 7, pupil: [0.9, 2.6], web: false, marks: [patch('flank', ...sides(f('10,-10 26,-17 44,-18.6 58,-17.6 58,-24 30,-24 10,-20')))] }),
  // Poison frog: smooth and slender with thin legs.
  'dart-frog': frog({ w: 0.82, head: 0.84, thin: 0.72, reach: 0.96, pad: 1.7, web: false, eye: 5.4, pupil: [3.6, 2.2] }),
  // Horned frogs and the giant Beelzebufo: a mouth as wide as the body, short legs.
  'horned-frog': frog({ w: 1.42, head: 1.5, thin: 1.12, reach: 0.95, web: false, eye: 4.8, marks: warts(46, 21, 1.4), glands: as('gland', ...near(f('76,-24 80,-31 84,-24'), 0.7)) }),
  'sea-turtle': turtle({ shell: HARD, scutes: plates(4, HARD), flipper: '92,-20 97,-34 90,-50 74,-70 56,-88 44,-97 38,-96 42,-84 54,-64 64,-48 74,-34',
    head: '92,-9 100,-9.4 108,-10.6 117,-10.4 125,-8 130.6,-4 132,0', eyes: [121, -8.2] }),
  // Loggerhead: five pairs of side plates and a massive head.
  loggerhead: turtle({ shell: LOG, scutes: plates(5, LOG), flipper: '92,-20 95,-32 88,-46 74,-62 58,-77 48,-84 42,-82 47,-70 57,-55 66,-43 74,-33',
    head: '92,-10 100,-11.6 109,-14 119,-14 128,-10.6 134.6,-5 136.6,0', eyes: [125, -11] }),
  // Kemp's ridley: a shell almost as wide as it is long, five pairs of side plates.
  'kemps-ridley': turtle({ shell: KEMP, scutes: plates(5, KEMP), flipper: '90,-26 95,-38 90,-54 76,-71 60,-85 50,-92 43,-90 47,-78 57,-63 65,-50 72,-40', hind: '12,-24 2,-35 -9,-41 -16,-39 -17,-32 -10,-24 -1,-14',
    head: '92,-11 100,-12.6 109,-14 118,-13 126,-9 131.4,-4 133,0', eyes: [121.6, -10.6] }),
  // Leatherback: a tapering leathery back with seven ridges, paddles as long as the shell, no plates and no claws.
  leatherback: turtle({ plates: false, shell: '0,0 8,-4.6 22,-15 40,-25.6 58,-31.4 74,-32.4 86,-28.6 95,-19 99.4,-8 100,0', flipper: '90,-20 95,-34 88,-52 70,-74 48,-96 30,-108 22,-107 28,-94 46,-72 60,-52 72,-32', hind: '14,-10 6,-22 -4,-31 -13,-31 -14,-22 -6,-12 4,-5', tailTo: -8,
    head: '93,-9.6 101,-10.6 110,-12 119,-10.6 126,-6.6 129.6,-2.6 130,0', eyes: [120, -8.4],
    scutes: [as('scute', ...near(f(both('3,0 10,-4 23,-13.4 41,-23.6 58,-29 73,-29.8 84,-26 92.6,-17 96.6,-7 97,0')), 0.5)), as('ridge2', l('4,0 50,0 96,0', 1.8), ...sides(l('7,-1.8 24,-6.4 48,-10 72,-10.4 94,-6.6', 1.7), l('9,-3 26,-11.6 48,-18.6 70,-20.4 90.6,-15', 1.6), l('11,-4.2 28,-15.8 48,-26 70,-28.6 86,-23.6', 1.4))),
      as('fleck', ...range(80).map((i) => { const x = 10 + chance(i + 3) * 84; const half = 28 * Math.sin(Math.PI * Math.min(0.62, (x + 4) / 122)); return see(dot(x, (chance(i * 5 + 9) * 2 - 1) * half, 0.35 + chance(i * 3) * 0.5, false), 0.8); })), as('fleck', ...sides(...range(16).map((i) => { const t = chance(i + 60); return see(dot(86 - t * 48, -38 - t * 52 + (chance(i + 31) - 0.5) * 10, 0.6, false), 0.8); })))] }),
  // Archelon: a leathery shell over broad ribs, less than half of the whole animal, a hooked beak and a long tail.
  archelon: turtle({ plates: false, shell: '0,0 2,-9 11,-25 27,-37 47,-42.6 66,-42 82,-35.6 93,-24 99,-11 100,0', flipper: '92,-22 97,-38 90,-56 74,-74 56,-86 42,-91 36,-88 43,-77 56,-61 66,-47 75,-34', hind: '12,-20 2,-33 -12,-42 -23,-42 -24,-34 -14,-23 -1,-12', tailTo: -52, at: { total: ['x', -52, 157] },
    head: '92,-10 101,-10.6 112,-9.4 121,-10.4 131,-14 142,-13.6 151,-8.6 156,-3 157,0', eyes: [142, -10.8],
    scutes: [as('scute', ...near(f(both('5,0 8,-8.4 17,-21.4 31,-31.6 49,-36.4 65,-35.8 79,-30 88.6,-20 93.6,-9 94,0')), 0.6)), shade(...sides(...range(7).map((i) => see(k(`${20 + i * 10.4},-3 ${17 + i * 11},-18 ${13 + i * 11.8},${-21 - 14 * Math.sin((i + 1) * 0.42)}`, 1.1), 0.5)))), as('ridge2', ...range(6).flatMap((i) => near(ell(16 + i * 13.4, 0, 4.6, 2.4), 0.6)))] }),
  // Largetooth sawfish from above in percent of its length: a shark-like ray, eighteen pairs of teeth on the saw.
  sawfish: { at: { length: ['x', 0, 100] }, shapes: [
    as('sawblade', f(both('77,-1.9! 88,-1.5 97,-1.15 99.4,-0.8 100,0')), as('sawtooth', ...sides(...range(18).map((i) => { const x = 79.4 + i * 1.1; const y = -1.8 + i * 0.036; return f(`${x - 0.24},${y + 0.3}! ${x + 0.16},${y - 1.35}! ${x + 0.32},${y + 0.3}!`); })))),
    as('fin3', f('0,-0.4 -0.0,-5.6! 4.4,-5 9.4,-2.4 13,-0.6! 12,1 4,2.6 0.4,3!')), ...sides(f('45,-3 41,-8 35.4,-9.6 34.6,-7 36,-2.4')), ...sides(near(f('70.6,-4 66,-10.6 60.6,-15.6 55,-18.2 52.6,-16 53,-9 52,-4'), 0.4)),
    ...near(f(both('6,-0.9! 16,-1.5 27,-2.3 38,-3.6 48,-5 57,-6.2 65,-6.6 71,-6 75.6,-4.4 79.6,-1.9! 80,0')), 0.4), patch('back2', f(both('8,-0.3 26,-1 46,-2 62,-2.4 72,-1.6 78,0'))),
    as('fin3', ...near(f('50.6,-0.4! 47,-5 42.4,-7.4 41.6,-5.4 43.4,-0.3!'), 0.35), ...near(f('27.4,-0.3! 24.4,-4 20.4,-6 19.6,-4.4 21.4,-0.2!'), 0.3)), ...sides(shade(see(k('68,-6.4 60,-8.2 54,-9', 0.25), 0.5)), as('eyeball', ell(73.4, -3.6, 0.85, 0.5)), as('dark', ell(73.4, -3.6, 0.42, 0.26)), as('dark', ell(71, -3.7, 0.5, 0.32)), shade(...range(5).map((i) => see(k(`${64.6 - i * 1.1},-4.6 ${64.2 - i * 1.1},-5.8`, 0.18), 0.5)))),
  ] },
  // Southern elephant seal, a bull, in centimetres: trunk of a nose, scarred neck, resting on the beach.
  'elephant-seal': { at: { length: ['x', 0, 500] }, shapes: [
    as('flipper', f('70,112 44,98 18,88 0,86! 6,100 2,112 10,122 6,134! 34,134 60,132')), ...near(f('80,122 54,116 28,112 12,112! 20,124 18,135! 48,136 80,134'), 3).map((q) => (q.groove ? q : { ...q, tone: 'flipper' })),
    f('52,122 70,102 104,80 150,58 202,38 256,22 308,10 356,3 392,0 420,3 440,11 458,9 476,14 491,27 499,46 500,68 497,86 489,95 479,92 473,80 465,82 455,92 440,99 418,111 396,124 366,133 316,136 236,137 156,136 92,135 60,132'), patch('pale', f('300,140 380,128 424,104 462,86 470,92 420,140')),
    as('scar', ...[[392, 28, 22, 0.5], [408, 46, 20, 0.2], [380, 60, 24, 0.7], [414, 74, 18, 0.35], [362, 40, 18, 0.9], [398, 92, 20, 0.6], [350, 84, 22, 0.1], [428, 58, 14, 0.8]].map(([x, y, len, a]) => see(l(`${x},${y} ${x + len * Math.cos(a)},${y + len * Math.sin(a) + 2} ${x + len * 1.5 * Math.cos(a)},${y + len * 1.5 * Math.sin(a) - 1}`, 1.6), 0.55))),
    shade(...[[404, 6, 400, 40, 412, 82], [390, 4, 382, 46, 392, 100], [376, 4, 364, 50, 374, 112]].map(([a, b, c, d, e, g]) => see(k(`${a},${b} ${c},${d} ${e},${g}`, 2.4), 0.5)), see(k('480,30 487,46 484,60', 2.2), 0.6), see(k('470,26 478,44 475,60', 2.2), 0.55), see(k('458,24 467,40 466,54', 2), 0.45), k('473,80 464,74 452,71 442,73', 2.4)),
    as('flipper', ...near(f('346,96 366,90 384,100 390,116 384,130 372,138! 340,138 322,137! 330,120'), 3)), shade(...[350, 361, 372].map((x) => k(`${x},137 ${x + 2},122`, 1.8))), as('claw', ...[332, 344, 356, 367].map((x) => l(`${x},137 ${x - 6},138.6`, 2.4))),
    as('dark', dot(440, 34, 5.4, false)), as('gleam', dot(438, 32, 1.5, false)), shade(see(k('430,24 442,22 452,28', 2), 0.6)), as('dark', ell(495.6, 88, 2.6, 2.2), dot(420, 40, 1.8, false)), as('whisker', ...[[470, 72, 459, 80], [466, 68, 453, 74], [472, 77, 466, 88]].map(([a, b, x, y]) => l(`${a},${b} ${x},${y}`, 0.8))),
  ] },
  // Giant oarfish in centimetres: a silver ribbon with a red fin from crest to tail.
  oarfish: { at: { length: ['x', 0, 800] }, shapes: [
    as('redfin', ...range(80).map((i) => { const x = 8 + i * 9.6; const h = 11 + 3 * Math.sin(i * 0.5) + chance(i) * 2; return l(`${x + 4},${-10 - Math.min(5, x / 60)} ${x - 1},${-14 - h}`, 2.2); }), ...range(9).map((i) => { const a = i / 8; return l(`${762 + a * 18},-14 ${752 + a * 14 - 6},${-44 - 22 * Math.sin(a * 2.4 + 0.4)} ${730 + a * 20},${-62 - 26 * Math.sin(a * 2.2 + 0.5)}`, 2); })),
    as('redfin', f('4,-9 120,-15 260,-19 420,-21 580,-21 720,-20 778,-16 770,-8 4,-4')), as('redfin', l('742,14 716,52 676,82 640,98', 2.4), ell(636, 100, 8, 5), l('746,14 730,58 698,94 668,116', 2.4), ell(664, 118, 8, 5)),
    ...near(f('0,0 60,-9 160,-13.6 300,-16 460,-17.4 620,-17.6 720,-17 764,-15 786,-9 797,-2 800,4 794,9 780,14 752,17 700,18 600,17.6 440,17 280,14.6 140,11 50,7'), 1.6),
    patch('blueface', f('756,-18 790,-12 802,4 790,12 772,8 762,0')), as('mark', ...range(46).map((i) => { const x = 60 + i * 14.6 + chance(i) * 6; const y = (chance(i + 9) - 0.5) * 16; return see(l(`${x},${y - 5} ${x + 3},${y} ${x + 1},${y + 5}`, 1.8), 0.7); })), shade(see(k('30,1 300,1 560,1 750,3', 1), 0.45), see(k('756,-13 751,0 756,14', 1.4), 0.7)),
    as('eyeball', dot(776, -1, 5.6, false)), as('dark', dot(776.4, -1, 3, false)), as('gleam', dot(775, -2.6, 0.9, false)), as('dark', k('800,4 792,6 786,11', 1.2)),
  ] },
};
/** A tapering band as a cut-out. */
function tube2(pts) { return tail(pts); }
