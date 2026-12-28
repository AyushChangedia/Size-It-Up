/** What is to be seen on planets and moons: features at their real places, as far as spacecraft have mapped them. */
import { circle, ellipse, poly, seeded, smooth, type Pt } from './path';
import { place, spotOn, wisp } from './sky';
import type { Shape } from './types';

const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
const R = 500;
type At = (lon: number, lat: number) => Pt;
type Random = () => number;

/** A crater lit from the top left: its near wall lies in shadow, the far one catches the light. */
export const pit = (x: number, y: number, q: number, b = q): Shape[] => [inlay(ellipse(x, y, q, b), 'shade', 0.5), inlay(ellipse(x + q * 0.14, y + b * 0.14, q * 0.84, b * 0.84), 'tint', 0.3)];
export const craters = (id: string, n: number, big = 0.14): Shape[] => {
  const r = seeded(id);
  const out: Shape[] = [];
  const placed: [number, number, number][] = [];
  for (let t = 0; t < n * 14; t++) {
    const q = R * (0.022 + big * r() ** 2.6);
    const d = Math.sqrt(r()) * (R * 0.93 - q);
    const a = r() * Math.PI * 2;
    const [x, y] = [R + d * Math.cos(a), R + d * Math.sin(a)];
    if (placed.some(([px, py, pq]) => Math.hypot(px - x, py - y) < pq + q + 6)) continue;
    placed.push([x, y, q]);
    out.push(...pit(x, y, q));
    if (out.length >= n * 2) break;
  }
  return out;
};


/** A soft stain around a place, or a cap around a pole; half sizes in degrees. */
const stain = (at: At, lon: number, lat: number, a: number, b: number, tone: string, alpha: number): Shape => {
  if (Math.abs(lat) + b > 86) {
    const edge = ((Math.abs(lat) - b) * Math.PI) / 180;
    return ['g', R, lat > 0 ? 0 : 2 * R, R * Math.min(1, Math.cos(edge) * 1.12), [[0, alpha], [0.55, alpha * 0.7], [1, 0]], tone, R * (1 - Math.sin(edge)), true];
  }
  const c = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
  const [x0, x1] = [at(lon - a / c, lat)[0], at(lon + a / c, lat)[0]];
  const [y0, y1] = [at(lon, lat + b)[1], at(lon, lat - b)[1]];
  return ['g', (x0 + x1) / 2, (y0 + y1) / 2, Math.max(4, (x1 - x0) / 2), [[0, alpha], [0.55, alpha * 0.7], [1, 0]], tone, Math.max(4, (y1 - y0) / 2), true];
};
/** A region without a sharp border: the corners in degrees, filled with overlapping stains of about `size` degrees. */
const region = (at: At, r: Random, pts: Pt[], tone: string, alpha: number, size = 7): Shape[] => {
  const within = (x: number, y: number) => pts.reduce((q, [a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; return b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b) ? !q : q; }, false);
  const [xs, ys] = [pts.map((q) => q[0]), pts.map((q) => q[1])];
  const out: Shape[] = [];
  for (let y = Math.min(...ys); y <= Math.max(...ys); y += size * 0.62) for (let x = Math.min(...xs); x <= Math.max(...xs); x += (size * 0.8) / Math.max(0.3, Math.cos((y * Math.PI) / 180))) {
    const [a, b] = [x + (r() - 0.5) * size, y + (r() - 0.5) * size];
    if (within(a, b)) out.push(stain(at, a, b, size * (1 + 0.8 * r()), size * (0.8 + 0.5 * r()), tone, alpha));
  }
  return out;
};
/** A line over the ground from place to place, uneven like a natural crack. */
const crack = (at: At, r: Random, pts: Pt[], wide: number, tone: string, rough = 1.2): Shape => {
  const line = pts.flatMap(([a, b], i): Pt[] => { const q = pts[i + 1]; return q ? range(7).map((k): Pt => at(a + ((q[0] - a) * k) / 7 + (r() - 0.5) * rough, b + ((q[1] - b) * k) / 7 + (r() - 0.5) * rough)) : [at(a, b)]; });
  // Not along the rim, where it runs on behind the globe
  const seen = line.filter(([x, y]) => Math.hypot(x - R, y - R) < R * 0.985);
  return ['k', poly(seen.length > 1 ? seen : line.slice(0, 2), false), wide, tone];
};
/** Bright rays around a young crater. */
const rays = (at: At, r: Random, lon: number, lat: number, n: number, reach: number, w: number, tone = 'ray', alpha = 0.3): Shape[] => {
  const [x, y] = at(lon, lat);
  return range(n).map((i): Shape => { const t = (i / n) * 6.283 + (r() - 0.5) * 0.3; const q = reach * (0.45 + 0.55 * r()); return inlay(poly([[x + 8 * Math.cos(t - 0.5), y + 8 * Math.sin(t - 0.5)], [x + q * Math.cos(t - 0.012), y + q * Math.sin(t - 0.012)], [x + q * Math.cos(t + 0.012), y + q * Math.sin(t + 0.012)], [x + 8 * Math.cos(t + 0.5), y + 8 * Math.sin(t + 0.5)]]), tone, alpha * w * (0.6 + 0.8 * r())); });
};

