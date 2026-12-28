/** Ships and boats from the side in metres, bow to the right: x from the stern, y up from the keel. */
import { rect } from '../path';
import { measured, type Pen } from '../pen';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/** The measuring pen with parts that many ships share */
const yard = (l: number, h: number) => {
  const pen = measured(l, h);
  const { u, N, B, L, G, body, on, cut, bar } = pen;
  /** Paint below the water line */
  const below = (y: number, tone = 'keel') => on(B(-0.1 * l, -0.1 * h, 1.2 * l, y + 0.1 * h), tone);
  /** A row of ports or windows between two places */
  const row = (x0: number, x1: number, y: number, n: number, w: number, a: number, tone = 'dark') => on(range(n).map((i) => rect((x0 + ((x1 - x0) * (i + 0.5)) / n - w / 2) * u, (h - y - a / 2) * u, w * u, a * u, Math.min(w, a) * 0.25 * u)).join(''), tone);
  /** Boxes on top of each other, given as [left, right, top] from the bottom up */
  const steps = (y: number, boxes: [number, number, number][], tone?: string): Shape[] => boxes.map(([a, b, top], i) => { const from = i ? boxes[i - 1][2] : y; return body(B(a, from - 0.3, b - a, top - from + 0.3), tone); });
  /** A gun turret facing `d` with barrels of this length */
  const turret = (x: number, y: number, d: 1 | -1, s: number, gun: number, tone?: string): Shape[] => [
    ...[0, 0.24].map((k) => bar(N(`${x + d * s * 0.5},${y + s * 0.34} ${x + d * (s * 0.8 + gun)},${y + s * (0.42 + k)}`), s * 0.11, tone ?? 'metal #7d868d')),
    body(G([x - d * s * 0.75, y], [x + d * s * 0.62, y], [x + d * s * 0.95, y + s * 0.3], [x + d * s * 0.62, y + s * 0.6], [x - d * s * 0.75, y + s * 0.6]), tone),
  ];
  /** A mast with yards at these heights */
  const pole = (x: number, y0: number, y1: number, w: number, yards: [number, number][] = [], tone = 'metal #8a9299') => [bar(L(x, y0, x, y1), w, tone), ...yards.map(([y, half]) => bar(L(x - half, y, x + half, y), w * 0.7, tone))];
  const cable = (d: string, w: number) => bar(N(d), w, 'metal #9aa2a8');
  return { ...pen, l, h, below, row, steps, turret, pole, cable, cut };
};
type Yard = Pen & ReturnType<typeof yard>;

interface Vessel { size: [number, number]; draw: (r: Yard) => Shape[]; ms?: Art['ms'] }
const WHITE = 'paint #eef0ef';
const NAVY = 'paint #7f8890';
const DECK = 'wood #a5875c';

const jet = ({ G, body }: Yard, x: number, y: number, s = 1): Shape => body(G([x, y + 0.6 * s], [x + 2.4 * s, y + 0.4 * s], [x + 13 * s, y + 0.8 * s], [x + 17 * s, y + 1.7 * s], [x + 12 * s, y + 3 * s], [x + 5 * s, y + 2.6 * s], [x + 2 * s, y + 4.8 * s], [x, y + 4.8 * s]), 'paint #c3c9cd');

