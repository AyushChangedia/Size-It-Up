// Bridges from their published spans, tower heights and clearances, in metres, seen from the side.
// Only the thickness of decks, cables and hangers is raised to a width that can still be seen.
import { p, pk, range } from './pen.mjs';

const x = (a, b) => ['x', a, b];
const y = (a, b) => ['y', a, b];
const d = (pts, close) => `M${pts.map(([a, b]) => `${+a.toFixed(3)} ${+(-b).toFixed(3)}`).join('L')}${close ? 'z' : ''}`;
/** Filled polygon, drawn line and cut line through [x, height] points. */
const area = (pts, o) => p(d(pts, true), o);
const line = (pts, w, alpha) => p(d(pts), { stroke: w, ...(alpha ? { alpha } : {}) });
const cut = (pts, w) => pk(d(pts), w);
const box = (a, b, w, h, o) => area([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], o);
const curve = (fn, a, b, n = 40) => range(n + 1).map((i) => { const q = a + ((b - a) * i) / n; return [q, fn(q)]; });
/** The land on both sides of a gorge, drawn faintly behind the bridge. */
const land = (pts, floor = 0) => area([[pts[0][0], floor], ...pts, [pts.at(-1)[0], floor]], { alpha: 0.26 });
/** Height of the land at x. */
const ground = (pts) => (q) => { const i = pts.findIndex(([a]) => a >= q); if (i < 1) return pts[i < 0 ? pts.length - 1 : 0][1]; const [[a, b], [c, e]] = [pts[i - 1], pts[i]]; return b + ((e - b) * (q - a)) / (c - a); };
/** Crossed bracing between two edges given as functions of x. */
const bracing = (xs, lo, hi, w, alpha) => xs.slice(1).flatMap((b, i) => { const a = xs[i]; return [line([[a, lo(a)], [b, hi(b)]], w, alpha), line([[a, hi(a)], [b, lo(b)]], w, alpha)]; });
/** Quadratic curve through two ends: as a drawn line, and as height at x. The parabola of a cable or an arch. */
const bend = (a, c, b) => {
  const at = (q) => { let [lo, hi] = [0, 1]; for (let i = 0; i < 30; i++) { const t = (lo + hi) / 2; const v = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0]; if ((v < q) === (b[0] > a[0])) lo = t; else hi = t; } return (1 - lo) ** 2 * a[1] + 2 * lo * (1 - lo) * c[1] + lo * lo * b[1]; };
  return { at, draw: (w) => p(`M${a[0]} ${-a[1]}Q${c[0]} ${-c[1]} ${b[0]} ${-b[1]}`, { stroke: w }) };
};
const steps = (a, b, n) => range(n + 1).map((i) => a + ((b - a) * i) / n);

/** Suspension bridge: `top` of the towers and `clear` under the deck are heights above the water. */
const suspension = ({ len, span, side, top, clear, thick = 8, at = (len - span) / 2, tower, feet = [0, 0], tops = [top, top], gap = 50, profile, block = 0.016, ends = [at - side, at + span + side] }) => {
  const u = len / 1000;
  const q = Math.max(thick, 4.2 * u);
  const deck = clear + q;
  const low = deck + 2.4 * u;
  const wide = tower ?? Math.max(span * 0.012, 5.6 * u);
  const foot = profile ? ground(profile) : () => 0;
  const out = profile ? [land(profile)] : [];
  out.push(box(0, clear, len, q));
  const [h0, h1] = tops.map((h) => h - 1.2 * u);
  const cable = bend([at, h0], [at + span / 2, 2 * low - (h0 + h1) / 2], [at + span, h1]);
  const main = cable.at;
  out.push(cable.draw(2.3 * u));
  const n = Math.round(span / Math.max(24, 15 * u));
  for (const v of steps(at, at + span, n).slice(1, -1)) if (main(v) > low + u) out.push(line([[v, main(v)], [v, clear + q / 2]], 0.9 * u, 0.75));
  [[at, ends[0], tops[0], feet[0]], [at + span, ends[1], tops[1], feet[1]]].forEach(([t, end, high, base]) => {
    const stay = bend([t, high - 1.2 * u], [t + (end - t) * 0.54, deck + (high - deck) * 0.3], [end, deck]);
    const back = stay.at;
    out.push(stay.draw(2.3 * u));
    const m = Math.round(Math.abs(t - end) / Math.max(24, 15 * u));
    if (side) for (const v of steps(t, end, m).slice(1, -1)) if (back(v) > deck + 4 * u) out.push(line([[v, back(v)], [v, clear + q / 2]], 0.9 * u, 0.75));
    out.push(box(t - wide / 2, base, wide, high - base));
    if (block) out.push(box(end - (block * len) / 2, foot(end), block * len, deck - foot(end)));
    const dir = Math.sign(end - t);
    const from = side ? end : t;
    for (let v = from + dir * gap; v > 2 * u && v < len - 2 * u; v += dir * gap) if (clear - foot(v) > u) out.push(box(v - 1.4 * u, foot(v), 2.8 * u, clear - foot(v)));
  });
  return out;
};

