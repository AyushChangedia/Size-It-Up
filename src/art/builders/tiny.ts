import { circle, ellipse, fit, line, ngon, poly, rect, seeded, smooth, type Pt } from '../path';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
type Pt3 = [number, number, number];
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
const GOLDEN = 2.39996;
/** Turns a point in space, so that nothing is seen exactly along an axis. */
const turn = ([x, y, z]: Pt3, a = 0.42, b = 0.63, c = 0.21): Pt3 => {
  [x, z] = [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
  [y, z] = [y * Math.cos(b) - z * Math.sin(b), y * Math.sin(b) + z * Math.cos(b)];
  return [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c), z];
};

/** The nucleus of an atom with its true number of protons and neutrons, packed as tightly as marbles. */
export const nucleus = ({ p = 2, n = 2 }: P, id: string): Art => {
  const r = seeded(id);
  const all: Pt3[] = [];
  const reach = Math.ceil(Math.cbrt((p + n) / 2)) + 2;
  for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) for (let k = -reach; k <= reach; k++) if ((i + j + k) % 2 === 0) all.push([i - 0.5, j - 0.5, k - 0.5]);
  const balls = all.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, p + n).map((q) => turn(q)).sort((a, b) => a[2] - b[2]);
  // Shuffled, but always the same way
  const kinds = [...range(p).map(() => 'proton'), ...range(n).map(() => 'neutron')];
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const q = Math.SQRT1_2 * 1.04;
  const [x0, y0] = [Math.min(...balls.map((b) => b[0])) - q, Math.min(...balls.map((b) => b[1])) - q];
  const w = Math.max(...balls.map((b) => b[0])) + q - x0;
  const k = 1000 / w;
  const h = (Math.max(...balls.map((b) => b[1])) + q - y0) * k;
  const s = balls.flatMap(([x, y], i): Shape[] => { const c = circle((x - x0) * k, (y - y0) * k, q * k); return [['k', c, q * k * 0.1], on(c, kinds[i])]; });
  return { w: 1000, h, s, m: ['x', 0, 1] };
};