const FLEET: Record<string, Vessel> = {
  titanic: {
    size: [269.1, 53.3],
    draw: (r) => { const { O, B, G, N, on, cut, bar, body, below, row, steps, cable } = r; return [
      cable('0.6,24! 65,53! 196,53! 268.6,27!', 0.35), bar(N('66,24 63,53.1'), 0.9, 'wood #b8925a'), bar(N('197,26 194,53.1'), 0.9, 'wood #b8925a'),
      ...steps(20, [[34, 222, 24], [42, 214, 27.4], [50, 206, 30.6]], WHITE), row(38, 218, 22, 60, 1.5, 1.2), row(48, 210, 25.7, 54, 1.5, 1.4), row(54, 150, 29.2, 30, 1.6, 1.3), ...range(9).map((i) => body(B(58 + i * (i > 3 ? 14.4 : 13), 30.6, 7, 1.4, 0.7), 'paint #f4efe2')),
      ...[82, 108, 134, 160].flatMap((x) => [body(G([x, 30], [x + 7.2, 30], [x + 4.6, 50.6], [x - 2.6, 50.6]), 'paint #d79a4e'), on(G([x - 1.9, 45.4], [x + 5.4, 45.4], [x + 4.6, 50.8], [x - 2.7, 50.8]), 'dark')]),
      body(O('0,23.4! 40,21.4 120,20.4 200,21.6 268.9,26.4! 269.1,25.6! 266,8 262,0! 22,0! 16,4 10,12 0,19!')), below(10.5), row(20, 256, 17.6, 80, 0.8, 0.8, 'light'), row(24, 254, 14.8, 78, 0.8, 0.8, 'light'), cut(N('0,22.6 40,20.6 120,19.6 200,20.8 268.9,25.5'), 1.1, 'white'), cut(N('0,20.9 40,19 120,18 200,19.2 268,23.6'), 0.35, 'gold #d9b04a'),
    ]; },
  },
  qm2: {
    size: [345, 72],
    draw: (r) => { const { O, B, G, N, on, cut, bar, body, below, row, steps } = r; return [
      ...steps(24, [[14, 292, 30], [20, 286, 36], [26, 280, 42], [40, 276, 47], [70, 268, 51.4]], WHITE), ...range(6).map((i) => row(24 + i * 3, 284 - i * 4, 27.6 + i * 3.7, 74 - i * 3, 2.6, 2)), body(G([256, 47], [276, 47], [272, 55.4], [258, 55.4]), WHITE), row(258, 274, 52.6, 6, 2.2, 1.8),
      body(G([104, 51], [128, 51], [124, 72], [108, 70]), 'paint #c23b2a'), on(G([106.6, 63.6], [126, 64.6], [124, 72.6], [107, 71.4]), 'dark'), bar(N('246,55 243,66'), 1.3, 'metal'), body(B(160, 51.4, 60, 2.6, 1), 'glass'),
      body(O('0,24.6! 3,25.4 8,25.8 16,25.7 40,25.3 120,24.6 250,25 300,28 345,33! 345,32! 336,17 324,10 322,6! 331,5 331,1.4 322,0! 26,0! 14,3 4,11')), below(10), row(18, 316, 20, 74, 1.5, 1.5, 'light'), row(18, 318, 16.6, 74, 1.5, 1.5, 'light'), cut(N('1,25.4 120,23.8 250,24.2 300,27.2 344,32'), 0.9, 'white'),
    ]; },
  },
  icon: {
    size: [364.8, 82],
    draw: (r) => { const { O, B, E, N, on, cut, body, below, row, steps, pole } = r; const tints = ['#3fb6d8', '#f0a63a', '#e2574c']; return [
      ...steps(24, [[4, 318, 31], [8, 314, 38], [12, 310, 45], [18, 306, 52], [24, 300, 58], [30, 294, 63]], WHITE), ...range(9).map((i) => row(10 + i * 3, 312 - i * 3, 27.4 + i * 3.8, 88 - i * 2, 2.7, 2.3)),
      body(E(290, 58, 21, 17), 'glass #7fb2c4'), ...[-0.6, -0.2, 0.2, 0.6].map((q) => cut(N(`${290 + q * 21},42 ${290 + q * 17},${58 + 16 * Math.sqrt(1 - q * q)}`), 0.6, 'white')), on(B(260, 40, 60, 18.4), WHITE), row(266, 312, 47, 14, 2.6, 2.3),
      ...tints.map((t, i) => body(O(`${64 + i * 16},62 ${70 + i * 16},76 ${80 + i * 16},${70 - i * 2} ${88 + i * 16},79 ${98 + i * 16},62! ${93 + i * 16},62! ${87 + i * 16},73 ${80 + i * 16},${66 - i * 2} ${72 + i * 16},71 ${68 + i * 16},62!`), `plastic ${t}`)), body(B(150, 62, 26, 9, 3), 'paint #1f5fa8'), body(B(186, 62, 34, 5, 2), 'glass #7fb2c4'), ...pole(238, 62, 81.6, 1.2, [[74, 6], [78, 4]]),
      body(O('0,24.6! 120,24.6 280,25 330,30 364.8,38! 362,28 350,14 345,9! 353,7 353,2 343,0! 14,0! 4,4 0,12!')), below(9.4), on(O('300,24! 330,30 366,39! 360,20 344,9! 300,9!'), 'paint #1f5fa8'), row(20, 300, 19.4, 60, 2, 2), cut(N('2,14.6 340,14.6'), 1.4, 'paint #1f5fa8'),
    ]; },
  },
  evergiven: {
    size: [399.9, 73],
    draw: (r) => { const { O, B, N, body, below, row, pole, cut } = r; const paints = ['rust', '#2f6a4a', 'navy', '#d8d9d4', '#c9872f', '#8a2f2a', '#3f7fae']; let seed = 7; const next = () => (seed = (seed * 137 + 29) % 211); return [
      ...range(23).flatMap((i) => { const x = 8 + i * 16.2; if (i === 6 || i === 17) return []; const n = i === 22 ? 5 : i === 21 ? 7 : 9; return range(n).map((j) => body(B(x, 33.2 + j * 2.75, 15, 2.55), `paint ${paints[next() % 7]}`.replace('paint rust', 'paint #a8452c').replace('paint navy', 'paint #27415f'))); }),
      body(B(283.6, 32, 14.6, 33, 0.6), WHITE), row(285, 297, 62, 5, 2, 1.8), ...range(8).map((i) => row(285, 297, 36.4 + i * 3.1, 5, 1.1, 1.1)), body(B(105.6, 32, 14.4, 27, 0.6), WHITE), body(B(108, 58, 9.6, 9, 1), 'paint #2f6a4a'), ...pole(291, 65, 72.8, 0.8, [[70, 5]]),
      body(O('0,33! 330,33! 365,36 399.9,41! 396,30 387,17 384,11! 392,9 392,3 382,0! 16,0! 5,5 0,16!')), below(13), cut(N('110,24 128,24'), 6, 'white'), cut(N('134,24 270,24'), 5, 'white'), ...range(8).map((i) => cut(N(`${148 + i * 15.6},27 ${148 + i * 15.6},21`), 2.4)),
    ]; },
  },
  prelude: {
    size: [488, 110],
    draw: (r) => { const { O, B, C, G, L, N, on, cut, bar, body, below, row, steps } = r; const lattice = (x: number, y0: number, y1: number, w: number): Shape[] => [bar(N(`${x - w},${y0}! ${x},${y1}! ${x + w},${y0}!`), 1.6, 'metal #a9b0b5'), ...range(5).map((i) => { const [a, b] = [i / 5, (i + 1) / 5]; const at = (t: number, s: number) => `${x + s * w * (1 - t)},${y0 + (y1 - y0) * t}!`; return bar(N(`${at(a, -1)} ${at(b, 1)} ${at(b, -1)} ${at(a, 1)}`), 0.8, 'metal #a9b0b5'); })]; return [
      ...lattice(436, 44, 109, 12), ...range(9).flatMap((i) => { const x = 74 + i * 38; const t = 62 + ((i * 7) % 4) * 6; return [...steps(44, [[x, x + 32, 53], [x + 2, x + 28, t]], i % 3 === 1 ? 'metal #a4abb0' : 'paint #c9ccc8'), ...range(3).map((j) => body(B(x + 4 + j * 9, t - 0.4, 5, 5 + ((i + j) % 3) * 6, 2.4), 'metal #c3c9cd')), cut(L(x + 2, 57, x + 28, 57), 1), cut(L(x + 2, 49, x + 30, 49), 1), ...[x + 10, x + 20].map((q) => cut(L(q, 44, q, t), 0.8))]; }),
      ...steps(44, [[14, 60, 74], [18, 56, 80]], WHITE), ...range(7).map((i) => row(17, 58, 49 + i * 4, 11, 1.7, 1.5)), body(G([2, 82], [34, 82], [30, 79], [8, 79]), 'paint #4c8a5a'), ...[246, 340].flatMap((x) => [bar(L(x, 44, x, 84), 4, 'paint #d8a92f'), bar(L(x - 4, 82, x + 44, 98), 2, 'paint #d8a92f')]), body(B(458, 44, 20, 14), 'paint #d8a92f'), body(C(468, 60, 7), 'metal'),
      body(O('0,44! 488,44! 484,20 478,4 474,0! 12,0! 4,4 0,14!')), below(18, 'paint #5a201c'), on(B(0, 41.6, 488, 2.6), 'shade'), cut(L(30, 32, 150, 32), 6, 'white'), ...range(6).map((i) => cut(L(46 + i * 17, 36, 46 + i * 17, 28), 3)),
    ]; },
  },
  seawise: {
    size: [458.5, 60],
    draw: (r) => { const { O, B, G, L, N, on, cut, bar, body, below, row, steps, pole } = r; return [
      ...steps(30, [[20, 58, 34], [22, 56, 38], [24, 54, 42], [26, 52, 46], [18, 58, 49]], WHITE), ...range(4).map((i) => row(24, 54, 32.4 + i * 4, 8, 1.6, 1.4)), row(20, 57, 47.6, 12, 2, 1.7), body(G([8, 30], [18, 30], [17, 50], [9, 50]), 'paint #c9702f'), on(B(6, 45, 14, 6), 'dark'), ...pole(40, 49, 59.8, 0.8, [[55, 5]]),
      bar(L(66, 32.4, 420, 32.4), 1.6, 'metal #8d9399'), ...range(9).map((i) => bar(L(84 + i * 40, 30, 84 + i * 40, 32.4), 1, 'metal #8d9399')), ...[226, 262].flatMap((x) => [bar(N(`${x},30! ${x},45! ${x + (x < 240 ? -22 : 22)},38!`), 1.2, 'paint #d8d2c0')]), ...pole(430, 32, 44, 0.8),
      body(O('0,30! 400,30! 440,32 458.5,35! 452,24 446,14 446,10! 453,8 453,2 444,0! 18,0! 8,4 0,15!')), below(17), cut(L(8, 26.4, 440, 27), 0.6), on(B(0, 28.8, 400, 1.2), 'shade'),
    ]; },
  },
  ford: {
    size: [337, 78],
    draw: (r) => { const { O, G, L, N, cut, body, below, row, steps, pole } = r; return [
      ...steps(31.4, [[92, 118, 43], [94, 116, 51], [97, 114, 58]], NAVY), row(94, 116, 47.4, 7, 2.2, 1.7), row(98, 113, 54.6, 5, 2, 1.6), body(G([98, 58], [112, 58], [108, 66], [101, 66]), 'paint #9aa2a8'), ...pole(105, 64, 77.8, 1, [[70, 6], [74, 4]]),
      ...[30, 52, 150, 176, 204, 236, 262].map((x) => jet(r, x, 31.4)),
      body(O('0,31.4! 337,31.4! 334,28! 318,26 306,12 300,0! 20,0! 12,4 8,14 6,25! 0,28!')), below(11.6), cut(L(1, 30.4, 336, 30.4), 1.6, 'paint #4c545a'), body(G([44, 29.6], [150, 29.6], [142, 21], [54, 21]), 'paint #747d84'), body(G([184, 29.6], [240, 29.6], [234, 22], [190, 22]), 'paint #747d84'), row(60, 76, 25.4, 1, 14, 5), row(108, 124, 25.4, 1, 14, 5), row(204, 220, 25.6, 1, 12, 5), cut(N('300,20 312,20'), 5, 'white'),
    ]; },
  },
  enterprise: {
    size: [342, 76],
    draw: (r) => { const { O, B, G, L, N, on, cut, body, below, row, steps, pole } = r; return [
      ...steps(31.4, [[120, 152, 38], [116, 156, 50], [120, 152, 55]], NAVY), on(B(119, 40.4, 15, 8.4), 'paint #b9c0c5'), on(B(138, 40.4, 15, 8.4), 'paint #b9c0c5'), row(118, 154, 52.6, 11, 2.1, 1.7), body(G([128, 55], [144, 55], [139, 64], [133, 64]), 'paint #9aa2a8'), ...range(4).map((i) => cut(L(129 + i, 56.6 + i * 2, 143 - i, 56.6 + i * 2), 0.6)), ...pole(136, 63, 75.8, 1, [[68, 6], [72, 4]]),
      ...[26, 48, 72, 176, 202, 228, 256].map((x) => jet(r, x, 31.4)),
      body(O('0,31.4! 342,31.4! 338,28! 320,25 308,11 302,0! 20,0! 12,4 8,14 6,25! 0,28!')), below(11.4), cut(L(1, 30.4, 341, 30.4), 1.6, 'paint #4c545a'), body(G([60, 29.6], [120, 29.6], [114, 22], [66, 22]), 'paint #747d84'), body(G([166, 29.6], [270, 29.6], [262, 21], [174, 21]), 'paint #747d84'), row(82, 98, 25.4, 1, 14, 5), row(186, 202, 25.4, 1, 14, 5), row(232, 248, 25.4, 1, 14, 5), cut(N('304,20 318,20'), 5, 'white'),
    ]; },
  },
  yamato: {
    size: [263, 57],
    draw: (r) => { const { O, B, G, L, cut, body, below, row, steps, turret, pole, cable } = r; return [
      cable('106,52! 139,51!', 0.3), ...pole(106, 24, 54, 0.9, [[42, 7], [48, 5]]), cable('106,53 40,20', 0.25), cable('140,54 236,22', 0.25),
      ...turret(62, 19, -1, 12, 14, NAVY), ...turret(82, 24, -1, 6.4, 8, NAVY), ...turret(176, 23.4, 1, 12, 14, NAVY), ...turret(199, 19, 1, 12, 14, NAVY), ...turret(158, 27, 1, 6.4, 8, NAVY), body(B(169, 18, 13, 6), NAVY),
      ...steps(18.6, [[74, 160, 23.6], [84, 156, 27.4]], NAVY), body(G([110, 27], [123, 27], [115, 45], [105, 45]), 'paint #747d84'), body(B(104.4, 43.6, 11, 2), 'dark'),
      ...steps(27, [[132, 152, 33], [134, 150, 39], [135, 149, 44], [136, 148, 49]], NAVY), body(B(132.6, 49, 18, 3, 1), 'paint #8d969d'), body(G([139, 52], [145, 52], [143.6, 56.8], [140.4, 56.8]), NAVY), row(135, 150, 36.4, 6, 1.4, 1.1), row(136, 149, 46.8, 5, 1.6, 1.1),
      ...[92, 100, 126, 130].flatMap((x) => [body(B(x - 2, 27, 4.4, 3, 1), 'paint #747d84')]), body(B(86, 27, 9, 7), NAVY),
      body(O('0,18! 60,18.8 120,19 172,18.2 210,20 262,25.6! 263,25! 256,15 250,10 256,7 254,1.6 246,0! 26,0! 12,3.4 3,10')), below(10.6), row(30, 240, 15.6, 40, 0.8, 0.8), cut(L(4, 18.2, 170, 18.4), 0.8, DECK),
    ]; },
  },
  bismarck: {
    size: [251, 56],
    draw: (r) => { const { O, B, G, L, cut, body, below, row, steps, turret, pole, cable } = r; return [
      cable('90,50 142,52', 0.3), ...pole(94, 26, 54, 0.8, [[44, 6], [49, 4]]), cable('94,53 30,18', 0.25), cable('146,54 224,20', 0.25),
      ...turret(49, 17.6, -1, 10.4, 13, NAVY), ...turret(67, 23, -1, 10.4, 13, NAVY), body(B(61, 16, 12, 7.4), NAVY), ...turret(178, 23, 1, 10.4, 13, NAVY), ...turret(197, 17.6, 1, 10.4, 13, NAVY), body(B(172, 16, 12, 7.4), NAVY),
      ...steps(17, [[74, 172, 21.4], [80, 166, 25.4]], NAVY), ...steps(25, [[80, 92, 31], [82, 90, 35]], NAVY), body(B(81, 35, 9, 3, 1), 'paint #8d969d'), body(G([112, 25], [126, 25], [125, 41], [113, 41]), 'paint #747d84'), body(G([111, 41], [127, 41], [124, 44.4], [115, 44.4]), 'dark'),
      ...steps(25, [[140, 162, 31], [142, 158, 36], [144, 153, 45]], NAVY), body(B(140.6, 45, 14.6, 3, 1), 'paint #8d969d'), body(B(145, 48, 6, 4, 1.4), NAVY), ...pole(148, 52, 55.8, 0.7), row(142, 160, 33.6, 7, 1.5, 1.1), row(145, 153, 42, 3, 1.5, 1.2), ...[104, 132, 162].map((x) => body(G([x - 3, 25], [x + 3, 25], [x + 2.4, 28.4], [x - 2.4, 28.4]), 'paint #747d84')), body(B(98, 25, 11, 6), NAVY),
      body(O('0,16.6! 60,17.2 130,17.4 200,18.6 249,22.6! 251,22! 246,13 241,7 238,0! 24,0! 11,3 3,9')), below(9.6), row(26, 232, 14.4, 42, 0.8, 0.8), cut(L(4, 16.8, 170, 17.2), 0.8, DECK), ...[52, 176].map((x) => cut(L(x, 17, x + 5, 0), 0.02)),
    ]; },
  },
  missouri: {
    size: [270.4, 64],
    draw: (r) => { const { O, B, G, L, N, cut, body, below, row, steps, turret, pole, cable } = r; return [
      cable('100,48 158,60', 0.3), cable('160,62 250,24', 0.25), cable('96,50 20,20', 0.25), ...pole(114, 40, 55, 0.8, [[50, 6]]),
      ...turret(66, 18.6, -1, 11, 13, NAVY), ...turret(190, 23.6, 1, 11, 13, NAVY), ...turret(210, 18.8, 1, 11, 13, NAVY), body(B(184, 17, 12, 7), NAVY),
      ...steps(18, [[78, 182, 23], [84, 176, 28]], NAVY), ...steps(28, [[88, 102, 35], [90, 100, 42]], NAVY), body(B(89, 42, 12, 3, 1), 'paint #8d969d'),
      ...[[108, 122], [138, 151]].flatMap(([a, b]) => [body(G([a, 28], [b, 28], [b - 2, 44], [a + 1, 44]), 'paint #747d84'), body(G([a, 43], [b - 1, 43], [b - 3, 46.4], [a + 2, 46.4]), 'dark')]),
      ...steps(28, [[154, 174, 34], [156, 172, 39]], NAVY), body(G([157, 39], [170, 39], [166.6, 53], [160, 53]), NAVY), body(B(157, 53, 13, 3, 1), 'paint #8d969d'), ...pole(163, 55, 63.8, 0.8, [[60, 5]]), row(156, 173, 36.8, 7, 1.5, 1.1), row(160, 168, 45, 3, 1.5, 1.2), ...[126, 132, 176].map((x) => body(G([x - 3, 28], [x + 3, 28], [x + 2.4, 31.4], [x - 2.4, 31.4]), 'paint #747d84')),
      body(O('0,17.8! 70,18 150,18.2 210,19.6 268,26! 270.4,25.6! 260,14 250,7 246,0! 24,0! 11,3 3,9')), below(10.6), row(30, 236, 14.8, 40, 0.8, 0.8), cut(N('236,19 246,19.6'), 3.6, 'white'), cut(L(4, 18, 190, 18.4), 0.8, DECK),
    ]; },
  },
  typhoon: {
    size: [175, 27],
    draw: ({ O, B, G, L, N, on, cut, bar, body, pole }) => [
      ...pole(74, 22, 26.8, 0.7), ...pole(80, 22, 25.6, 0.5), body(O('60,13! 64,19 68,22.4 86,22.6 91,20 97,13!'), 'paint #2e3237'), body(G([6, 11], [16, 12], [13, 20], [7, 20]), 'paint #2e3237'), bar(L(1, 4.4, 1, 10), 0.8, 'metal #8a6a3a'), bar(L(0.6, 7.2, 8, 7.2), 1.2, 'dark'),
      body(O('4,7.4! 16,12 34,14 120,14.2 156,13.4 171,10 175,6.6 171,2.8 156,.6 120,0 34,0 16,2.6')), cut(N('20,7 172,7.2'), 0.3), ...range(10).map((i) => cut(B(100 + i * 5.4, 12.7, 3.6, 0.9, 0.4), 0.25, 'metal #5a6067')), body(G([12, 5.4], [22, 6], [22, 8], [12, 8.6]), 'paint #3a3f45'), on(B(64, 19.4, 28, 0.7), 'shade'), ...range(7).map((i) => on(B(40 + i * 7, 1.2, 3.6, 0.7, 0.3), 'dark')),
    ],
  },
  ohio: {
    size: [170.7, 24],
    draw: ({ O, B, G, L, N, cut, bar, body, pole }) => [
      ...pole(129, 19, 23.8, 0.6), ...pole(132, 19, 22.6, 0.5), body(O('124,12! 125,19.2! 136,19.6 138.6,17 139.4,12!'), 'paint #2b2f34'), body(G([122, 15.4], [131, 15.8], [131, 16.6], [122, 16.6]), 'paint #3a3f45'), body(G([4, 8], [13, 9], [11.4, 17.6], [6, 17.6]), 'paint #2b2f34'), body(G([4, 5], [13, 4], [11.4, -0.4], [6, -0.4]), 'paint #2b2f34'), bar(L(1, 3, 1, 10), 0.8, 'metal #8a6a3a'),
      body(O('0.6,6.4! 14,10 34,12.2 52,13.4! 118,13.4! 124,12.8 150,12.6 166,10 170.7,6.4 166,2.8 150,.2 60,0 34,.8 14,3')), cut(N('12,6.6 168,6.6'), 0.3), ...range(12).map((i) => cut(B(55 + i * 5.1, 12.4, 3.4, 0.8, 0.3), 0.25, 'metal #5a6067')), cut(L(52, 12.2, 118, 12.2), 0.25), cut(L(150, 0.2, 150, 12.6), 0.25),
    ],
  },
  uboat: {
    size: [67.1, 12.6],
    draw: ({ O, B, G, L, N, on, cut, bar, body, below, cable }) => [
      cable('1,7.6 32,11.4 66,8.6', 0.09), bar(L(34.4, 9, 34.4, 12.5), 0.24, 'metal'), bar(L(36, 9, 36, 11.6), 0.2, 'metal'),
      ...[27, 28.6, 30.2].map((x) => bar(L(x, 7.4, x, 9.4), 0.1, 'metal')), bar(N('26.4,9.4! 31.4,9.4!'), 0.12, 'metal'), bar(N('28.4,9.2! 26.2,10.6!'), 0.22, 'dark'), body(O('26,7.2! 26.6,8.2! 31,8.4! 31.4,10.6! 37.4,10.8! 38.4,7.2!'), 'paint #858d93'), cut(N('31.4,9.6 37.8,9.6'), 0.14),
      body(B(44.4, 7.2, 1.2, 0.9), 'dark'), bar(N('44.2,8.3! 49.4,8.8!'), 0.34, 'dark'), body(B(44, 7.8, 1.8, 0.9, 0.2), 'metal #5a6067'),
      body(O('0,6.4! 6,7.2! 60,7.6! 66.8,8.4! 67.1,7.8! 64.8,4 62,2 58,1.2 48,.9 30,0 16,.9 8,2.4 3,4.4')), below(4.4, 'paint #4a5056'), body(O('16,3.8 22,5.2 34,5.6 46,5 52,3.6 44,2 24,2'), 'paint #747d84'), on(B(0, 6.6, 68, 0.5), 'shade'), ...range(24).map((i) => on(B(9 + i * 2.1, 6, 1, 0.3, 0.1), 'dark')), body(G([2, 1], [5.4, 1], [6, 4], [2.6, 4.4]), 'paint #4a5056'), bar(L(6.6, 1.2, 6.6, 3.4), 0.3, 'metal #8a6a3a'),
    ],
  },
  hovercraft: {
    size: [56.4, 20],
    draw: ({ O, B, C, G, L, N, on, cut, bar, body, row }) => [
      ...[[6, 0], [44, 1]].flatMap(([x, f]) => [body(G([x - 2, 9], [x + 3, 9], [x + 2, 15.6], [x - 1, 15.6]), WHITE), body(O(`${x - 4},14.6 ${x - 3},16.4 ${x + 3},16.6 ${x + 4.4},15.4 ${x + 3},14.4`), WHITE), bar(L(x + 4.6, 9.8, x + 4.6, 20), 0.5, 'dark'), body(C(x + 4.6, 15.4, 0.7), f ? 'paint #c8323a' : 'paint #c8323a')]), body(G([0.6, 7.4], [6.4, 7.4], [4, 19.4], [0.8, 19.4]), 'paint #1f4f9a'), cut(L(3.6, 8, 2.8, 19.2), 0.2),
      body(O('0,5! 0.4,9.6! 8,10.4 48,10.4 54,8.6 56,5!'), WHITE), body(G([39, 10.2], [48, 10.2], [46.6, 13.2], [40.6, 13.2]), WHITE), on(G([41, 11.2], [47.4, 11.2], [46.6, 12.9], [41.4, 12.9]), 'glass'), row(9, 38, 8, 16, 1.2, 1), on(B(0, 5.6, 57, 1), 'paint #c8323a'), on(B(0, 6.6, 57, 0.5), 'paint #1f4f9a'),
      body(O('0,5.4! 0,2.6 1,.2 3,0! 53,0! 55.6,.6 56.4,2.6 56.2,5.4!'), 'rubber #26292d'), ...range(26).map((i) => cut(N(`${1.2 + i * 2.15},.1 ${1 + i * 2.15},1.2 ${1.3 + i * 2.15},2.4`), 0.14, '#0b0c0d')), cut(L(0, 2.7, 56.4, 2.7), 0.2),
    ],
  },
  alvin: {
    size: [7.1, 3.7],
    draw: ({ O, B, C, G, N, on, cut, bar, body, ring }) => [
      body(O('2.7,2.4! 2.8,3.6! 3.9,3.7 4.3,3.5 4.5,2.4!'), 'paint #d8452c'), cut(N('2.8,2.9 4.4,2.9'), 0.03), bar(N('3.2,3.5! 3.2,3.7!'), 0.05, 'metal'), body(G([0.2, 1.5], [1.2, 1.7], [1.1, 2.9], [0.4, 2.9]), 'paint #d8452c'),
      body(O('.1,1.5 .8,2.1 2,2.4 4.6,2.5 5.7,2.2 6.2,1.6 5.9,.8 5,.4 2,.4 .9,.8')), body(C(5.3, 1.25, 0.86), 'metal #c9ced2'), cut(C(5.3, 1.25, 0.86), 0.05), ...[[5.75, 1.45], [5.3, 1], [5.86, 0.95]].map(([x, y]) => on(C(x, y, 0.15), 'dark')), ...[[5.75, 1.45], [5.3, 1], [5.86, 0.95]].map(([x, y]) => cut(C(x, y, 0.17), 0.04, 'metal')),
      ring(0.42, 1.45, 0.42, 0.33, 'metal #6d7479'), bar(N('.42,1.06 .42,1.84'), 0.07, 'dark'), body(B(2.2, 1.2, 0.5, 0.36, 0.1), 'metal #6d7479'), body(B(1.2, 0.2, 3.6, 0.26, 0.1), 'metal #7d858b'), bar(N('1.4,.06! 4.6,.06!'), 0.12, 'metal #7d858b'),
      bar(N('5.7,.6! 6.4,.95! 6.9,.5!'), 0.1, 'metal'), bar(N('6.8,.6! 7.05,.44!'), 0.07, 'metal'), bar(N('6.8,.5! 6.96,.3!'), 0.07, 'metal'), body(B(5.7, 0.1, 1.2, 0.34, 0.04), 'metal #a9b0b5'), ...range(5).map((i) => cut(N(`${5.8 + i * 0.24},.1 ${5.8 + i * 0.24},.44`), 0.03, 'dark')), ...[5.9, 6.2].map((x) => body(C(x, 2.35, 0.13), 'light')), bar(N('5.5,2.35 6.3,2.35'), 0.05, 'metal'), cut(N('.6,1.3 4.4,1.2'), 0.03),
    ],
  },
  khufu: {
    size: [43.4, 10],
    draw: ({ O, B, L, N, on, cut, bar, body }) => [
      body(O('0.1,9.4 1.6,10 3.4,8.4 5.6,4.9 9,3.2! 7.4,2 4.4,3.2 2,6.4 .7,8.4'), 'wood #a8703c'), body(O('43.4,9.8! 42.6,10! 41.6,6 38.6,3.6 34.6,2.8! 36,1.6 40,2.4 42.6,5.6'), 'wood #a8703c'), ...[1.6, 2.6].map((x) => cut(N(`${x},9.6 ${x + 0.9},7.2`), 0.1, 'cord')), cut(N('41.8,8.4 43.2,8.2'), 0.3, 'cord'), cut(N('41.6,7.4 43,7.2'), 0.3, 'cord'),
      body(B(14, 3.2, 9, 2.6), 'wood #b98550'), body(O('13.6,5.7! 14.2,6.4 18.5,6.9 22.8,6.4 23.4,5.7!'), 'wood #8f5f34'), ...range(8).map((i) => cut(L(15 + i, 3.2, 15 + i, 5.8), 0.08)), on(B(17.6, 3.2, 1.4, 2.1), 'dark'), ...range(5).map((i) => bar(L(27 + i * 1.5, 3, 27 + i * 1.5, 5.6), 0.14, 'wood #8f5f34')), body(B(26.6, 5.5, 7, 0.4, 0.1), 'wood #b98550'),
      body(O('4.6,3.4! 14,3 24,2.8 36.6,3.2! 38,2.6! 34,.9 26,.1 18,0 11,.7 6.4,2.2'), 'wood #a8703c'), cut(N('7,2.6 16,1.7 26,1.7 36,2.3'), 0.1), cut(N('9.6,1.6 18,.8 27,.9 33.6,1.5'), 0.1), ...range(5).map((i) => bar(L(29 + i * 1.2, 3.3, 24 + i * 1.5, 0.1), 0.17, 'wood #c79a62')), ...range(5).map((i) => body(O(`${23.5 + i * 1.5},.5 ${24 + i * 1.5},.9 ${24.6 + i * 1.5},.3 ${23.8 + i * 1.5},0 ${23.2 + i * 1.5},.1`), 'wood #c79a62')),
    ],
  },
  gondola: {
    size: [10.87, 2.75],
    draw: ({ O, C, N, on, cut, bar, body, ring }) => [
      bar(N('1.3,2.05 3.4,.05'), 0.05, 'wood #c79a5a'), body(O('1.8,.62! 1.74,1.6 2.12,1.62 2.36,.6! 2.16,.6! 2,1.3 1.98,.61!'), 'cloth #2b3036'), body(O('1.72,1.55 1.68,2 1.84,2.22 2.12,2.2 2.22,1.9 2.16,1.55'), 'cloth #e9e6dc'), ...range(5).map((i) => cut(N(`1.66,${1.66 + i * 0.12} 2.26,${1.66 + i * 0.12}`), 0.045, '#1f3f6a')), bar(N('2.12,2.08! 2.32,1.78! 1.8,1.62!'), 0.1, 'skin'), body(C(1.96, 2.42, 0.13), 'skin'), body(O('1.74,2.5! 1.86,2.52! 1.88,2.64! 2.08,2.64! 2.1,2.52! 2.22,2.5! 2.22,2.47! 1.74,2.47!'), 'thatch #dcbc74'), cut(N('1.87,2.54 2.09,2.54'), 0.035, 'paint red'),
      body(O('4.3,.6! 4.2,1.1 4.5,1.2 5.1,.98 6,.9 6.1,.6!'), 'cloth #a5252b'), body(O('4.1,.62! 4,1.24 4.24,1.28 4.4,.66!'), 'wood #2a2422'), ring(4.12, 1.26, 0.07, 0.03, 'gold'),
      body(O('0,1.75! .22,1.72 .7,1.05 1.6,.74 3.4,.6 6.6,.56 8.8,.66 9.9,1 10.5,1.42! 10.62,1.36! 10.2,.8 9,.24 7,.02 4,0 2,.14 .8,.6 .1,1.3'), 'paint #1d1f23'), cut(N('.5,1.2 1.7,.68 3.6,.52 6.6,.48 8.9,.58 10,.94'), 0.035, 'gold #d9ae4a'), on(O('7.4,.6! 9.6,.92! 9.4,.72! 7.6,.5!'), 'gold #b98f3a', 0.5),
      body(O('10.4,1.1! 10.48,1.72 10.66,1.92 10.87,1.84! 10.84,1.6! 10.68,1.56 10.62,1! 10.3,.6!'), 'metal #cfd4d8'), ...range(6).map((i) => bar(N(`10.6,${0.96 + i * 0.1} 10.84,${0.98 + i * 0.1}`), 0.045, 'metal #cfd4d8')),
    ],
  },
  eight: {
    size: [18, 1.42],
    draw: ({ C, O, N, cut, bar, body }) => [
      ...range(8).flatMap((i) => { const x = 3.9 + i * 1.38; return [bar(N(`${x - 0.42},.34! ${x - 0.16},.62! ${x + 0.1},.34!`), 0.12, 'skin'), body(O(`${x + 0.02},.26 ${x + 0.24},.98 ${x + 0.44},1.02 ${x + 0.36},.26`), 'cloth #1f5fa8'), bar(N(`${x + 0.32},.92! ${x + 0.02},.7! ${x - 0.36},.68!`), 0.085, 'skin'), body(C(x + 0.38, 1.2, 0.115), 'skin'), body(O(`${x + 0.3},1.28 ${x + 0.44},1.34 ${x + 0.52},1.2 ${x + 0.48},1.12 ${x + 0.44},1.22`), 'hair #4a3222')]; }),
      body(O('2.34,.26 2.3,.84 2.5,.9 2.66,.26'), 'cloth #c8323a'), body(C(2.46, 1.06, 0.12), 'skin'), body(O('2.34,1.1! 2.36,1.2 2.56,1.2 2.72,1.12!'), 'cloth white'), bar(N('2.48,.8! 2.72,.56! 2.6,.5!'), 0.08, 'skin'),
      body(O('0,.24! 1.6,.33 9,.36 16,.33 18,.24! 16,.06 9,0 2,.06')), cut(N('.3,.2 9,.2 17.6,.2'), 0.05, 'paint #1f5fa8'), ...range(8).map((i) => bar(N(`${3.7 + i * 1.38},.66 ${2.7 + i * 1.38},.06`), 0.045, 'paint #e8e3d2')), ...range(8).map((i) => body(O(`${2.42 + i * 1.38},.02! ${2.46 + i * 1.38},.2! ${2.86 + i * 1.38},.22! ${2.8 + i * 1.38},.03!`), 'paint #c8323a')),
    ],
  },
  kayak: {
    size: [5, 1.4],
    draw: ({ B, C, O, N, on, cut, bar, body }) => [
      bar(N('1.3,.42 3.7,1.16'), 0.045, 'dark'), body(O('2.16,.3! 2.12,.84 2.3,.98 2.56,.96 2.68,.8 2.66,.3!'), 'plastic #e0a92a'), cut(N('2.42,.36 2.42,.96'), 0.03), on(B(2.1, 0.52, 0.64, 0.06), 'dark'), body(C(2.42, 1.18, 0.12), 'skin'), body(O('2.28,1.2! 2.32,1.36 2.52,1.38 2.58,1.24 2.7,1.2!'), 'cloth #1f5fa8'), bar(N('2.36,.86! 2.12,.62! 2,.64!'), 0.1, 'cloth #2b3a4a'), bar(N('2.56,.88! 2.84,.72! 3,.92!'), 0.1, 'cloth #2b3a4a'), body(C(1.98, 0.63, 0.05), 'skin'), body(C(3.02, 0.95, 0.05), 'skin'),
      body(O('1.16,.3! 1.14,.44! 1.42,.52! 1.54,.46! 1.4,.38!'), 'plastic white'), body(O('3.84,1.28! 3.86,1.14! 3.58,1.06! 3.46,1.12! 3.6,1.2!'), 'plastic white'),
      body(O('0,.44! .5,.34 1.6,.32 3,.34 4.4,.36 5,.5! 4.6,.14 3.6,.02 1.6,0 .5,.08')), on(O('-.1,.26! 5.1,.26! 4.6,-.1! .2,-.1!'), 'plastic #f0f1ee'), cut(N('0,.27 5,.27'), 0.025, 'dark'), body(O('2,.33! 2.1,.38 2.8,.38 2.9,.33!'), 'rubber #26292d'), ...[1.1, 3.6].map((x) => cut(N(`${x},.33 ${x + 0.24},.33`), 0.04, 'dark')),
    ],
  },
  santamaria: {
    size: [25, 25],
    ms: { length: ['x', 0.02, 0.78] },
    draw: ({ O, B, L, N, on, cut, bar, body, cable }) => [
      cable('4,18.6 9.9,24', 0.06), cable('9.9,24 17,17', 0.06), cable('17,17.4 24.8,9.6', 0.06), bar(L(4.6, 6, 4.2, 18.6), 0.34, 'mast'), bar(L(10, 5, 9.9, 24.8), 0.5, 'mast'), bar(L(17, 6.4, 17.2, 17.6), 0.34, 'mast'), bar(N('18.6,6 25,9.8'), 0.36, 'mast'),
      bar(N('.6,9.6 7.8,18.4'), 0.2, 'mast'), body(O('1,9.8! 7.6,17.8! 7.2,9.6 4.6,8.6'), 'sail'), bar(L(4.6, 18.9, 15.4, 18.9), 0.26, 'mast'), body(O('5,18.8! 15,18.8! 15.4,13 14.8,7.4! 10,8.2 5.2,7.4! 4.6,13'), 'sail'), cut(L(10, 9, 10, 18), 0.9, 'paint #b3302a'), cut(L(6.6, 14, 13.4, 14), 0.9, 'paint #b3302a'), bar(L(8, 22.6, 12, 22.6), 0.18, 'mast'), body(O('8.2,22.5! 11.8,22.5! 13,19.4! 7,19.4!'), 'sail'),
      bar(L(14, 15.6, 20.2, 15.6), 0.2, 'mast'), body(O('14.4,15.5! 19.8,15.5! 20.2,12 19.6,8.6! 17,9.2 14.6,8.6! 14.1,12'), 'sail'), body(O('9.9,24.8! 12.4,24.6 12.2,24 9.9,24.1!'), 'cloth #b3302a'),
      body(O('.5,8.6! 6.4,7.4! 6.6,5.4! 14,5! 14.4,7! 19.6,7.6! 19,4.6 17,1.8 15,.3 13,0! 4.4,0! 2.6,1.2 1.2,4.4')), ...[1.4, 2.6, 3.8].map((y) => cut(N(`1,${y + 0.5} 9,${y - 0.1} 18.6,${y + 0.6}`), 0.12)), on(B(0, -0.2, 25, 1.7), 'shade'), ...[2.4, 3.8, 5.2].map((x) => on(B(x, 5.8, 0.6, 0.7), 'dark')), cut(N('.6,7.2 6.4,6.1'), 0.3, 'paint #b98a2f'), cut(N('14.4,6 19.4,6.5'), 0.3, 'paint #b98a2f'), ...range(6).map((i) => cut(L(2.4 + i * 0.7, 7.1 - i * 0.12, 2.4 + i * 0.7, 8.1 - i * 0.12), 0.08)),
    ],
  },
};

