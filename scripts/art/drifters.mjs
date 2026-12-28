// Jellyfish, sea urchins, starfish and coral. What is clear in life is painted in thin veils (alpha) on top of each other.
import { as, chance, dot, ell, f, k, l, near, patch, range, see, soft, tube } from './pen.mjs';
import { shade } from './upright.mjs';
import { num } from './saurians.mjs';

const TURN = Math.PI * 2;
const at = (r, a, x = 0, y = 0) => `${num(x + r * Math.cos(a))},${num(y + r * Math.sin(a))}`;
const both = (...list) => list.flat(3).flatMap((one) => [one, { ...one, segs: one.segs.map(([c, ...n]) => [c, ...n.map((v, i) => (i % 2 ? v : -v))]) }]);
/** Several outlines or strokes as one piece, so that a veil of them does not add up where they cross. */
const one = (tone, alpha, list) => ({ ...list[0], segs: list.flatMap((q) => q.segs), tone, alpha });
const threads = (tone, alpha, w, lines) => one(tone, alpha, lines.map((q) => l(q, w)));
/** A thread hanging down from x, y. */
const thread = (x, y, long, sway, drift, seed, n = 6) => range(n + 1).map((i) => { const t = i / n; return `${num(x + drift * t * t + sway * Math.sqrt(t) * Math.sin(seed * TURN + t * (4 + 3 * chance(seed * 91))))},${num(y + long * t)}`; }).join(' ');
/** A smooth way through [x, y, radius]. */
const way = (pts) => (t) => { const n = pts.length - 1; const q = Math.min(n - 1e-6, Math.max(0, t * n)); const i = Math.floor(q); const u = q - i; const P = (j) => pts[Math.min(n, Math.max(0, j))]; return [0, 1, 2].map((c) => { const [a, b, d, e] = [P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c]]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); }); };
/** A ribbon along [x, y, half width] with ruffled edges: n folds that stand out by `out`. */
const ruffle = (pts, n, out, seed = 0) => {
  const go = way(pts);
  const edge = (s) => range(n + 1).map((i) => { const t = i / n; const [x, y, r] = go(t); const [[a, b], [u, v]] = [go(t - 0.02), go(t + 0.02)]; const d = Math.hypot(u - a, v - b); const q = s * Math.max(0.2, r + out * (i % 2 ? 1 : -0.5) * (0.5 + chance(i + seed + (s > 0 ? 50 : 0)))); return `${num(x - (q * (v - b)) / d)},${num(y + (q * (u - a)) / d)}`; });
  return f([...edge(1), ...edge(-1).reverse()].join(' '));
};
/** A pointed spine with a round root from x, y in direction a. */
const spine = (x, y, a, long, w) => { const [c, q] = [Math.cos(a), Math.sin(a)]; const go = (u, v) => `${num(x + u * c - v * q)},${num(y + u * q + v * c)}`; return f(`${go(-w * 0.7, 0)} ${go(0.1 * long, w)} ${go(0.55 * long, w * 0.52)} ${go(long, 0)}! ${go(0.55 * long, -w * 0.52)} ${go(0.1 * long, -w)}`); };

