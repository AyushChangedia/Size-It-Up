// Trees in metres: real heights, trunk diameters and crown spreads. Heights count upwards from the ground.
import { p, range } from './pen.mjs';

const y = (a, b) => ['y', a, b];
const x = (a, b) => ['x', a, b];
/** Repeatable scatter, so the file always comes out the same. */
const dice = (seed) => { let v = seed; return () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; };
const n2 = (v) => +v.toFixed(3);
const area = (pts, o) => p(`M${pts.map(([a, b]) => `${n2(a)} ${n2(-b)}`).join('L')}z`, o);
const line = (pts, w, kind) => p(`M${pts.map(([a, b]) => `${n2(a)} ${n2(-b)}`).join('L')}`, { stroke: w, ...(kind ? { kind } : {}) });
const bent = (a, c, b, w, kind) => p(`M${n2(a[0])} ${n2(-a[1])}Q${n2(c[0])} ${n2(-c[1])} ${n2(b[0])} ${n2(-b[1])}`, { stroke: w, ...(kind ? { kind } : {}) });
/** A clump of leaves: an oval with a scalloped edge. */
const clump = (r, cx, cy, rx, ry, n = 11) => {
  const q = range(n).map((i) => { const t = ((i + 0.3 * (r() - 0.5)) / n) * Math.PI * 2; const s = 0.93 + 0.07 * r(); return [cx + rx * s * Math.cos(t), -cy + ry * s * Math.sin(t)]; });
  return p(`M${n2(q[0][0])} ${n2(q[0][1])}${q.map(([a, b], i) => { const [c, e] = q[(i + 1) % n]; const w = n2(Math.hypot(c - a, e - b) * 0.56); return `A${w} ${w} 0 0 1 ${n2(c)} ${n2(e)}`; }).join('')}z`);
};
/** Trunk from [height, diameter] pairs, optionally leaning: x of the axis as a function of height. */
const trunk = (pts, axis = () => 0) => area([...pts.map(([h, d]) => [axis(h) - d / 2, h]), ...[...pts].reverse().map(([h, d]) => [axis(h) + d / 2, h])]);
/** Limb that gets thinner towards its end. */
const limb = ([a, b], [c, e], [g, h], w0, w1) => { const q = range(9).map((i) => { const t = i / 8; const u = 1 - t; return [u * u * a + 2 * u * t * c + t * t * g, u * u * b + 2 * u * t * e + t * t * h, (w0 + (w1 - w0) * t) / 2, 2 * u * (c - a) + 2 * t * (g - c), 2 * u * (e - b) + 2 * t * (h - e)]; }); const side = (s) => q.map(([m, n, r, dx, dy]) => { const d = Math.hypot(dx, dy) || 1; return [m - (s * r * dy) / d, n + (s * r * dx) / d]; }); return area([...side(-1), ...side(1).reverse()]); };
/** Boughs with flat pads of needles, layer upon layer: `half` is the half width of the crown at a height. */
const boughs = (r, from, to, step, half, pad = 1) => {
  const out = [];
  for (let h = from, i = 0; h < to; h += step * (0.8 + r() * 0.4), i++) for (const s of i % 2 ? [1, -1] : [-1, 1]) {
    const far = half(h) * (0.66 + 0.34 * r()); const rise = far * (0.05 + 0.16 * r());
    out.push(line([[0, h], [s * far * 0.8, h + rise]], 0.32 * pad));
    for (const f of far > 5 ? [0.36, 0.78] : [0.58]) out.push(clump(r, s * far * f, h + rise * f + 0.5, Math.max(1.1, far * (far > 5 ? 0.3 : 0.5)), pad * (0.9 + 0.5 * r()), 9));
  }
  return out;
};
const profile = (pts) => (h) => { const i = pts.findIndex(([a]) => a >= h); if (i < 1) return pts[i < 0 ? pts.length - 1 : 0][1]; const [[a, b], [c, e]] = [pts[i - 1], pts[i]]; return b + ((e - b) * (h - a)) / (c - a); };