/** A proton (uud) or neutron (udd): three quarks held together by the strong force. */
export const quarks = ({ q = 'uud' }: P): Art => {
  const at: Pt[] = [[330, 350], [690, 390], [470, 700]];
  const s: Shape[] = [['p', circle(500, 500, 500), '', 0.55], ['s', circle(500, 500, 488), 24, 0.8]];
  // The force between them, drawn as springs
  at.forEach((a, i) => { const b = at[(i + 1) % 3]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [c, d] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; s.push(['s', smooth(range(61).map((j): Pt => { const t = j / 60; const u = 18 * Math.sin(t * Math.PI * 14); return [a[0] + c * l * t - d * u, a[1] + d * l * t + c * u]; }), false), 13, 1, 'force']); });
  at.forEach(([x, y], i) => { const kind = q[i] as string; s.push(['k', circle(x, y, 132), 16], on(circle(x, y, 132), kind === 'u' ? 'up' : 'down'), ['t', kind, x, y + 40, 130, 'cut']); });
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

/** Threads and tubes are known by their thickness, whatever stretch of them is shown. */
const THICK: Art['ms'] = { width: ['y', 0, 1], diameter: ['y', 0, 1], height: ['y', 0, 1] };

/** Atoms in rows: unit cells of crystals, the carbon ball C60 and a tube of carbon. */
export const crystal = ({ style = 'salt', a = 0.28 }: P): Art => {
  if (style === 'tube') {
    // An armchair tube of 7 rings around: distances in tenths of a nanometre
    const [W, H] = [1000, 1000 * a];
    const R = (7 * 4.26) / (2 * Math.PI);
    const k = (H - 14) / (2 * R);
    const X = (z: number) => z * k;
    const Y = (c: number) => H / 2 - R * k * Math.cos(c / R);
    const bond = (list: [number, number, number, number][]) => list.filter(([, z, , y]) => z > -1.3 && y > -1.3 && X(z) < W + 9 && X(y) < W + 9).map(([c, z, d, y]) => line(Math.min(W - 6.5, Math.max(6.5, X(z))), Y(c), Math.min(W - 6.5, Math.max(6.5, X(y))), Y(d))).join('');
    const rows = Math.ceil(W / (2.46 * k)) + 1;
    const mesh = (from: number, to: number) => bond(range(8).flatMap((i) => range(rows).flatMap((j): [number, number, number, number][] => { const [c, z] = [i * 4.26, j * 2.46]; return [[c, z, c + 1.42, z], [c + 1.42, z, c + 2.13, z + 1.23], [c + 1.42, z, c + 2.13, z - 1.23], [c + 2.13, z + 1.23, c + 3.55, z + 1.23], [c + 3.55, z + 1.23, c + 4.26, z], [c + 3.55, z + 1.23, c + 4.26, z + 2.46]]; })).filter(([c, , d]) => Math.min(c, d) >= from * R - 0.8 && Math.max(c, d) <= to * R + 0.8));
    return { w: W, h: H, ms: THICK, s: [['p', rect(0, 0, W, H, 6), '', 0.28], ['s', mesh(Math.PI, 2 * Math.PI), 7, 0.8, 'shade'], ['s', mesh(0, Math.PI), 13], ['s', `${line(3, 7, W - 3, 7)}${line(3, H - 7, W - 3, H - 7)}`, 14]] };
  }
  if (style === 'c60') {
    const f = (1 + Math.sqrt(5)) / 2;
    const v: Pt3[] = [];
    for (const [x, y, z] of [[0, 1, 3 * f], [1, 2 + f, 2 * f], [f, 2, 2 * f + 1]]) for (const i of [-1, 1]) for (const j of [-1, 1]) for (const l of x ? [-1, 1] : [1]) for (const t of [[x * l, y * i, z * j], [y * i, z * j, x * l], [z * j, x * l, y * i]] as Pt3[]) v.push(turn(t, 0.3, 0.5, 0.2));
    const R = Math.hypot(...v[0]);
    const [q, k] = [R * 0.12, 500 / (R * 1.12)];
    const at = (p: Pt3): Pt => [500 + p[0] * k, 500 + p[1] * k];
    const bonds = v.flatMap((p, i) => v.slice(i + 1).filter((o) => Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) < 2.05).map((o) => [p, o] as const));
    const net = (front: boolean) => bonds.filter(([p, o]) => p[2] + o[2] > 0 === front).map(([p, o]) => line(...at(p), ...at(o))).join('');
    const s: Shape[] = [['p', circle(500, 500, 499), '', 0.16], ['s', net(false), 15, 0.9, 'shade'], ...v.filter((p) => p[2] <= 0).map((p) => on(circle(...at(p), q * k * 0.72), 'shade')), ['s', net(true), 24, 1, 'bond'], ...v.filter((p) => p[2] > 0).sort((p, o) => p[2] - o[2]).map((p): Shape => ['p', circle(...at(p), q * k)])];
    return { w: 1000, h: 1000, s, m: ['x', 0.06, 0.94], ms: { centres: ['x', 0.5 - 1 / 2.24, 0.5 + 1 / 2.24] } };
  }
  // One cube of the crystal, seen from the front with a little of its depth
  const salt = style === 'salt';
  const atoms: [Pt3, string, number][] = [];
  if (salt) for (const z of [0, 0.5, 1]) for (const y of [0, 0.5, 1]) for (const x of [0, 0.5, 1]) atoms.push([[x, y, z], (x + y + z) % 1 ? 'sodium' : 'chlorine', (x + y + z) % 1 ? 0.085 : 0.125]);
  else {
    for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) atoms.push([[x, y, z], '', 0.085]);
    for (const q of [0, 1]) atoms.push([[0.5, 0.5, q], '', 0.085], [[0.5, q, 0.5], '', 0.085], [[q, 0.5, 0.5], '', 0.085]);
    atoms.push([[0.25, 0.25, 0.25], 'tint', 0.085], [[0.75, 0.75, 0.25], 'tint', 0.085], [[0.75, 0.25, 0.75], 'tint', 0.085], [[0.25, 0.75, 0.75], 'tint', 0.085]);
  }
  const [r, depth] = [salt ? 0.125 : 0.085, 0.34];
  const L = 1000 / (1 + depth + 2 * r);
  const at = ([x, y, z]: Pt3): Pt => [(r + x + (1 - z) * depth) * L, (r + (1 - y) + z * depth * 0.72) * L];
  const H = (1 + depth * 0.72 + 2 * r) * L;
  const join = atoms.flatMap(([p], i) => atoms.slice(i + 1).filter(([o]) => { const d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]); return salt ? d < 0.51 : d < 0.45; }).map(([o]) => [p, o] as const));
  const s: Shape[] = [];
  if (!salt) for (const [p, o] of [[[0, 0, 0], [1, 0, 0]], [[0, 1, 0], [1, 1, 0]], [[0, 0, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0]], [[0, 0, 0], [0, 0, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]], [[0, 0, 1], [1, 0, 1]], [[0, 1, 1], [1, 1, 1]], [[0, 0, 1], [0, 1, 1]], [[1, 0, 1], [1, 1, 1]]] as [Pt3, Pt3][]) s.push(['s', line(...at(p), ...at(o)), 7, 0.55, 'edge']);
  for (const z of range(salt ? 3 : 5).map((i) => i / (salt ? 2 : 4))) {
    s.push(...join.filter(([p, o]) => Math.max(p[2], o[2]) === z).map(([p, o]): Shape => ['s', line(...at(p), ...at(o)), salt ? 20 : 26, 1, 'bond']));
    s.push(...atoms.filter(([p]) => p[2] === z).map(([p, tone, q]): Shape => (tone ? on(circle(...at(p), q * L), tone) : ['p', circle(...at(p), q * L)])));
  }
  return { w: 1000, h: H, s, m: ['x', r * L * 0.001, (1 + r) * L * 0.001] };
};