/** Pylon with a fan of stays on both sides. */
const pylon = ({ at, top, base = 0, deck, reach, n = 7, w, u, low = 0.4 }) => [
  box(at - w / 2, base, w, top - base),
  ...range(n).flatMap((i) => [-1, 1].map((s) => line([[at, deck + (top - deck) * (low + ((0.97 - low) * (i + 1)) / n)], [at + (s * reach * (i + 1)) / n, deck]], 1.3 * u, 0.8))),
];
const piers = (xs, w, top, foot = () => 0) => xs.map((v) => box(v - w / 2, foot(v), w, top - foot(v)));

/** A row of arches cut out of a wall between two heights. */
const arcade = (a, b, n, lo, hi, pier, rise = 0.5) => range(n).map((i) => { const w = (b - a) / n; const l = a + i * w + (w * pier) / 2; const r = a + (i + 1) * w - (w * pier) / 2; const h = Math.min((r - l) * rise, hi - lo); return p(`M${l} ${-lo + 0.2}V${-(hi - h)}A${(r - l) / 2} ${h} 0 0 1 ${r} ${-(hi - h)}V${-lo + 0.2}z`, { kind: 'c' }); });

const millau = () => {
  const len = 2460; const u = 2.46; const deck = 249.2;
  const foot = [94.5, 244.96, 221.05, 144.21, 136.42, 111.94, 77.56];
  const at = foot.map((_, i) => 204 + 342 * i);
  const profile = [[0, 247], [90, 205], [204, 150], [330, 60], [470, 6], [546, 0], [640, 0], [760, 4], [888, 24], [1060, 74], [1230, 101], [1572, 109], [1914, 133], [2256, 168], [2380, 214], [2460, 247]];
  return { ms: { total: y(0, 1) }, shapes: [land(profile), box(0, deck - 10, len, 10), ...at.flatMap((v, i) => [area([[v - 9, deck - 4.2 - foot[i]], [v + 9, deck - 4.2 - foot[i]], [v + 6, deck - 6], [v - 6, deck - 6]]), ...pylon({ at: v, top: deck + 87.2, base: deck - 4, deck, reach: 158, n: 6, w: 6.4, u, low: 0.36 })])] };
};

const forth = () => {
  const len = 2467; const u = 2.467; const rail = 46; const top = 110;
  const start = 560; // southern approach
  const legs = []; let v = start + 207;
  for (const w of [44, 79, 44]) { legs.push([v, v + w]); v += w + 521; }
  const out = [box(0, rail, len, 10)];
  for (const [a, b] of legs) {
    for (const [from, to] of [[a, a - 207], [b, b + 207]]) {
      const t = (q) => Math.abs((q - from) / (to - from));
      const hi = (q) => top - 5 - (top - 5 - (rail + 13)) * t(q); // straight upper chord
      const lo = (q) => 7 + (rail - 7) * (1 - (1 - t(q)) ** 1.9); // curved lower tube
      out.push(line(curve(hi, from, to, 4), 3 * u), line(curve(lo, from, to, 18), 4.6 * u));
      const xs = [0, 0.27, 0.5, 0.69, 0.85, 1].map((f) => from + (to - from) * f);
      out.push(...bracing(xs, lo, hi, 1.9 * u));
    }
    out.push(line([[a, 6.8], [a + 5, top - 6.8]], 5.4 * u), line([[b, 6.8], [b - 5, top - 6.8]], 5.4 * u), line([[a + 5, top - 3.8], [b - 5, top - 3.8]], 3 * u), line([[a, 8], [b, 8]], 3 * u), ...bracing([a + 2, b - 2], () => 10, () => top - 6, 2 * u));
    out.push(box(a - 9, 0, 18, 7), box(b - 9, 0, 18, 7));
  }
  for (const [a, b] of [[legs[0][1] + 207, legs[1][0] - 207], [legs[1][1] + 207, legs[2][0] - 207]]) out.push(line(curve((q) => rail + 13 + 9 * Math.sin((Math.PI * (q - a)) / (b - a)), a, b, 12), 2.4 * u), ...bracing(steps(a, b, 5), () => rail + 6, (q) => rail + 13 + 9 * Math.sin((Math.PI * (q - a)) / (b - a)), 1.4 * u));
  out.push(...piers(steps(5, start - 14, 11), 9, rail), box(start - 14, 0, 18, 62), box(legs[2][1] + 207 - 6, 0, 18, 62), ...piers(steps(legs[2][1] + 260, len - 5, 5), 9, rail));
  return { m: x(0, 1), shapes: out };
};