/** The near side of the Moon with its seas and brightest craters where they really are. */
const moon = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R);
  // Each sea twice: a paler, wider rim and the dark basalt inside it
  const plain = (pts: Pt[]) => { const mid = [0, 1].map((k) => pts.reduce((q, p) => q + p[k], 0) / pts.length); return (k: number) => smooth(pts.flatMap(([a, b], i): Pt[] => { const [c, d] = pts[(i + 1) % pts.length]; const put = (x: number, y: number) => at(mid[0] + (x - mid[0]) * k, mid[1] + (y - mid[1]) * k); return [put(a, b), put((a + c) / 2 + (r() - 0.5) * 7, (b + d) / 2 + (r() - 0.5) * 7)]; }), true, 0.15); };
  const round = (lon: number, lat: number, a: number, b: number, rough = 0.16) => (k: number) => spotOn(at, r, lon, lat, a * k, b * k, rough);
  const seas = [
    plain([[-46, 42], [-62, 36], [-70, 20], [-67, 6], [-58, -4], [-44, -9], [-32, -4], [-22, 2], [-24, 12], [-36, 18], [-40, 28]]), round(-16, 34, 19, 18, 0.1), round(18, 28, 11.5, 10.5, 0.1),
    plain([[17, 18], [30, 19], [44, 14], [45, 3], [33, -3], [22, 0], [17, 8]]), round(59, 17, 9, 8, 0.08), plain([[44, 1], [56, 2], [60, -8], [54, -20], [46, -16], [42, -6]]), round(35, -15, 6.5, 6, 0.1),
    plain([[-10, -10], [-6, -20], [-12, -31], [-24, -29], [-28, -18], [-20, -11]]), round(-39, -24, 7, 6.5, 0.08), round(-24, -9, 7, 5.5), round(4, 13, 5, 4), round(-8, 13, 6, 3.5), plain([[-46, 56], [-20, 58.5], [8, 58.5], [32, 55], [32, 52.5], [8, 55.5], [-20, 55.5], [-44, 52]]), round(68, 2, 4, 5), round(-68, -5, 2.6, 3), round(-9, 51.6, 2, 1.6),
  ];
  const bright = (lon: number, lat: number, q: number): Shape[] => { const [x, y] = at(lon, lat); return [stain(at, lon, lat, q * 0.42, q * 0.42, 'ray', 0.8), inlay(circle(x, y, q * 0.8), 'ray', 0.9), ...pit(x, y, q * 0.6)]; };
  return [
    ...seas.flatMap((sea) => [inlay(sea(1.06), 'basalt', 0.2), inlay(sea(1.02), 'basalt', 0.26), inlay(sea(0.98), 'basalt', 0.26), inlay(sea(0.86), 'basalt', 0.14)]),
    ...range(26).map((): Shape => stain(at, r() * 100 - 62, r() * 66 - 28, 3 + r() * 6, 3 + r() * 5, r() < 0.6 ? 'basalt' : 'ray', 0.24)), stain(at, -40, 20, 12, 9, 'basalt', 0.3), stain(at, 30, 9, 9, 6, 'basalt', 0.3),
    ...craters(id, 60, 0.03), ...rays(at, r, -11, -43, 17, R * 0.86, 1.5), ...rays(at, r, -20, 9.6, 13, R * 0.24, 1.5), ...rays(at, r, -38, 8, 9, R * 0.16, 1.5),
    ...bright(-11, -43, 17), ...bright(-20, 9.6, 15), ...bright(-38, 8, 9), ...bright(-47, 24, 10), ...bright(61, -9, 12), ...bright(-14, -58, 20),
  ];
};
/** Mars: Olympus Mons and the three volcanoes of Tharsis on the left, the great canyon running off to the right. */
const mars = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, -98);
  const dark = (pts: Pt[], alpha: number, size = 6) => region(at, r, pts, 'maria', alpha, size);
  const volcano = (lon: number, lat: number, a: number): Shape[] => { const [x, y] = at(lon, lat); const q = Math.abs(at(lon + a, lat)[0] - at(lon - a, lat)[0]) / 2; const b = (at(lon, lat - a)[1] - at(lon, lat + a)[1]) / 2; return [stain(at, lon, lat, a * 2.1, a * 2, 'crack', 0.34), stain(at, lon - a * 0.3, lat + a * 0.3, a * 1.1, a * 1.1, 'heart', 0.6), inlay(ellipse(x, y, q * 0.24, b * 0.24), 'crack', 0.7), inlay(ellipse(x + q * 0.05, y + b * 0.06, q * 0.17, b * 0.17), 'heart', 0.5)]; };
  const canyon: Pt[] = [[-103, -6], [-97, -7.4], [-92, -7.4], [-86, -8], [-80, -9.6], [-74, -11], [-69, -12], [-62, -13.4], [-56, -13.6], [-51, -12.8], [-47, -11.4]];
  const trench = (k: number, d = 0) => poly([...canyon.map(([a, b], i): Pt => at(a + (r() - 0.5) * 1.6, b + d + k * (0.5 + 1.9 * Math.sin((Math.PI * (i + 0.5)) / 13)) * (0.75 + 0.5 * r()))), ...canyon.map(([a, b], i): Pt => at(a + (r() - 0.5) * 1.6, b + d - k * (0.5 + 1.5 * Math.sin((Math.PI * (i + 0.5)) / 13)) * (0.75 + 0.5 * r()))).reverse()]);
  return [
    ...range(12).map((): Shape => stain(at, -118 + r() * 50, -14 + r() * 48, 12 + r() * 12, 8 + r() * 9, 'heart', 0.24)),
    ...dark([[-58, 34], [-44, 60], [-14, 62], [-10, 40], [-28, 30], [-42, 32]], 0.24), ...dark([[-66, -16], [-46, -12], [-22, -12], [-8, -22], [-20, -40], [-46, -40], [-64, -30]], 0.24), ...dark([[-176, -22], [-156, -24], [-132, -30], [-128, -40], [-156, -40], [-178, -34]], 0.26),
    ...dark([[-136, -46], [-106, -42], [-76, -44], [-54, -50], [-60, -62], [-100, -64], [-136, -60]], 0.18, 7), ...dark([[-160, 40], [-150, 62], [-118, 60], [-86, 56], [-70, 62], [-80, 46], [-112, 50], [-138, 44]], 0.09, 8), ...dark([[-94, -23], [-82, -22], [-80, -29], [-92, -30]], 0.34, 4), ...dark([[-78, 24], [-60, 14], [-54, 24], [-66, 34]], 0.13, 5),
    stain(at, -87, -26, 20, 14, 'heart', 0.16), stain(at, -42, -50, 12, 9, 'heart', 0.5),
    ...range(40).map((): Shape => stain(at, -98 + (r() - 0.5) * 150, (r() - 0.5) * 130, 2 + r() * 6, 1.5 + r() * 4, r() < 0.55 ? 'maria' : 'heart', 0.24)),
    ...craters(id, 22, 0.02), ...volcano(-134, 18.6, 5.4), ...volcano(-104.5, 11.3, 3.6), ...volcano(-113, 1, 3.1), ...volcano(-120.5, -8.6, 3.8), ...volcano(-110, 40, 4),
    stain(at, -70, -10.5, 40, 6, 'crack', 0.3), inlay(trench(1.35), 'crack', 0.3), inlay(trench(0.8), 'crack', 0.6), ...[[-76, -5.2, 5], [-83, -6, 4], [-68, -7.4, 5], [-60, -9, 4]].map(([a, b, q]): Shape => inlay(spotOn(at, r, a, b, q, 1, 0.4), 'crack', 0.5)),
    ...range(11).map((): Shape => { const i = 1 + Math.floor(r() * 10); const [a, b] = canyon[i]; const d = r() < 0.5 ? 1 : -1; return crack(at, r, [[a, b + d], [a + (r() - 0.5) * 3, b + d * (2 + 2 * r())]], 1.6, 'crack'); }), ...range(9).map((): Shape => crack(at, r, [[-108 + r() * 9, -9 + r() * 7], [-108 + r() * 9, -9 + r() * 7]], 1.5, 'crack')),
    // Ice at the poles, thin clouds on the lee side of the volcanoes
    inlay(smooth([...range(16).map((i) => at(-188 + i * 12, 79 + 2.6 * Math.sin(i * 1.9) + 1.5 * r())), at(-8, 89), at(-188, 89)], true, 0.1), 'ice', 0.95), stain(at, -98, 82, 90, 13, 'ice', 0.6), inlay(smooth([...range(9).map((i) => at(-170 + i * 18, -84 + Math.sin(i * 2.1))), at(-26, -89), at(-170, -89)], true, 0.1), 'ice', 0.85), stain(at, -98, -86, 80, 7, 'ice', 0.5),
    ...wisp([at(-146, 21), at(-141, 24), at(-134, 26), at(-128, 25)], 11, r, 0.2), ...wisp([at(-128, -5), at(-124, -2), at(-119, 0)], 9, r, 0.18), ...wisp([at(-112, 15), at(-108, 17), at(-103, 17)], 8, r, 0.16),
  ];
};
/** Belts and zones of Jupiter at their true latitudes, with the Great Red Spot in its hollow. */
const jupiter = (id: string): Shape[] => {
  const r = seeded(id);
  const y = (lat: number) => R - R * Math.sin((lat * Math.PI) / 180);
  const belt = (from: number, to: number, tone: string, alpha: number, wave = 5): Shape => {
    const [f, g] = [r() * 6, r() * 6];
    const edge = (lat: number, p: number): Pt[] => range(41).map((i): Pt => [(i / 40) * 2 * R, y(lat) + wave * (Math.sin(i * 0.62 + p) * 0.5 + Math.sin(i * 1.37 + p * 2) * 0.35 + Math.sin(i * 0.23 + p) * 0.4)]);
    return inlay(smooth([...edge(from, f), ...edge(to, g).reverse()], true, 0.16), tone, alpha);
  };
  const spot = (lon: number, lat: number, a: number, b: number, tone: string, alpha: number): Shape => inlay(ellipse(R + R * Math.cos((lat * Math.PI) / 180) * Math.sin(lon), y(lat), a, b), tone, alpha);
  const s: Shape[] = [belt(90, 48, 'belt-grey', 0.5, 4), belt(43, 38, 'belt-mid', 0.45), belt(33, 24, 'belt-mid', 0.62), belt(20, 7, 'belt-dark', 0.95, 9), belt(-7, -20.5, 'belt-dark', 0.8, 8), belt(-12.5, -15, 'zone', 0.5, 5), belt(-28, -33, 'belt-mid', 0.6), belt(-39, -43, 'belt-mid', 0.4), belt(-50, -90, 'belt-grey', 0.55, 4), belt(1.2, -0.6, 'belt-mid', 0.35, 4)];
  // Bluish festoons hang from the belt into the bright zone, pearls line up in the south.
  range(7).forEach((i) => { const x = 60 + i * 140 + r() * 40; s.push(inlay(`M${x} ${y(7)}q30 ${12 + r() * 10} 84 ${18 + r() * 8}q-56 6 -112 -16z`, 'festoon', 0.55)); });
  range(26).forEach(() => { const lat = [13, 15, -9, -18, 28, -31][Math.floor(r() * 6)]; const lon = (r() - 0.5) * 2.7; s.push(spot(lon, lat, (12 + r() * 34) * Math.cos(lon), 2.5 + r() * 4, r() < 0.5 ? 'zone' : 'belt-deep', 0.4)); });
  range(7).forEach((i) => s.push(spot(-1.1 + i * 0.3, -40.5, 9 * Math.cos(-1.1 + i * 0.3), 7, 'zone', 0.85)));
  s.push(spot(0.5, -21.5, 88, 52, 'zone', 0.9), spot(0.5, -22, 62, 38, 'red-spot', 1), spot(0.5, -22, 40, 22, 'belt-dark', 0.35));
  return s;
};


