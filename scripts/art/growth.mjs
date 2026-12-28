// Plants, apes and a few single things in their true measures, from the ground up.
import { R, as, box, chance, curls, dot, ell, f, far, line, locks, near, p, pl, rad, range, see, tail, tube } from './pen.mjs';
import { F, K, L, M, U, both, dark, round, shade, shift, turn } from './upright.mjs';

const polar = (r, a) => [round(r * Math.cos(rad(a))), round(r * Math.sin(rad(a)))];
/** Tapering tube given from the ground up. */
const T = (...pts) => tube(pts.map(([x, y, r]) => [x, -y, r]));
const side = (d, pts) => pts.replace(/(-?[\d.]+),/g, (_, v) => `${round(d * v)},`);

/** Ear of wheat, 11 cm long, standing on the origin: grains in rows with their beards. */
const ear = [
  as('beard', ...range(6).flatMap((i) => both((d) => line(d * 0.8, -(2 + i * 1.5), round(d * (2.2 + (5 - i) * 0.3)), round(-(8.4 + i * 1.3)), 0.2)))),
  ...range(7).flatMap((i) => both((d) => near(shift(d * 0.84, 1.3 + i * 1.42, turn(d * 22, ell(0, 0, 0.8, 1.36))), 0.2))), ...range(6).flatMap((i) => near(ell(0, -(2 + i * 1.42), 0.66, 1.2), 0.2)), ...near(ell(0, -10.4, 0.64, 1.3), 0.2),
];
const stalk = (x, mid, top, h, lean) => [L(`${x},0! ${mid},${round(h * 0.5)} ${top},${round(h - 11.4)}!`, 0.9), ...shift(top, h - 11.7, turn(lean, ear))];

/** One petal seen from above: from r0 to r1, w degrees to either side of a. */
const petal = (a, r0, r1, w) => near(f([[r0, -0.6], [r1 * 0.72, -1], [r1 * 0.95, -0.66], [r1, -0.1], [r1 * 0.965, 0.55], [r1 * 0.74, 1], [r0, 0.6]].map(([r, u]) => polar(r, a + u * w).join(',')).join(' ')), 1.5);

/** Shadow that a ring of petals throws on those below. */
const under = (r) => [as('under', { ...dot(1.6, 2, r, false), alpha: 0.34 }), as('under', { ...dot(1, 1.2, r - 2.4, false), alpha: 0.3 })];

const LOBE = [[0, 0.5], [1.6, 6], [5, 10.4], [10, 13], [16, 13.8], [22, 12.6], [26.6, 9.6], [29.2, 5.2], [30, 0.5]];
const lobe = (d) => {
  const edge = LOBE.map(([x, y], i) => `${x},${d * y}${i % (LOBE.length - 1) ? '' : '!'}`).join(' ');
  const hairs = range(17).map((i) => { const t = 0.6 + (i / 16) * 6.8; const j = Math.min(LOBE.length - 2, Math.floor(t)); const u = t - j; const [a, b] = [LOBE[j], LOBE[j + 1]]; const [x, y] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; const v = Math.atan2(y - 1, (x - 15) * 0.8); const c = (r) => [round(x + r * Math.cos(v)), round(d * (y + r * Math.sin(v))), r > 5 ? 0.12 : 0.5 - r * 0.06]; return T(c(-1), c(2.6), c(5.8 - Math.abs(i - 8) * 0.12)); });
  return [...hairs, ...near(F(edge), 0.3), as('flesh', F(LOBE.map(([x, y], i) => `${round(15 + (x - 15) * 0.93)},${round(d * (0.5 + (y - 0.5) * 0.86))}${i % (LOBE.length - 1) ? '' : '!'}`).join(' '))), as('hairs', ...[[10, 5.4], [15.6, 8], [20.6, 5.2]].map(([x, y]) => line(x, -d * y, x + 1.4, -d * (y + 1.8), 0.24)))];
};