const howrah = () => {
  const len = 705; const u = 0.705; const deck = 10; const top = 82;
  const [a, b] = [124, 124 + 457]; const [e0, e1] = [a - 99, b + 99]; const mid = (a + b) / 2;
  const hi = (q) => { const s = q > mid ? 2 * mid - q : q; if (s < a) return 17 + (top - 17) * ((s - e0) / 99) ** 1.25; const t = (s - a) / 143; if (t < 1) return top - (top - 27) * (1 - (1 - t) ** 1.7); return 27 + 9 * Math.sin(((s - a - 143) / 172) * Math.PI); };
  const lo = () => deck + 2.4;
  const xs = [...steps(e0, a, 5), ...steps(a, a + 143, 7).slice(1), ...steps(a + 143, b - 143, 8).slice(1), ...steps(b - 143, b, 7).slice(1), ...steps(b, e1, 5).slice(1)];
  return { ms: { span: x(a / len, b / len) }, shapes: [box(0, deck, len, 4.2), line(xs.map((q) => [q, hi(q)]), 3.4 * u), ...xs.slice(1, -1).map((q) => line([[q, lo(q)], [q, hi(q)]], 1.7 * u)), ...xs.slice(1).map((q, i) => (i % 2 === (q > mid ? 1 : 0) ? line([[xs[i], lo()], [q, hi(q)]], 1.7 * u) : line([[xs[i], hi(xs[i])], [q, lo()]], 1.7 * u))),
    ...[a, b].flatMap((q) => [box(q - 3, 0, 6, top + 1), box(q - 9, 0, 18, 8)]), ...[e0, e1].map((q) => box(q - 4, 0, 8, 17)), box(0, 0, 5, deck), box(len - 5, 0, 5, deck)] };
};

const sydney = () => {
  const len = 1149; const u = 1.149; const deck = 55; const [a, b] = [323, 826]; const mid = (a + b) / 2;
  const [low, high] = [bend([a, 9], [mid, 223], [b, 9]), bend([a, 66], [mid, 198.8], [b, 66])];
  const [lo, hi] = [low.at, high.at];
  const xs = steps(a, b, 28);
  return { ms: { span: x(a / len, b / len) }, shapes: [box(0, deck - 3, len, 6.4), low.draw(3.6 * u), high.draw(3.2 * u), ...xs.map((q) => line([[q, lo(q)], [q, hi(q)]], 1.3 * u)), ...xs.slice(1).map((q, i) => (q <= mid ? line([[xs[i], hi(xs[i])], [q, lo(q)]], 1.1 * u) : line([[xs[i], lo(xs[i])], [q, hi(q)]], 1.1 * u))),
    ...xs.filter((q) => lo(q) > deck + 6).map((q) => line([[q, lo(q)], [q, deck]], 1.1 * u, 0.8)), ...xs.filter((q) => lo(q) < deck - 6).map((q) => line([[q, lo(q)], [q, deck]], 1.3 * u)),
    ...[[a - 26, 1], [b + 8, -1]].flatMap(([q]) => [box(q, 0, 18, 86), box(q - 1.6, 80, 21.2, 9), cut([[q + 9, 12], [q + 9, 48]], 2.4), box(q - 5, 0, 28, 12)]),
    ...[62, 114, 166, 218, 270].flatMap((q) => [box(q - 3, 0, 6, deck), box(len - q - 3, 0, 6, deck)]), box(0, 0, 10, deck), box(len - 10, 0, 10, deck)] };
};