/** Square-rigged ships: hull colours, height of the stern, place and height of the masts. */
interface Rigged { size: [number, number]; hull: number; deck: number; stern: number; masts: [number, number, number][]; paint: (r: Yard, d: { deck: number; stern: number; hull: number }) => Shape[] }
const stripes = (r: Yard, d: { deck: number; hull: number }, list: [number, string, number][]): Shape[] => list.map(([q, tone, w]) => r.cut(r.N(`-1,${d.deck * q + d.hull * 0.02} ${d.hull * 0.3},${d.deck * q - d.hull * 0.004} ${d.hull * 0.7},${d.deck * q} ${d.hull * 1.02},${d.deck * q + d.hull * 0.03}`), w, tone));
const ports = (r: Yard, d: { deck: number; hull: number }, q: number, n: number, s: number, tone = 'dark'): Shape => r.row(d.hull * 0.1, d.hull * 0.88, d.deck * q, n, s, s, tone);
const RIGS: Record<string, Rigged> = {
  victory: { size: [69.3, 62.5], hull: 57, deck: 13.6, stern: 17.6, masts: [[13, 46, 0.76], [30, 62.4, 1], [46, 55, 0.92]], paint: (r, d) => [r.below(4.6, 'metal #9a6a44'), ...stripes(r, d, [[0.5, 'paint #d9b27c', 1.3], [0.69, 'paint #d9b27c', 1.3], [0.88, 'paint #d9b27c', 1.3]]), ports(r, d, 0.5, 15, 1), ports(r, d, 0.685, 14, 1), ports(r, d, 0.88, 13, 0.95)] },
  cutty: { size: [85.4, 52], hull: 65, deck: 9.6, stern: 10.6, masts: [[13, 42, 0.82], [31, 51.8, 1], [49, 48, 0.96]], paint: (r, d) => [r.below(5, 'metal #b98346'), ...stripes(r, d, [[0.94, 'white', 0.5], [0.85, 'gold #d9ae4a', 0.24]])] },
  constitution: { size: [93, 67], hull: 66, deck: 13, stern: 14.6, masts: [[14, 50, 0.76], [34, 66.8, 1], [52, 60, 0.92]], paint: (r, d) => [r.below(5.6, 'metal #8a5f3f'), ...stripes(r, d, [[0.76, 'paint #eeeae0', 1.7]]), ports(r, d, 0.765, 15, 1.15)] },
  vasa: { size: [69, 52.5], hull: 57, deck: 11.6, stern: 19.3, masts: [[12, 34, 0.62], [28, 52.3, 1], [44, 44, 0.86]], paint: (r, d) => [r.below(4.4, 'wood #4a3322'), ...stripes(r, d, [[0.96, 'gold #d9ae4a', 0.4], [0.86, 'paint #a8322a', 0.8]]), ports(r, d, 0.55, 12, 1), ports(r, d, 0.74, 12, 1), r.on(r.G([-1, 14], [9, 12.4], [9, 13.8], [-1, 16.2]), 'gold #c9983a'), r.on(r.G([-1, 17], [7, 15.6], [7, 16.6], [-1, 18.6]), 'paint #a8322a'), r.row(1, 8.4, 14.5, 4, 0.9, 1.1)] },
  endeavour: { size: [37.4, 39], hull: 29.8, deck: 7.8, stern: 10.2, masts: [[6.4, 28, 0.74], [14.4, 38.9, 1], [23.6, 35, 0.92]], paint: (r, d) => [r.below(3.4, 'paint #e4dfd0'), ...stripes(r, d, [[0.97, 'paint #2f5f9a', 0.7], [0.86, 'paint #d9b04a', 0.22], [0.52, 'paint #2a2622', 0.3]]), r.row(0.6, 5.4, 7.6, 3, 0.6, 0.7)] },
  beagle: { size: [34.6, 34], hull: 27.5, deck: 6.4, stern: 7.4, masts: [[5.8, 25, 0.76], [13.4, 33.9, 1], [21.8, 30.6, 0.92]], paint: (r, d) => [r.below(2.9, 'metal #a8734a'), ...stripes(r, d, [[0.78, 'paint #eeeae0', 0.75]]), ports(r, d, 0.79, 6, 0.6)] },
};
const rig = (model: string): Art => {
  const { size: [l, h], hull, deck, stern, masts, paint } = RIGS[model];
  const r = yard(l, h) as unknown as Yard;
  const { O, L, N, bar, body, cable } = r;
  const s: Shape[] = [bar(N(`${hull * 0.9},${deck * 1.02} ${l - hull * 0.008},${deck * 1.1 + (l - hull) * 0.42}`), hull * 0.016, 'mast')];
  const tip = [l - hull * 0.01, deck * 1.1 + (l - hull) * 0.42];
  masts.forEach(([x, top], i) => s.push(cable(`${x},${top} ${i < 2 ? `${masts[i + 1][0]},${masts[i + 1][1] * 0.72}` : tip.join(',')}`, hull * 0.0022), cable(`${x},${top * 0.8} ${Math.max(0.4, x - hull * 0.17)},${deck * 1.05}`, hull * 0.0022)));
  // Jibs between the foremast and the bowsprit
  const [fx, ft] = masts[2];
  [0.42, 0.8].forEach((q, i) => { const [bx, by] = [fx + (tip[0] - fx) * (0.62 + i * 0.34), deck * 1.1 + (tip[1] - deck * 1.1) * (0.5 + i * 0.44)]; s.push(body(O(`${fx + (bx - fx) * 0.12},${by + (ft * (0.62 + i * 0.16) - by) * 0.92}! ${bx},${by + 0.02 * h}! ${fx + (bx - fx) * (0.24 + q * 0.2)},${by + 0.03 * h}!`), 'sail')); });
  masts.forEach(([x, top, size], i) => {
    s.push(bar(L(x, deck * 0.9, x, top - hull * 0.004), hull * 0.013 * size, 'mast'));
    const w = hull * 0.142 * size;
    const y0 = deck + (h - deck) * (i ? 0.075 : 0.2);
    const room = top * 0.965 - y0;
    let y = y0;
    // The largest sail at the bottom, up to the royals
    [0.3, 0.3, 0.22, 0.18].forEach((q, j) => {
      if (!i && !j) { s.push(body(O(`${x - w * 0.2},${y0 + room * 0.24}! ${x - w * 1.5},${y0 + room * 0.3}! ${x - w * 1.7},${deck + (h - deck) * 0.07}! ${x - w * 0.2},${deck + (h - deck) * 0.06}!`), 'sail')); }
      const [a, b] = [w * (1 - j * 0.17), w * (1 - (j + 1) * 0.17)];
      const t = y + room * q;
      s.push(body(O(`${x - b * 1.02},${t}! ${x + b * 1.02},${t}! ${x + a * 1.06},${y + room * q * 0.45} ${x + a},${y + room * 0.012}! ${x},${y + room * 0.035} ${x - a},${y + room * 0.012}! ${x - a * 0.94},${y + room * q * 0.45}`), 'sail'), bar(L(x - b * 1.1, t, x + b * 1.1, t), hull * 0.006, 'mast'));
      y = t;
    });
  });
  s.push(body(O(`0,${stern}! ${hull * 0.14},${stern * 0.96}! ${hull * 0.15},${deck * 1.03}! ${hull * 0.4},${deck * 0.96} ${hull * 0.75},${deck} ${hull},${deck * 1.12}! ${hull * 0.985},${deck * 0.7} ${hull * 0.95},${deck * 0.25} ${hull * 0.9},0! ${hull * 0.075},0! ${hull * 0.05},${deck * 0.4} ${hull * 0.012},${deck * 0.66}`)), ...paint(r, { deck, stern, hull }));
  return { w: r.W, h: r.H, s, ms: { length: model === 'endeavour' || model === 'beagle' ? ['x', 0, hull / l] : ['x', 0, 1], height: ['y', 0, 1] } };
};

