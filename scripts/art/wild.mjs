// Flowers, fungi, crystals, stones and trees whose parts have colours of their own.
import { as, dot, ell, f, k, l, p, pl, range } from './pen.mjs';

const rad = (a) => (a * Math.PI) / 180;
const n2 = (v) => +v.toFixed(2);
const polar = (cx, cy, r, a) => `${n2(cx + r * Math.cos(rad(a)))} ${n2(cy + r * Math.sin(rad(a)))}`;
/** A petal from the point x,y: length, width and direction (0 = up). */
const petal = (x, y, len, w, a) => {
  const [c, s] = [Math.cos(rad(a)), Math.sin(rad(a))];
  const q = (u, v, end = '') => `${n2(x + u * c + v * s)},${n2(y + u * s - v * c)}${end}`;
  return f([q(-w * 0.16, 0), q(-w * 0.42, len * 0.3), q(-w * 0.48, len * 0.62), q(-w * 0.2, len * 0.9), q(0, len, '!'), q(w * 0.2, len * 0.9), q(w * 0.48, len * 0.62), q(w * 0.42, len * 0.3), q(w * 0.16, 0)].join(' '));
};
const rim = (shape, w) => [{ ...shape, kind: 'k', stroke: w }, shape];
const noise = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/** A six-armed snow crystal with side branches. */
const crystal = () => {
  const d = range(6).flatMap((i) => {
    const a = i * 60 - 90;
    const arm = [`M50 50L${polar(50, 50, 49, a)}`];
    for (const [r, len] of [[17, 10], [25, 15], [33, 12.5], [41, 7]]) for (const s of [-60, 60]) { const [x, y] = polar(50, 50, r, a).split(' ').map(Number); arm.push(`M${x} ${y}L${polar(x, y, len, a + s)}`); }
    return arm;
  });
  const plate = (r, turn = 0) => `M${range(6).map((i) => polar(50, 50, r, i * 60 + turn)).join('L')}Z`;
  return [pl(d.join(''), 2.6), p(plate(11)), as('tint', { ...p(plate(7.4)), kind: 'c' }), as('shade', { ...pl(plate(4.4), 0.8), kind: 'k', stroke: 0.8 }), ...range(6).map((i) => { const [x, y] = polar(50, 50, 45.6, i * 60 - 90).split(' ').map(Number); return p(`M${range(6).map((j) => polar(x, y, 3.6, j * 60 + 30)).join('L')}Z`); })];
};

/** The far side of a dandelion clock shows through the near one. */
const clock = () => {
  const spots = range(150).map((i) => { const y = 1 - (2 * i + 1) / 150; const r = Math.sqrt(1 - y * y); const a = i * 137.508; return [r * Math.cos(rad(a)), y, r * Math.sin(rad(a))]; });
  const seed = ([x, y, z]) => {
    const tip = [50 + 41 * x, 50 + 41 * y];
    const out = Math.atan2(y, x) * 180 / Math.PI;
    const flat = Math.hypot(x, y);
    return `M${n2(50 + 9 * x)} ${n2(50 + 9 * y)}L${n2(tip[0])} ${n2(tip[1])}${range(7).map((i) => { const a = (i - 3) * (flat > 0.55 ? 24 : 51.4); const len = 9 * (flat > 0.55 ? 1 : 0.75); return `M${n2(tip[0])} ${n2(tip[1])}L${polar(tip[0], tip[1], len, out + a)}`; }).join('')}${z > 2 ? '' : ''}`;
  };
  return [
    l('50.6,52 51.4,78 50.4,108!', 2.6), { ...p('M50 0a50 50 0 1 0 0.01 0z'), alpha: 0.12 }, as('grey', { ...pl(spots.filter((s) => s[2] < 0).map(seed).join(''), 0.42), alpha: 0.8 }), as('brown', dot(50, 50, 9, false)), as('fluff', pl(spots.filter((s) => s[2] >= 0).map(seed).join(''), 0.5)),
    as('dark', ...spots.filter((s) => s[2] >= 0.1).map(([x, y]) => dot(50 + 9 * x, 50 + 9 * y, 0.7, false))),
  ];
};