const chenab = () => {
  const len = 1315; const u = 1.315; const deck = 359; const [a, b] = [690, 1157]; const mid = (a + b) / 2;
  const profile = [[0, 354], [180, 338], [430, 312], [600, 274], [690, 229], [770, 138], [850, 34], [895, 0], [945, 0], [985, 26], [1070, 140], [1157, 229], [1225, 296], [1315, 354]];
  const foot = ground(profile);
  const [low, high] = [bend([a, 229], [mid, 431], [b, 229]), bend([a, 249], [mid, 439], [b, 249])];
  const [lo, hi] = [low.at, high.at];
  const xs = steps(a, b, 22);
  return { ms: { height: y(0, 1) }, shapes: [land(profile), box(0, deck - 7, len, 7), low.draw(3.4 * u), high.draw(3.4 * u), ...xs.slice(1).map((q, i) => line(i % 2 ? [[xs[i], lo(xs[i])], [q, hi(q)]] : [[xs[i], hi(xs[i])], [q, lo(q)]], 1.6 * u)),
    ...xs.filter((_, i) => i % 2 === 0 && i > 0 && i < 22).filter((q) => hi(q) < deck - 9).map((q) => box(q - 1.8, hi(q), 3.6, deck - hi(q) - 3)), ...piers(steps(40, 640, 12), 5, deck - 3, foot), ...piers([a, b], 9, deck - 3, foot), ...piers([1210, 1262], 5, deck - 3, foot)] };
};

const huajiang = () => {
  const len = 2890; const deck = 625; const top = 775;
  const profile = [[0, 606], [300, 588], [560, 560], [735, 513], [880, 448], [1040, 330], [1200, 178], [1330, 34], [1400, 0], [1490, 0], [1570, 40], [1720, 214], [1880, 372], [2030, 492], [2155, 566], [2420, 590], [2890, 608]];
  return { ms: { deck: y(1 - deck / top, 1) }, shapes: suspension({ len, span: 1420, side: 0, top, clear: deck - 11, thick: 11, tower: 22, feet: [513, 566], profile, block: 0.012, ends: [360, 2530], gap: 110 }) };
};

const zhangjiajie = () => {
  const len = 430; const deck = 300; const u = 0.43;
  const profile = [[0, 300], [17, 300], [22, 286], [27, 262], [24, 230], [32, 190], [30, 150], [44, 104], [58, 62], [96, 26], [150, 6], [200, 0], [262, 0], [318, 12], [356, 40], [372, 84], [386, 128], [383, 172], [396, 214], [394, 252], [404, 282], [410, 300], [430, 300]];
  const main = bend([18, deck + 35], [215, deck - 30], [412, deck + 35]); const cable = main.at;
  return { m: x(0, 1), shapes: [land(profile), box(0, deck - 1.4, len, 2.8), main.draw(2.1 * u), ...steps(18, 412, 34).slice(1, -1).filter((q) => cable(q) > deck + 4).map((q) => line([[q, cable(q)], [q, deck]], 0.8 * u, 0.75)), line([[18, deck + 35], [1.2, deck + 3]], 1.8 * u), line([[412, deck + 35], [428.8, deck + 3]], 1.8 * u), box(15.8, deck - 2, 4.4, 38), box(409.8, deck - 2, 4.4, 38)] };
};

const oresund = () => {
  const len = 7845; const u = 7.845; const [a, b] = [3315, 3805];
  const clear = (q) => 57 - 40 * Math.max(0, (3014 - q) / 3014, (q - 4106) / 3739) ** 1.2;
  const road = curve(clear, 0, len, 40);
  return { m: x(0, 1), shapes: [area([...road, ...[...road].reverse().map(([q, h]) => [q, h + 5.6 * u])]), ...[a, b].flatMap((q) => pylon({ at: q, top: 204, deck: 57 + 5 * u, reach: 236, n: 5, w: 5 * u, u: u * 1.2, low: 0.4 })), ...steps(140, 2874, 20).concat(steps(4246, 7705, 25)).map((q) => box(q - 1.5 * u, 0, 3 * u, clear(q) + 2)), ...[3014, 3155, 3965, 4106].map((q) => box(q - 1.6 * u, 0, 3.2 * u, 58))] };
};

