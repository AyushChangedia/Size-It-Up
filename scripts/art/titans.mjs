// Dinosaurs on four legs, facing right, in percent of their length from the tail tip (x = 0) to the snout (x = 100), feet on
// y = 0: long-necked giants, plated and armoured ones, horned faces. As in saurians.mjs, one body plan with the measured shares
// of each species.
import { as, chance, dot, ell, f, far, k, near, patch, range, tail, tube } from './pen.mjs';
import { bbox } from './path.mjs';
import { shade } from './upright.mjs';
import { along, joined, moved, num, place, RAD, skull } from './saurians.mjs';

/** A neck from one point to another, leaving at a0 and arriving at a1 degrees above the horizontal; r0 and r1: half its thickness. */
const curve = ([x0, y0], a0, [x3, y3], a1, r0, r1, n = 7, pull = 0.36) => { const L = Math.hypot(x3 - x0, y3 - y0) * pull; const [x1, y1, x2, y2] = [x0 + L * Math.cos(a0 * RAD), y0 - L * Math.sin(a0 * RAD), x3 - L * Math.cos(a1 * RAD), y3 + L * Math.sin(a1 * RAD)]; return range(n).map((i) => { const t = (i + 0.5) / (n - 0.5); const u = 1 - t; const b = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3]; const d = [3 * u * u, 6 * u * t, 3 * t * t]; const x = b[0] * x0 + b[1] * x1 + b[2] * x2 + b[3] * x3; const y = b[0] * y0 + b[1] * y1 + b[2] * y2 + b[3] * y3; const tx = d[0] * (x1 - x0) + d[1] * (x2 - x1) + d[2] * (x3 - x2); const ty = d[0] * (y1 - y0) + d[1] * (y2 - y1) + d[2] * (y3 - y2); const q = Math.hypot(tx, ty); const r = r0 + (r1 - r0) * t ** 0.62; return { x, y, r, up: [x + (ty / q) * r, y - (tx / q) * r], down: [x - (ty / q) * r, y + (tx / q) * r] }; }); };

/** A leg like a pillar: joint at x, `h` high, stoutness w; `fore`: front leg; `step`: how far the foot is ahead, in shares of h. */
const pillar = (x, h, w, fore, step = 0) => {
  const J = fore ? [[0, -1, 0.155], [-0.03, -0.82, 0.14], [-0.055, -0.6, 0.108], [-0.02, -0.42, 0.086], [0.015, -0.22, 0.075], [0.02, -0.07, 0.082]] : [[0, -1, 0.2], [0.02, -0.83, 0.185], [0.055, -0.64, 0.145], [0.04, -0.48, 0.112], [-0.015, -0.32, 0.088], [-0.03, -0.16, 0.08], [-0.01, -0.07, 0.088]];
  const P = J.map(([u, v, r]) => [x + (u + step * (1 + v)) * h, Math.min(v, -r * w - 0.004) * h, r * h * w]); const [tx, , tr] = P.at(-1); const z = tr;
  return { hip: P[0], leg: [dot(...P[0], false), ...tail(P), f(`${num(tx - z)},${num(-z * 1.3)} ${num(tx + z * 0.9)},${num(-z * 1.4)} ${num(tx + z * 1.4)},${num(-z * 0.6)} ${num(tx + z * 1.46)},0! ${num(tx - z * 1.12)},0!`)],
    claws: as('claw2', ...(fore ? [0.9, 1.22] : [0.45, 0.9, 1.26]).map((u) => ell(tx + u * z, -z * 0.24, z * 0.2, z * 0.24))), lines: shade(...[2.1, 2.7].map((v) => k(`${num(P.at(-2)[0] - z * 0.7)},${num(-z * v)} ${num(P.at(-2)[0])},${num(-z * (v - 0.12))} ${num(P.at(-2)[0] + z * 0.6)},${num(-z * v)}`, z * 0.09))) };
};

/**
 * An animal on four pillars. hx and sx: hips and shoulders, H and S: height of the back above them, D: depth of the trunk (Df: at
 * the shoulders).
 * neck: [height of the back of the head, angle at the shoulder, angle at the head, half its thickness at both ends (shares of D and
 * of the head)]; head: [kind or drawing, length, tilt, size of the eye]; tail: [thickness, how fast it tapers, height of its tip as a
 * share of H]; legs: [stoutness behind, in front, height of the joints behind, in front].
 */