/** Neptune as Voyager 2 saw it in 1989: the Great Dark Spot with its bright cloud, a small one further south, streaks of cirrus. */
const neptune = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const streak = (lon: number, lat: number, long: number, thick: number, alpha: number): Shape[] => wisp(range(9).map((i): Pt => at(lon + (i / 8 - 0.5) * long, lat + 0.9 * Math.sin(i * 1.1 + lon))), thick, r, alpha, '#f4f8ff');
  return [
    stain(at, 0, 62, 90, 26, 'maria', 0.22), stain(at, 0, -56, 90, 15, 'maria', 0.3), stain(at, 0, -84, 90, 14, 'heart', 0.14), stain(at, 0, 12, 90, 12, 'heart', 0.12),
    ...range(16).map((): Shape => stain(at, (r() - 0.5) * 130, (r() - 0.5) * 120, 16 + r() * 22, 1.6 + r() * 2, r() < 0.5 ? 'maria' : 'heart', 0.18)),
    stain(at, -22, -20.5, 24, 13, 'maria', 0.75), stain(at, -21, -20.5, 16, 8.5, 'maria', 0.7), ...streak(-24, -31, 32, 13, 0.62), ...streak(-14, -33.5, 20, 8, 0.5), ...streak(-37, -27, 9, 7, 0.4),
    stain(at, 24, -54, 9, 5, 'maria', 0.7), ...streak(24.5, -54, 6, 7, 0.55), ...streak(6, -42, 9, 9, 0.6), ...streak(34, 26, 24, 6, 0.4), ...streak(-34, 30, 18, 5, 0.32), ...streak(46, -28, 20, 6, 0.4), ...streak(-52, -38, 14, 5, 0.34),
  ];
};