/** Lion's mane, a hundred wide: a bell with eight split lobes, ruffled curtains, and a mane of threads down to `long`. */
const mane = ({ long, w, count, arms, sway }) => {
  const hang = (n, seed, a, b) => range(n).map((i) => { const c = Math.floor(chance(i + seed) * 8); const x = 43 * Math.cos((Math.PI * (c + 0.5)) / 8) + 7 * (chance(i * 3 + seed) - 0.5); return thread(x, 1 + 3 * chance(i), long * (a + (b - a) * chance(i * 7 + seed) ** 1.4), sway * (0.5 + chance(i + 4)), sway * 2.4 * (chance(i * 5 + seed) - 0.5), chance(i + seed + 9), 9); });
  const rim = range(9).map((i) => [50 * Math.cos((Math.PI * i) / 8), 3 * Math.sin((Math.PI * i) / 8)]);
  const lobe = (i) => { const c = (Math.PI * (i + 0.5)) / 8; const [x, y] = [50 * Math.cos(c), 3 * Math.sin(c)]; const wide = 9.6 * Math.sin(c) + 0.6; return `${num(x + wide * 0.62)},${num(y + 5.4)} ${num(x + wide * 0.2)},${num(y + 6.6)} ${num(x)},${num(y + 4)}! ${num(x - wide * 0.2)},${num(y + 6.6)} ${num(x - wide * 0.62)},${num(y + 5.4)}`; };
  return [threads('strand5', 0.62, w, hang(count, 1, 0.35, 0.9)), threads('strand6', 0.6, w * 0.8, hang(count, 200, 0.45, 1)), threads('strand5', 0.7, w, [thread(6, 2, long, sway * 0.6, 0, 0.2, 9)]),
    range(9).map((i) => { const x = -30 + i * 7.5 + 2 * Math.sin(i * 2.6); const q = arms * (0.62 + 0.38 * chance(i + 3)); return near(as(i % 2 ? 'arm5' : 'arm6', ruffle([[x, 1, 5.4], [x * 0.9 + 3 * Math.sin(i), q * 0.3, 5], [x * 0.8 - 4 * Math.sin(i * 1.7), q * 0.62, 3.8], [x * 0.76 + 3 * Math.cos(i), q, 0.6]], Math.max(16, Math.round(q / 2.6)), 1.5, i * 20)), 0.7); }),
    threads('strand5', 0.8, w, hang(Math.round(count * 0.4), 500, 0.25, 0.8)),
    near(f(`-50,0! -48.8,-11 -40,-22 -26,-30.6 -9,-34 9,-34 26,-30.6 40,-22 48.8,-11 50,0! ${range(8).map((i) => `${lobe(i)}${i < 7 ? ` ${rim[i + 1].map(num).join(',')}!` : ''}`).join(' ')}`), 0.8),
    soft('core5', 0, -20, 40, 17, 0.85), soft('core5', 0, -25, 24, 9, 0.6), range(8).map((i) => { const c = (Math.PI * (i + 0.5)) / 8; const x = 44 * Math.cos(c); return [soft('rim5', x, 2, 7 * Math.sin(c) + 1.4, 6, 0.6)]; }),
    shade(...rim.slice(1, 8).map(([x, y]) => k(`${num(x)},${num(y - 0.4)} ${num(x * 0.96)},${num(-9)} ${num(x * 0.72)},${num(-20 + Math.abs(x) * 0.08)}`, 0.5))), patch('fold5', ...range(8).flatMap((i) => [-0.24, 0, 0.24].map((d) => { const c = (Math.PI * (i + 0.5 + d)) / 8; const x = 47 * Math.cos(c); return tube([[x, -1, 0.34], [x * 0.93, -9, 0.4], [x * 0.76, -17 + Math.abs(x) * 0.06, 0.1]]); }))),
    soft('tint', -17, -26, 13, 5, 0.65), soft('tint', -34, -16, 7, 6, 0.35)].flat(Infinity);
};