const giant = ({ hx, sx, H, S, D, Df = D, neck, head, tail: [tb, tp, tipY] = [0.62, 1.5, 0.45], legs: [wh = 1, wf = 1, jh = 0.8, jf = 0.74] = [], arch = 0.04, jx, x1 = 100, folds = 1, back = () => [], over = () => [], front = () => [], at }) => {
  const [up, a0, a1, nb, ne] = neck; const [kind, s, a, eyeR] = head;
  const j = jx ?? x1 - s * Math.cos(a * RAD); const N = curve([sx + 0.1 * Df, -(S - 0.36 * Df)], a0, [j + s * 0.12, -up + s * 0.02], a1, Df * nb, s * ne);
  const mid = (t) => -(tipY * H + (H - 0.33 * D - tipY * H) * t ** 1.25); const half = (t) => 0.1 + ((tb * D) / 2) * t ** tp;
  const T = [0, 0.12, 0.26, 0.42, 0.58, 0.74, 0.88]; const m = (hx + sx) / 2;
  const top = [...T.map((t) => [hx * t, mid(t) - half(t)]), [hx + 0.08 * D, -H], [m, -((H + S) / 2 + arch * D)], [sx - 0.16 * D, -S], ...N.map((q) => q.up).filter(([x, y]) => x > sx + 0.45 * Df || (x > sx - 0.1 * Df && y < -(S - 0.1 * Df)))];
  const low = [...N.map((q) => q.down).reverse(), [sx + 0.36 * Df, -(S - 0.7 * Df)], [sx + 0.1 * Df, -(S - 0.92 * Df)], [m, -((H + S) / 2 - (D + Df) / 2)], [hx + 0.44 * D, -(H - 0.92 * D)], [hx - 0.02 * D, -(H - 0.8 * D)], ...T.slice(1).reverse().map((t) => [hx * t, mid(t) + half(t)])];
  const body = f([...top, ...low].map(([x, y], i) => `${num(x)},${num(y)}${i ? '' : '!'}`).join(' '));
  const L = [[pillar(hx + 0.02 * D, H * jh, wh * 0.95, false, 0.3), pillar(sx + 0.08 * D, S * jf, wf * 0.95, true, -0.22)], [pillar(hx, H * jh, wh, false, -0.12), pillar(sx, S * jf, wf, true, 0.16)]];
  const E = { H, S, D, hx, sx, m, N, top, low, mid, half, up, s, a, j };
  const shapes = [
    back(E), L[0].map((q) => [far(q.leg), q.claws]), body, typeof kind === 'function' ? kind(j, -up, s, a) : skull(kind, j, -up, s, a, 0, 0, eyeR), over(E),
    folds ? shade(...N.slice(1, 6).map((q, i) => { const g = [0.95, 0.5, i % 2 ? 0.1 : -0.15]; return k(g.map((v, z) => `${num(q.x + (q.down[0] - q.x) * v - (z === 1 ? 0.25 : 0))},${num(q.y + (q.down[1] - q.y) * v)}`).join(' '), 0.1); }), ...[[0.34, 0.12, 0.5], [0.5, 0.2, 0.62], [0.66, 0.16, 0.56]].map(([u, v, z]) => { const x = hx + (sx - hx) * u; const y = -(H + (S - H) * u); return k(`${num(x)},${num(y + v * D)} ${num(x + 0.05 * D)},${num(y + ((v + z) / 2) * D)} ${num(x - 0.01 * D)},${num(y + z * D)}`, 0.1); })) : [],
    ...L[1].flatMap((q, i) => [...joined(q.leg, 0.36, q.hip, i ? 1.3 : 1.16), q.claws, q.lines]), front(E),
  ];
  if (at) { const box = bbox(shapes.flat(9).filter((q) => q.segs && !['c', 'k'].includes(q.kind)).flatMap((q) => q.segs)); return { at: { [at]: ['y', box[1], 0] }, shapes }; }
  return { at: { length: ['x', 0, 100] }, shapes };
};