/** Io: plains of yellow sulphur, white frost, dark lava lakes with coloured halos, brown poles, and the red ring of the volcano Pele. */
const io = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const vent = (lon: number, lat: number, q: number): Shape[] => [stain(at, lon, lat, q * 3.1, q * 2.7, r() < 0.5 ? 'halo' : r() < 0.5 ? 'heart' : 'red', 0.55), inlay(spotOn(at, r, lon, lat, q, q * 0.8, 0.45), 'maria', 0.88)];
  const [x, y] = at(-16, -19);
  return [
    stain(at, 0, 84, 90, 42, 'pole', 0.75), stain(at, 0, -84, 90, 40, 'pole', 0.8),
    ...range(26).map((): Shape => stain(at, (r() - 0.5) * 150, (r() - 0.5) * 60, 6 + r() * 15, 4 + r() * 8, r() < 0.6 ? 'heart' : 'halo', 0.42)), ...range(26).map((): Shape => stain(at, (r() - 0.5) * 160, (r() - 0.5) * 130, 3 + r() * 10, 2 + r() * 6, r() < 0.5 ? 'green' : 'halo', 0.36)),
    ['g', x, y, R * 0.31, [[0, 0.25], [0.5, 0.1], [0.72, 0.72], [0.86, 0.5], [1, 0]], 'red', R * 0.28, true], ...vent(-16, -19, 4.6),
    ...[[28, 13, 6], [44, -12, 4], [-44, 20, 4.4], [12, 40, 4], [-10, 22, 2.4], [30, -38, 4.6], [-38, -44, 4], [56, 26, 3.4], [-62, -6, 4], [8, 4, 2.6], [20, -14, 2.2], [-28, 48, 2.8], [4, -56, 3], [62, -34, 3], [-54, 46, 2.6], [36, 52, 2.8], [-34, -6, 1.8], [40, 2, 1.7], [10, -34, 1.9]].flatMap(([a, b, q]) => vent(a, b, q)),
  ];
};