export const drifters = {
  // Moon jellyfish from above: a clear disc with four horseshoes, fine canals and a short fringe.
  'moon-jelly': { sym: true, at: { bell: ['x', -50, 50] }, shapes: (() => {
    const notch = (a) => { const q = (((a / TURN) * 8 + 0.5) % 1) - 0.5; return 50 - 1.5 * Math.exp(-((q / 0.055) ** 2)); };
    const horseshoe = (r, c) => range(4).map((i) => { const a = (i + 0.5) * (TURN / 4); return range(15).map((j) => { const b = a + ((j - 7) / 7) * 2.44; return [c * Math.cos(a) + r * Math.cos(b), c * Math.sin(a) + r * Math.sin(b), 1.3 + 0.35 * Math.sin(j * 2.6 + i)]; }); });
    const branch = (a, s) => `${at(27, a)} ${at(34, a + s * 0.055)} ${at(48.6, a + s * 0.1)}`;
    return [threads('fringe5', 0.6, 0.26, range(300).map((i) => { const a = ((i + chance(i) * 0.6) / 300) * TURN; return `${at(48.8, a)}! ${at(51, a + 0.02)} ${at(51.6 + 2.6 * chance(i + 7), a + 0.05 + 0.05 * chance(i + 90))}`; })),
      see(f(range(128).map((i) => at(notch((i / 128) * TURN), (i / 128) * TURN)).join(' ')), 0.6), soft('tint', 0, 0, 34, 34, 0.5), soft('tint', 0, 0, 18, 18, 0.45), ...range(24).map((i) => soft('tint', 46.6 * Math.cos((i / 24) * TURN), 46.6 * Math.sin((i / 24) * TURN), 6.4, 6.4, 0.32)),
      range(4).map((i) => { const a = (i / 4) * TURN; const [c, s] = [Math.cos(a), Math.sin(a)]; return see(as('arm5', ruffle([[2 * c, 2 * s, 1.4], [13 * c - 2 * s, 13 * s + 2 * c, 2.5], [24 * c + 2 * s, 24 * s - 2 * c, 1.9], [35 * c, 35 * s, 0.3]], 26, 0.9, i * 9))[0], 0.5); }),
      as('canal5', ...range(16).map((i) => ({ ...k(`${at(19, (i / 16) * TURN)}! ${at(48.6, (i / 16) * TURN)}!`, 0.3), groove: false })), ...range(16).flatMap((i) => [-1, 1].map((s) => ({ ...k(branch((i / 16) * TURN, s), 0.22), groove: false }))), { ...k(`${range(73).map((i) => at(48.4, (i / 72) * TURN)).join(' ')}`, 0.3), groove: false }),
      patch('pit5', ...horseshoe(6.6, 12.4).map((q) => see(f(q.map(([x, y]) => `${num(x)},${num(y)}`).join(' ')), 0.35))), horseshoe(6.6, 12.4).map((q) => near(as('gonad', tube(q)), 0.4)), as('canal5', { ...k('-3,0! 3,0!', 0.8), groove: false }, { ...k('0,-3! 0,3!', 0.8), groove: false }),
      range(8).map((i) => as('dark', dot(48.6 * Math.cos((i / 8) * TURN), 48.6 * Math.sin((i / 8) * TURN), 0.44, false))), soft('gleam', -19, -29, 13, 8, 0.3)].flat(Infinity);
  })() },
  'mane-jelly': { at: { bell: ['x', -50, 50] }, shapes: mane({ long: 165, w: 0.42, count: 90, arms: 74, sway: 5 }) },
  // The giant of 1865, true to scale: a bell of 2.2 metres and threads of 36.6 metres.
  'mane-jelly-giant': { at: { tentacles: ['y', 2, 1664] }, shapes: mane({ long: 1662, w: 1.5, count: 60, arms: 330, sway: 9 }) },
  // Irukandji: a clear box a centimetre across with one long beaded thread at each corner.
  'box-jelly': { at: { bell: ['x', -50, 50] }, shapes: (() => {
    const strings = [[-41, 19, 250, 0.1, 6, -10], [-20, 14, 205, 0.55, 5, 6], [21, 14, 228, 0.3, 5, -4], [41, 19, 270, 0.8, 6, 12]].map(([x, y, long, seed, sway, drift]) => thread(x, y, long, sway, drift, seed, 24));
    return [threads('thread5', 0.75, 1.1, strings), one('bead5', 0.85, strings.flatMap((q) => q.split(' ').slice(1).map((v) => { const [x, y] = v.split(',').map(Number); return ell(x, y, 2.5, 1.15); }))), see(as('foot5', ...both(tube([[22, 0, 2.6], [23, 8, 2.4], [21, 16, 0.9]])))[0], 0.4), see(as('foot5', ...both(tube([[22, 0, 2.6], [23, 8, 2.4], [21, 16, 0.9]])))[1], 0.4),
      see(f('-50,0! -49.6,-40 -47,-84 -40,-106 -25,-117 0,-119.6 25,-117 40,-106 47,-84 49.6,-40 50,0! 30,5 0,6.6 -30,5'), 0.42), soft('tint', 0, -108, 44, 14, 0.7), soft('tint', -46, -50, 6, 60, 0.7), soft('tint', 46, -50, 6, 60, 0.7), soft('tint', 0, 1, 50, 7, 0.55),
      as('ridge5', { ...k('-31,2 -32,-40 -29,-88 -19,-112', 0.9), groove: false }, { ...k('31,2 32,-40 29,-88 19,-112', 0.9), groove: false }), as('canal5', ...[-17, 17].map((x) => ({ ...k(`${x},0 ${x * 1.04},-50 ${x * 0.6},-100`, 0.5), groove: false }))),
      ...both(see(as('leaf5', f('30,-10 34,-40 32,-72 26,-92 22,-70 23,-40 26,-16'))[0], 0.34)), see(as('gut5', f('-19,-102 -9,-108 9,-108 19,-102 13,-90 6,-74 3.4,-60 0,-55 -3.4,-60 -6,-74 -13,-90'))[0], 0.46),
      as('wart5', ...range(46).map((i) => { const x = (chance(i) * 2 - 1) * 44; const y = -8 - chance(i + 60) * 98; return see({ ...dot(x * Math.sqrt(1 - ((y + 40) / 110) ** 4 * 0.8), y, 0.9 + 0.7 * chance(i + 9), false), kind: 'c' }, 0.8); })), as('dark', ell(0, -21, 1.6, 2)), as('gleam', dot(0.6, -21.8, 0.5, false)),
      ...both(see(as('foot5', tube([[43, -3, 4], [45.6, 8, 3.8], [41.6, 20, 1.2]]))[0], 0.6)), as('gleam', see(l('-37,-98 -42.6,-78 -44.6,-46', 1.5), 0.75), see(l('-44.6,-36 -44.8,-26', 1.3), 0.6), see(l('33,-104 38,-94', 1.2), 0.5))].flat(Infinity);
  })() },
  // Immortal jellyfish: a clear thimble with a scarlet stomach and some eighty threads around the rim.
  'immortal-jelly': { at: { bell: ['x', -50, 50] }, shapes: (() => {
    const lash = (i, n, front) => { const a = front ? (Math.PI * (i + 0.5)) / n : -(Math.PI * (i + 0.5)) / n; const [x, y] = [48 * Math.cos(a), 7 * Math.sin(a)]; const out = Math.cos(a); const long = 34 + 34 * chance(i + (front ? 0 : 70)); const up = 0.9 * (chance(i * 3 + (front ? 9 : 99)) - 0.35); return `${num(x)},${num(y)} ${num(x + out * long * 0.45 + 3 * Math.sin(i))},${num(y + long * (0.42 - up * 0.2))} ${num(x + out * long * 0.8 + 6 * Math.sin(i * 1.7))},${num(y + long * (0.8 - up))} ${num(x + out * long + 9 * Math.sin(i * 2.3))},${num(y + long * (1.02 - up * 1.6))}`; };
    return [threads('fringe5', 0.5, 0.9, range(34).map((i) => lash(i, 34, false))), see(as('rim5', ell(0, 0, 49, 7.4))[0], 0.3), see(f('-50,0! -50.6,-34 -46.6,-69 -34,-95 -15,-107 0,-108.6 15,-107 34,-95 46.6,-69 50.6,-34 50,0! 30,6.4 0,8 -30,6.4'), 0.4),
      soft('tint', 0, -98, 34, 13, 0.75), soft('tint', -45, -44, 7, 48, 0.75), soft('tint', 45, -44, 7, 48, 0.75), as('canal5', { ...k('-41,3 -43,-34 -37,-66 -24,-82 -10,-86', 0.8), groove: false }, { ...k('41,3 43,-34 37,-66 24,-82 10,-86', 0.8), groove: false }, { ...k('-14,6 -15,-20 -12,-40', 0.6), groove: false }, { ...k('16,6 17,-20 13,-40', 0.6), groove: false }),
      near(as('gut5', f('-22,-84 -11,-88 0,-86.6 11,-88 22,-84 24,-77 17,-72 14.6,-62 14,-50 10,-41 8.6,-35 4.6,-31.6 2.4,-34 0,-31 -2.4,-34 -4.6,-31.6 -8.6,-35 -10,-41 -14,-50 -14.6,-62 -17,-72 -24,-77')), 0.9), soft('gutlight', -7, -66, 5, 14, 0.6), soft('gutlight', -14, -81, 6, 3, 0.5), shade(k('0,-83 -0.6,-60 0,-38', 0.7), k('-8.6,-80 -7.4,-62 -5.4,-42', 0.6), k('8.6,-80 7.4,-62 5.4,-42', 0.6), ...range(5).map((i) => k(`${-13 + i * 0.6},${-66 + i * 6} 0,${-63.6 + i * 6} ${13 - i * 0.6},${-66 + i * 6}`, 0.35))),
      threads('fringe5', 0.75, 0.95, range(48).map((i) => lash(i, 48, true))), as('bulb5', ...range(48).map((i) => { const a = (Math.PI * (i + 0.5)) / 48; return dot(48 * Math.cos(a), 7 * Math.sin(a), 1.25, false); })), as('gleam', see(l('-33,-90 -41,-70 -44.4,-44', 1.7), 0.8), see(l('-44.8,-34 -44.8,-24', 1.4), 0.6), see(l('27,-97 34,-88', 1.3), 0.5))].flat(Infinity);
  })() },
  // Portuguese man o' war, true to scale: a float of 30 centimetres over threads of ten metres.
  'man-o-war': { at: { tentacles: ['y', 20, 3353] }, shapes: [
    threads('strand5', 0.85, 5, [[-14, 3330, 0.1], [4, 2700, 0.4], [18, 2250, 0.7], [-26, 1800, 0.25], [30, 1400, 0.9], [10, 1100, 0.55], [-6, 2950, 0.85], [22, 800, 0.35]].map(([x, long, seed]) => thread(x, 20, long, 12, 10 * (seed - 0.5), seed, 26))),
    near(as('arm5', ...range(9).map((i) => ruffle([[-34 + i * 8, 14, 5.4], [-34 + i * 8.4, 50 + 20 * chance(i), 5], [-33 + i * 8, 88 + 60 * chance(i + 5), 1]], 14, 1.6, i * 11))), 1.6),
    near(f('-52,8 -46,-6 -34,-18 -16,-27 4,-31 22,-28 36,-19 45,-6 47,6 40,14 24,19 0,21 -24,20 -42,17'), 1.4), near(as('sail5', ruffle([[-38, -15, 1.6], [-16, -30, 5], [8, -35, 6], [30, -26, 4], [42, -10, 1]], 22, 1.4)), 1.2), soft('tint', -14, -10, 16, 8, 0.7), shade(...range(8).map((i) => k(`${-30 + i * 9},-22 ${-30 + i * 9 + 1.5},-8`, 0.9))),
  ].flat(Infinity) },
  // Purple sea urchin from above; the shell without its spines is 60 of the 100 across.
  'sea-urchin': { sym: true, at: { shell: ['x', -30, 30] }, shapes: (() => {
    const ring = (n, r, long, w, seed, tone) => near(as(tone, one(undefined, undefined, range(n).map((i) => { const a = ((i + 0.7 * chance(i + seed)) / n) * TURN; const q = r * (0.94 + 0.12 * chance(i + seed + 40)); return spine(q * Math.cos(a), q * Math.sin(a), a + 0.16 * (chance(i + seed + 80) - 0.5), long * (0.74 + 0.26 * chance(i + seed + 20)), w); }))), 0.34);
    return [ring(64, 28, 21.6, 0.95, 1, 'spine2'), ring(58, 27.6, 19, 1, 400, 'spine5'), ell(0, 0, 30, 30), range(10).flatMap((i) => [6, 11, 16, 20.6, 24.4, 27.4].map((r) => as('spine2', dot(r * Math.cos((i / 10) * TURN), r * Math.sin((i / 10) * TURN), 0.7, false)))), ring(52, 24.6, 17, 1, 800, 'spine5'), ring(40, 19, 13.6, 1.05, 1200, 'spine2'), ring(30, 13.4, 10.4, 1.05, 1600, 'spine5'), ring(19, 8, 7, 1.05, 2000, 'spine2'), ring(9, 3.4, 4.4, 1, 2400, 'spine5'), as('dark', dot(0, 0, 1.2, false))].flat(Infinity);
  })() },
  // Crown-of-thorns starfish: sixteen arms under a coat of venomous thorns.
  'crown-of-thorns': { sym: true, at: { width: ['x', -50, 50] }, shapes: (() => {
    const thorns = (list, tone) => near(as(tone, one(undefined, undefined, list.map(([r, a, long, turn = 0]) => spine(r * Math.cos(a), r * Math.sin(a), a + turn, long, 0.72)))), 0.3); const arm = (i) => (i / 16) * TURN;
    return [range(16).map((i) => near(tube([[20 * Math.cos(arm(i)), 20 * Math.sin(arm(i)), 5.3], [31 * Math.cos(arm(i)), 31 * Math.sin(arm(i)), 4.8], [40 * Math.cos(arm(i)), 40 * Math.sin(arm(i)), 3.4], [46.6 * Math.cos(arm(i)), 46.6 * Math.sin(arm(i)), 1.6], [49.7 * Math.cos(arm(i)), 49.7 * Math.sin(arm(i)), 0.3]]), 0.6)), ell(0, 0, 27, 27), range(16).map((i) => { const [c, s] = [Math.cos(arm(i)), Math.sin(arm(i))]; return [soft('tint', 33 * c, 33 * s, 3, 3, 0.5), soft('tint', 40 * c, 40 * s, 2.4, 2.4, 0.5)]; }), soft('disc5', 0, 0, 24, 24, 0.6),
      thorns(range(16).flatMap((i) => [[43.5, 0.02], [40, 0.055], [36, 0.085], [31.6, 0.11]].flatMap(([r, d], j) => [-1, 1].map((s) => [r, arm(i) + s * d, 5.6 + 0.5 * j, s * (0.62 - j * 0.04)]))), 'thorn5'), thorns(range(16).flatMap((i) => [[42, 5], [37, 5.6], [32, 6]].map(([r, q], j) => [r, arm(i) + 0.01 * (j - 1), q, 0.12 * Math.sin(i * 3 + j)])), 'thorn6'),
      thorns(range(30).map((i) => [23 + 2.4 * chance(i), ((i + 0.4 * chance(i + 8)) / 30) * TURN, 6, 0.3 * (chance(i + 30) - 0.5)]), 'thorn5'), thorns(range(21).map((i) => [16.4 + 2 * chance(i + 3), ((i + 0.4 * chance(i + 18)) / 21) * TURN, 5.4, 0.3 * (chance(i + 60) - 0.5)]), 'thorn6'), thorns(range(13).map((i) => [10 + chance(i + 5), ((i + 0.3 * chance(i + 28)) / 13) * TURN, 4.6]), 'thorn5'), thorns(range(6).map((i) => [4.4, (i / 6) * TURN + 0.3, 3.6]), 'thorn6')].flat(Infinity);
  })() },
  // Coral polyp in its cup of lime: a ring of tentacles with pale stinging knobs around the mouth.
  'coral-polyp': { at: { width: ['x', -50, 50] }, shapes: (() => {
    const finger = (a, seed) => {
      const [c, q] = [Math.cos(a), Math.sin(a)]; const z = 0.88 + 0.12 * chance(seed); const [x, y] = [20.5 * c, 18 + 6.4 * q]; const front = q > 0;
      const mid = front ? [x + 15 * c, y + 1 + 5 * q] : [x + 14 * c, y - 12 + 4 * q]; const tip = [x + 26.65 * c * (Math.abs(c) > 0.94 ? 1 : z), front ? y + (3 + 19 * q) * z : y - 21 * z + 9 * q];
      return near([dot(x, y, 3.4, false), tube([[x, y, 3.4], [...mid, 3], [...tip, 2.2]]), as('knob5', dot(...tip, 2.9, false))], 0.7);
    };
    return [near(as('lime5', f('-31,62! -33,78 -36,93! 36,93! 33,78 31,62! 16,69 0,70.6 -16,69')), 0.8), shade(...range(15).map((i) => { const x = -28 + i * 4; return k(`${x},${num(70 - Math.abs(x) * 0.18)} ${num(x * 1.06)},80 ${num(x * 1.15)},92`, 0.9); })), as('lime6', ell(0, 62, 31.4, 8.4)), shade(...range(28).map((i) => k(`${at(1, (i / 28) * TURN, 0, 0).split(',').map((v, j) => num(+v * (j ? 7.6 : 30.4) + (j ? 62 : 0))).join(',')}! ${at(1, (i / 28) * TURN, 0, 0).split(',').map((v, j) => num(+v * (j ? 5 : 22) + (j ? 62 : 0))).join(',')}!`, 0.7))),
      range(9).map((i) => finger(-Math.PI * (0.06 + i * 0.11), i + 1)), near(f('-22.6,20 -20,34 -19,48 -22,63 -12,67 0,68 12,67 22,63 19,48 20,34 22.6,20 12,12 0,10.6 -12,12'), 0.8), soft('tint', -9, 40, 6, 20, 0.5), shade(...[-13, -7, 0, 7, 13].map((x) => k(`${x},30 ${x * 0.94},46 ${x * 1.04},62`, 0.5))),
      near(as('disc5', ell(0, 18, 22, 7.4)), 0.6), shade(...range(18).map((i) => { const a = (i / 18) * TURN; return k(`${num(20 * Math.cos(a))},${num(18 + 6.6 * Math.sin(a))} ${num(7 * Math.cos(a))},${num(18 + 2.4 * Math.sin(a))}`, 0.4); })), near(as('knob5', ell(0, 17.6, 6, 2.5)), 0.4), as('dark', ell(0, 17.8, 3.6, 1.1)),
      range(9).map((i) => finger(Math.PI * (0.02 + i * 0.12), i + 20)), as('spot5', ...range(70).map((i) => { const y = 24 + 40 * chance(i); return see({ ...dot((chance(i + 80) * 2 - 1) * 19, y, 0.5, false), kind: 'c' }, 0.6); }))].flat(Infinity);
  })() },
};