/** Small horny spines along the back, from the tail to the neck. */
const spines = (h, d = 1.1) => ({ top, N }) => along([...top.slice(1, 10), ...N.slice(0, 5).map((q) => q.up)], d).map(([x, y], i) => { const z = h * (0.7 + 0.5 * chance(i)); return f(`${num(x - z * 0.3)},${num(y + 0.2)}! ${num(x - z * 0.34)},${num(y - z)}! ${num(x + z * 0.5)},${num(y + 0.2)}!`); });
/** Value at t of a line through [t, value] points. */
const at = (list, t) => { const i = Math.max(1, list.findIndex(([u]) => u >= t)); const [[a, b], [c, d]] = [list[i - 1], list[i]]; return b + ((d - b) * (t - a)) / (c - a); };
/** Places along a path from tail to head: [x, y, slope in degrees] at the share t of its length. */
const onPath = (path) => { const q = along(path, 0.3); return (t) => { const i = Math.min(q.length - 3, Math.max(2, Math.round(t * (q.length - 1)))); return [...q[i], Math.atan2(q[i + 2][1] - q[i - 2][1], q[i + 2][0] - q[i - 2][0]) / RAD]; }; };
const crest = ({ top, N }) => onPath([...top.slice(1, 10), ...N.map((q) => q.up)]);
const PLATE = '-0.17,0.12! -0.29,-0.18 -0.46,-0.5 -0.28,-0.78 0.02,-1! 0.25,-0.8 0.42,-0.48 0.29,-0.18 0.18,0.12!';
/** Bony plates at the places `ts` of the back, as large as `size` says there. */
const plates = (E, ts, size, tone, lean = -7) => { const go = crest(E); return ts.flatMap((t) => { const [x, y, a] = go(t); const h = at(size, t); const q = place(x, y, h, a + lean); return [as(tone, ...near(f(moved(q, PLATE)), 0.26)), tone === 'far' ? [] : shade(...[[-0.24, -0.52], [-0.06, -0.8], [0.13, -0.72], [0.26, -0.46]].map(([u, v]) => k(moved(q, `${u * 0.25},-0.08 ${u * 0.6},${v * 0.55} ${u},${v}`), h * 0.014)))]; }); };
/** Spikes at the places `ts`, `size` long, leaning back by `lean` degrees. */
const spikes = (E, ts, size, tone, lean = -36, w = 0.085) => { const go = crest(E); return as(tone, ...ts.flatMap((t) => { const [x, y, a] = go(t); const h = at(size, t); const q = place(x, y, h, a + lean); return near(tube([[...q(0, 0.06), h * w], [...q(-0.02, -0.3), h * w * 0.86], [...q(-0.01, -0.68), h * w * 0.5], [...q(0.03, -1), h * 0.008]]), 0.2); })); };
/** Rows of keeled bone in the skin: [from, to, share of the depth below the back, size]. */
const scutes = (E, rows) => { const go = crest(E); return as('scute', ...rows.flatMap(([a, b, v, z], r) => { const n = Math.round(((b - a) * 96) / (z * 2.5)); return range(n).flatMap((i) => { const t = a + ((b - a) * (i + (r % 2) * 0.5)) / n; const [x, y, g] = go(t); const q = place(x, y + v * E.D * (0.5 + 0.5 * Math.sin(Math.min(1, t * 1.6) * 1.57)), z * (0.86 + 0.28 * chance(i + r * 9)), g); return near(f(moved(q, '-1,0.1 -0.7,-0.5 0,-0.72 0.7,-0.5 1,0.1 0.6,0.5 -0.6,0.5')), 0.2); }); })); };