/** Larger machines of the cell: actin | microtubule | barrel | shell | bilayer. */
export const complex = ({ style = 'actin', a = 0.3 }: P): Art => {
  const W = 1000;
  const H = W * a;
  const s: Shape[] = [];
  if (style === 'actin') {
    // Two strings of beads wound around each other
    const r = H * 0.4;
    const step = (W - 2 * r) / 13;
    range(14).map((i) => ({ x: r + i * step, d: i % 2 ? 1 : -1, t: ((r + i * step) / W) * Math.PI * 1.15 + 0.35 })).sort((p, q) => p.d * Math.sin(p.t) - q.d * Math.sin(q.t)).forEach(({ x, d, t }) => { const c = circle(x, H / 2 + d * (H / 2 - r) * Math.cos(t), r); s.push(['k', c, r * 0.08], d > 0 ? ['p', c] : on(c, 'strand')); });
    s.push(['s', line(W * 0.3, 3, W * 0.3 + 1, 3), 6, 0.2], ['s', line(W * 0.7, H - 3, W * 0.7 + 1, H - 3), 6, 0.2]);
    return { w: W, h: H, s, ms: THICK };
  }
  if (style === 'microtubule') {
    const c = Math.round(W / (H * 0.17));
    const u = W / c;
    [-3, 3, -2, 2, -1, 1, 0].forEach((j) => { const t = (j * 2 * Math.PI) / 13; const ry = H * 0.135 * Math.max(0.45, Math.cos(t) ** 0.7); const y = H / 2 + (H / 2 - H * 0.062) * Math.sin(t) * (Math.abs(j) === 3 ? 1.007 : 1); range(c).forEach((i) => { const b = ellipse((i + 0.5) * u, Math.min(H - ry, Math.max(ry, y)), u / 2, ry); s.push(['k', b, 5], (i + ((j + 9) >> 1)) % 2 ? ['p', b] : on(b, 'strand')); }); });
    return { w: W, h: H, s, ms: THICK };
  }
  if (style === 'barrel') {
    // Eleven strands stand like the staves of a barrel around the part that glows
    const w = 1000 / a;
    const [r, top, end] = [w / 2 - 44, 86, 914];
    const stave = (t: number, lean: number): Pt[] => range(9).map((i) => { const q = t + lean * (i / 8 - 0.5); return [w / 2 + r * Math.sin(q), top + ((end - top) * i) / 8]; });
    const n = 6;
    s.push(['p', rect(0, 0, w, 1000, w * 0.3), '', 0.22]);
    range(n - 1).forEach((i) => s.push(['s', smooth(stave(-1.15 + (i * 2.3) / (n - 2), -0.7), false), 50, 1, 'shade']));
    s.push(on(ellipse(w / 2, 500, 118, 84, 30), 'light', 0.5), on(ellipse(w / 2, 500, 84, 54, 30), 'light'));
    range(n).forEach((i) => { const t = -1.32 + (i * 2.64) / (n - 1); s.push(['s', smooth(stave(t, 0.75), false), 78 * Math.cos(t * 0.72)]); });
    range(n - 1).forEach((i) => { const y = i % 2 ? end : top; const lean = i % 2 ? 0.375 : -0.375; const [p, q] = [0, 1].map((j) => w / 2 + r * Math.sin(-1.32 + ((i + j) * 2.64) / (n - 1) + lean)); const d = i % 2 ? 1 : -1; s.push(['s', `M${p} ${y}C${p} ${y + d * 78} ${q} ${y + d * 78} ${q} ${y}`, 26, 1, 'strand']); });
    return { w, h: 1000, s, m: ['y', 0, 1] };
  }
  if (style === 'shell') {
    s.push(['p', circle(500, 500, 500)]);
    range(34).forEach((i) => { const q = Math.acos(1 - (i + 0.5) / 34); const [x, y] = [500 + 432 * Math.sin(q) * Math.cos(i * GOLDEN), 500 + 432 * Math.sin(q) * Math.sin(i * GOLDEN)]; const b = ellipse(x, y, 104 * Math.max(0.5, Math.cos(q)), 104, (i * GOLDEN * 180) / Math.PI); s.push(['k', b, 9], ['c', b, 1, i % 2 ? 'strand' : 'tint']); });
    // A window onto the iron inside
    s.push(inlay(circle(500, 500, 268), 'shade'), inlay(circle(500, 500, 240), 'dark'));
    range(38).forEach((i) => { const q = 186 * Math.sqrt((i + 0.5) / 38); s.push(['k', circle(500 + q * Math.cos(i * GOLDEN), 500 + q * Math.sin(i * GOLDEN), 34), 5], on(circle(500 + q * Math.cos(i * GOLDEN), 500 + q * Math.sin(i * GOLDEN), 34), 'core')); });
    return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
  }
  // Two layers of fat molecules, heads outwards, and a protein that reaches through
  const c = Math.round(W / (H * 0.16));
  const u = W / c;
  const r = u * 0.48;
  range(c).forEach((i) => { const x = (i + 0.5) * u; for (const d of [-1, 1]) for (const e of [-1, 1]) { const y = H / 2 + d * (H / 2 - 2 * r); s.push(['s', `M${x + e * r * 0.42} ${y}q${e * 5} ${-d * H * 0.06} 0 ${-d * H * 0.12}t${e * 2} ${-d * (H / 2 - 2 * r - H * 0.135)}`, u * 0.15, 1, 'tails']); } });
  range(c).forEach((i) => { for (const y of [r, H - r]) s.push(['p', circle((i + 0.5) * u, y, r)]); });
  const pore = smooth([[W * 0.62, H * 0.03], [W * 0.69, H * 0.03], [W * 0.715, H * 0.24], [W * 0.69, H * 0.5], [W * 0.72, H * 0.78], [W * 0.69, H * 0.97], [W * 0.61, H * 0.97], [W * 0.585, H * 0.76], [W * 0.61, H * 0.5], [W * 0.59, H * 0.22]]);
  s.push(['k', pore, 8], on(pore, 'subunit'), ['k', smooth([[W * 0.655, H * 0.08], [W * 0.645, H * 0.36], [W * 0.655, H * 0.62], [W * 0.65, H * 0.92]], false), 9, 'shade']);
  return { w: W, h: H, s, m: ['y', 0, 1] };
};