/** Beetle seen from above, 10 mm long, head to the right. */
const stripe = (y) => { const a = Math.abs(y); const d = Math.sign(y); const line = (w) => [[2.1, a * 0.84 + w * 0.8], [0, a * 1.02 + w], [-2, a * 0.99 + w], [-3.7, a * 0.72 + w * 0.8]].map(([x, v]) => `${x},${round(d * v)}`); return F([...line(0.13), `${round(-4.86 + a * 0.24)},${round(y * 0.36)}!`, ...line(-0.13).reverse()].join(' ').replace(/^2\.1,([-\d.]+)/, '2.1,$1!').replace(/2\.1,([-\d.]+)$/, '2.1,$1!')); };
const leg = (d, x, y, ...pts) => far(L(`${x},${d * y} ${pts.map(([a, b]) => `${a},${d * b}`).join(' ')}`, 0.34));

const capsule = (w, h, top, base) => { const c = (y) => top + ((h - y) * (w - 0.08 - top)) / (h - base); return { shell: M(`0,0! ${round(w * 0.5)},${round(base * 0.12)} ${round(w * 0.88)},${round(base * 0.5)} ${w},${base} ${round(w - 0.06)},${round(base + 0.2)}! ${round(top + 0.03)},${round(h - 0.24)}! ${round(top - 0.04)},${h}! 0,${h}!`), shield: M(`0,0! ${round(w * 0.5)},${round(base * 0.12)} ${round(w * 0.88)},${round(base * 0.5)} ${w},${base}! 0,${round(base + 0.05)}!`), c }; };