export const trees = {
  // Coast redwood: 116.1 m, trunk 4.84 m across at breast height
  hyperion: (() => { const r = dice(7); return { m: y(0, 1), shapes: [trunk([[0, 7.4], [1.4, 4.9], [30, 3.9], [70, 2.6], [100, 1.3], [116, 0.25]]), ...boughs(r, 33, 113, 3.1, profile([[33, 6], [48, 10.5], [70, 10], [92, 7.2], [106, 4.2], [115, 1.4]]), 1.25), clump(r, 0, 113.4, 1.3, 2.6, 8)] }; })(),
  // Giant sequoia: 83.8 m, 11.1 m across at the ground, lowest big branch at 40 m, crown 32.5 m wide
  'general-sherman': (() => { const r = dice(23); return { m: y(0, 1), shapes: [trunk([[0, 11.1], [1.4, 7.9], [6, 6.6], [18.3, 5.3], [54.9, 4.3], [70, 2.6], [81, 1], [83.8, 0.5]]), ...[[-1.6, 1.5, 34], [0.4, 2, 38], [1.8, 1.5, 30]].map(([a, b, c]) => line([[a, b], [a * 0.72, c]], 0.32, 'k')),
    ...[[-1, 40, 13.4, 49], [1, 45, 13.8, 53.6], [-1, 52, 12.8, 59.6], [1, 56, 12.4, 64], [-1, 61, 10.4, 68.4], [1, 65, 9, 72.4], [-1, 69, 6.6, 75.4], [1, 72, 4.4, 78]].flatMap(([s, a, w, h]) => [limb([0, a], [s * w * 0.7, a - 0.5], [s * w * 0.86, h], 1.7, 0.6), clump(r, s * w * 0.86, h + 0.8, w * 0.3 + 0.5, 3.4), clump(r, s * w * 0.46, h + 1, w * 0.26 + 0.6, 2.8)]), clump(r, 0.6, 76.5, 3.4, 3.4)] }; })(),
  // Yellow meranti: 100.8 m, trunk 2.1 m, crown about 39 m wide in the top third
  menara: (() => { const r = dice(5); return { m: y(0, 1), shapes: [area([[-4.2, 0], [-2.2, 1.6], [-1.3, 6], [-1.05, 12], [-0.85, 66], [0.85, 66], [1.05, 12], [1.3, 6], [2.4, 1.6], [4.4, 0]]), limb([0, 63], [-3, 72], [-13, 79], 1.6, 0.6), limb([0, 65], [3, 74], [13, 81], 1.6, 0.6), limb([0, 65], [-1, 76], [-5, 88], 1.5, 0.6), limb([0, 66], [1.6, 77], [5.5, 88], 1.5, 0.6),
    clump(r, -13.4, 81.6, 6.2, 4.4), clump(r, 13.2, 83, 6.2, 4.6), clump(r, -7, 88.6, 7, 5.6, 13), clump(r, 7, 89.4, 7.2, 5.6, 13), clump(r, 0.2, 93.4, 8.2, 6.4, 13), clump(r, -3, 80.8, 4.6, 3.2), clump(r, 4.6, 79.6, 4.2, 3)] }; })(),
  // Mountain ash: 100.5 m, trunk about 4 m, thin crown regrowing after the fire
  centurion: (() => { const r = dice(11); return { m: y(0, 1), shapes: [trunk([[0, 7], [1.4, 4.3], [20, 3.4], [60, 2.3], [90, 0.9], [99, 0.3]]), ...[[-1, 48, 6.6, 58], [1, 55, 8, 64], [-1, 61, 9.4, 71], [1, 67, 9.6, 76], [-1, 73, 8.6, 82], [1, 78, 7.6, 87], [-1, 84, 5.6, 91], [1, 88, 4, 94]].flatMap(([s, a, w, h]) => [limb([0, a], [s * w * 0.5, a + 3], [s * w, h], 1, 0.35), clump(r, s * w, h + 0.8, 2.9 + 0.12 * w, 2.7, 10), clump(r, s * (w - 3.4), h - 1.4, 2.3, 1.8, 9)]), clump(r, 0.4, 96.6, 3, 3.8, 10), clump(r, -1.8, 86, 2, 1.7, 8), clump(r, 2.2, 28, 1.6, 1.3, 8), clump(r, -2.2, 37, 1.7, 1.4, 8)] }; })(),
  // 65 m, crown 13 m wide, bare below
  'douglas-fir': (() => { const r = dice(31); return { m: y(0, 1), shapes: [trunk([[0, 2.8], [1.4, 1.9], [30, 1.3], [55, 0.5], [64.8, 0.15]]), ...boughs(r, 17, 62.6, 1.9, profile([[17, 3.6], [23, 6.6], [35, 5.8], [48, 3.8], [58, 1.9], [64, 0.7]]), 0.74), clump(r, 0, 63.2, 0.7, 1.7, 7)] }; })(),
  // 25 m tall and as wide, trunk 1.8 m
  'english-oak': (() => { const r = dice(17); return { m: y(0, 1), shapes: [area([[-1.9, 0], [-1.1, 1], [-0.85, 3.6], [-1.3, 6], [1.3, 6], [0.85, 3.6], [1.1, 1], [2, 0]]), limb([-0.5, 4.4], [-2.4, 7.4], [-7.8, 9.4], 1.1, 0.5), limb([0.5, 4.4], [2.6, 7.6], [8, 9.2], 1.1, 0.5), limb([0, 4.6], [-0.6, 8], [-2, 12], 1.2, 0.6), limb([0, 4.6], [1, 8], [3, 12], 1.1, 0.5),
    clump(r, -8.6, 11.6, 4.4, 3.7), clump(r, 8.6, 11.4, 4.5, 3.6), clump(r, -7.2, 16.4, 4.8, 4), clump(r, 7.4, 16.2, 4.9, 4.1), clump(r, 0, 14.6, 7.2, 5, 13), clump(r, -3, 20.4, 5, 4), clump(r, 3.4, 20.6, 5, 3.9), clump(r, 0.2, 21.6, 4, 3.3),
    ...[[[-9.6, 13.4], [-7.6, 15], [-5.4, 13.6]], [[5.6, 13], [7.6, 14.6], [9.8, 13]], [[-4.6, 17.6], [-2.2, 19.2], [0, 17.4]], [[1.6, 18.4], [4.2, 19.8], [6.4, 17.8]], [[-2.6, 12.6], [0, 14.2], [2.6, 12.4]]].map(([a, b, c]) => bent(a, [b[0], b[1] + 1.4], c, 0.36, 'k'))] }; })(),
  // 20 m tall, trunk 8 m thick
  baobab: (() => { const r = dice(3); return { m: y(0, 1), shapes: [area([[-5.2, 0], [-4.3, 1], [-4, 4], [-4.3, 8], [-4, 10.6], [-2.6, 12.2], [2.6, 12.2], [4, 10.6], [4.3, 8], [4, 4], [4.3, 1], [5.4, 0]]), ...[[-3, 10.4, -6.4, 12.4, -9.8, 13.4, 1.9], [3, 10.4, 6.2, 12.6, 9.6, 13.8, 1.9], [-2.4, 11, -4.4, 14, -6.6, 17, 1.8], [2.4, 11, 4.2, 14.2, 6.2, 17.4, 1.8], [-0.8, 11.4, -1.4, 15, -2.3, 18.6, 1.6], [0.9, 11.4, 1.2, 15, 1.9, 18.4, 1.6]].map(([a, b, c, d, e, g, w]) => limb([a, b], [c, d], [e, g], w, 0.4)),
    ...[[-6.2, 12.3, -7.8, 13.6, -8.6, 15.4], [6, 12.6, 7.4, 14.2, 8.4, 16], [-5, 14.8, -4.7, 16.6, -4.8, 18], [4.7, 15, 4.4, 16.8, 4.4, 18.6]].map(([a, b, c, d, e, g]) => limb([a, b], [c, d], [e, g], 0.7, 0.25)),
    ...[[-10.2, 13.9, 1.5], [10, 14.3, 1.5], [-8.9, 16, 1.4], [8.7, 16.6, 1.4], [-6.9, 17.6, 1.4], [6.5, 18, 1.4], [-4.8, 18.6, 1.3], [4.4, 19, 1.2], [-2.4, 19.2, 1.4], [1.9, 19.1, 1.4], [0, 18.4, 1]].map(([a, b, w]) => clump(r, a, b, w, w * 0.56, 8)), ...[[-2.4, 1, 9], [0, 1.4, 10.6], [2.3, 1, 8.6]].map(([a, b, c]) => line([[a, b], [a * 0.92, c]], 0.17, 'k'))] }; })(),
  // 25 m tall, trunk 0.35 m, fronds 5 m long
  'coconut-palm': { m: y(0, 1), shapes: [trunk([[0, 0.95], [0.7, 0.5], [6, 0.42], [22.4, 0.34]], (h) => -3.4 * (1 - h / 22.4) ** 1.8), ...range(12).map((i) => { const h = 1.6 + i * 1.7; const c = -3.4 * (1 - h / 22.4) ** 1.8; return line([[c - 0.3, h], [c + 0.3, h + 0.05]], 0.1, 'k'); }),
    ...[[-172, 4.6, 2.6], [-150, 5, 1.7], [-128, 4.8, 0.8], [-104, 4, 0.2], [-78, 3.9, 0.2], [-54, 4.7, 0.8], [-31, 5, 1.7], [-9, 4.7, 2.6], [12, 4, 2.4], [166, 4, 2.4]].map(([a, q, drop]) => { const t = (a * Math.PI) / 180; const [c, s] = [Math.cos(t), -Math.sin(t)]; const [ex, ey] = [q * c * 0.98, 22.4 + q * s * 0.62 - drop]; const [mx, my] = [q * c * 0.52, 22.4 + q * s * 0.84 + 0.7]; return p(`M0 -22.3Q${n2(mx)} ${n2(-my - 0.55)} ${n2(ex)} ${n2(-ey)}Q${n2(mx * 1.04)} ${n2(-my + 1.15)} 0 -22z`); }), ...[[-0.34, 21.8], [0.34, 21.8], [0, 21.5]].map(([a, b]) => p(`M${a - 0.24} ${-b}a0.24 0.29 0 1 0 0.48 0a0.24 0.29 0 1 0 -0.48 0z`))] },
  // 50 m tall, trunk 0.4 m
  'wax-palm': { m: y(0, 1), shapes: [trunk([[0, 0.72], [0.8, 0.5], [47, 0.42]]), ...range(15).map((i) => line([[-0.3, 2.4 + i * 3], [0.3, 2.4 + i * 3]], 0.13, 'k')),
    ...[[-176, 4.5, 2.4], [-154, 4.9, 1.6], [-130, 4.6, 0.8], [-106, 3.6, 0.2], [-76, 3.6, 0.2], [-50, 4.6, 0.8], [-27, 4.9, 1.6], [-5, 4.5, 2.4], [18, 3.6, 2.4], [162, 3.6, 2.4]].map(([a, q, drop]) => { const t = (a * Math.PI) / 180; const [c, s] = [Math.cos(t), -Math.sin(t)]; const [ex, ey] = [q * c, 47 + q * s * 0.62 - drop]; const [mx, my] = [q * c * 0.52, 47 + q * s * 0.84 + 0.7]; return p(`M0 -46.9Q${n2(mx)} ${n2(-my - 0.55)} ${n2(ex)} ${n2(-ey)}Q${n2(mx * 1.04)} ${n2(-my + 1.2)} 0 -46.5z`); })] },
  // A clump 30 m tall, stems 0.3 m thick
  bamboo: { m: y(0, 1), shapes: [[-1.5, -5.6, 27.4], [-0.8, -2.6, 29.6], [-0.1, 0.5, 30], [0.6, 3.2, 29], [1.3, 6, 26.6]].flatMap(([a, tip, h], j) => { const at = (t) => { const u = 1 - t; const cx = a + (tip - a) * 0.12; return [u * u * a + 2 * u * t * cx + t * t * tip, 2 * u * t * h * 0.62 + t * t * h]; }; return [limb([a, 0], [a + (tip - a) * 0.12, h * 0.62], [tip, h], 0.34, 0.08), ...range(17).map((i) => { const [q, v] = at((i + 1) / 19); return line([[q - 0.24, v], [q + 0.24, v]], 0.09, 'k'); }), ...range(9).flatMap((i) => { const t = 0.42 + i * 0.064; const [q, v] = at(t); const s = (i + j) % 2 ? 1 : -1; const w = 1.5 - i * 0.07; return [p(`M${n2(q)} ${n2(-v)}Q${n2(q + s * w * 0.5)} ${n2(-v - 0.5)} ${n2(q + s * w)} ${n2(-v + 0.5)}Q${n2(q + s * w * 0.5)} ${n2(-v + 0.1)} ${n2(q)} ${n2(-v)}z`), p(`M${n2(q)} ${n2(-v)}Q${n2(q + s * w * 0.3)} ${n2(-v + 0.3)} ${n2(q + s * w * 0.6)} ${n2(-v + 1.25)}Q${n2(q + s * w * 0.14)} ${n2(-v + 0.6)} ${n2(q)} ${n2(-v)}z`)]; })]; }) },
  // 12 m tall with a flat crown 17 m wide
  'umbrella-thorn': (() => { const r = dice(13); return { m: y(0, 1), shapes: [area([[-0.75, 0], [-0.4, 0.6], [-0.32, 3], [0.32, 3], [0.4, 0.6], [0.8, 0]]), ...[[-6.4, 9.4], [-3.6, 9.8], [-1, 10], [1.8, 10], [4.4, 9.7], [6.8, 9.2]].map(([a, b]) => limb([a * 0.04, 2.6], [a * 0.22, 6], [a, b], 0.44, 0.14)), ...[[-7, 10, 2.1, 0.9], [-4.4, 10.7, 2.5, 1.1], [-1.4, 11, 2.7, 1.1], [1.6, 11, 2.7, 1.1], [4.6, 10.6, 2.5, 1.1], [7, 9.9, 2, 0.9], [-5.8, 10.2, 2, 0.8], [5.8, 10.1, 2, 0.8], [0, 10.4, 3, 0.8]].map(([a, b, w, h]) => clump(r, a, b, w, h, 13))] }; })(),
  // One tree with thousands of prop roots: 155 m across, 24.5 m high
  banyan: (() => { const r = dice(29); const top = (a) => 24.5 - 9 * Math.abs(a / 77.5) ** 2.4; return { m: x(0, 1), shapes: [...range(23).map((i) => { const a = -70.5 + i * 6.41; const h = top(a) * 0.86; return clump(r, a, h - 3.4, 7, 4.6 + 1.5 * r(), 13); }), ...range(15).map((i) => { const a = -62 + i * 8.86; return clump(r, a, top(a) - 9.5, 8.4, 4.4, 13); }),
    ...range(62).map((i) => { const a = -71 + i * 2.33 + (r() - 0.5) * 1.6; const w = 0.5 + r() * 0.9; return trunk([[0, w * 1.5], [1, w], [top(a) - 8, w * 0.8]], () => a); }), trunk([[0, 6], [1.5, 3.6], [12, 3]])] }; })(),
  // Lepidodendron: 40 m, trunk 1.6 m, forking only at the top
  'scale-tree': (() => { const out = []; const fork = ([a, b], ang, len, w, n) => { const e = [a + len * Math.sin(ang), b + len * Math.cos(ang)]; out.push(limb([a, b], [(a + e[0]) / 2, (b + e[1]) / 2 + len * 0.04], e, w, w * 0.8)); if (n) { fork(e, ang * 0.7 - 0.36, len * 0.72, w * 0.76, n - 1); fork(e, ang * 0.7 + 0.36, len * 0.72, w * 0.76, n - 1); } else for (const t of [-0.9, -0.5, -0.1, 0.3, 0.7]) out.push(line([e, [e[0] + 1.25 * Math.sin(ang + t), e[1] + 1.25 * Math.cos(ang + t)]], 0.16)); }; fork([0, 29.6], 0, 3, 0.95, 3);
    return { m: y(0, 1), shapes: [trunk([[0, 3], [0.7, 1.9], [4, 1.45], [30, 0.95]]), ...[[-3.4, -1], [3.6, 1]].map(([a, s]) => p(`M${s * 0.6} -1.2Q${s * 1.6} -0.5 ${a} 0H0z`)), ...range(12).flatMap((i) => [line([[-0.8, 2.4 + i * 2.2], [0.8, 3.8 + i * 2.2]], 0.13, 'k'), line([[0.8, 2.4 + i * 2.2], [-0.8, 3.8 + i * 2.2]], 0.13, 'k')]), ...out] }; })(),
};