/** Ganymede: old dark plains (the round Galileo Regio above) parted by bright bands of grooved ice, and craters with rays. */
const ganymede = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const dark = (pts: Pt[], alpha = 0.26) => region(at, r, pts, 'maria', alpha, 7);
  const band = (pts: Pt[], wide: number): Shape[] => pts.slice(1).flatMap(([a, b], i): Shape[] => { const [c, d] = pts[i]; return range(5).map((k): Shape => stain(at, c + ((a - c) * k) / 5, d + ((b - d) * k) / 5, wide * (0.9 + 0.5 * r()), wide * (0.6 + 0.4 * r()), 'heart', 0.42)); });
  const grooves = (pts: Pt[], n: number, gap: number): Shape[] => range(n * 9).map((): Shape => { const i = Math.floor(r() * (pts.length - 1)); const [[a, b], [c, d]] = [pts[i], pts[i + 1]]; const [t, u, off] = [r() * 0.7, 0.18 + 0.2 * r(), (r() - 0.5) * n * gap]; return crack(at, r, [[a + (c - a) * t + off * 0.5, b + (d - b) * t + off], [a + (c - a) * (t + u) + off * 0.5, b + (d - b) * (t + u) + off]], 1.1, 'groove', 0.4); });
  const young = (lon: number, lat: number, q: number, n: number): Shape[] => { const [x, y] = at(lon, lat); return [stain(at, lon, lat, q * 2.6, q * 2.4, 'ray', 0.8), ...rays(at, r, lon, lat, n, R * 0.05 * q, 1.4), inlay(circle(x, y, q * 4), 'ray', 0.9), ...pit(x, y, q * 2.6)]; };
  return [
    ...dark([[-8, 20], [-4, 48], [18, 62], [42, 58], [56, 40], [50, 18], [30, 6], [8, 6]], 0.3), ...dark([[-66, 34], [-44, 38], [-24, 24], [-14, 2], [-24, -20], [-46, -24], [-64, -8]], 0.28), ...dark([[14, -18], [34, -12], [52, -26], [44, -48], [22, -52], [8, -38]], 0.22), ...dark([[-36, -44], [-14, -42], [-8, -58], [-34, -64]], 0.2),
    ...band([[-58, 50], [-32, 34], [-12, 14], [2, -8], [4, -32], [-4, -48]], 7), ...band([[2, -8], [24, -4], [46, 6], [68, 4]], 6), ...band([[-62, -28], [-40, -36], [-14, -32], [4, -32]], 6), ...band([[54, -8], [58, -30], [50, -52]], 5),
    ...grooves([[-54, 48], [-30, 33], [-11, 13], [3, -9], [4, -32]], 7, 1.7), ...grooves([[4, -8], [24, -4], [46, 6], [66, 4]], 6, 1.6), ...grooves([[-60, -28], [-40, -35], [-14, -31]], 5, 1.7),
    stain(at, 0, 86, 90, 26, 'ray', 0.4), stain(at, 0, -86, 90, 24, 'ray', 0.4), ...craters(id, 40, 0.02), ...young(-16, -38, 4.4, 15), ...young(36, -16, 2.6, 11), ...young(-40, 12, 1.8, 9), ...young(22, 30, 1.6, 0), ...young(56, 44, 2, 7),
    ...range(60).map((): Shape => { const [x, y] = at((r() - 0.5) * 150, (r() - 0.5) * 130); return inlay(circle(x, y, 1.6 + 3 * r()), 'ray', 0.4 + 0.4 * r()); }),
  ];
};

/** Callisto: the most cratered ground known, sprinkled with bright young craters, and the rings of the Valhalla impact. */
const callisto = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const [vx, vy] = at(18, 16);
  return [
    ...range(40).map((): Shape => stain(at, (r() - 0.5) * 160, (r() - 0.5) * 140, 5 + r() * 12, 4 + r() * 9, r() < 0.6 ? 'maria' : 'heart', 0.3)),
    ['g', vx, vy, R * 0.6, [[0, 0.62], [0.17, 0.5], [0.22, 0.12], ...range(9).flatMap((i): [number, number][] => [[0.27 + i * 0.075, 0.3 - i * 0.028], [0.305 + i * 0.075, 0.05]]), [1, 0]], 'ray', R * 0.62, true],
    ...craters(id, 90, 0.02),
    ...range(300).map((): Shape => { const t = r() * 6.283; const q = Math.sqrt(r()) * 0.98; const z = 1.4 + 6.5 * r() ** 4; return inlay(ellipse(R + R * q * Math.cos(t), R + R * q * Math.sin(t), z, z), 'ray', 0.35 + 0.55 * r()); }),
    ...[[-34, -28, 9], [44, -34, 7], [-20, 44, 6], [-52, 12, 6]].flatMap(([a, b, q]) => [stain(at, a, b, q * 0.9, q * 0.9, 'ray', 0.75), ...rays(at, r, a, b, 9, q * 9, 1.1)]),
  ];
};

/** Europa: bright ice laced with long brown cracks, stained where it once broke up. */
const europa = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const [px, py] = at(34, -26);
  return [
    ...range(24).map((): Shape => stain(at, (r() - 0.5) * 150, (r() - 0.5) * 70, 5 + r() * 14, 4 + r() * 9, 'crack', 0.26)), ...range(12).map((): Shape => stain(at, (r() - 0.5) * 150, (r() < 0.5 ? 1 : -1) * (45 + r() * 30), 10 + r() * 16, 6 + r() * 8, 'blue', 0.24)),
    ...[[-30, -14, 7, 5], [-22, -20, 5, 4], [12, 10, 6, 4], [46, 18, 6, 5]].flatMap(([a, b, u, v]) => region(at, r, [[a - u, b - v], [a + u, b - v * 0.7], [a + u * 0.8, b + v], [a - u * 0.7, b + v * 0.8]], 'crack', 0.24, 3.4)),
    ...range(58).map((i): Shape => { const [a, b, t, q] = [(r() - 0.5) * 140, (r() - 0.5) * 120, (r() < 0.62 ? 0.5 : -0.9) + (r() - 0.5) * 1.1, i < 13 ? 46 + r() * 50 : 12 + r() * 30]; const d = (r() - 0.5) * 16; return crack(at, r, [[a - q * Math.cos(t), b - q * Math.sin(t) * 0.7], [a, b + d], [a + q * Math.cos(t), b + q * Math.sin(t) * 0.7]], i < 5 ? 5.4 : i < 13 ? 3.6 : 1.4 + r() * 1.4, i % 4 ? 'crack' : 'fine', 0.7); }),
    ...rays(at, r, 34, -26, 13, R * 0.34, 2, 'white', 0.3), inlay(circle(px, py, 9), 'white', 0.95), ...pit(px, py, 6),
  ];
};