export const vessel = ({ model = 'titanic' }: P): Art => {
  if (RIGS[model]) return rig(model);
  const { size: [l, h], draw, ms } = FLEET[model];
  const r = yard(l, h) as unknown as Yard;
  return { w: r.W, h: r.H, s: draw(r), ms: { length: ['x', 0, 1], height: ['y', 0, 1], ...ms } };
};

/** Pioneering Spirit from above: two bows with a slot of 122 × 59 m between them. */
export const twinship = (): Art => {
  const [l, w] = [382, 124];
  const { u, O, B, C, G, L, N, on, cut, bar, body } = measured(l, w);
  const m = (y: number) => w - y;
  const half = (f: (y: number) => number): Shape[] => [
    on(B(262, f(28) - 20, 80, 40, 3), 'paint #b8bfc3'), on(B(326, f(18) - 14, 24, 28, 3), WHITE), on(C(360, f(16), 11), 'paint #3f7a55'), cut(C(360, f(16), 8), 1.2, 'white'), cut(N(`357,${f(13)} 357,${f(19)}`), 1.2, 'white'), cut(N(`363,${f(13)} 363,${f(19)}`), 1.2, 'white'), cut(N(`357,${f(16)} 363,${f(16)}`), 1.2, 'white'),
    ...range(4).map((i) => body(B(268 + i * 16, Math.min(f(26), f(52)), 7, 26, 1), 'paint #e0a92a')), ...range(3).map((i) => on(B(30 + i * 60, f(20) - 9, 44, 18, 2), i === 1 ? 'paint #a8462f' : 'paint #98a1a6')), body(C(238, f(26), 9), 'paint #e0a92a'), bar(L(238, f(26), 176, f(34)), 5, 'paint #e0a92a'), ...range(3).map((i) => cut(L(224 - i * 16, f(26.6 + i * 2.1), 214 - i * 16, f(30 + i * 1.6)), 1, 'dark')),
  ];
  return { w: l * u, h: w * u, s: [
    body(O('0,6! 0,118! 6,124! 316,124! 350,120 374,110 382,97 370,92.5! 260,91.5! 260,32.5! 370,31.5! 382,27 374,14 350,4 316,0! 6,0!')), cut(O('5,9! 5,115! 9,119! 314,119! 346,115.6 368,106 373,97 366,96.4! 256,96! 256,28! 366,27.6! 373,27 368,18 346,8.4 314,5! 9,5!'), 1, 'white'),
    ...half((y) => y), ...half(m), on(B(12, 44, 230, 36, 2), 'paint #6d767c'), ...range(12).map((i) => cut(L(24 + i * 18, 44, 24 + i * 18, 80), 0.8)), on(G([246, 40], [254, 40], [254, 84], [246, 84]), 'paint #e0a92a'),
  ], ms: { length: ['x', 0, 1], width: ['y', 0, 1] } };
};