const seaLink = () => {
  const len = 5600; const u = 5.6; const clear = 20;
  return { m: x(0, 1), shapes: [box(0, clear, len, 5.6 * u), ...pylon({ at: 3700, top: 127, deck: clear + 5 * u, reach: 236, n: 6, w: 5.4 * u, u: u * 1.2, low: 0.4 }), ...[1405, 1555].flatMap((q) => pylon({ at: q, top: 57, deck: clear + 4 * u, reach: 70, n: 2, w: 3.2 * u, u, low: 0.5 })), ...steps(50, 5550, 66).filter((q) => Math.abs(q - 3700) > 230).map((q) => box(q - 1.1 * u, 0, 2.2 * u, clear + 2))] };
};

/** Three tiers of 6, 11 and 35 arches, 48.8 m high. */
const pontDuGard = () => {
  const [w1, w2, w3] = [[52, 194], [22, 264], [0, 275]];
  const profile = [[0, 41.6], [10, 40], [24, 30], [36, 22.4], [52, 15], [58, 6], [70, 1.6], [92, 0], [150, 0], [176, 2], [190, 9], [206, 18], [238, 24], [256, 32], [275, 41.6]];
  const tier = ([a, b], lo, h) => box(a, lo, b - a, h);
  return { ms: { height: y(0, 1) }, shapes: [land(profile), tier(w1, 0, 21.9), tier(w2, 21.9, 19.5), tier(w3, 41.4, 7.4), ...arcade(...w1, 6, 0, 19, 0.24), ...arcade(...w2, 11, 21.9, 38.6, 0.22), ...arcade(...w3, 35, 41.4, 47, 0.36), ...[21.9, 41.4].map((h) => cut([[h > 30 ? 0 : 22, h], [h > 30 ? 275 : 264, h]], 0.6))] };
};

const charles = () => {
  const len = 516; const top = 13;
  const gate = (a, w, h, roof) => [box(a, 0, w, h), area([[a - 0.6, h], [a + w + 0.6, h], [a + w * 0.72, h + roof * 0.72], [a + w * 0.28, h + roof * 0.72]]), area([[a + w * 0.4, h + roof * 0.6], [a + w * 0.6, h + roof * 0.6], [a + w / 2, h + roof]]), p(`M${a + w * 0.28} ${-top}V${-(top + 6)}Q${a + w * 0.28} ${-(top + 9.5)} ${a + w / 2} ${-(top + 11)}Q${a + w * 0.72} ${-(top + 9.5)} ${a + w * 0.72} ${-(top + 6)}V${-top}z`, { kind: 'c' }), ...[0.32, 0.6].map((f) => p(`M${a + w * f} ${-(h - 7)}h${w * 0.1}v-3.4h${-w * 0.1}z`, { kind: 'c' })), cut([[a, h - 1], [a + w, h - 1]], 0.7)];
  return { m: x(0, 1), shapes: [box(0, 0, len, top), ...arcade(30, 497, 16, 0, 9.6, 0.3), ...range(15).flatMap((i) => { const q = 36 + i * 31.6; return [box(q - 1.6, top - 0.4, 3.2, 1.8), p(`M${q - 1.3} ${-(top + 1)}Q${q - 1.6} ${-(top + 3.6)} ${q - 0.5} ${-(top + 4.4)}A0.9 0.9 0 1 1 ${q + 0.5} ${-(top + 4.4)}Q${q + 1.6} ${-(top + 3.6)} ${q + 1.3} ${-(top + 1)}z`)]; }), ...gate(499, 13, 31, 16), ...gate(6, 9.5, 30, 13), ...gate(20, 7.5, 21, 8)] };
};