/** Enceladus: the four warm blue "tiger stripes" near its south pole, turned a little towards us, and old craters in the north. */
const enceladus = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  return [
    ...range(14).map((): Shape => stain(at, (r() - 0.5) * 150, (r() - 0.5) * 150, 8 + r() * 16, 5 + r() * 9, 'crack', 0.12)),
    ...range(26).map((): Shape => { const [a, b] = [(r() - 0.5) * 140, -58 + r() * 74]; const t = (r() - 0.5) * 2.4; const q = 8 + 20 * r(); return crack(at, r, [[a - q * Math.cos(t), b - q * 0.6 * Math.sin(t)], [a, b + (r() - 0.5) * 6], [a + q * Math.cos(t), b + q * 0.6 * Math.sin(t)]], 1.4 + 1.3 * r(), 'fine', 1.4); }),
    ...range(4).flatMap((i): Shape[] => { const line: Pt[] = range(6).map((k): Pt => [-46 + k * 17 + i * 4, -27 - i * 9 - 6 * Math.sin((k / 5) * 3) + 2 * Math.sin(k * 2 + i)]); return [...line.map(([a, b]) => stain(at, a, b, 10, 3, 'crack', 0.5)), crack(at, r, line, 5, 'crack', 1.6), crack(at, r, line, 1.8, 'deep', 1.6)]; }),
    ...craters(id, 90, 0.026).filter((q) => Number(/M[-\d.]+ ([-\d.]+)/.exec(q[1] as string)?.[1] ?? 999) < R * 0.86),
  ];
};

/** Triton: a rosy cap of frozen nitrogen with dark streaks from its geysers, and wrinkled ground beyond it. */
const triton = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const shore = range(25).map((i): Pt => [-90 + i * 7.5, 4 + 7 * Math.sin(i * 0.7) + 4 * Math.sin(i * 1.9) + (r() - 0.5) * 7]);
  return [
    stain(at, 0, 60, 90, 44, 'blue', 0.55),
    // The "cantaloupe": dimples side by side
    ...range(150).map((): Shape => { const [a, b] = [(r() - 0.5) * 160, 10 + r() * 72]; return stain(at, a, b, 2.4 + r() * 1.8, 1.8 + r() * 1.2, 'crack', 0.4); }), ...range(9).map((): Shape => { const [a, b, t] = [(r() - 0.5) * 120, 16 + r() * 46, r() * 3.1]; const q = 24 + 26 * r(); return crack(at, r, [[a - q * Math.cos(t), b - q * 0.5 * Math.sin(t)], [a, b + 3], [a + q * Math.cos(t), b + q * 0.5 * Math.sin(t)]], 3 + r() * 2, 'crack', 1.4); }),
    inlay(poly([...shore.map(([a, b]) => at(a, b)), [2 * R, 2 * R], [0, 2 * R]]), 'cap', 0.62), ...shore.map(([a, b]) => stain(at, a, b - 5, 9, 9, 'cap', 0.6)),
    ...range(16).map((): Shape => stain(at, (r() - 0.5) * 150, -12 - r() * 60, 6 + r() * 12, 4 + r() * 7, r() < 0.5 ? 'white' : 'rose', 0.4)),
    ...range(46).flatMap((): Shape[] => { const [a, b, q] = [(r() - 0.5) * 130, -10 - r() * 52, 0.6 + r()]; const [x, y] = at(a, b); return range(5).map((k): Shape => inlay(ellipse(x + 11 * k * q, y - 6.4 * k * q, (9 + 4 * k) * q, (2.4 + 1.7 * k) * q, -30), 'streak', 0.2 - 0.03 * k)); }),
  ];
};

/** Miranda: a patchwork of old craters and three "coronae", ovals ploughed into ridges, one with a bright chevron. */
const miranda = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const oval = (lon: number, lat: number, a: number, b: number, n: number, square: number): Shape[] => {
    const ring = (k: number): Pt[] => range(29).map((i): Pt => { const t = (i / 28) * 6.2832; const e = (q: number) => Math.sign(q) * Math.abs(q) ** square; return [lon + a * k * e(Math.cos(t)), lat + b * k * e(Math.sin(t))]; });
    if (square > 0.6) { const [x, y] = at(lon, lat); const [x0, x1] = [at(lon - a, lat)[0], at(lon + a, lat)[0]]; const waves = (from: number): [number, number][] => range(n).flatMap((i): [number, number][] => [[from + i * 0.08, 0.34], [from + 0.04 + i * 0.08, 0]]); return [stain(at, lon, lat, a * 1.1, b * 1.1, 'crack', 0.34), ...(['crack', 'white'] as const).map((tone, i): Shape => ['g', (x + (x0 + x1) / 2) / 2, y, (x1 - x0) / 2, [[0, 0], ...waves(0.2 + i * 0.04), [1, 0]], tone, R * Math.sin((b * Math.PI) / 180), true])]; }
    return [...region(at, r, ring(1), 'crack', 0.14, 6), ...range(n).map((i): Shape => crack(at, r, ring(1 - (i / n) * 0.72), i % 3 ? 2.4 : 4, i % 2 ? 'ridge' : 'dim', 0.7))];
  };
  return [
    ...range(20).map((): Shape => stain(at, (r() - 0.5) * 150, (r() - 0.5) * 140, 8 + r() * 14, 6 + r() * 10, r() < 0.5 ? 'crack' : 'white', 0.22)), ...craters(id, 110, 0.026),
    ...oval(-46, 6, 26, 32, 9, 0.8), ...oval(50, 14, 22, 30, 8, 0.8), ...oval(4, -28, 22, 20, 7, 0.42),
    inlay(poly([[-12, -17], [10, -20], [12, -40], [5, -41], [3, -26], [-13, -23]].flatMap(([a, b], i, all): Pt[] => { const [c, d] = all[(i + 1) % all.length]; return range(4).map((k): Pt => at(a + ((c - a) * k) / 4 + (r() - 0.5) * 1.4, b + ((d - b) * k) / 4 + (r() - 0.5) * 1.4)); })), 'white', 0.5),
    crack(at, r, [[-24, -52], [2, -48], [30, -50], [58, -36]], 6, 'crack', 2), crack(at, r, [[-24, -54], [2, -50], [30, -52], [58, -38]], 3, 'white', 2), ...[[[-14, 60], [-10, 30], [-16, 2], [-20, -20]], [[20, 62], [24, 34], [22, 4], [28, -14]]].flatMap((line) => [...line.map(([a, b]) => stain(at, a, b, 4, 15, 'crack', 0.4)), crack(at, r, line as Pt[], 1.6, 'crack', 2)]),
  ];
};