/** Heads of their own: joint with the neck at x, y, `s` long, tilted by a. */
const eyes = (q, u, v, r, s) => [as('dark', dot(...q(u, v), s * r * 1.35, false)), as('eye', dot(...q(u, v), s * r, false)), as('dark', dot(...q(u + 0.005, v), s * r * 0.5, false)), as('gleam', dot(...q(u - 0.012, v - 0.014), s * r * 0.24, false))];
const horned = ({ frill, horns = [], holes = [], studs = [], face = '0.06,-0.46 0.2,-0.52 0.36,-0.47 0.5,-0.42 0.66,-0.38 0.8,-0.31 0.92,-0.2 0.995,-0.02 0.99,0.16! 0.9,0.07 0.8,0.1 0.66,0.17 0.5,0.24 0.36,0.34 0.22,0.4 0.08,0.32 0,0.14 -0.02,-0.12 0,-0.34', beak = '0.76,-0.32 0.92,-0.2 0.995,-0.02 0.99,0.16! 0.9,0.07 0.79,0.09 0.74,-0.1', eye = [0.34, -0.27, 0.032] }) => (x, y, s, a) => {
  const q = place(x, y, s, a);
  return [as('frill3', ...near(f(moved(q, frill)), 0.24)), patch('mark3', ...holes.map((h) => f(moved(q, h)))), as('horn3', ...studs.flatMap(([u, v, r, g, z]) => { const t = place(...q(u, v), s * r, a + g); return near(tube([[...t(0, 0.1), s * z], [...t(0, -0.4), s * z * 0.8], [...t(0.05, -1), s * z * 0.08]]), 0.16); })),
    f(moved(q, '0.3,0.18 0.5,0.17 0.7,0.13 0.86,0.12! 0.93,0.17 0.9,0.25 0.76,0.3 0.56,0.34 0.36,0.42 0.2,0.44 0.12,0.32')), as('beak3', f(moved(q, '0.72,0.13 0.86,0.12! 0.93,0.17 0.9,0.25 0.76,0.3'))), f(moved(q, face)), as('beak3', f(moved(q, beak))), as('horn3', ...horns.flatMap((h) => near(f(moved(q, h)), 0.2))), ...eyes(q, ...eye, s), as('dark', ell(...q(0.8, -0.13), s * 0.026, s * 0.018)), as('dark', k(moved(q, '0.92,0.085 0.8,0.11 0.62,0.185 0.46,0.265'), s * 0.014)), shade(k(moved(q, '0.25,-0.33 0.34,-0.37 0.44,-0.33'), s * 0.016), k(moved(q, '0.08,-0.2 0.14,0 0.1,0.2'), s * 0.014))];
};
const armoured = (x, y, s, a) => {
  const q = place(x, y, s, a); const J = '0.04,0.06 0.2,0.05 0.4,0.1 0.62,0.09 0.86,0.08! 0.9,0.15 0.8,0.24 0.58,0.28 0.34,0.32 0.14,0.32 0.02,0.22';
  return [f(moved(q, J)), f(moved(q, '-0.04,-0.12 -0.04,-0.4 0.06,-0.56 0.24,-0.6 0.42,-0.56 0.6,-0.48 0.78,-0.38 0.92,-0.24 1,-0.04 0.985,0.12! 0.88,0.05 0.72,0.04 0.54,0.06 0.38,0.09 0.22,0.14 0.08,0.2 -0.02,0.08')), as('beak3', f(moved(q, '0.82,-0.34 0.93,-0.23 1,-0.04 0.985,0.12! 0.88,0.05 0.8,0.03'))),
    as('scute', ...[[0.12, -0.42, 0.1], [0.3, -0.46, 0.1], [0.48, -0.4, 0.085], [0.64, -0.33, 0.07], [0.2, -0.28, 0.08], [0.55, -0.24, 0.07], [0.76, -0.25, 0.06]].flatMap(([u, v, r]) => near(ell(...q(u, v), s * r, s * r * 0.7), 0.14)), ...near(f(moved(q, '0.14,-0.5 0.02,-0.62 -0.2,-0.68! -0.12,-0.48 -0.02,-0.3')), 0.2), ...near(f(moved(q, '0.26,0.02 0.1,0.12 -0.12,0.34! 0.1,0.3 0.3,0.16')), 0.2)),
    ...eyes(q, 0.37, -0.22, 0.034, s), as('dark', ell(...q(0.9, -0.12), s * 0.026, s * 0.018)), as('dark', k(moved(q, '0.94,0.07 0.76,0.07 0.54,0.09 0.36,0.13'), s * 0.012))];
};

const STEGO = [[0, 3.4], [0.16, 5.4], [0.36, 9.4], [0.55, 8.4], [0.72, 5.6], [0.86, 3.4], [1, 1.8]];
const KENTRO = [[0.5, 5.6], [0.7, 4.6], [0.86, 3], [1, 1.8]];