/** Coalbrookdale: five cast iron ribs between stone abutments. */
const ironBridge = () => {
  const [a, b] = [14.7, 45.3]; const mid = 30; const r = 15.3;
  const half = (q, base) => `M${mid - q} ${-base}V${-(base + 0.01)}A${q} ${q} 0 0 1 ${mid + q} ${-(base + 0.01)}V${-base}`;
  const road = (q) => 17.6 + 1.5 * (1 - ((q - mid) / 30) ** 2);
  return { ms: { span: x(a / 60, b / 60) }, shapes: [area([...curve(road, 0, 60, 24), ...curve((q) => road(q) + 0.95, 60, 0, 24)]), ...curve((q) => road(q) + 2.1, 0.2, 59.8, 60).map(([q, h]) => line([[q, h], [q, h - 1.3]], 0.2)), line(curve((q) => road(q) + 2.1, 0.13, 59.87, 24), 0.26),
    area([[0, 0], [6, 0], [6, 9], [10, 9], [10, 0], [a, 0], [a, 17.9], [0, 17.9]]), area([[60, 0], [54, 0], [54, 9], [50, 9], [50, 0], [b, 0], [b, 17.9], [60, 17.9]]), p(`M6 0V-8A2 2 0 0 1 10 -8V0z`, { kind: 'c' }), p(`M50 0V-8A2 2 0 0 1 54 -8V0z`, { kind: 'c' }),
    ...[15.0, 13.5, 12].map((q, i) => p(half(q, 1.4), { stroke: i ? 0.42 : 0.6 })), ...range(17).map((i) => { const t = Math.PI * (0.05 + (i * 0.9) / 16); return line([[mid - 12 * Math.cos(t), 1.4 + 12 * Math.sin(t)], [mid - 15 * Math.cos(t), 1.4 + 15 * Math.sin(t)]], 0.22); }),
    ...[-1, 1].flatMap((s) => [line([[mid + s * 14.7, 1], [mid + s * 14.7, 18]], 0.55), line([[mid + s * 12.6, 10], [mid + s * 12.6, 18.3]], 0.42), p(`M${mid + s * 13.7 - 1} -14.9a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z`, { stroke: 0.3 }), line([[mid + s * 9.6, 13.4], [mid + s * 9.6, 18.6]], 0.3), line([[mid + s * 6, 15.2], [mid + s * 6, 18.8]], 0.3)]),
    ...[-1, 1].map((s) => box(s < 0 ? a - 1 : b - 3.6, 0, 4.6, 1.7)), ...[4, 8, 12].flatMap((h) => [cut([[0, h], [5.8, h]], 0.16), cut([[10.2, h], [a, h]], 0.16), cut([[b, h], [49.8, h]], 0.16), cut([[54.2, h], [60, h]], 0.16)])] };
};

const rialto = () => {
  const mid = 24; const walk = (q) => 9.7 - 6.3 * Math.abs((q - mid) / 24) ** 1.15; // the stairs
  const shop = (i, s) => { const q = mid + s * (3.4 + i * 3); const h = walk(q) ; return [area([[q - 1.5, h - 1], [q + 1.5, h - 1], [q + 1.5, h + 4.3 - (s > 0 ? 0.35 : -0.35)], [q - 1.5, h + 4.3 + (s > 0 ? 0.35 : -0.35)]]), p(`M${q - 0.9} ${-(h + 0.5)}V${-(h + 2.3)}A0.9 0.9 0 0 1 ${q + 0.9} ${-(h + 2.3)}V${-(h + 0.5)}z`, { kind: 'c' })]; };
  return { m: x(0, 1), shapes: [area([[0, 0], [9.6, 0], ...curve((q) => 7.32 * Math.sqrt(Math.max(0, 1 - ((q - mid) / 14.4) ** 2)) ** 1.15, 9.6, 38.4, 36), [48, 0], ...curve(walk, 48, 0, 24)]), line(curve((q) => walk(q) + 0.9, 0.16, 47.84, 24), 0.32), ...steps(0.6, 47.4, 60).map((q) => line([[q, walk(q)], [q, walk(q) + 0.9]], 0.16)),
    ...range(6).flatMap((i) => [...shop(i, -1), ...shop(i, 1)]), ...[-1, 1].map((s) => area([[mid + s * 1.9, walk(mid) + 4.1], [mid + s * 20.6, walk(mid + s * 18.4) + 3.1], [mid + s * 20.4, walk(mid + s * 18.4) + 4], [mid + s * 1.9, walk(mid) + 5.6]])),
    box(mid - 2.4, 9, 4.8, 5.6), area([[mid - 3, 14.4], [mid + 3, 14.4], [mid, 16.6]]), p(`M${mid - 1.5} -9.8V-12.6A1.5 1.5 0 0 1 ${mid + 1.5} -12.6V-9.8z`, { kind: 'c' }), cut(curve((q) => 7.32 * Math.sqrt(Math.max(0, 1 - ((q - mid) / 14.4) ** 2)) ** 1.15 + 1.1, 9.4, 38.6, 24), 0.22), ...[4, 44].map((q) => box(q - 0.6, 0, 1.2, 4.6))] };
};