/** Iapetus: one side dark as soot, the other bright as snow, and a ridge along its equator. */
const iapetus = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const coast = (b: number) => -6 - 0.012 * b * b + 7 * Math.sin(b * 0.09) + 5 * Math.sin(b * 0.23 + 2);
  return [
    ...craters(id, 60, 0.05), ...range(9).map((k) => inlay(poly([...range(110).map((i): Pt => { const b = -88 + i * 1.62; return at(coast(b) - 15 + k * 3 + (r() - 0.5) * 9, b); }), [0, 0], [0, 2 * R]]), 'soot', 0.27)), ...range(14).map((): Shape => stain(at, -30 - r() * 50, (r() - 0.5) * 120, 8 + r() * 10, 6 + r() * 8, 'ridge', 0.3)),
    ...range(260).map((): Shape => { const b = (r() - 0.5) * 140; const d = (r() - 0.62) * 46; return stain(at, coast(b) + d, b, 1 + 3 * r() ** 2, 1 + 2.4 * r() ** 2, d > 0 ? 'soot' : 'bright', d > 0 ? 0.95 : 0.5); }),
    crack(at, r, range(9).map((i): Pt => [-88 + i * 10.6, 0.8 * Math.sin(i)]), 9, 'ridge', 1), crack(at, r, range(9).map((i): Pt => [-88 + i * 10.6, -1.4 + 0.8 * Math.sin(i)]), 5, 'shade', 1),
    ...[[-40, 34, 46], [-58, -28, 40], [-24, -44, 26]].flatMap(([a, b, q]) => pit(...at(a, b), q)),
  ];
};

/** Charon: grey ice with a rust-red pole and a belt of canyons. */
const charon = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  return [
    ...range(18).map((): Shape => stain(at, (r() - 0.5) * 150, (r() - 0.5) * 140, 8 + r() * 14, 5 + r() * 9, r() < 0.5 ? 'dark' : 'white', 0.14)), stain(at, 0, -34, 80, 26, 'dark', 0.16),
    stain(at, -4, 84, 110, 34, 'pole', 0.95), ...range(18).map((): Shape => stain(at, (r() - 0.5) * 120, 54 + r() * 16, 5 + r() * 8, 3 + r() * 4, 'pole', 0.34)),
    ...craters(id, 80, 0.045), ...range(4).flatMap((i): Shape[] => { const line: Pt[] = range(6).map((k): Pt => [-74 + k * 25 + i * 9, 11 - i * 5.4 + 4 * Math.sin(k * 0.9 + i * 2) - k * 0.9]).slice(i % 2, 6 - (i % 3)); return [...line.map(([a, b]) => stain(at, a, b, 15, 3.4, 'dark', 0.42)), crack(at, r, line, 4.4 - i * 0.7, 'dark', 2.6), crack(at, r, line.map(([a, b]): Pt => [a, b - 1.1]), 1.5, 'white', 2.6)]; }),
  ];
};

/** Pluto: the heart of nitrogen ice (its left half smooth and brighter), the dark whale beside it, a yellowish pole. */
const pluto = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const heart: Pt[] = [[2, 22], [-8, 33], [-22, 32], [-28, 16], [-24, -2], [-12, -18], [0, -31], [16, -20], [34, -10], [46, 6], [44, 22], [32, 30], [16, 30], [8, 25]];
  const left: Pt[] = [[1, 20], [-8, 31], [-21, 30], [-26, 15], [-22, -2], [-11, -17], [-2, -27], [3, -12], [4, 4]];
  const rough = (pts: Pt[], k = 1) => smooth(pts.flatMap(([a, b], i): Pt[] => { const [c, d] = pts[(i + 1) % pts.length]; return [at(a * k, b * k), at(((a + c) / 2) * k + (r() - 0.5) * 3, ((b + d) / 2) * k + (r() - 0.5) * 3)]; }), true, 0.16);
  return [
    stain(at, 0, 74, 100, 34, 'pole', 0.5), ...range(20).map((): Shape => stain(at, (r() - 0.5) * 150, (r() - 0.5) * 130, 8 + r() * 13, 4 + r() * 8, r() < 0.5 ? 'maria' : 'heart', 0.18)),
    ...region(at, r, [[-88, 8], [-66, 6], [-44, 2], [-33, -6], [-30, -20], [-46, -24], [-68, -18], [-88, -14]], 'maria', 0.4, 6), ...region(at, r, [[52, -4], [66, 0], [84, -2], [84, -18], [64, -18], [52, -14]], 'maria', 0.34, 5), ...region(at, r, [[18, -26], [34, -22], [46, -26], [36, -34], [20, -34]], 'maria', 0.2, 5),
    inlay(rough(heart, 1.03), 'heart', 0.42), inlay(rough(heart), 'heart', 0.5), inlay(rough(left), 'white', 0.6), stain(at, -12, 8, 17, 24, 'white', 0.4),
    // Cells of slowly turning ice, and mountains of water ice along the shore
    ...range(26).map((): Shape => { const [a, b] = [-20 + r() * 20, -12 + r() * 38]; return crack(at, r, [[a, b], [a + 3 + 3 * r(), b + (r() - 0.5) * 7]], 1.3, 'pole', 0.8); }), ...range(26).map((i): Shape => { const [a, b] = left[3 + (i % 3)]; const [x, y] = at(a - 1.5 + (r() - 0.5) * 3, b - r() * 14); return inlay(poly([[x - 7, y + 5], [x, y - 8 * r() - 3], [x + 6, y + 5]]), 'maria', 0.4); }),
    ...craters(id, 44, 0.03).filter((q) => { const [, x, y] = /M([-\d.]+) ([-\d.]+)/.exec(q[1] as string) ?? [0, 0, 0]; return !(Number(x) > 340 && Number(x) < 860 && Number(y) > 200 && Number(y) < 780); }),
  ];
};