/** Hanging twigs of a weeping willow. */
const weeping = () => range(130).map((i) => {
  const t = (((i * 53) % 130) / 129) * 2 - 1;
  const x = 7.4 + t * 6.9;
  const top = 1 + 5 * t * t + noise(i) * 1.4;
  const end = 13.4 - 1.4 * (1 - Math.abs(t)) * noise(i + 90) * 3 - (Math.abs(t) > 0.92 ? 2.6 : 0) - noise(i + 7) * 1.6;
  const twig = l(`${n2(7.4 + t * 4.6)},${n2(top)} ${n2(x - t * 0.2)},${n2(top + 1.6)} ${n2(x + (noise(i + 3) - 0.5) * 0.5)},${n2((top + end) / 2)} ${n2(x + (noise(i + 5) - 0.5) * 0.7)},${n2(end)}`, 0.3);
  return i % 3 ? twig : as(i % 2 ? 'shade' : 'tint', twig);
});

const facet = (pts, tone, alpha) => as(tone, { ...p(`M${pts.map((q) => q.join(' ')).join('L')}Z`), kind: 'c', alpha });

export const wild = {
  // Measured across the cap.
  mushroom: {
    m: ['x', 0, 1],
    shapes: [
      as('stalk', f('5.6,5.4! 8.4,5.4! 8.5,9 8.8,12.6 9.8,14.6 9,16.2 7,16.6 5,16.2 4.2,14.6 5.2,12.6 5.5,9')), as('shade', k('4.8,13.4 7,14 9.2,13.4', 0.3), k('4.6,14.4 7,15 9.4,14.4', 0.3)),
      as('gills', f('0.6,6! 13.4,6! 11,7.3 7,7.7 3,7.3')), as('shade', ...range(15).map((i) => k(`${1.4 + i * 0.8},6! ${3.6 + i * 0.486},7.6!`, 0.12))), as('skirt', f('5.4,7.2! 8.6,7.2! 9.6,9.6 8.4,9.4 7.8,10 7,9.6 6.2,10 5.6,9.4 4.4,9.6')),
      f('0,5.6 0.6,3 3,0.8 7,0 11,0.8 13.4,3 14,5.6 13.2,6.5 10,6.7 7,6.8 4,6.7 0.8,6.5'), as('warts', ...[[7, 1, 0.8, 0.42], [4.4, 1.7, 0.6, 0.4], [9.8, 1.8, 0.62, 0.4], [2.4, 3, 0.52, 0.42], [6, 2.9, 0.68, 0.48], [8.4, 3.4, 0.6, 0.44], [11.6, 3.2, 0.5, 0.42], [4.2, 4.4, 0.6, 0.44], [1.2, 4.9, 0.34, 0.4], [6.8, 5, 0.58, 0.4], [10, 4.9, 0.6, 0.42], [12.7, 5, 0.34, 0.4], [2.6, 5.7, 0.4, 0.26], [8.6, 5.9, 0.46, 0.26]].map(([x, y, a, b]) => ell(x, y, a, b))),
    ],
  },
  dandelion: { m: ['x', 0, 1], shapes: clock() },
  lotus: {
    m: ['x', 0, 1],
    shapes: [
      ...[-84, 84, -62, 62, -40, 40, -18, 18].flatMap((a) => as('shade', rim(petal(10, 11, 9.9, 4.4, a), 0.12))), ...[-72, 72, -50, 50, -27, 27, 0].flatMap((a) => as('tint', rim(petal(10, 11.4, 9.4, 4.8, a), 0.12))),
      as('stamens', ...range(17).map((i) => l(`10,9.6! ${n2(10 + 2.9 * Math.sin(rad(i * 9 - 72)))},${n2(9.4 - 2.9 * Math.cos(rad(i * 9 - 72)))}!`, 0.16))), as('seedpod', f('8.6,7.2 10,6.7 11.4,7.2 11.2,9.4 8.8,9.4')),
      ...[-60, 60, -36, 36, -13, 13].flatMap((a) => rim(petal(10, 12.4, 6.6, 4.6, a), 0.14)),
    ],
  },
  snowflake: { sym: true, shapes: crystal() },
  willow: { m: ['y', 0, 1], shapes: [as('trunk', f('6.4,15! 6.9,13 7,9 6.4,5 7.4,3.4 8.4,5 8,9 8.1,13 8.8,15!')), f('1.6,6 2.4,3 5,0.7 7.6,0 10.4,0.8 12.6,3 13.4,6.2 12.4,9 10,10.4 7.4,9.6 4.4,10.6 2.2,9'), ...weeping().flat()] },
  // A round brilliant from the side; its depth is 61 percent of its width.
  'crystal-gem': {
    shapes: [
      p('M21.5 0H78.5L100 16V18.6L50 61L0 18.6V16Z'),
      facet([[21.5, 0], [35, 0], [32, 16], [0, 16]], 'white', 0.55), facet([[35, 0], [50, 0], [32, 16]], 'far', 0.45), facet([[50, 0], [65, 0], [68, 16], [32, 16]], 'white', 0.8), facet([[65, 0], [78.5, 0], [100, 16], [68, 16]], 'shade', 0.4),
      facet([[0, 18.6], [32, 18.6], [50, 61]], 'far', 0.4), facet([[16, 18.6], [32, 18.6], [50, 61]], 'white', 0.7), facet([[32, 18.6], [50, 18.6], [50, 61]], 'shade', 0.45), facet([[50, 18.6], [68, 18.6], [50, 61]], 'white', 0.5), facet([[68, 18.6], [84, 18.6], [50, 61]], 'far', 0.55), facet([[84, 18.6], [100, 18.6], [50, 61]], 'shade', 0.35),
      facet([[38, 18.6], [46, 18.6], [50, 40]], 'white', 0.85), facet([[70, 18.6], [77, 18.6], [56, 46]], 'white', 0.75),
      k('0,16! 100,16!', 0.5), k('0,18.6! 100,18.6!', 0.5), k('0,16! 21.5,0! 32,16! 50,0! 68,16! 78.5,0! 100,16!', 0.6), k('0,18.6! 50,61! 32,18.6!', 0.6), k('16,18.6! 50,61! 84,18.6!', 0.5), k('68,18.6! 50,61! 100,18.6!', 0.6), k('50,18.6! 50,61!', 0.4),
    ],
  },
  // The uncut Cullinan: 10.1 cm long, one side broken off flat.
  'rough-gem': {
    m: ['x', 0, 1],
    shapes: [
      f('0,3.2! 1.6,1.2! 4.4,0! 7.4,0.4! 9.6,1.8! 10.1,3.8! 8.8,5.8! 6.2,6.3! 3,5.9! 0.9,5!'),
      facet([[1.6, 1.2], [4.4, 0], [5.2, 2.4], [2.6, 3.2]], 'white', 0.6), facet([[4.4, 0], [7.4, 0.4], [7.8, 2.6], [5.2, 2.4]], 'far', 0.35), facet([[7.8, 2.6], [10.1, 3.8], [8.8, 5.8], [6.8, 4.6]], 'shade', 0.35), facet([[2.6, 3.2], [5.2, 2.4], [6.8, 4.6], [6.2, 6.3], [3, 5.9]], 'white', 0.4), facet([[0, 3.2], [2.6, 3.2], [3, 5.9], [0.9, 5]], 'shade', 0.3),
      k('1.6,1.2! 2.6,3.2! 0,3.2!', 0.1), k('4.4,0! 5.2,2.4! 2.6,3.2! 3,5.9!', 0.1), k('7.4,0.4! 7.8,2.6! 5.2,2.4! 6.8,4.6! 6.2,6.3!', 0.1), k('9.6,1.8! 7.8,2.6! 6.8,4.6! 8.8,5.8!', 0.1),
    ],
  },
  // Welcome Stranger: 61 × 31 cm of gold.
  nugget: { m: ['x', 0, 1], shapes: [f('0,15 3,8 9,5 14,2 21,3 27,0.4 35,1 41,4 48,4 55,8 60,12 61,18 57,23 50,25 46,29 38,31 30,28.6 23,30.4 15,28 8,26 3,21'), k('8,12 14,10 18,14 25,12', 1), k('30,6 36,9 34,14 41,16', 1), k('12,21 20,20 24,24 32,22', 1), k('44,20 50,17 55,18', 0.9), k('26,17 31,18', 0.8), ...[[17, 7, 2.4], [40, 10, 2], [48, 11, 2.6], [10, 17, 2], [38, 24, 2.6], [29, 12, 1.6], [52, 21, 1.7]].map(([x, y, r]) => ({ ...dot(x, y, r), alpha: 0.3, tone: 'shade' }))] },
  // Hoba: a flat-topped block of iron, 2.7 m across.
  'iron-block': { m: ['x', 0, 1], shapes: [f('0,58! 14,20! 60,3 130,0 210,4 256,18! 270,54! 262,92 240,112 150,121 50,115 10,94'), as('tint', f('0,58! 14,20! 60,3 130,0 210,4 256,18! 270,54! 200,66 110,70 40,66')), k('60,68 72,92 64,116', 1.6), k('150,71 142,96 158,120', 1.6), k('214,66 226,90 220,114', 1.4), ...range(16).map((i) => ({ ...ell(24 + noise(i) * 220, 78 + noise(i + 40) * 30, 5 + noise(i + 9) * 7, 3.4 + noise(i + 4) * 4), kind: 'c', alpha: 0.6, tone: 'shade' }))] },
};