/** 244 m between the abutments, towers 65 m, high walkways 44 m above high water. */
const towerBridge = () => {
  const mid = 122; const road = (q) => 9 - 3.4 * Math.max(0, (Math.abs(q - mid) - 30) / 92);
  const spire = (a, w, base, h) => area([[a - w / 2, base], [a + w / 2, base], [a, base + h]]);
  const tower = (s) => { const q = mid + s * 40.5; return [box(q - 13, 0, 26, 5), area([[q - 12, 5], [q + 12, 5], [q + 10.6, 8], [q - 10.6, 8]]), box(q - 8.6, 5, 17.2, 41), ...[-1, 1].flatMap((t) => [box(q + t * 8.4 - 2, 5, 4, 45), spire(q + t * 8.4, 4.6, 50, 9.4)]), area([[q - 6.4, 46], [q + 6.4, 46], [q + 2.2, 58], [q - 2.2, 58]]), spire(q, 4.4, 57.6, 7.4), spire(q - 3.6, 3, 46, 7.4), spire(q + 3.6, 3, 46, 7.4),
    p(`M${q - 4.4} ${-9}V${-16}A4.4 5 0 0 1 ${q + 4.4} ${-16}V${-9}z`, { kind: 'c' }), ...[25, 33, 40].flatMap((h) => [-3.4, 0, 3.4].map((t) => p(`M${q + t - 0.9} ${-h}v-3.4a0.9 0.9 0 0 1 1.8 0v3.4z`, { kind: 'c' }))), ...[23, 31.4, 38.6, 45.6].map((h) => cut([[q - 10.4, h], [q + 10.4, h]], 0.5))]; };
  const end = (s) => { const q = mid + s * 113.5; return [box(q - 5, 0, 10, 22), ...[-1, 1].map((t) => spire(q + t * 3.7, 2.8, 22, 6)), area([[q - 3, 22], [q + 3, 22], [q + 1, 27], [q - 1, 27]]), p(`M${q - 2.6} ${-7}V${-12}A2.6 3 0 0 1 ${q + 2.6} ${-12}V${-7}z`, { kind: 'c' }), cut([[q - 5, 20.4], [q + 5, 20.4]], 0.5)]; };
  const chain = (s) => { const q = (t) => mid + s * (50 + 59 * t); const hi = (t) => 41 - 33 * Math.sin(Math.min(1, t * 1.42) * (Math.PI / 2)) ** 0.9 + (t > 0.7 ? 11 * ((t - 0.7) / 0.3) ** 1.5 : 0); const top = steps(0, 1, 20).map((t) => [q(t), hi(t) + 1.4]); const low = steps(0, 1, 20).map((t) => [q(t), hi(t) - 1.8 - 2.2 * Math.sin(Math.PI * t)]); return [line(top, 1), line(low, 1), ...range(20).map((i) => line(i % 2 ? [top[i], low[i + 1]] : [low[i], top[i + 1]], 0.42)), ...steps(0.06, 0.94, 15).map((t) => line([[q(t), hi(t) - 2], [q(t), road(q(t))]], 0.36, 0.85))]; };
  return { m: x(0, 1), shapes: [area([...curve(road, 0, 91.5, 10), ...curve((q) => road(q) - 2.4, 91.5, 0, 10)]), area([...curve(road, 152.5, 244, 10), ...curve((q) => road(q) - 2.4, 244, 152.5, 10)]), area([...curve(() => 9, 91, 153, 6), ...curve((q) => 7.4 - 4.6 * (Math.abs(q - mid) / 31) ** 1.8, 153, 91, 18)]), cut([[mid, 9.6], [mid, 5]], 0.7),
    ...[41.6, 45.6].map((h) => line([[89, h], [155, h]], 1.1)), ...bracing(steps(90.5, 153.5, 14), () => 41.6, () => 45.6, 0.42), ...chain(-1), ...chain(1), ...tower(-1), ...tower(1), ...end(-1), ...end(1), ...[-1, 1].map((s) => box(s < 0 ? 0 : 239, 0, 5, 5.6))] };
};