export const growth = {
  // A tuft of ripe wheat in centimetres.
  wheat: { at: { height: ['y', -90, 0] }, shapes: [
    far(...stalk(-4, -9, -17, 74, -16), ...stalk(5, 9, 16.6, 78, 14)), as('leaf', F('-3,16! -8,30 -17,38 -27,36! -18,34.6 -10,26 -3.4,10!'), F('4,24! 9,40 18,47 28,42! 19,42.6 11,34 4.4,17!'), F('0.6,40! 4,52 10,56 16,52! 10.6,51.6 6,46 1,34!')),
    ...stalk(-2, -5, -8.6, 84, -9), ...stalk(3, 5, 8, 86, 8), ...stalk(0.4, 0, -0.4, 90, 0), as('leaf', ...near(F('-0.6,28! -5,42 -13,50 -20,46! -13,45.6 -7,37 -1,21!'), 0.3)), shade(...[[-4, 28], [3.4, 40], [0, 46], [-6, 50], [5.6, 54]].map(([x, y]) => line(x - 0.6, -y, x + 0.6, -y, 0.4))),
  ] },
  // Kernel of an almond in millimetres.
  almond: { at: { length: ['x', -11.5, 11.5] }, shapes: [
    F('11.5,0.4! 9.4,-1.4 6,-4 1.6,-6.1 -3.4,-6.6 -7.8,-5.2 -10.6,-2.4 -11.5,0.8 -10.4,3.8 -7.4,6 -2.8,6.6 2,5.6 6.6,3.4 9.6,1.6'),
    shade(...range(9).map((i) => { const u = (i - 4) / 4.4; return K(`${round(-10.4 + Math.abs(u) * 2)},${round(0.8 + u * 2.6)} ${round(-3 + chance(i) * 2)},${round(0.2 + u * 6.3)} ${round(4 + chance(i + 9) * 2)},${round(u * 4.2)} ${round(10.6 - Math.abs(u) * 2.4)},${round(0.3 + u * 1.5)}`, 0.09 + chance(i + 3) * 0.12); })), as('scar', F('-11.3,1.6 -10.9,2.9 -10.3,2.6 -10.3,-0.4 -10.9,-1 -11.4,0.2')),
  ] },
  // Ear of maize in centimetres, its husk turned back.
  corn: { at: { cob: ['y', -20, 0] }, shapes: [
    as('husk', F('-1.4,0! -2.6,3 -4.6,6.6 -7.4,8.4! -6.4,4.6 -4,1 -2,0!'), F('1.4,0! 2.4,3.6 4.8,7.4 7.8,8.8! 6.8,4.8 4.2,1 2,0!')),
    F('0,20! 0.9,19.5 1.6,17.8 2.1,14.6 2.4,10 2.42,5.4 2.2,2 1.7,0! -1.7,0! -2.2,2 -2.42,5.4 -2.4,10 -2.1,14.6 -1.6,17.8 -0.9,19.5'),
    ...(() => {
      const wide = (y) => (y < 5.4 ? 2.2 + 0.22 * Math.sin((Math.PI * Math.max(0, y)) / 10.8) : 2.42 * Math.sqrt(Math.max(0, 1 - ((y - 5.4) / 14.7) ** 3.4)));
      const at = (c) => Math.sin(rad((c - 4.5) * 19.4));
      const rows = range(10).flatMap((c) => range(31).map((r) => { const y = 0.5 + r * 0.64 + (c % 2 ? 0.32 : 0); const [a, b] = [at(c - 0.44) * wide(y), at(c + 0.44) * wide(y)]; return y > 19 || wide(y) < 0.5 ? '' : `M${round(a)} ${round(-y)}Q${round((a + b) / 2)} ${round(-y + 0.14)} ${round(b)} ${round(-y)}`; }));
      const seams = range(9).map((c) => `M${range(12).map((i) => { const y = 0.1 + i * 1.7; return `${round(at(c + 0.5) * wide(y))} ${round(-y)}`; }).join('L')}`);
      return [as('groove', { ...pl(rows.join(''), 0.11), kind: 'k' }, { ...pl(seams.join(''), 0.1), kind: 'k' })];
    })(),
    as('husk', ...near(F('-1.8,0! -2.8,2 -3.6,4.6 -3.4,7.2! -1.8,5 -0.4,2.2 0.2,0!'), 0.14), ...near(F('1.9,0! 2.9,1.6 3.9,3.8 4.2,6! 2.4,4.6 0.8,2.2 0,0!'), 0.14)), shade(K('-1.4,0.4 -2.4,3 -3.2,6', 0.06), K('-0.8,0.4 -1.6,2.8 -2.8,5.6', 0.06), K('1.4,0.3 2.4,2.4 3.7,5', 0.06), K('-3,2 -4.8,5 -6.8,7.6', 0.06), K('3,2 5,5.4 7.2,7.8', 0.06)),
  ] },
  // Open trap of a Venus flytrap with its winged stalk, in millimetres.
  'venus-flytrap': { at: { trap: ['x', 0, 30] }, shapes: [
    F('0.6,0.7! -1.2,1.2 -2.4,1 -5,5 -11,8.2 -18,7.6 -25,4 -31,1.4! -31,-1.4! -25,-4 -18,-7.6 -11,-8.2 -5,-5 -2.4,-1 -1.2,-1.2 0.6,-0.7!'), shade(K('-30,0 -1,0', 0.5), ...both((d) => range(5).map((i) => K(`${-24 + i * 4.4},0 ${-21 + i * 4.2},${d * (3 + Math.sin(i * 0.8) * 2.6)}`, 0.2)))),
    ...lobe(1), ...lobe(-1), ...near(F('0,0.8! 15,1.2 30,0.8! 30,-0.8! 15,-1.2 0,-0.8!'), 0.24),
  ] },
  // Human egg cell in thousandths of a millimetre.
  'egg-cell': { at: { diameter: ['x', -60, 60] }, shapes: [
    dot(0, 0, 60, false), as('zona', dot(0, 0, 57, false)), as('gap', dot(0, 0, 47, false)), as('yolk', ...near(dot(1, 1, 43.6, false), 1)), as('yolk', ...near(ell(-31, -34.4, 6.4, 5.2), 1)),
    as('grain2', ...range(46).map((i) => { const [x, y] = polar(39 * Math.sqrt(chance(i)), chance(i + 60) * 360); return Math.hypot(x - 13, y + 11) < 15.6 ? [] : dot(round(x + 1), round(y + 1), round(0.7 + chance(i + 120) * 1.1), false); }).flat()), as('nucleus', ...near(dot(13, -11, 12.6, false), 0.8)), as('nucleolus', dot(16.4, -13.4, 3.8, false)),
  ] },
  // An eruption, 44 units high: boiling column, drifting steam, falling drops.
  geyser: { at: { height: ['y', -44, 0] }, shapes: [
    as('steam', f(curls(U('0,28 2,38 5,41 10,40.6 15,39.4 19,36 19.6,31 17,26 13,21 9,18 5,15 1,12'), 1.9)), ...near(f(curls(U('-1,17 -4,20 -8,23.6 -10.6,28 -10,32.6 -7,35.4 -3,36.6 0,34'), 1.5)), 0.3)),
    as('drops', ...range(110).map((i) => { const a = chance(i) + chance(i + 20) - 1; const y = 3.6 + chance(i + 50) ** 1.4 * 24; return dot(round(a * (5 + y * 0.32)), round(-y), round(0.1 + chance(i + 90) * 0.24), false); })),
    ...near(f(curls(U('-1.1,2.4 -1.6,8 -2.4,14 -3.6,19 -4.8,24 -5.6,29 -5.4,34 -4.2,38 -2.4,41 0.4,43 3,41.6 4.8,38 5.6,33 5.2,28 4.2,23 3.2,18 2.2,13 1.6,8 1.1,2.4'), 1.1)), 0.4), F('-0.6,40! 0.2,44! 1.2,40!'),
    as('jet', ...[[-0.5, -3.6, 35, 0.9], [0.5, 3.9, 36, 0.9], [0, 0.3, 41, 1.1], [-0.3, -1.9, 38.6, 0.8], [0.3, 2.2, 39.4, 0.8], [-0.7, -4.4, 26, 0.7], [0.7, 4, 25, 0.7]].map(([a, b, h, w]) => F(`${a - 0.3},2.6! ${round(a + (b - a) * 0.4 - w)},${round(h * 0.55)} ${b},${h}! ${round(a + (b - a) * 0.4 + w)},${round(h * 0.55)} ${a + 0.3},2.6!`))),
    as('ground', ...near(F('-22,0! -17,0.8 -11,1.4 -6,2.2 -2.6,3 -1.3,3.2! 1.3,3.2! 2.8,2.9 6.6,2 12,1.3 18,0.7 22,0!'), 0.24)), shade(K('-12,0.9 -6,1.5 -3,2.2', 0.24), K('3,2 7,1.3 13,0.7', 0.24)),
  ] },
  // Garden rose from above, in millimetres.
  'rose-head': { m: ['x', 0, 1], shapes: [
    ...[18, 90, 162, 234, 306].flatMap((a) => petal(a, 8, 45, 43)), ...under(38), as('petal2', ...[-18, 54, 126, 198, 270].flatMap((a) => petal(a, 6, 36.6, 42))), ...under(30), as('petal3', ...[24, 114, 204, 294].flatMap((a) => petal(a, 5, 28.6, 52))), ...under(23),
    as('petal4', ...[-20, 70, 160, 250].flatMap((a) => petal(a, 3, 21.6, 54))), ...under(17), as('petal3', ...[20, 140, 260].flatMap((a) => petal(a, 2, 15.6, 70))), ...under(11.6), as('petal4', ...near(F('9.6,2 5,8.4 -3,9 -8.6,4 -8.8,-3 -3,-8.6 4,-8.2 9,-4'), 1.4)), shade(K('6.6,-2 6,4 0,6.4 -5.4,3.4 -5.4,-2.6 -0.6,-5 3.4,-2.6 2.6,1.6 -1,2.4 -2.4,0', 1.3)),
  ] },
  'potato-beetle': { at: { body: ['x', -5, 5] }, shapes: [
    ...both((d) => [leg(d, 2, 2.2, [3.2, 3.5], [4.4, 4], [4.8, 4.7]), leg(d, 0.4, 2.8, [0.2, 4], [-0.6, 4.9], [-0.4, 5.5]), leg(d, -1.6, 2.6, [-3, 4], [-4.4, 4.5], [-5, 5.1]), as('feeler2', L(`4.5,${d * 0.7} 5.3,${d * 1.5} 6.2,${d * 1.7}`, 0.2), dot(6.2, -d * 1.7, 0.17, false))]),
    as('orange2', F('3.4,1.4! 4.3,1.4 4.8,0.9 5,0 4.8,-0.9 4.3,-1.4 3.4,-1.4!'), ...near(F('1.8,2.6! 2.8,2.6 3.6,2.1 3.95,1.2 4,0 3.95,-1.2 3.6,-2.1 2.8,-2.6 1.8,-2.6!'), 0.14)), as('black', dot(4.6, 0, 0.3, false), dot(4.4, -1.1, 0.24, false), dot(4.4, 1.1, 0.24, false), ...both((d) => [F(`2.3,${d * 0.24} 3.5,${d * 0.6} 3.4,${d * 0.9} 2.3,${d * 0.6}`), dot(3, -d * 1.4, 0.16, false), dot(2.6, -d * 1.9, 0.18, false), dot(3.2, -d * 2, 0.13, false), dot(2.4, -d * 1.3, 0.13, false)])),
    ...near(F('2.1,0! 2.1,1.6 1.7,2.6 0,3.3 -2,3.2 -3.8,2.3 -4.8,0.9 -5,0 -4.8,-0.9 -3.8,-2.3 -2,-3.2 0,-3.3 1.7,-2.6 2.1,-1.6'), 0.14), as('black', ...both((d) => [0.34, 0.98, 1.6, 2.2, 2.74].map((y) => stripe(d * y))), line(2.1, 0, -4.9, 0, 0.1)),
  ] },
  // Command module in metres, resting on its heat shield.
  'apollo-capsule': (() => { const { shell, shield, c } = capsule(1.955, 3.4, 0.46, 0.7); return { at: { diameter: ['x', -1.955, 1.955] }, sym: true, shapes: [
    shell, as('shield', shield), as('shade', ...[1.0, 1.72, 2.62].map((y) => line(-c(y), -y, c(y), -y, 0.025)), ...[-0.62, 0.62].flatMap((u) => [line(u * c(2.62), -2.62, u * c(1), -1, 0.022)])), as('hatch', ...near(p('M-.36 -2.3H.36L.52 -1.24Q.52 -1.14 .42 -1.14H-.42Q-.52 -1.14 -.52 -1.24z'), 0.05)), as('window', ...near(dot(0, -1.86, 0.13, false), 0.04), ...both((d) => [...near(F(side(d, '0.62,2.14! 0.78,2.1! 0.9,1.8! 0.66,1.86!')), 0.04), ...near(shift(d * 1.36, 1.24, turn(d * -32, box(-0.13, -0.13, 0.26, 0.26, 0.04))), 0.04)])),
    dark(...both((d) => [dot(d * 1.0, -1.42, 0.05, false), dot(d * 1.12, -1.42, 0.05, false), dot(d * 0.64, -0.92, 0.05, false), dot(d * 0.76, -0.92, 0.05, false)]), dot(0, -0.9, 0.06, false)), as('tunnel', R(-0.42, 3.16, 0.84, 0.24)), shade(line(-0.46, -3.15, 0.46, -3.15, 0.03), line(0.26, -1.3, 0.26, -1.5, 0.04)),
  ] }; })(),
  'orion-capsule': (() => { const { shell, shield, c } = capsule(2.51, 3.3, 0.92, 0.72); return { at: { diameter: ['x', -2.51, 2.51] }, sym: true, shapes: [
    shell, as('shield', shield), as('shade', ...range(9).map((i) => line(round(-c(1 + i * 0.25)), round(-(1 + i * 0.25)), round(c(1 + i * 0.25)), round(-(1 + i * 0.25)), 0.014)), ...range(13).map((i) => { const u = (i - 6) / 6.5; return line(round(u * c(2.72)), -2.72, round(u * c(0.95)), -0.95, 0.014); }), line(-c(2.72), -2.72, c(2.72), -2.72, 0.04)), as('hatch', ...near(p('M-.44 -2.34H.44L.6 -1.1H-.6z'), 0.06)), as('window', ...near(dot(0, -1.94, 0.12, false), 0.05), ...both((d) => [...near(F(side(d, '0.72,2.3! 0.98,2.24! 1.1,1.8! 0.8,1.86!')), 0.05), ...near(F(side(d, '1.2,2.06! 1.4,1.9! 1.56,1.5! 1.26,1.62!')), 0.05)])),
    dark(...both((d) => [dot(d * 1.0, -1.26, 0.06, false), dot(d * 1.16, -1.26, 0.06, false)])), as('tunnel', R(-0.88, 3.08, 1.76, 0.22)),
  ] }; })(),
  // Figure skate in centimetres; the blade is 30 cm long.
  'ice-skate': { at: { blade: ['x', 0, 30] }, shapes: [
    as('steel', F('0,1.6! 3,0.5 9,0.06 15,0 21,0.1 26,0.5! 26.6,1.3! 27.3,0.8! 27.9,1.8! 28.7,1.5! 29.2,2.5! 30,2.4! 29.6,3.3 28,3.6! 26.6,2.2 1.4,2.2 0,2.2!'), p('M4 -2H9.6L8.6 -5.6H4.6zM17.4 -2H25L23.6 -5.4H18.6z'), R(2.6, 5, 8.6, 0.7), R(16, 5, 10.4, 0.7)),
    as('sole', F('1.6,5.6! 2,8.6! 12,7.4! 15,6.9 26.6,6.9 28,6.6 27.4,5.6! 14.6,5.6! 12.4,6.4! 11.6,5.6!')), F('2,8.4! 1.4,12 2,16 3.4,20 3.6,24 3.2,28.4! 13.6,29.6! 14.2,25 16,20.6 19,16.8 23.4,14.6 27,12.6 28.6,9.6 28.2,6.9! 15,6.9 12,7.5'),
    as('tongue2', ...near(F('11.8,29.4! 12.8,31.4 15.4,31.6 15.6,28 16.8,23 14.2,24.6 13.4,29.4!'), 0.2)), as('collar', ...near(F('3.1,28.6! 3,29.8 13.6,30.8 13.8,29.4!'), 0.2)), shade(K('4,12 8,14.4 9,20 8.6,28.6', 0.24), K('21,7 20.4,10.4 22,14.6', 0.24), K('2.2,10.6 6,10.4 9,8.2', 0.22)),
    as('lace', ...range(7).map((i) => { const t = i / 6; return line(round(12.4 + t * 6.4 - (1 - t) * 0.4), round(-(27.6 - t * 11)), round(14.8 + t * 6.4), round(-(26.6 - t * 9.6)), 0.55); }), ...range(6).map((i) => { const t = i / 6; return line(round(14.4 + t * 6), round(-(26.8 - t * 9.8)), round(13 + t * 6.6), round(-(25.4 - t * 10.4)), 0.4); }), L('13.8,28 10.6,30 8.8,27.4 12,27', 0.45), L('14.4,28 17.6,29.6 19.4,27 15.8,26.6', 0.45)), as('steel', ...range(7).map((i) => { const t = i / 6; return dot(round(12 + t * 6.4), round(-(27.6 - t * 11)), 0.36, false); })),
  ] },
  // Apes on two legs, in centimetres.
  'ape-upright': { at: { height: ['y', -140, 0] }, sym: true, shapes: [
    as('skin2', ...both((d) => near(ell(d * 11.4, -127, 4.6, 5.6), 0.7))), shade(...both((d) => K(side(d, '10.4,130 13.4,129 13,125'), 0.7))),
    ...both((d) => [...near(T([d * 9, 58, 9.4], [d * 13.6, 40, 8.4], [d * 13.4, 22, 6.2], [d * 12.6, 7, 5]), 0.8), as('skin2', ...near(F(side(d, '7,0! 6.8,4.4 9,8.4 15,8.8 19.6,6 24,3.4 24.4,0!')), 0.7)), shade(...[18, 20.4, 22.6].map((x) => K(side(d, `${x},0.4 ${x - 0.6},3`), 0.5)))]),
    ...near(M('0,119 7,117.6 15,114.6 21.6,108 23.4,98 21.4,86 19.6,74 20.4,62 18.6,53 11,47.6 0,46.4'), 0.8), ...both((d) => [...near(F(side(d, '11.6,113.6 18,113.4 24,107.6 28.6,97 32.4,84 35.4,70 36.4,56 34.6,45 26.6,45 25.8,56 23.8,70 20,85 15.6,98')), 0.8), as('skin2', ...near(F(side(d, '26.8,47 25.8,40 26,33 27.4,27 30,25.4 33.4,27.4 34.8,34 34.4,41 33.6,47')), 0.7)), shade(...[28.4, 30.4, 32.4].map((x) => K(side(d, `${x},27 ${x},35`), 0.5)))]),
    shade(K('-14,99 -7,94.6 0,96.6 7,94.6 14,99', 0.7), K('0,96 0,72', 0.5)), ...near(M('0,140 5.6,139.4 10,136 11.8,130 11.4,123 9,117 5,113 0,112'), 0.8),
    as('skin2', ...near(M('0,133.6 3.6,135 7.6,133 8.8,128.6 7.2,124.8 7.6,120 5.4,115.4 0,113.6'), 0.5), ...near(ell(0, -119.4, 6.2, 5), 0.5)), as('skin2', ...near(M('0,131.4 4,132.8 8.2,131 8,129.4 4,130.6 0,129.4'), 0.4)), as('eye', ...both((d) => dot(d * 3.8, -128, 1.15, false))), shade(...both((d) => dot(d * 1.2, -122.8, 0.6, false)), K('-5,118.4 0,116.6 5,118.4', 0.6), K('-1.6,126.6 0,124.6 1.6,126.6', 0.4)),
  ] },
  'orangutan-upright': { at: { height: ['y', -140, 0] }, sym: true, shapes: [
    ...both((d) => [...near(T([d * 10, 58, 11], [d * 15, 40, 9.6], [d * 15, 22, 7.4], [d * 13, 7, 5.4]), 0.8), as('skin2', ...near(F(side(d, '7,0! 7,4.6 9.6,8.6 15.6,8.6 21,5.6 25.6,3 26,0!')), 0.7))]),
    ...near(M('0,116 9,114.6 19,109.6 25.4,100 27.4,86 28.4,70 26,56 17,47.6 0,45'), 0.8), ...both((d) => [...near(f(locks(U(side(d, '16.6,113 24,108 32,92 38,70 40.6,50 39.6,36 32.6,35 29,50 24,68 17,88 13,102')), 1.7)), 0.8), as('skin2', ...near(F(side(d, '33,37 31.6,29 32,21 34,15.4 37,14.4 40,17 41,25 40.4,37')), 0.7)), shade(...[34.8, 36.8, 38.6].map((x) => K(side(d, `${x},16.6 ${x},25`), 0.5)))]),
    shade(...range(9).map((i) => K(`${round((i - 4) * 4.6)},${round(98 - Math.abs(i - 4) * 2)} ${round((i - 4) * 5.2)},${round(74 - Math.abs(i - 4) * 3)}`, 0.45))), ...near(M('0,140 7,139 12.6,134.6 14.4,127 12,118 6,112 0,110'), 0.8), as('skin2', ...near(M('0,134.4 5,136 12,133 16.8,126.4 16.6,118.6 12,113 5.6,111.6 0,111.4'), 0.8)), ...near(F('-6,112 -8.6,106 -7,98 -3.4,101 0,94 3.4,101 7,98 8.6,106 6,112 0,114'), 0.6),
    as('skin3', ...near(M('0,130 3.4,131.4 7,129.6 7.4,126 5.4,123.6 6.8,119 5,114.4 0,113'), 0.6)), as('eye', ...both((d) => dot(d * 3.3, -126.8, 1, false))), shade(...both((d) => dot(d * 1.2, -121.6, 0.6, false)), K('-4.6,117 0,115.4 4.6,117', 0.6), ...both((d) => K(side(d, '9.6,130 13.4,126 13.4,119.4 10,115'), 0.5))),
  ] },
  'gorilla-upright': { at: { height: ['y', -170, 0] }, sym: true, shapes: [
    ...both((d) => [...near(T([d * 14, 66, 15.4], [d * 20, 46, 13.4], [d * 20, 26, 10], [d * 18, 9, 7.6]), 1), as('skin2', ...near(F(side(d, '10,0! 9.8,6 13,11 22,11 28.6,7.6 33.6,4 34,0!')), 0.9)), shade(...[25, 28, 31].map((x) => K(side(d, `${x},0.6 ${x - 0.8},4`), 0.7)))]),
    ...near(M('0,146 12,145 26,140.6 37,131 41,117 38.6,102 34,86 31.6,72 28,60 18,52 0,49.6'), 1), ...both((d) => [...near(F(side(d, '26,141.6 36,138.6 44.6,129 50.6,114 55.4,96 57,78 55.6,62 52,53 44,53 41,62 41.6,78 39,95 33.6,110 28.6,124')), 1), as('skin2', ...near(F(side(d, '43.6,56 41,47 41,38 43.6,32.6 48.6,31.4 53,34.6 54.4,43 52.6,56')), 0.9)), shade(...[45.4, 48.2, 51].map((x) => K(side(d, `${x},33.4 ${x},43`), 0.7)))]),
    as('skin2', ...both((d) => near(F(side(d, '2,127 12,130.4 24,127 27.4,118 20,111 8,110.4 2,114')), 0.8))), shade(K('0,128 0,86', 0.8), K('-22,101 0,97 22,101', 0.6), K('-20,84 0,80 20,84', 0.6)), as('crown', ...near(M('0,170 6.4,168.6 12,162 14,153.6 13.4,145 9,138 0,135.6'), 0.9)), as('skin2', ...both((d) => near(ell(d * 13.6, -151, 2, 3), 0.5))),
    as('skin2', ...near(M('0,157.4 4.6,159 9.6,156.6 10.8,151.4 8.4,146.6 9,141.4 6,136.8 0,135.4'), 0.6), ...near(M('0,155.4 5,157 10.4,154.6 10,152.6 5,154.4 0,152.8'), 0.5), ...near(F('-3.6,144.4 -3.2,147 0,148.4 3.2,147 3.6,144.4 0,143.4'), 0.5)), as('eye', ...both((d) => dot(d * 4.6, -151.2, 1.2, false))), shade(...both((d) => dot(d * 1.5, -145.2, 0.9, false)), K('-6,140.8 0,139 6,140.8', 0.7)),
  ] },
};