/** Virus shells: bumps (a ball of knobs) | adeno (twenty faces with twelve feelers) | hairy (twenty faces under a coat of fibres). */
export const capsid = ({ style = 'bumps', n = 60, size = 1, flat = false }: P): Art => {
  const s: Shape[] = [];
  if (style === 'bumps') {
    s.push(['p', circle(500, 500, 500)]);
    range(n).forEach((i) => { const q = Math.acos(1 - ((i + 0.5) / n) * 0.96); const t = i * GOLDEN; const b = (900 / Math.sqrt(n)) * size * 0.56; const e = ellipse(500 + 480 * Math.sin(q) * Math.cos(t), 500 + 480 * Math.sin(q) * Math.sin(t), b * Math.max(0.22, Math.cos(q)), b, (t * 180) / Math.PI); s.push(['k', e, 7, 'shade'], inlay(e, flat ? 'strand' : 'tint', flat ? 1 : 0.9)); });
    return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
  }
  // The body measures from corner to corner; feelers and fibres stand out beyond it.
  const hairy = style === 'hairy';
  const R = hairy ? 310 : 385;
  const corner = range(6).map((i): Pt => { const t = (i * Math.PI) / 3; return [500 + R * Math.cos(t), 500 + R * Math.sin(t)]; });
  if (hairy) range(150).forEach((i) => { const t = (i / 150) * 6.2832; const [x, y] = [Math.cos(t), Math.sin(t)]; const u = ((t + Math.PI / 6) % (Math.PI / 3)) - Math.PI / 6; const e = (R * Math.cos(Math.PI / 6)) / Math.cos(Math.PI / 6 - Math.abs(u)); s.push(['s', line(500 + e * 0.95 * x, 500 + e * 0.95 * y, 500 + (e + 118 + 30 * Math.sin(i * 7)) * x, 500 + (e + 118 + 30 * Math.cos(i * 5)) * y), 5, 1, 'fibre']); });
  else corner.forEach(([x, y]) => { const [c, d] = [(x - 500) / R, (y - 500) / R]; s.push(['s', line(x - c * 20, y - d * 20, 500 + 482 * c, 500 + 482 * d), 12, 1, 'spike'], on(circle(500 + 476 * c, 500 + 476 * d, 24), 'spike')); });
  const face: Pt[] = [[500 + R * 0.58, 500 - R * 0.336], [500 - R * 0.58, 500 - R * 0.336], [500, 500 + R * 0.668]];
  s.push(['p', ngon(500, 500, R, 6, 0)]);
  const near = (t: Pt) => [...face].sort((p, q) => Math.hypot(p[0] - t[0], p[1] - t[1]) - Math.hypot(q[0] - t[0], q[1] - t[1]));
  s.push(['k', poly(face), 9], ...corner.map((t): Shape => ['k', line(...t, ...near(t)[0]), 8]));
  // Knobs in rows on the middle face
  const m = hairy ? 9 : 6;
  range(m + 1).forEach((i) => range(m + 1 - i).forEach((j) => { const [p, q] = [i / m, j / m]; const l = 1 - p - q; s.push(inlay(circle(face[0][0] * p + face[1][0] * q + face[2][0] * l, face[0][1] * p + face[1][1] * q + face[2][1] * l, (R * 0.42) / m), 'tint', 0.75)); }));
  return { w: 1000, h: 1000, s, m: ['x', 0.5 - R / 1000, 0.5 + R / 1000] };
};