/** The mounted bones of the raised giant: spine from the tail to the skull, ribs, shoulder blade, pelvis and the pillars of the legs. */
const mounted = (() => {
  const [hx, sx, H, S] = [30, 52, 24.4, 31]; const N = curve([sx + 1.4, -(S - 2.6)], 62, [64.2, -57.2], 34, 1, 0.5, 14, 0.38);
  const tailPath = [[0, -10.4], [6, -12.6], [13, -15.8], [21, -19.4], [hx, -(H - 2.4)]]; const path = [...tailPath, [37, -25.2], [45, -27.6], [sx + 1.4, -(S - 2.6)], ...N.map((q) => [q.x, q.y])]; const go = onPath(path); const n = 78;
  const bone = (pts) => { const [a, b] = [pts[0], pts.at(-1)]; return near([tube(pts), dot(a[0], a[1], a[2], false), dot(b[0], b[1], b[2], false)], 0.16); };
  const spine = range(n).flatMap((i) => { const t = 0.012 + (0.976 * i) / (n - 1); const [x, y, g] = go(t); const w = at([[0, 0.12], [0.12, 0.34], [0.32, 0.86], [0.42, 0.95], [0.6, 0.98], [0.8, 0.8], [1, 0.42]], t); const q = place(x, y, w, g); const up = at([[0, 1.2], [0.3, 2], [0.4, 2.8], [0.52, 2.6], [0.62, 1.9], [1, 1.3]], t); return near([f(moved(q, '-0.62,-0.62 0,-0.5 0.62,-0.62 0.5,0 0.6,0.6 0,0.5 -0.6,0.6 -0.5,0')), f(moved(q, `-0.3,-0.4! -0.5,${-up} 0,${-up - 0.16} 0.28,${-up + 0.1} 0.34,-0.4!`)), ...(t < 0.34 && t > 0.05 ? [tube([[...q(-0.1, 0.4), w * 0.2], [...q(-0.5, 1.7), w * 0.1]])] : []), ...(t > 0.6 ? [tube([[...q(0.2, 0.4), w * 0.16], [...q(-1.4, 0.95), w * 0.1], [...q(-2.6, 1.1), w * 0.05]])] : [])], 0.12); });
  const ribs = (d) => range(11).flatMap((i) => { const x = 34.6 + i * 1.72 + d; const y = -(25.4 + i * 0.48); const L = 9 + 6.4 * Math.sin(0.5 + i * 0.2); return near(tube([[x, y, 0.34], [x + 1.6, y + L * 0.3, 0.36], [x + 1.5, y + L * 0.68, 0.3], [x + 0.2, y + L, 0.16]]), 0.14); });
  const hind = (d, z) => [bone([[hx + 0.4, -19.8, 1.5], [hx + 1.4 + d * 0.4, -15, 0.95], [hx + 1.6 + d * 0.7, -11.2, 1.25]]), bone([[hx + 1.5 + d * 0.7, -10, 1.05], [hx + 0.9 + d * 0.9, -6.4, 0.62], [hx + 0.4 + d, -3, 0.85]]), bone([[hx + 2.4 + d * 0.7, -9.9, 0.5], [hx + 1.8 + d * 0.9, -6.4, 0.34], [hx + 1.2 + d, -3, 0.45]]), ...[-0.5, 0.35, 1.2].flatMap((u) => bone([[hx + u + d, -2.2, 0.42], [hx + u * 1.3 + 0.5 + d, -0.62, 0.46]]))].map((q) => (z ? far(q) : q));
  const fore = (d, z) => [bone([[sx - 0.6, -21.4, 1.35], [sx - 1.7 + d * 0.4, -16.6, 0.8], [sx - 1.6 + d * 0.6, -12.4, 1.15]]), bone([[sx - 2 + d * 0.6, -11.4, 0.8], [sx - 1.2 + d * 0.8, -8.4, 0.5], [sx - 0.8 + d, -5.6, 0.62]]), bone([[sx - 1 + d * 0.6, -11.3, 0.6], [sx - 0.3 + d * 0.8, -8.4, 0.38], [sx + 0.1 + d, -5.6, 0.5]]), ...[-0.9, -0.2, 0.5].flatMap((u) => bone([[sx + u + d, -4.6, 0.4], [sx + u + d, -0.8, 0.44]]))].map((q) => (z ? far(q) : q));
  const q = place(63.6, -57.6, 4.4, 10); const shapes = [
    far(ribs(1.1)), hind(5.4, true), fore(-4.6, true), spine, ribs(0),
    near([f(`${hx - 4},-23.4 ${hx - 2.4},-25.6 ${hx + 1.4},-26.4 ${hx + 5},-25.4 ${hx + 6.4},-22.8 ${hx + 3},-22.2 ${hx + 1.2},-20.6 ${hx - 0.8},-20.8 ${hx - 2},-22.4`), tube([[hx + 1.6, -21, 1], [hx + 4.4, -17.6, 0.7], [hx + 6.4, -14.6, 0.9]]), tube([[hx - 0.6, -21, 0.9], [hx - 3.6, -17.8, 0.55], [hx - 6.6, -15.4, 0.6]])], 0.2),
    near([tube([[sx - 6.4, -31.4, 1.5], [sx - 3.6, -27.4, 0.85], [sx - 0.8, -22.8, 1.5]]), ell(sx + 0.9, -20.6, 1.8, 1.6)], 0.2), hind(-1.6), fore(2.2),
    near([f(moved(q, '0.08,0.08 0.3,0.12 0.6,0.1 0.9,0.09! 0.95,0.16 0.84,0.22 0.6,0.22 0.34,0.26 0.12,0.28 0.02,0.18')), f(moved(q, '0,-0.2 0.05,-0.42 0.14,-0.54 0.26,-0.6 0.38,-0.7 0.5,-0.68 0.59,-0.5 0.7,-0.32 0.86,-0.26 0.97,-0.18 1,-0.05 0.97,0.06! 0.7,0.04 0.4,0.06 0.16,0.1 0.02,0.02'))], 0.14),
    as('dark', dot(...q(0.28, -0.36), 0.4, false), ell(...q(0.45, -0.5), 0.36, 0.3), ell(...q(0.56, -0.2), 0.36, 0.2), ell(...q(0.13, -0.22), 0.18, 0.4)), as('tooth', ...range(9).map((i) => tube([[...q(0.62 + i * 0.038, 0.03), 0.07], [...q(0.62 + i * 0.038, 0.11), 0.03]]))),
  ];
  const box = bbox(shapes.flat(9).filter((z) => z.segs && !['c', 'k'].includes(z.kind)).flatMap((z) => z.segs)); return { at: { height: ['y', box[1], 0] }, shapes };
})();