/** Span of the rock ribbon 88.4 m, about 2 m thick at its thinnest. */
const landscapeArch = () => {
  const [a, b] = [13, 101.4];
  const pts = 'M0 0V-19Q4 -25 13 -27Q28 -30.4 45 -30.2Q62 -29.6 76 -26Q88 -22.4 96 -15.6Q102 -10.6 108 -8.4Q114 -6 116 0H101.4Q97 -7.4 90 -13.6Q80 -21.6 66 -25.8Q52 -28.6 42 -27.6Q30 -26 23 -19Q16 -11 13 0Z';
  return { ms: { span: x(a / 116, b / 116) }, shapes: [p(pts), pk('M4 -4Q3 -12 7 -18', 0.5), pk('M9 -3Q9 -11 12 -17Q15 -22 21 -24.6', 0.5), pk('M104 -3Q100 -9 94 -13.6', 0.5), pk('M110 -2.4Q107 -6 103 -8', 0.4)] };
};

/** 315 m across and 133 m high, over a stadium about 52 m high. */
const wembleyArch = () => {
  const mid = 157.5; const arc = (r, h, n = 40) => range(n + 1).map((i) => { const t = Math.PI * (1 - i / n); return [mid + r * Math.cos(t), 0.8 + (h - 0.8) * Math.sin(t) ** 0.86]; });
  const out = arc(157.5, 133); const inn = arc(150.2, 125.6);
  return { ms: { span: x(0, 1) }, shapes: [area([[16, 0], [299, 0], [302, 20], [290, 35], [262, 43], [212, 49], [157, 51.6], [103, 49], [53, 43], [25, 35], [13, 20]]), ...[12, 24, 34].map((h) => cut([[14 + (h > 30 ? 10 : 0), h], [301 - (h > 30 ? 10 : 0), h]], 1)), ...steps(26, 289, 22).map((q) => cut([[q, 0], [q, 12]], 1)), cut([[40, 38], [100, 44], [157, 46.4], [214, 44], [275, 38]], 1),
    area([...out, ...[...inn].reverse()], { kind: 'c' }), line(arc(156.7, 132.2), 1.6), line(arc(151, 126.4), 1.6), ...range(40).map((i) => line(i % 2 ? [out[i], inn[i + 1]] : [inn[i], out[i + 1]], 0.8)), ...[0.3, 0.38, 0.46, 0.54, 0.62, 0.7].map((f) => { const t = Math.PI * (1 - f); return line([[mid + 150 * Math.cos(t), 125 * Math.sin(t) ** 0.86], [mid + 100 * Math.cos(t), 47]], 0.6, 0.75); })] };
};

export const bridges = {
  'golden-gate': { m: x(0, 1), shapes: suspension({ len: 2737, span: 1280, side: 343, top: 227, clear: 67, gap: 38 }) },
  'brooklyn-bridge': { m: x(0, 1), shapes: suspension({ len: 1834, span: 486.3, side: 283.5, top: 84, clear: 37, thick: 5, tower: 18, gap: 24, block: 0.02 }) },
  'akashi-kaikyo': { ms: { span: x(960 / 3911, 2951 / 3911) }, shapes: suspension({ len: 3911, span: 1991, side: 928, top: 298, clear: 66, thick: 14 }) },
  canakkale: { ms: { span: x(770 / 3563, 2793 / 3563) }, shapes: suspension({ len: 3563, span: 2023, side: 741, top: 318, clear: 70 }) },
  'millau-viaduct': millau(), 'forth-bridge': forth(), 'howrah-bridge': howrah(), 'sydney-harbour': sydney(), 'chenab-bridge': chenab(), 'huajiang-bridge': huajiang(), 'zhangjiajie-bridge': zhangjiajie(), 'oresund-bridge': oresund(), 'sea-link': seaLink(),
  'pont-du-gard': pontDuGard(), 'charles-bridge': charles(), 'iron-bridge': ironBridge(), 'rialto-bridge': rialto(), 'tower-bridge': towerBridge(), 'landscape-arch': landscapeArch(), 'wembley-arch': wembleyArch(),
};