/** Single cells and their parts, each with the features that a microscope shows. */
export const life = ({ style = 'amoeba', a = 0.5 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = W * a;
  const s: Shape[] = [];
  let m: Art['m'] = ['x', 0, 1];
  const P = (pts: number[][]): Pt[] => pts.map(([x, y]) => [W * x, H * y]);
  const blob = (pts: number[][], k = 0.17) => smooth(fit(P(pts), W, H, k), true, k);
  if (style === 'amoeba') {
    s.push(['p', blob([[0, 0.62], [0.06, 0.46], [0.2, 0.42], [0.28, 0.26], [0.24, 0.1], [0.31, 0.02], [0.38, 0.14], [0.42, 0.28], [0.56, 0.24], [0.66, 0.08], [0.74, 0], [0.79, 0.08], [0.72, 0.24], [0.74, 0.36], [0.9, 0.34], [1, 0.42], [0.96, 0.54], [0.82, 0.58], [0.7, 0.68], [0.74, 0.86], [0.68, 0.98], [0.6, 0.92], [0.54, 0.74], [0.42, 0.72], [0.34, 0.86], [0.25, 0.92], [0.22, 0.8], [0.26, 0.68], [0.1, 0.7]])]);
    s.push(inlay(ellipse(W * 0.47, H * 0.5, 74, 58, 15), 'nucleus', 0.9), inlay(circle(W * 0.62, H * 0.47, 50), 'vacuole', 0.85), ...range(6).map((i): Shape => inlay(ellipse(W * (0.3 + i * 0.075), H * (0.4 + (i % 3) * 0.12), 20 + r() * 12, 15 + r() * 8, r() * 90), 'organelle', 0.85)), ...range(46).map((): Shape => inlay(circle(W * (0.14 + r() * 0.72), H * (0.4 + r() * 0.28), 3 + r() * 5), 'shade', 0.5)));
  } else if (style === 'euglena') {
    s.push(['p', blob([[0, 0.6], [0.08, 0.48], [0.24, 0.2], [0.46, 0.02], [0.7, 0.06], [0.9, 0.26], [1, 0.46], [0.97, 0.66], [0.84, 0.86], [0.6, 1], [0.36, 0.92], [0.16, 0.72]])]);
    s.push(...range(16).map((i): Shape => inlay(ellipse(W * (0.2 + (i % 8) * 0.085 + r() * 0.02), H * (i < 8 ? 0.36 : 0.66) + (r() - 0.5) * H * 0.16, 40, H * 0.12, (r() - 0.5) * 60), 'chloroplast', 0.9)), inlay(circle(W * 0.42, H * 0.52, H * 0.17), 'nucleus'), inlay(ellipse(W * 0.9, H * 0.4, 22, H * 0.09), 'eyespot'), ...range(7).map((i): Shape => ['k', smooth(P([[0.12 + i * 0.11, 0.14 + Math.abs(i - 4) * 0.06], [0.18 + i * 0.11, 0.5], [0.16 + i * 0.11, 0.94 - Math.abs(i - 4) * 0.05]]), false), 3, 'shade']));
  } else if (style === 'chlamydomonas') {
    // Two whips row it along; the published size is that of the body.
    const T = 1160;
    for (const d of [-1, 1]) s.push(['s', `M${500 + d * 40} 440C${500 + d * 60} 180 ${500 + d * 250} 20 ${500 + d * 380} 130S${500 + d * 470} 420 ${500 + d * 484} 560`, 15, 1, 'whip']);
    s.push(['p', smooth(fit([[500, 400], [620, 440], [730, 560], [780, 740], [720, 940], [580, 1050], [420, 1050], [280, 940], [220, 740], [270, 560], [380, 440]], 660, 730).map(([x, y]): Pt => [x + 170, y + 420]))]);
    s.push(inlay(`M250 720C230 960 380 1100 500 1100S770 960 750 720C700 830 620 860 500 860S300 830 250 720z`, 'chloroplast'), inlay(circle(500, 720, 100), 'nucleus'), inlay(circle(500, 720, 40), 'nucleolus'), inlay(circle(500, 990, 62), 'pale'), inlay(ellipse(706, 730, 24, 40, 15), 'eyespot'), inlay(circle(440, 500, 26), 'vacuole'), inlay(circle(560, 500, 26), 'vacuole'));
    return { w: W, h: T, s, m: ['x', 0.17, 0.83] };
  } else if (style === 'giardia') {
    const h = 1000; const w = 760;
    for (const d of [-1, 1]) for (const [y, dx, dy] of [[330, 260, -60], [560, 230, 190], [760, 160, 210], [930, 60, 60]]) s.push(['s', `M${w / 2 + d * 40} ${y}q${d * dx * 0.5} ${dy * 0.1} ${d * dx * 0.8} ${dy * 0.6}t${d * dx * 0.42} ${dy * 0.3}`, 10, 1, 'whip']);
    s.push(['p', smooth(fit([[0.5, 0], [0.7, 0.03], [0.88, 0.16], [0.95, 0.34], [0.86, 0.56], [0.7, 0.76], [0.56, 0.96], [0.5, 1], [0.44, 0.96], [0.3, 0.76], [0.14, 0.56], [0.05, 0.34], [0.12, 0.16], [0.3, 0.03]], 520, h).map(([x, y]): Pt => [x + 120, y]))]);
    s.push(...[-1, 1].flatMap((d): Shape[] => [inlay(ellipse(w / 2 + d * 108, 320, 74, 104, d * -8), 'pale'), inlay(ellipse(w / 2 + d * 108, 330, 40, 58, d * -8), 'nucleus')]), ['k', line(w / 2, 180, w / 2, 900), 14, 'shade'], ['k', smooth([[w / 2 - 84, 590], [w / 2, 640], [w / 2 + 84, 590]], false), 34, 'shade'], ['k', smooth([[w / 2 - 190, 420], [w / 2 - 150, 150], [w / 2, 90], [w / 2 + 150, 150], [w / 2 + 190, 420]], false), 9, 'shade']);
    return { w, h, s, m: ['y', 0, 1] };
  } else if (style === 'toxoplasma') s.push(['p', blob([[0, 0.72], [0.08, 0.4], [0.26, 0.12], [0.5, 0], [0.76, 0.08], [0.94, 0.34], [1, 0.52], [0.9, 0.56], [0.74, 0.6], [0.56, 0.74], [0.38, 0.92], [0.18, 1], [0.04, 0.9]])], inlay(ellipse(W * 0.32, H * 0.54, 96, 84), 'nucleus'), inlay(ellipse(W * 0.5, H * 0.36, 60, 34, -20), 'chloroplast'), ...range(6).map((i): Shape => inlay(ellipse(W * (0.66 + i * 0.045), H * (0.3 + (i % 2) * 0.1), 26, 11, 20), 'organelle')), ['k', smooth(P([[0.95, 0.4], [0.9, 0.44], [0.93, 0.54]]), false), 12, 'shade']);
  else if (style === 'sporozoite') s.push(['p', blob([[0, 0.98], [0.1, 0.64], [0.3, 0.22], [0.52, 0], [0.74, 0.1], [0.92, 0.42], [1, 0.72], [0.9, 0.66], [0.72, 0.5], [0.52, 0.46], [0.32, 0.64], [0.14, 0.92]])], inlay(ellipse(W * 0.46, H * 0.24, 72, H * 0.14), 'nucleus'), ...range(7).map((i): Shape => inlay(ellipse(W * (0.66 + i * 0.035), H * (0.28 + i * 0.05), 16, H * 0.05, 30), 'organelle')));
  else if (style === 'trypanosome') {
    const f = (x: number) => H * 0.5 + H * 0.3 * Math.sin(x * 8.2 + 0.4) * (0.55 + 0.45 * x);
    const q = (x: number) => H * 0.17 * Math.sin(Math.PI * Math.min(1, x / 0.86)) ** 0.7 + 3;
    const xs = range(33).map((i) => i / 32);
    const wave = (x: number) => f(x) - q(x) - H * 0.13 * Math.max(0, Math.sin(x * 30)) - 6;
    s.push(on(smooth([...xs.filter((x) => x < 0.88).map((x): Pt => [W * (0.02 + x * 0.98), wave(x)]), ...xs.filter((x) => x < 0.88).reverse().map((x): Pt => [W * (0.02 + x * 0.98), f(x)])], true, 0.15), 'veil', 0.85), ['p', smooth([...xs.map((x): Pt => [4 + (W - 8) * x, f(x) - q(x) * (x > 0.97 ? 0.2 : 1)]), ...[...xs].reverse().map((x): Pt => [4 + (W - 8) * x, f(x) + q(x) * (x > 0.97 ? 0.2 : 1)])], true, 0.15)], ['s', smooth(xs.map((x): Pt => [Math.min(W - 5, W * (0.02 + x * 0.98)), x < 0.87 ? wave(x) : f(x)]), false), 8, 1, 'whip']);
    s.push(inlay(ellipse(W * 0.46, f(0.46), 58, H * 0.12, 20), 'nucleus'), inlay(circle(W * 0.05, f(0.05), 9), 'nucleolus'), ...range(14).map((i): Shape => inlay(circle(W * (0.12 + i * 0.05), f(0.12 + i * 0.05) + (r() - 0.5) * H * 0.12, 6), 'shade', 0.6)));
  } else if (style === 'noctiluca') {
    s.push(['s', 'M560 930C700 1010 760 1130 640 1180S430 1150 470 1090', 40, 1, 'whip'], ['p', circle(500, 500, 500), '', 0.9]);
    s.push(...range(22).map((i): Shape => { const t = i * 0.2856 + r() * 0.1; const q = 330 + r() * 130; return ['k', `M${500 + 40 * Math.cos(t)} ${640 + 40 * Math.sin(t)}Q${500 + q * 0.5 * Math.cos(t + 0.2)} ${590 + q * 0.5 * Math.sin(t + 0.2)} ${500 + q * Math.cos(t)} ${500 + q * Math.sin(t)}`, 5, 'pale']; }), inlay(smooth([[430, 990], [470, 760], [530, 760], [580, 990]]), 'shade', 0.6), inlay(circle(500, 650, 62), 'nucleus'), ...range(70).map((): Shape => { const t = r() * 6.283; const q = 476 * Math.sqrt(r()); return inlay(circle(500 + q * Math.cos(t), 500 + q * Math.sin(t), 4 + r() * 6), 'spark'); }));
    return { w: W, h: 1200, s, m: ['x', 0, 1] };
  } else if (style === 'coccolith') {
    s.push(['p', circle(500, 500, 470)]);
    // Round plates that overlap like shields; those at the rim are seen from the side.
    for (const [q, n, t0] of [[1.32, 9, 0.2], [0.72, 5, 0.5], [0, 1, 0]]) range(n).forEach((i) => {
      const t = t0 + (i / n) * 6.283; const [x, y, c] = [500 + 451 * Math.sin(q) * Math.cos(t), 500 + 451 * Math.sin(q) * Math.sin(t), Math.max(0.34, Math.cos(q))]; const e = (k: number) => ellipse(x, y, 192 * k * c, 192 * k, (t * 180) / Math.PI);
      const spin = (k: number, u: number): Pt => { const [p, o] = [192 * k * c * Math.cos(u), 192 * k * Math.sin(u)]; return [x + p * Math.cos(t) - o * Math.sin(t), y + p * Math.sin(t) + o * Math.cos(t)]; };
      s.push(['k', e(1), 12, 'shade'], on(e(q > 1.2 ? 0.985 : 1), 'plate'), ...range(q > 1 ? 14 : 22).map((j): Shape => ['k', line(...spin(0.52, (j / (q > 1 ? 14 : 22)) * 6.283), ...spin(0.93, (j / (q > 1 ? 14 : 22)) * 6.283)), 5, 'shade']), inlay(e(0.46), 'shade', 0.75), inlay(e(0.3), 'plate'));
    });
  } else if (style === 'foram') {
    // A stout star of chalk with bumpy arms
    const arms = 6;
    s.push(['p', smooth(fit(range(arms * 4).map((i): Pt => { const t = (i / (arms * 4)) * 6.283 - 0.3; const q = [1, 0.62, 0.5, 0.62][i % 4]; return [q * Math.cos(t), q * Math.sin(t)]; }), W, H, 0.13), true, 0.13)], ...range(80).map((i): Shape => { const t = i * GOLDEN; const q = 330 * Math.sqrt((i + 0.5) / 80); return inlay(circle(500 + q * Math.cos(t), H / 2 + q * a * Math.sin(t), 15), i % 2 ? 'shade' : 'tint', 0.6); }));
  } else if (style === 'xeno') {
    s.push(['p', smooth(fit(range(26).map((i): Pt => { const t = (i / 26) * 6.283; const q = 0.88 + r() * 0.12; return [q * Math.cos(t), q * Math.sin(t)]; }), W, H, 0.2), true, 0.2)]);
    range(90).forEach((i) => { const t = i * GOLDEN; const q = 440 * Math.sqrt((i + 0.5) / 90); const [x, y, b] = [500 + q * Math.cos(t), H / 2 + q * a * Math.sin(t), 21 + r() * 13]; s.push(inlay(circle(x, y, b * 1.55), 'tint', 0.8), inlay(circle(x, y, b), 'dark', 0.85)); });
  } else if (style === 'chloroplast') {
    s.push(['p', rect(0, 0, W, H, H * 0.5)], ['k', rect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9, H * 0.45), H * 0.02, 'shade'], inlay(rect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84, H * 0.42), 'tint'));
    const piles = [[0.16, 0.36, 4], [0.29, 0.6, 5], [0.41, 0.3, 5], [0.53, 0.62, 6], [0.65, 0.33, 5], [0.77, 0.62, 4], [0.86, 0.36, 3]];
    s.push(['k', smooth(P(piles.map(([x, y]) => [x, y])), false), 9, 'shade'], ['k', smooth(P([[0.12, 0.6], [0.4, 0.74], [0.62, 0.5], [0.9, 0.56]]), false), 7, 'shade']);
    piles.forEach(([x, y, n]) => range(n).forEach((i) => s.push(inlay(rect(W * x - 46, H * y + (i - n / 2) * 25, 92, 20, 10), 'disc-stack'), ['k', line(W * x - 40, H * y + (i - n / 2) * 25 + 22, W * x + 40, H * y + (i - n / 2) * 25 + 22), 4, 'shade'])));
  } else if (style === 'onion') {
    s.push(['p', poly(P([[0.03, 0], [0.97, 0.03], [1, 0.46], [0.96, 1], [0.05, 0.97], [0, 0.5]]))], inlay(poly(P([[0.045, 0.09], [0.955, 0.11], [0.982, 0.46], [0.945, 0.91], [0.062, 0.89], [0.018, 0.5]])), 'cytoplasm'), inlay(rect(W * 0.07, H * 0.18, W * 0.86, H * 0.64, H * 0.24), 'vacuole', 0.9), inlay(ellipse(W * 0.66, H * 0.24, 44, H * 0.13), 'nucleus'), inlay(circle(W * 0.665, H * 0.24, 12), 'nucleolus'));
  } else if (style === 'pine') {
    // Two bags of air on both sides of the grain
    for (const x of [0.2, 0.8]) { s.push(['p', ellipse(W * x, H * 0.6, W * 0.2, H * 0.4)], ...range(26).map((i): Shape => { const t = i * GOLDEN; const q = Math.sqrt((i + 0.5) / 26) * 0.88; return inlay(circle(W * x + W * 0.2 * q * Math.cos(t), H * 0.6 + H * 0.4 * q * Math.sin(t), 13), 'shade', 0.55); })); }
    s.push(['k', ellipse(500, H * 0.42, W * 0.27, H * 0.42), 14], on(ellipse(500, H * 0.42, W * 0.27, H * 0.42), 'body'), ['k', smooth(P([[0.34, 0.52], [0.5, 0.62], [0.66, 0.52]]), false), 12, 'shade']);
  } else if (style === 'dumbbell') s.push(['p', blob([[0, 0.5], [0.05, 0.16], [0.2, 0], [0.36, 0.06], [0.5, 0.15], [0.64, 0.06], [0.8, 0], [0.95, 0.16], [1, 0.5], [0.95, 0.84], [0.8, 1], [0.64, 0.94], [0.5, 0.85], [0.36, 0.94], [0.2, 1], [0.05, 0.84]])], ...[0.3, 0.5, 0.7].map((y): Shape => ['k', smooth(P([[0.16, y], [0.5, 0.5 + (y - 0.5) * 0.7], [0.84, y]]), false), 20, 'shade']), inlay(ellipse(500, H / 2, 34, 48), 'shade'));
  else if (style === 'dust-seed') {
    const half = (x: number) => H * (0.12 + 0.38 * Math.sin(Math.PI * x) ** 1.4);
    s.push(['p', smooth(fit([...range(17).map((i): Pt => [(W * i) / 16, H / 2 - half(i / 16)]), ...range(17).map((i): Pt => [W - (W * i) / 16, H / 2 + half(1 - i / 16)])], W, H, 0.15), true, 0.15)], inlay(ellipse(W * 0.5, H / 2, W * 0.17, H * 0.3), 'embryo'), ...[-0.7, -0.35, 0, 0.35, 0.7].map((q): Shape => ['k', smooth(range(17).map((i): Pt => [(W * (i + 0.2)) / 16.4, H / 2 + q * half(i / 16)]), false), 6, 'shade']), ...range(13).map((i): Shape => { const x = 0.08 + i * 0.07; return ['k', line(W * x, H / 2 - half(x) * 0.96, W * (x + 0.02), H / 2 + half(x) * 0.96), 5, 'shade']; }));
  } else if (style === 'pitho') s.push(['p', rect(0, 0, W, H, H * 0.5)], inlay(rect(H * 0.13, H * 0.13, W - H * 0.26, H * 0.74, H * 0.37), 'tint'), ['k', rect(H * 0.13, H * 0.13, W - H * 0.26, H * 0.74, H * 0.37), 9, 'shade'], inlay(rect(W - H * 0.52, H * 0.34, H * 0.4, H * 0.32, 14), 'cell-plug'), ...range(5).map((i): Shape => ['k', line(W - H * (0.46 - i * 0.07), H * 0.35, W - H * (0.46 - i * 0.07), H * 0.65), 7, 'shade']), ...range(40).map((): Shape => inlay(circle(W * (0.16 + r() * 0.56), H * (0.28 + r() * 0.44), 5 + r() * 8), 'shade', 0.45)));
  else if (style === 'flask') s.push(['p', blob([[0, 0.5], [0.05, 0.18], [0.2, 0], [0.4, 0.08], [0.56, 0.3], [0.7, 0.36], [0.82, 0.3], [0.93, 0.32], [1, 0.5], [0.93, 0.68], [0.82, 0.7], [0.7, 0.64], [0.56, 0.7], [0.4, 0.92], [0.2, 1], [0.05, 0.82]])], inlay(smooth(P([[0.1, 0.44], [0.24, 0.26], [0.4, 0.4], [0.34, 0.66], [0.18, 0.7]])), 'nucleoid', 0.6), ...range(30).map((): Shape => inlay(circle(W * (0.08 + r() * 0.36), H * (0.24 + r() * 0.52), 6), 'shade', 0.5)));
  return { w: W, h: H, s, m };
};