/** Mercury: craters upon craters, some young ones with bright rays. */
const mercury = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  return [
    ...range(46).map((): Shape => stain(at, (r() - 0.5) * 160, (r() - 0.5) * 140, 6 + r() * 16, 5 + r() * 11, r() < 0.5 ? 'maria' : 'heart', 0.26)), stain(at, -34, 30, 22, 21, 'heart', 0.4),
    ...craters(id, 150, 0.05), ...[[32, 40, 16, R * 0.7], [-28, -34, 13, R * 0.5], [46, -18, 9, R * 0.3], [-6, 6, 7, R * 0.2]].flatMap(([a, b, n, q]) => { const [x, y] = at(a, b); return [...rays(at, r, a, b, n, q, 1.2), stain(at, a, b, 4.6, 4.6, 'ray', 0.75), inlay(circle(x, y, 8), 'ray', 0.9), ...pit(x, y, 6)]; }),
  ];
};

/** Ceres: a dark, battered ball with the salt-white spots in the crater Occator. */
const ceres = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, 0);
  const [x, y] = at(10, 20);
  return [
    ...range(26).map((): Shape => stain(at, (r() - 0.5) * 160, (r() - 0.5) * 140, 7 + r() * 14, 5 + r() * 10, r() < 0.5 ? 'dark' : 'heart', 0.24)), ...craters(id, 130, 0.075),
    ...pit(x, y, 48), stain(at, 10, 20, 5, 5, 'white', 0.55), inlay(smooth(range(9).map((i): Pt => { const t = (i / 9) * 6.283; const q = 9 + 5 * r(); return [x + q * Math.cos(t), y + q * Math.sin(t)]; })), 'white', 1), ...range(7).map((): Shape => inlay(circle(x + 22 + r() * 16, y - 8 + r() * 14, 2 + 2.4 * r()), 'white', 0.95)), stain(at, -34, -12, 2.2, 2, 'white', 0.7), stain(at, 40, -30, 1.8, 1.6, 'white', 0.6),
  ];
};

/** A world so close to its star that rock melts: plates of dark crust with lava between them. */
const lava = (id: string): Shape[] => {
  const r = seeded(id);
  const pts: Pt[] = range(260).map((): Pt => { const t = r() * 6.283; const q = R * 1.02 * Math.sin(Math.sqrt(r()) * 1.5); return [R + q * Math.cos(t), R + q * Math.sin(t)]; }).filter(([x, y], i, all) => all.slice(0, i).every(([a, b]) => Math.hypot(a - x, b - y) > 58 * Math.sqrt(1.08 - ((x - R) ** 2 + (y - R) ** 2) / R ** 2 / 1.1) + 12));
  const links = pts.flatMap((a, i) => pts.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j] as const).filter(([, j]) => j !== i).sort((u, v) => u[0] - v[0]).slice(0, 3).filter(([, j]) => j > i || !pts.map((c, k) => [Math.hypot(pts[j][0] - c[0], pts[j][1] - c[1]), k] as const).filter(([, k]) => k !== j).sort((u, v) => u[0] - v[0]).slice(0, 3).some(([, k]) => k === i)).map(([, j]) => [a, pts[j]] as const));
  const seam = ([a, b]: readonly [Pt, Pt]): string => poly(range(6).map((k): Pt => { const t = k / 5; const q = k % 5 ? 13 : 0; return [a[0] + (b[0] - a[0]) * t + (r() - 0.5) * q, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * q]; }), false);
  const lines = links.map(seam);
  const [cx, cy] = [R * 0.8, R * 0.86];
  return [
    ['g', cx, cy, R * 1.05, [[0, 0.75], [0.4, 0.4], [1, 0]], 'glow2', R * 1.05, true], ...pts.filter((_, i) => i % 3 === 0).map(([x, y]): Shape => ['g', x, y, 40 + 50 * r(), [[0, 0.7], [0.5, 0.3], [1, 0]], 'glow2', 40 + 40 * r(), true]),
    ...lines.map((d): Shape => ['k', d, 11, 'glow2']), ...lines.map((d): Shape => ['k', d, 3 + 4 * r(), 'crack']), ...pts.map(([x, y]): Shape => inlay(circle(x, y, 3 + 4 * r()), 'crack')),
  ];
};

export const FACES: Record<string, (id: string) => Shape[]> = { moon, mars, jupiter, neptune, io, ganymede, callisto, europa, enceladus, triton, miranda, iapetus, charon, pluto, mercury, ceres, lava };