export const titans = {
  // ───────── long-necked giants ─────────
  diplodocus: giant({ hx: 55, sx: 71.5, H: 16.8, S: 14.2, D: 9.2, neck: [22, 24, -4, 0.3, 0.26], head: ['diplo', 2.7, 12, 0.05], tail: [0.66, 2, 0.5], over: spines(0.62) }),
  brontosaurus: giant({ hx: 50, sx: 70, H: 21, S: 18.2, D: 13.6, neck: [26, 26, -4, 0.36, 0.34], head: ['diplo', 3, 12, 0.05], tail: [0.64, 1.9, 0.48], legs: [1.06, 1.06] }),
  // Mamenchisaurus: almost half of the animal is neck, held low and stiff.
  mamenchisaurus: { ...giant({ hx: 37, sx: 51, H: 14, S: 14.8, D: 9.4, neck: [19.6, 15, 6, 0.3, 0.3], head: ['cama', 2.1, 10, 0.05], tail: [0.62, 1.6, 0.46] }), at: { length: ['x', 0, 100], neck: ['x', 52, 98.4] } },
  supersaurus: giant({ hx: 42, sx: 55.5, H: 16, S: 14, D: 9.6, neck: [25, 22, -2, 0.31, 0.26], head: ['diplo', 2.3, 10, 0.05], tail: [0.64, 1.9, 0.48], over: spines(0.5) }),
  argentinosaurus: giant({ hx: 45, sx: 66, H: 19.6, S: 21, D: 14, neck: [34, 40, 0, 0.33, 0.32], head: ['titano', 2.5, 14, 0.05], tail: [0.62, 1.25, 0.4], legs: [1.02, 1], arch: 0.06 }),
  patagotitan: giant({ hx: 46, sx: 65, H: 18.6, S: 19.8, D: 12.6, neck: [35, 42, 0, 0.31, 0.3], head: ['titano', 2.5, 14, 0.05], tail: [0.6, 1.3, 0.42], arch: 0.06 }),
  dreadnoughtus: giant({ hx: 34, sx: 54.5, H: 22, S: 23.6, D: 15.4, neck: [37, 34, 0, 0.35, 0.34], head: ['titano', 2.8, 12, 0.05], tail: [0.64, 1.1, 0.42], legs: [1.04, 1.04], arch: 0.06 }),
  camarasaurus: giant({ hx: 46, sx: 67, H: 24, S: 23, D: 17, neck: [38, 50, 2, 0.32, 0.36], head: ['cama', 4.4, 12, 0.055], tail: [0.58, 1.3, 0.42], legs: [1.06, 1.04], arch: 0.06 }),
  europasaurus: giant({ hx: 44, sx: 63.5, H: 23.6, S: 27.4, D: 17, neck: [46, 52, 2, 0.3, 0.32], head: ['brachio', 5.2, 12, 0.055], tail: [0.56, 1.3, 0.42], legs: [1, 0.96], arch: 0.03 }),
  brachiosaurus: giant({ hx: 30, sx: 52, H: 24.4, S: 31, D: 18.6, neck: [46, 34, 0, 0.3, 0.32], head: ['brachio', 4.3, 12, 0.05], tail: [0.68, 1.15, 0.42], legs: [1.04, 0.94], arch: 0.02 }),
  'brachiosaurus-raised': giant({ hx: 30, sx: 52, H: 24.4, S: 31, D: 18.6, jx: 63, neck: [58, 66, 32, 0.32, 0.36], head: ['brachio', 4.3, 10, 0.05], tail: [0.68, 1.15, 0.42], legs: [1.04, 0.94], arch: 0.02, at: 'height' }),
  // ───────── plates, spikes and armour ─────────
  stegosaurus: giant({ hx: 46, sx: 70, H: 35, S: 24, D: 21, Df: 14.6, neck: [16.4, -14, -12, 0.36, 0.3], head: ['stego', 7, 14, 0.06], tail: [0.54, 1.05, 0.66], legs: [1, 1.12, 0.79, 0.7], arch: 0.12,
    back: (E) => [plates(E, [0.16, 0.262, 0.365, 0.47, 0.575, 0.68, 0.785, 0.88], STEGO, 'far'), as('far', ...near(tube([[8, -24.4, 1], [4.6, -29.6, 0.7], [2.4, -34, 0.08]]), 0.2), ...near(tube([[4.4, -23.8, 0.9], [1.6, -27.6, 0.6], [0.5, -31, 0.08]]), 0.2))],
    front: (E) => [plates(E, [0.11, 0.21, 0.313, 0.418, 0.523, 0.628, 0.733, 0.835, 0.925], STEGO, 'plate3'), as('spike2', ...near(tube([[9.4, -24.6, 1.1], [8, -30.4, 0.76], [7.2, -35.4, 0.08]]), 0.2), ...near(tube([[5.4, -24, 1], [2.8, -29.4, 0.68], [1.6, -34, 0.08]]), 0.2))] }),
  // Small plates in front, spikes behind, one more on each shoulder.
  kentrosaurus: giant({ hx: 48, sx: 70, H: 31, S: 23.4, D: 18, Df: 13.6, neck: [17.4, -8, -10, 0.36, 0.28], head: ['stego', 7.4, 14, 0.06], tail: [0.5, 1.05, 0.6], legs: [0.98, 1.05, 0.79, 0.7], arch: 0.08,
    back: (E) => [plates(E, [0.6, 0.7, 0.8, 0.9], KENTRO, 'far'), spikes(E, [0.07, 0.17, 0.27, 0.37, 0.47], [[0, 9], [0.2, 13], [0.5, 9.5]], 'far')],
    front: (E) => [plates(E, [0.55, 0.65, 0.75, 0.85, 0.94], KENTRO, 'plate3'), spikes(E, [0.03, 0.12, 0.22, 0.32, 0.42, 0.5], [[0, 8], [0.2, 13], [0.5, 9]], 'spike2'), as('spike2', ...near(tube([[70.4, -15.4, 1.2], [65.4, -16.6, 0.94], [60, -19.2, 0.5], [56.4, -22.2, 0.08]]), 0.24))] }),
  ankylosaurus: giant({ hx: 43, sx: 66.5, H: 21.4, S: 19.4, D: 16.4, neck: [15.4, 0, -8, 0.4, 0.34], head: [armoured, 9.6, 8], tail: [0.44, 0.8, 0.5], legs: [1.12, 1.2, 0.72, 0.68], arch: 0.1,
    over: (E) => [scutes(E, [[0.12, 0.95, 0.04, 1.5], [0.14, 0.93, 0.2, 1.35], [0.16, 0.9, 0.35, 1.2], [0.3, 0.86, 0.5, 1]]), as('scute', ...range(9).flatMap((i) => { const x = 40 + i * 3.7; const y = -(E.H - 0.6 * E.D) + Math.abs(i - 4) * 0.12; return near(f(`${x + 1.5},${y - 0.9}! ${x - 0.6},${y - 0.5} ${x - 2.6},${y + 1.5}! ${x + 0.3},${y + 1.1} ${x + 1.7},${y + 0.5}!`), 0.18); }))],
    front: () => as('club', ...near(ell(4.2, -12.4, 3.6, 1.7), 0.24), ...near(ell(4.6, -10.6, 4.1, 2.2), 0.24), ...near(ell(1.9, -11, 1.9, 1.7), 0.2)) }),
  // ───────── horned faces ─────────
  styracosaurus: giant({ hx: 39, sx: 66.5, H: 30.4, S: 29.4, D: 21, neck: [22.6, -14, -16, 0.42, 0.34], head: [horned({ frill: '0.24,-0.42 0.14,-0.66 -0.04,-0.88 -0.26,-0.98 -0.47,-0.93 -0.61,-0.75 -0.64,-0.5 -0.56,-0.22 -0.4,0.02 -0.18,0.2 0.04,0.28 0.16,-0.04', holes: ['-0.02,-0.68 -0.18,-0.8 -0.34,-0.74 -0.36,-0.56 -0.22,-0.46 -0.06,-0.5', '-0.2,-0.3 -0.34,-0.34 -0.4,-0.22 -0.28,-0.1 -0.14,-0.14'], studs: [[-0.2, -0.94, 0.7, -10, 0.05], [-0.38, -0.94, 0.72, -30, 0.05], [-0.54, -0.82, 0.62, -52, 0.046], [-0.62, -0.62, 0.46, -76, 0.042], [-0.62, -0.38, 0.28, -98, 0.038], [-0.53, -0.16, 0.2, -120, 0.034], [-0.37, 0.05, 0.15, -138, 0.03]], horns: ['0.6,-0.38 0.62,-0.58 0.67,-0.84 0.76,-1.08! 0.8,-0.82 0.82,-0.54 0.81,-0.29'], eye: [0.36, -0.27, 0.03] }), 21, 10], tail: [0.56, 1, 0.42], legs: [1.1, 1.16, 0.76, 0.66], arch: 0.08 }),
  protoceratops: giant({ hx: 41, sx: 67, H: 27.6, S: 25, D: 18.6, neck: [19, -12, -14, 0.42, 0.34], head: [horned({ frill: '0.24,-0.46 0.12,-0.72 -0.08,-0.95 -0.32,-1.07 -0.54,-1.02 -0.66,-0.83 -0.67,-0.55 -0.58,-0.25 -0.4,0.02 -0.18,0.2 0.04,0.3 0.16,-0.04', holes: ['0,-0.62 -0.16,-0.84 -0.36,-0.9 -0.5,-0.74 -0.46,-0.46 -0.3,-0.26 -0.12,-0.3'], face: '0.06,-0.44 0.2,-0.52 0.34,-0.5 0.46,-0.48 0.58,-0.52 0.68,-0.44 0.8,-0.32 0.92,-0.18 0.995,0.02 0.985,0.22! 0.9,0.1 0.8,0.12 0.66,0.19 0.5,0.26 0.34,0.38 0.16,0.5! 0.06,0.36 0,0.14 -0.02,-0.12 0,-0.32', eye: [0.33, -0.27, 0.042] }), 18, 8], tail: [0.62, 0.86, 0.44], legs: [1.04, 1.12, 0.77, 0.68], arch: 0.06 }),
};
titans['giraffatitan-skeleton'] = mounted;
