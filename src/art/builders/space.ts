import earth from '../earth.json';
import { circle, ellipse, fit, line, ngon, poly, rect, seeded, smooth, translate, type Pt } from '../path';
import { place, spotOn, weather, wisp } from '../sky';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
/** A piece made of something else, such as "leaf" or "metal" (see TONES in look.ts): on top of everything, or only where the drawing is. */
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
const R = 500;

/** A crater lit from the top left: its near wall lies in shadow, the far one catches the light. */
const pit = (x: number, y: number, q: number, b = q): Shape[] => [inlay(ellipse(x, y, q, b), 'shade', 0.5), inlay(ellipse(x + q * 0.14, y + b * 0.14, q * 0.84, b * 0.84), 'tint', 0.3)];
const craters = (id: string, n: number, big = 0.14): Shape[] => {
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

/** The near side of the Moon with its seas and brightest craters where they really are. */
const nearSide = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R);
  const sea = (alpha: number) => (d: string): Shape => inlay(d, 'maria', alpha);
  const plain = (pts: Pt[]) => smooth(pts.flatMap(([a, b], i): Pt[] => { const [c, d] = pts[(i + 1) % pts.length]; return [at(a, b), at((a + c) / 2 + (r() - 0.5) * 7, (b + d) / 2 + (r() - 0.5) * 7)]; }), true, 0.15);
  const seas = [
    plain([[-46, 42], [-62, 36], [-70, 20], [-67, 6], [-58, -4], [-44, -9], [-32, -4], [-22, 2], [-24, 12], [-36, 18], [-40, 28]]), spotOn(at, r, -16, 34, 19, 18, 0.1), spotOn(at, r, 18, 28, 11.5, 10.5, 0.1),
    plain([[17, 18], [30, 19], [44, 14], [45, 3], [33, -3], [22, 0], [17, 8]]), spotOn(at, r, 59, 17, 9, 8, 0.08), plain([[44, 1], [56, 2], [60, -8], [54, -20], [46, -16], [42, -6]]), spotOn(at, r, 35, -15, 6.5, 6, 0.1),
    plain([[-10, -10], [-6, -20], [-12, -31], [-24, -29], [-28, -18], [-20, -11]]), spotOn(at, r, -39, -24, 7, 6.5, 0.08), spotOn(at, r, -24, -9, 7, 5.5), spotOn(at, r, 4, 13, 5, 4), spotOn(at, r, -8, 13, 6, 3.5), plain([[-48, 58], [-20, 60], [8, 60], [34, 57], [34, 53], [8, 55], [-20, 55], [-46, 52]]), spotOn(at, r, 68, 2, 4, 5), spotOn(at, r, -68, -5, 2.6, 3), spotOn(at, r, -9, 51.6, 2, 1.6),
  ];
  const rays = (lon: number, lat: number, n: number, reach: number, w: number): Shape[] => { const [x, y] = at(lon, lat); return range(n).map((i): Shape => { const t = (i / n) * 6.283 + (r() - 0.5) * 0.3; const q = reach * (0.45 + 0.55 * r()); return inlay(poly([[x + 8 * Math.cos(t - 0.5), y + 8 * Math.sin(t - 0.5)], [x + q * Math.cos(t - 0.012), y + q * Math.sin(t - 0.012)], [x + q * Math.cos(t + 0.012), y + q * Math.sin(t + 0.012)], [x + 8 * Math.cos(t + 0.5), y + 8 * Math.sin(t + 0.5)]]), 'ray', w); }); };
  const bright = (lon: number, lat: number, q: number): Shape[] => { const [x, y] = at(lon, lat); return [inlay(circle(x, y, q * 1.8), 'ray', 0.5), inlay(circle(x, y, q), 'ray', 0.95), ...pit(x, y, q * 0.62)]; };
  return [...seas.map(sea(0.72)), ...range(26).map((): Shape => inlay(spotOn(at, r, r() * 100 - 62, r() * 66 - 28, 2 + r() * 4), 'maria', 0.16)), ...craters(id, 46, 0.03), ...rays(-11, -43, 15, R * 0.86, 0.5), ...rays(-20, 9.6, 11, R * 0.24, 0.5), ...rays(-38, 8, 9, R * 0.16, 0.5), ...bright(-11, -43, 17), ...bright(-20, 9.6, 15), ...bright(-38, 8, 9), ...bright(-47, 24, 10), ...bright(61, -9, 12), ...bright(-14, -58, 20)];
};
/** Mars with its great canyon in the middle, three volcanoes in a row to the left of it and Olympus Mons at the edge. */
const redPlanet = (id: string): Shape[] => {
  const r = seeded(id);
  const at = place(R, -78);
  const dark = (pts: Pt[], alpha = 0.62): Shape[] => {
    // Fine jags at the border, and a paler fringe around the dark ground
    const [cx, cy] = [0, 1].map((i) => pts.reduce((q, p) => q + p[i], 0) / pts.length);
    const jag = (k: number) => smooth(pts.flatMap(([a, b], i): Pt[] => { const [c, d] = pts[(i + 1) % pts.length]; return range(4).map((j): Pt => { const [x, y] = [a + ((c - a) * j) / 4 + (r() - 0.5) * 4, b + ((d - b) * j) / 4 + (r() - 0.5) * 4]; return at(cx + (x - cx) * k, cy + (y - cy) * k); }); }), true, 0.15);
    return [1.16, 1.05, 0.92, 0.74].map((k) => inlay(jag(k), 'maria', alpha * 0.42));
  };
  const volcano = (lon: number, lat: number, q: number): Shape[] => { const [x, y] = at(lon, lat); return [inlay(ellipse(x, y, q * 1.5, q * 1.6), 'crack', 0.16), inlay(ellipse(x, y, q, q * 1.08), 'crack', 0.34), ...pit(x, y, q * 0.36)]; };
  const canyon: Pt[] = [[-104, -6], [-97, -7], [-92, -8], [-84, -9], [-77, -11], [-70, -12.5], [-62, -13.5], [-54, -13], [-46, -10], [-40, -6], [-35, 1]];
  return [
    ...dark([[-52, 58], [-34, 62], [-18, 54], [-20, 38], [-32, 28], [-44, 38], [-54, 48]]), ...dark([[-62, -20], [-46, -18], [-32, -12], [-18, -14], [-16, -30], [-34, -40], [-56, -36], [-66, -28]]), ...dark([[-98, -24], [-84, -21], [-76, -26], [-82, -33], [-96, -32]], 0.5), ...dark([[-150, -30], [-132, -26], [-112, -34], [-96, -40], [-72, -46], [-90, -54], [-130, -48], [-152, -42]], 0.5), ...dark([[-110, 50], [-90, 54], [-70, 50], [-78, 44], [-100, 44]], 0.24),
    inlay(spotOn(at, r, -43, -50, 9, 7), 'heart', 0.34), ...range(18).map((): Shape => inlay(spotOn(at, r, -78 + (r() - 0.5) * 130, (r() - 0.5) * 110, 3 + r() * 8, 2 + r() * 4), r() < 0.5 ? 'maria' : 'heart', 0.13)),
    ...craters(id, 26, 0.03), ...volcano(-134, 18.6, 30), ...volcano(-104, 11, 22), ...volcano(-112.5, 1, 20), ...volcano(-120, -8.5, 22),
    inlay(smooth([...canyon.map(([a, b], i) => at(a, b + 0.8 + 2.4 * Math.sin((Math.PI * (i + 0.4)) / 10.6))), ...canyon.map(([a, b], i) => at(a, b - 0.8 - 2 * Math.sin((Math.PI * (i + 0.4)) / 10.6))).reverse()], true, 0.12), 'crack', 0.9), ...[[-76, -5, 7], [-82, -13, 5], [-68, -8, 6]].map(([a, b, q]): Shape => inlay(spotOn(at, r, a, b, q, 1.1), 'crack', 0.7)),
    inlay(smooth([...range(13).map((i) => at(-168 + i * 15, 77 + 2.4 * Math.sin(i * 1.9))), at(12, 89), at(-168, 89)], true, 0.1), 'ice'), inlay(smooth([...range(9).map((i) => at(-150 + i * 18, -84 + Math.sin(i * 2.1))), at(-6, -89), at(-150, -89)], true, 0.1), 'ice', 0.8),
    ...wisp([at(-140, 24), at(-134, 26), at(-128, 26)], 14, r, 0.16), ...wisp([at(-60, -50), at(-48, -53), at(-34, -52)], 16, r, 0.14),
  ];
};
/** Belts and zones of Jupiter at their true latitudes, with the Great Red Spot in its hollow. */
const jovian = (id: string): Shape[] => {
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

/** Planets, moons and dwarf planets. */
export const planet = ({ style = 'cratered', ring = 0, n = 16, view = 'afro' }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  const body: Shape = ['p', circle(R, R, R)];
  const over: Shape[] = [];
  if (style === 'cratered') over.push(...craters(id, n));
  else if (style === 'earth') over.push(...Object.entries((earth as unknown as Record<string, Record<string, string>>)[view]).map(([zone, d]): Shape => (zone === 'land' ? ['p', d, '', 1, 'land'] : ['c', d, 1, zone])), ...weather(R, r, 30));
  else if (style === 'world') over.push(...range(n > 9 ? 6 : n).map((): Shape => { const a = r() * 6.283; const q = 0.2 + r() * 0.6; const z = R * (0.16 + r() * 0.24); return inlay(smooth(range(11).map((i): Pt => { const t = (i / 11) * 6.283; const k = z * (0.55 + r() * 0.6); return [R + R * q * Math.cos(a) + k * 1.25 * Math.cos(t), R + R * q * Math.sin(a) + k * 0.8 * Math.sin(t)]; })), 'land2'); }), ...weather(R, r, 28));
  else if (style === 'jupiter') over.push(...jovian(id));
  else if (style === 'mars') over.push(...redPlanet(id));
  else if (style === 'moon') over.push(...nearSide(id));
  else if (style === 'cracked') { over.push(...range(9).map((): Shape => { const a = r() * 6.28; const b = a + 1.8 + r() * 1.6; return ['k', `M${R + R * 0.98 * Math.cos(a)} ${R + R * 0.98 * Math.sin(a)}Q${R + R * (r() - 0.5)} ${R + R * (r() - 0.5)} ${R + R * 0.98 * Math.cos(b)} ${R + R * 0.98 * Math.sin(b)}`, 5 + r() * 8, 'crack']; })); }
  else if (style === 'spotted') range(n).forEach((i) => { const a = r() * 6.283; const d = Math.sqrt(r()) * R * 0.82; const q = R * (0.05 + 0.13 * r() ** 2); over.push(['c', ellipse(R + d * Math.cos(a), R + d * Math.sin(a), q * 1.5, q, r() * 60 - 30), 1, i % 3 ? 'maria' : 'heart']); });
  else if (style === 'heart') over.push(['c', `M${R * 1.0} ${R * 1.02}C${R * 0.72} ${R * 0.72} ${R * 0.62} ${R * 1.22} ${R * 1.06} ${R * 1.62}C${R * 1.62} ${R * 1.3} ${R * 1.56} ${R * 0.74} ${R * 1.0} ${R * 1.02}z`, 1, 'heart'], ['c', smooth([[R * 0.12, R * 1.0], [R * 0.5, R * 0.98], [R * 0.62, R * 1.2], [R * 0.4, R * 1.36], [R * 0.16, R * 1.25]]), 1, 'maria'], ...craters(id, 9, 0.04));
  else if (style === 'deathstar') over.push(...craters(id, 24, 0.06), ...pit(R * 1.36, R * 0.62, 150), on(circle(R * 1.36, R * 0.62, 30), 'tint'));
  if (!ring) return { w: 2 * R, h: 2 * R, s: [body, ...over], ms: { diameter: ['x', 0, 1] } };
  const W = 2 * R * ring;
  const cx = W / 2;
  const tilt = 0.24;
  const shift = (sh: Shape): Shape => (sh[0] === 'p' || sh[0] === 'c' || sh[0] === 'k' ? ([sh[0], moveX(sh[1] as string, cx - R), ...sh.slice(2)] as unknown as Shape) : sh);
  /** Half of a flat ring between two distances: the far half passes behind the planet. */
  const flat = (from: number, to: number, far: boolean): string => { const [a, b] = [R * from, R * to]; const [o, i] = far ? [1, 0] : [0, 1]; return `M${cx - b} ${R}A${b} ${b * tilt} 0 0 ${o} ${cx + b} ${R}L${cx + a} ${R}A${a} ${a * tilt} 0 0 ${i} ${cx - a} ${R}z`; };
  const q = ring / 2.35;
  const rings: [number, number, string, number][] = [[1.28, 1.58, 'ring3', 0.5], [1.58, 1.76, 'ring', 0.92], [1.76, 2.02, 'ring4', 1], [2.1, 2.35, 'ring2', 1]];
  const half = (far: boolean): Shape[] => [...rings.map(([a, b, tone, alpha]): Shape => on(flat(a * q, b * q, far), tone, alpha)), ...range(9).map((i) => inlay(flat((1.61 + i * 0.045) * q, (1.62 + i * 0.045 + (i % 3) * 0.004) * q, far), 'ring3', 0.35)), inlay(flat(2.293 * q, 2.3 * q, far), 'dark', 0.8)];
  s.push(...half(true), shift(body), ...over.map(shift), inlay(moveX(ellipse(R, R + R * 0.12, R * 1.02, R * 0.13), cx - R), 'dark', 0.28), ...half(false));
  return { w: W, h: 2 * R, s, ms: { diameter: ['x', (cx - R) / W, (cx + R) / W], ring: ['x', 0, 1] } };
};

/** Shift path data horizontally (absolute M/L/H/A/C/Q commands produced by the helpers here). */
function moveX(d: string, dx: number): string {
  return d.replace(/([MLHVCQTAz])([^MLHVCQTAz]*)/g, (_, c: string, rest: string) => {
    const v = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    if (c === 'z' || c === 'V' || !v.length) return c + rest;
    if (c === 'H') return `H${v[0] + dx}`;
    if (c === 'A') return `A${v.map((n, i) => (i % 7 === 5 ? n + dx : n)).join(' ')}`;
    return c + v.map((n, i) => (i % 2 ? n : n + dx)).join(' ');
  });
}
const scale = (d: string, k: number): string => d.replace(/-?\d+(\.\d+)?/g, (v) => String(Math.round(Number(v) * k * 10) / 10)).replace(/(\d)(-)/g, '$1 $2');
export { translate };

/** Stars: the measured diameter is the solid disc; the glow is decoration. */
export const star = ({ style = 'plain', glow = 1.22 }: P): Art => {
  const W = 1000 * glow;
  const c = W / 2;
  const s: Shape[] = [['g', c, c, c, [[0.6, 0.42], [0.8, 0.16], [1, 0]]], ['p', circle(c, c, 500)]];
  if (style === 'sun') s.push(...[[0.8, 0.78, 20], [0.86, 0.83, 11], [1.25, 1.2, 17], [1.31, 1.17, 9]].flatMap(([x, y, q]): Shape[] => [inlay(circle(c * x, c * y, q * 1.7), 'spot', 0.35), inlay(circle(c * x, c * y, q), 'spot', 0.8)]));
  else if (style === 'neutron') s.push(['s', `M${c} 17V${c - 505}M${c} ${c + 505}V${W - 17}`, 34, 0.7]);
  const a = (c - 500) / W;
  return { w: W, h: W, s, m: ['x', a, 1 - a] };
};

/** Asteroids and comet nuclei: lumpy, optionally two-lobed. `a` = short ÷ long axis. */
export const asteroid = ({ a = 0.7, style = 'rock' }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = W * a;
  const s: Shape[] = [];
  const lump = (cx: number, cy: number, rx: number, ry: number, n = 13, q = 0.13): string => { const p: Pt[] = range(n).map((i) => { const t = (i / n) * 6.283; const k = 1 - q * r(); return [rx * k * Math.cos(t), ry * k * Math.sin(t)]; }); return smooth(fit(p, 2 * rx, 2 * ry).map(([x, y]): Pt => [cx - rx + x, cy - ry + y])); };
  if (style === 'lobed') s.push(['p', lump(W * 0.31, H * 0.5, W * 0.31, H * 0.5)], ['p', lump(W * 0.76, H * 0.5, W * 0.24, H * 0.36)], ['p', ellipse(W * 0.56, H * 0.5, W * 0.12, H * 0.2)]);
  else if (style === 'bone') s.push(['p', smooth([[0, H * 0.45], [W * 0.08, H * 0.08], [W * 0.24, H * 0.05], [W * 0.4, H * 0.3], [W * 0.62, H * 0.28], [W * 0.78, H * 0.04], [W * 0.94, H * 0.1], [W, H * 0.5], [W * 0.92, H * 0.92], [W * 0.76, H * 0.96], [W * 0.6, H * 0.72], [W * 0.4, H * 0.74], [W * 0.24, H * 0.96], [W * 0.07, H * 0.9]])]);
  else if (style === 'egg') s.push(['p', ellipse(W / 2, H / 2, W / 2, H / 2)], inlay(smooth(range(11).map((i): Pt => { const t = (i / 11) * 6.283; const k = 0.7 + r() * 0.5; return [W * 0.66 + W * 0.13 * k * Math.cos(t), H * 0.44 + H * 0.24 * k * Math.sin(t)]; })), 'maria', 0.8));
  else if (style === 'top') s.push(['p', smooth([[W * 0.5, 0], [W * 0.72, H * 0.12], [W * 0.95, H * 0.42], [W, H * 0.5], [W * 0.95, H * 0.58], [W * 0.72, H * 0.88], [W * 0.5, H], [W * 0.28, H * 0.88], [W * 0.05, H * 0.58], [0, H * 0.5], [W * 0.05, H * 0.42], [W * 0.28, H * 0.12]], true, 0.12)]);
  else s.push(['p', lump(W / 2, H / 2, W / 2, H / 2)]);
  range(9).forEach(() => { const t = r() * 6.283; const q = r() * 0.62; const z = 14 + r() ** 2 * H * 0.13; s.push(...pit(W / 2 + (W / 2) * q * Math.cos(t), H / 2 + (H / 2) * q * Math.sin(t) * 0.86, z, z * 0.78)); });
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

export const comet = ({ part = 'tail' }: P): Art => {
  const W = 1000;
  const H = 260;
  const s: Shape[] = [['p', `M0 ${H * 0.1}Q${W * 0.5} ${H * 0.2} ${W * 0.93} ${H * 0.62}Q${W * 0.98} ${H * 0.7} ${W * 0.93} ${H * 0.86}Q${W * 0.5} ${H * 0.8} 0 ${H * 0.62}z`, '', 0.35], ['p', `M0 ${H * 0.42}Q${W * 0.5} ${H * 0.46} ${W * 0.94} ${H * 0.68}Q${W * 0.96} ${H * 0.76} ${W * 0.93} ${H * 0.82}Q${W * 0.5} ${H * 0.66} 0 ${H * 0.52}z`, '', 0.6], ['g', W - 27, H * 0.75, 62, [[0.3, 0.7], [1, 0]]], on(circle(W - 27, H * 0.75, 27), 'nucleus-ice')];
  if (part === 'coma') return { w: 1000, h: 1000, s: [['g', 500, 500, 500, [[0, 0.9], [0.35, 0.5], [0.97, 0.16], [1, 0]]], ['s', circle(500, 500, 494), 8, 0.6], on(circle(500, 500, 34), 'nucleus-ice')], m: ['x', 0, 1] };
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** The equator rolled out: the ball is as wide as the line divided by π. */
export const rolled = (): Art => {
  const q = 1000 / Math.PI / 2;
  const ball = (x: number): string => circle(x, q, q);
  return { w: 1000 + 2 * q, h: 2 * q + 22, m: ['x', q / (1000 + 2 * q), 1 - q / (1000 + 2 * q)], s: [['p', rect(q, 2 * q + 6, 1000, 16, 3), '', 1, 'yellow'], on(ball(q), 'sea-ball'), on(scale((earth as unknown as Record<string, Record<string, string>>).afro.land, q / R), 'land'), ['k', line(0, q, 2 * q, q), 8, 'yellow'], ['s', circle(1000 + q, q, q - 4), 8, 0.6], ...range(9).map((i): Shape => ['p', rect(2 * q + 40 + i * 66, q - 4, 34, 8, 4), '', 0.8]), ['p', poly([[2 * q + 640, q - 20], [2 * q + 676, q], [2 * q + 640, q + 20]]), '', 0.8]] };
};

/** Particle accelerators, ring roads and circular machines from above. */
export const ring = ({ t = 0.03, style = 'ring' }: P): Art => {
  const s: Shape[] = [['s', circle(500, 500, 500 - (t * 1000) / 2), t * 1000]];
  if (style === 'collider') range(8).forEach((i) => { const a = (i / 8) * 6.283 + 0.39; s.push(['p', circle(500 + (500 - t * 500) * Math.cos(a) * 0.985, 500 + (500 - t * 500) * Math.sin(a) * 0.985, 17), '', 1, 'hall']); });
  if (style === 'dish') s.push(inlay(circle(500, 500, 500), 'shade', 0.1), ['p', circle(500, 500, 495), ''], inlay(circle(500, 500, 495), 'shade', 0.22), inlay(circle(560, 560, 400), 'tint', 0.25), ['k', circle(500, 500, 330), 5], ['k', circle(500, 500, 165), 5], ...range(12).map((i): Shape => { const a = (i / 12) * 6.283; return ['k', line(500, 500, 500 + 490 * Math.cos(a), 500 + 490 * Math.sin(a)), 4]; }), on(ngon(500, 500, 46, 6), 'metal'));
  if (style === 'stonehenge') { s.length = 0; range(30).forEach((i) => { const a = (i / 30) * 6.283; s.push(['p', poly([[-17, -34], [17, -34], [17, 34], [-17, 34]].map(([x, y]): Pt => [500 + 483 * Math.cos(a) + x * Math.cos(a) - y * Math.sin(a), 500 + 483 * Math.sin(a) + x * Math.sin(a) + y * Math.cos(a)]))]); }); range(5).forEach((i) => { const a = -0.3 + (i / 5) * 5; s.push(['p', circle(500 + 230 * Math.cos(a), 500 + 230 * Math.sin(a), 36)]); }); }
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

/** Impact craters from above. */
export const crater = ({ style = 'simple' }: P, id: string): Art => {
  // The rim measures 700 of the 1000 units; around it lies the ground with what the impact threw out.
  const r = seeded(id);
  const rough = (q: number, k: number, n = 26, x = 500, y = 500): Pt[] => { const a = range(4).map(() => r() * 6.283); return range(n).map((i): Pt => { const t = (i / n) * 6.2832; const z = q * (1 + k * (0.5 * Math.sin(2 * t + a[0]) + 0.35 * Math.sin(5 * t + a[1]) + 0.35 * Math.sin(9 * t + a[2]) + 0.3 * (r() - 0.5))); return [x + z * Math.cos(t), y + z * Math.sin(t)]; }); };
  const ring = (outer: string, inner: string) => outer + inner;
  const s: Shape[] = [['p', smooth(fit(rough(480, 0.05), 1000, 1000))]];
  const rim = fit(rough(350, 0.018, 40), 700, 700).map(([x, y]): Pt => [x + 150, y + 150]);
  const inner = (k: number, dx = 0) => rim.map(([x, y], i): Pt => { const z = k * (1 + (k < 0.99 ? 0.012 * Math.sin(i * 1.1 + k * 40) : 0)); return [500 + (x - 500) * z + dx, 500 + (y - 500) * z + dx]; });
  const result = (): Art => ({ w: 1000, h: 1000, s, m: ['x', 0.15, 0.85] });
  // The sun stands at the top left: that wall hides from it, the opposite one shines.
  const crescent = (k: number, dx: number, tone: string, alpha: number) => s.push(['c', ring(smooth(inner(k)), smooth(inner(k * 0.97, dx).reverse())), alpha, tone]);
  if (style !== 'simple' && style !== 'complex') {
    // Worn down for millions of years: rings of low wooded hills are all that is left.
    const ridge = (k: number, q = 1) => { [13, 26].forEach((dx) => { crescent(k * 1.05, dx, '#ffffff', 0.12 * q); crescent(k * 1.05, -dx, '#000000', 0.15 * q); crescent(k * 0.97, dx, '#000000', 0.15 * q); crescent(k * 0.97, -dx, '#ffffff', 0.1 * q); }); };
    const wavy = (z: number, k: number, back = false) => { const p = rough(z, k, 44); return smooth(back ? p.reverse() : p); };
    if (style === 'coast') s.push(inlay(`${smooth(range(15).map((i): Pt => [i * 72 - 4, 470 + 26 * Math.sin(i * 1.3) - i * 5 + r() * 16]), false)}L1010 -10L-10 -10z`, 'lake2'));
    s.push(['c', ring(wavy(372, 0.05), wavy(style === 'dome' ? 330 : 305, 0.05, true)), style === 'coast' ? 0.12 : 0.75, 'hill2'], inlay(smooth(inner(0.86)), 'floor', style === 'coast' ? 0.12 : 0.7));
    ridge(1, style === 'coast' ? 0.45 : 1);
    if (style === 'dome') [0.34, 0.27, 0.2].forEach((k) => { s.push(['c', ring(wavy(350 * k + 10, 0.05), wavy(350 * k - 9, 0.05, true)), 0.8, 'hill2']); ridge(k, 0.8); });
    if (style === 'lake') {
      // The lake fills the hollow between the rim and the mountains in the middle; rivers run in and out.
      s.push(['c', ring(wavy(290, 0.1), wavy(212, 0.12, true)), 1, 'lake2'], ['k', smooth([[508, 770], [530, 850], [505, 930], [520, 1000]], false), 17, 'lake2'], ['k', smooth([[420, 235], [380, 160], [400, 60]], false), 11, 'lake2'], ['k', smooth([[640, 270], [690, 190], [680, 90]], false), 9, 'lake2']);
      ridge(0.52, 0.8);
    }
    if (style === 'coast') range(46).forEach((i) => { const t = 0.12 + (i / 45) * 2.9; s.push(inlay(circle(500 + (300 + r() * 26) * Math.cos(t), 500 + (300 + r() * 26) * Math.sin(t), 3.5 + r() * 4), 'lake2')); });
    return result();
  }
  range(34).forEach((i) => { const t = (i / 34) * 6.283 + r() * 0.12; const [a, b] = [360, 400 + r() * 96]; const w = 0.03 + r() * 0.05; s.push(inlay(poly([[500 + a * Math.cos(t - w), 500 + a * Math.sin(t - w)], [500 + b * Math.cos(t), 500 + b * Math.sin(t)], [500 + a * Math.cos(t + w), 500 + a * Math.sin(t + w)]]), 'ray', 0.3)); });
  // light on the outer slope and shade behind it
  s.push(inlay(smooth(inner(1.09, -10)), '#ffffff', 0.13), inlay(smooth(inner(1.09, 16)), '#000000', 0.16), inlay(smooth(inner(1.02)), 'ray', 0.6));
  s.push(inlay(smooth(rim), 'wall2'));
  if (style === 'complex') {
    // Slumped terraces, a flat floor and mountains in the middle
    [0.93, 0.85, 0.78].forEach((k, i) => s.push(inlay(smooth(inner(k)), i % 2 ? 'wall2' : 'floor', 0.55), ['k', smooth(inner(k + 0.01, 3)), 3, 'shade']));
    s.push(inlay(smooth(inner(0.7)), 'floor'));
  } else { s.push(inlay(smooth(inner(0.72)), 'floor', 0.5), inlay(smooth(inner(0.34)), 'floor')); range(30).forEach((i) => { const t = (i / 30) * 6.283 + r() * 0.1; s.push(['k', line(500 + 335 * Math.cos(t), 500 + 335 * Math.sin(t), 500 + (150 + r() * 80) * Math.cos(t + 0.05), 500 + (150 + r() * 80) * Math.sin(t + 0.05)), 4 + r() * 5, 'shade']); }); }
  [26, 50, 78, 108].forEach((dx) => crescent(1, dx, '#000000', 0.17));
  [-22, -46, -72].forEach((dx) => crescent(1, dx, '#ffffff', 0.1));
  range(style === 'complex' ? 26 : 12).forEach(() => { const t = r() * 6.283; const d = Math.sqrt(r()) * 460; const z = 3 + r() ** 3 * 17; if (Math.abs(d - 350) > z + 24) s.push(...pit(500 + d * Math.cos(t), 500 + d * Math.sin(t), z)); });
  if (style === 'complex') range(9).forEach((i) => { const t = i * 2.4; const d = 14 * Math.sqrt(i); const [x, y, z] = [500 + d * 1.5 * Math.cos(t), 500 + d * Math.sin(t), 30 - i * 1.6 + r() * 8]; s.push(inlay(poly([[x - z, y + z * 0.7], [x - z * 0.2, y - z * 0.8], [x + z * 0.1, y - z], [x + z * 0.2, y + z * 0.8]]), 'peak'), inlay(poly([[x + z * 0.1, y - z], [x + z * 1.15, y + z * 0.75], [x + z * 0.2, y + z * 0.8]]), '#000000', 0.42)); });
  return result();
};

/** Space probes with two long solar wings, metres: `span` across the wings, `panel` their depth, `body` [width, height], `dish` antenna diameter. */
export const probe = ({ span = 32, panel = 2.25, body = [2.8, 2], dish = 2.2, parts = 5 }: P): Art => {
  const k = 1000 / span;
  const [bw, bh] = (body as number[]).map((v) => v * k);
  const d = dish * k;
  const deep = Math.max(panel * k, bh) / 2;
  const H = deep + Math.max(deep, bh / 2 + d * 0.55);
  const y = H - deep;
  const arm = bw * 0.55;
  const wing = 500 - bw / 2 - arm;
  const h = panel * k;
  const s: Shape[] = [on(rect(wing - 2, y - h * 0.05, 1004 - 2 * wing, h * 0.1), 'metal')];
  for (const x of [0, 1000 - wing]) {
    s.push(on(rect(x, y - h / 2, wing, h), 'solar'), ['k', line(x, y, x + wing, y), 2.4]);
    for (let i = 1; i < parts; i++) s.push(['k', line(x + (wing * i) / parts, y - h / 2, x + (wing * i) / parts, y + h / 2), 5]);
  }
  s.push(['p', rect(500 - bw / 2, y - bh / 2, bw, bh, 3)], ['k', line(500 - bw / 2, y + bh * 0.1, 500 + bw / 2, y + bh * 0.1), 3]);
  s.push(on(rect(498, y - bh / 2 - d * 0.55, 4, d * 0.5), 'metal'), on(`M${500 - d / 2} ${y - bh / 2 - d * 0.42}Q500 ${y - bh / 2 + d * 0.14} ${500 + d / 2} ${y - bh / 2 - d * 0.42}z`, 'cabin'));
  return { w: 1000, h: H, s, ms: { width: ['x', 0, 1] } };
};
