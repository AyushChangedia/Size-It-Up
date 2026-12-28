import { circle, ellipse, fit, line, poly, rect, seeded, smooth, type Pt } from '../path';
import { wisp } from '../sky';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
type Dot = [x: number, y: number, r: number];
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
const TAU = Math.PI * 2;
/** a soft change of colour on what is there already */
const stain = (x: number, y: number, a: number, b: number, tone: string, alpha: number): Shape => ['g', x, y, a, [[0, alpha], [0.5, alpha * 0.6], [1, 0]], tone, b, true];

/** Hundreds of stars in a handful of shapes: one for each colour. */
const STARS = ['star-white', 'star-blue', 'star-gold', 'star-pink'];
const stars = (dots: Dot[], tones = STARS, alpha = 1): Shape[] => tones.map((tone, i): Shape => on(dots.filter((_, j) => j % tones.length === i).map(([x, y, q]) => circle(x, y, q)).join(''), tone, alpha));
const bell = (r: () => number) => (r() + r() + r()) / 1.5 - 1;

/** Galaxies. `type`: spiral | barred | elliptical | irregular | edge | cigar | ring | cartwheel | slice; `jet` for the beam of a giant black hole. */
export const galaxy = ({ type = 'spiral', arms = 2, tilt = 0.62, turns = 0.9, jet = false }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = type === 'edge' ? 330 : type === 'cigar' ? 560 : Math.max(230, W * tilt);
  const [cx, cy] = [W / 2, H / 2];
  const s: Shape[] = [];
  const bulge = (rx: number, ry: number, n = 9, a = 0.2, tone = 'core') => range(n).forEach((i) => { const q = 1 - i / (n + 0.6); s.push(on(ellipse(cx, cy, rx * q, ry * q), tone, a)); });
  if (type === 'elliptical') {
    s.push(['g', cx, cy, W / 2, [[0, 0.95], [0.12, 0.72], [0.35, 0.36], [0.7, 0.17], [0.97, 0.1], [1, 0]], 'core', H / 2]);
    range(5).forEach((i) => { const q = 1 - i * 0.2; s.push(['p', ellipse(cx, cy, (W / 2) * q, (H / 2) * q), '', 0.09]); });
    s.push(...stars(range(150).map((): Dot => { const a = r() * TAU; const q = 0.2 + 0.78 * r() ** 0.8; return [cx + (W / 2) * q * Math.cos(a), cy + (H / 2) * q * Math.sin(a), 1.3 + r() ** 3 * 4]; }), ['star-gold', 'star-white']));
    if (jet) s.push(['s', line(cx, cy, cx + 168, cy - 74), 9, 0.9, 'star-blue'], ['s', line(cx + 60, cy - 27, cx + 206, cy - 92), 16, 0.35, 'star-blue']);
    bulge(46, 46 * (H / W), 6, 0.35);
  } else if (type === 'edge') {
    // Seen almost from the side: a huge bulge, a thin disc and the dust that rings it
    s.push(['g', cx, cy, 330, [[0, 0.9], [0.25, 0.5], [0.6, 0.2], [1, 0]], 'core', H / 2]);
    range(5).forEach((i) => s.push(['p', ellipse(cx, cy, 330 * (1 - i * 0.17), (H / 2) * (1 - i * 0.17)), '', 0.13, 'core']));
    range(6).forEach((i) => s.push(['p', ellipse(cx, cy, (W / 2) * (1 - i * 0.12), 37 * (1 - i * 0.12)), '', 0.4, 'disc']));
    bulge(150, 74, 7, 0.32);
    s.push(['k', `M${cx - 480} ${cy + 3}A480 27 0 0 0 ${cx + 480} ${cy + 3}`, 13, 'lane'], ['k', `M${cx - 450} ${cy + 4}A450 18 0 0 0 ${cx + 450} ${cy + 4}`, 5, 'lane']);
  } else if (type === 'cigar') {
    // Newborn stars blow red-hot hydrogen out of the disc on both sides.
    for (const d of [-1, 1]) {
      s.push(['g', cx, cy + d * 135, 135, [[0, 0.5], [0.6, 0.22], [1, 0]], 'hydrogen']);
      range(13).forEach(() => { const x = bell(r) * 120; const y = 130 + r() * 130; s.push(['s', smooth([[cx + x * 0.5, cy + d * 20], [cx + x * 0.9 + bell(r) * 20, cy + d * y * 0.5], [cx + x * 1.5 + bell(r) * 40, cy + d * y]], false), 5 + r() * 13, 0.42, 'hydrogen']); });
    }
    range(7).forEach((i) => { const q = 1 - i * 0.12; s.push(['p', smooth(fit(range(16).map((j): Pt => { const t = (j / 16) * TAU; const k = q * (1 - 0.14 * r()); return [k * Math.cos(t), k * Math.sin(t) * (0.8 + 0.4 * r())]; }), W * q, 96 * q).map(([x, y]): Pt => [x + (W * (1 - q)) / 2, y + cy - 48 * q]), true, 0.14), '', 0.34, i > 3 ? 'star-white' : 'star-blue']); });
    range(11).forEach(() => { const x = cx + bell(r) * 330; s.push(['k', smooth([[x - 40 - r() * 40, cy + bell(r) * 26], [x, cy + bell(r) * 22], [x + 40 + r() * 40, cy + bell(r) * 26]], false), 5 + r() * 9, 'lane']); });
  } else if (type === 'irregular') {
    s.push(['g', cx, cy, W * 0.42, [[0, 0.5], [0.5, 0.25], [1, 0]], 'star-blue', H * 0.42]);
    s.push(['p', smooth(fit(range(13).map((i): Pt => { const a = (i / 13) * TAU; const q = 0.66 + r() * 0.34; return [q * Math.cos(a), q * Math.sin(a)]; }), W, H)), '', 0.2]);
    const bar = (q: number): Pt => { const [x, y] = [bell(r) * W * 0.29 * q, bell(r) * H * 0.075 * q]; return [cx * 0.96 + x * 0.95 + y * 0.32, cy - x * 0.32 + y * 0.95]; };
    range(4).forEach((i) => s.push(on(ellipse(cx * 0.96, cy, W * 0.27 * (1 - i * 0.18), H * 0.11 * (1 - i * 0.18), -18), 'core', 0.24)));
    s.push(...stars([...range(420).map((): Dot => [...bar(1.15), 1.4 + r() ** 3 * 6]), ...range(330).map((): Dot => { const a = r() * TAU; const q = r() ** 0.6 * 0.9; return [cx + (W / 2) * q * Math.cos(a), cy + (H / 2) * q * Math.sin(a), 1.5 + r() ** 4 * 9]; })]));
    // Clouds of glowing hydrogen where stars are born
    range(9).forEach((i) => { const a = r() * TAU; const q = 0.35 + r() * 0.45; const z = i ? 8 + r() * 13 : 38; const [x, y] = [cx + (W / 2) * q * Math.cos(a), cy + (H / 2) * q * Math.sin(a)]; s.push(['g', x, y, z * 2, [[0, 0.7], [1, 0]], 'hydrogen'], on(circle(x, y, z * 0.6), 'hydrogen', 0.6)); });
  } else if (type === 'ring' || type === 'cartwheel') {
    const wheel = type === 'cartwheel';
    s.push(['p', ellipse(cx, cy, W / 2, H / 2), '', 0.12]);
    const [big, thick] = wheel ? [0.44, 0.11] : [0.375, 0.24];
    range(6).forEach((i) => s.push(['s', ellipse(cx, cy, W * big, H * big), W * thick * (1 - i * 0.15), 0.2, 'star-blue']));
    if (wheel) { range(11).forEach(() => { const a = r() * TAU; s.push(['s', smooth([[cx + W * 0.13 * Math.cos(a), cy + H * 0.13 * Math.sin(a)], [cx + W * 0.27 * Math.cos(a + 0.16), cy + H * 0.27 * Math.sin(a + 0.16)], [cx + W * 0.42 * Math.cos(a + 0.12), cy + H * 0.42 * Math.sin(a + 0.12)]], false), 9 + r() * 9, 0.3, 'disc']); }); s.push(['s', ellipse(cx, cy, W * 0.115, H * 0.115), 30, 0.55, 'star-gold']); }
    const at = (q: number, a: number): Pt => [cx + W * q * Math.cos(a), cy + H * q * Math.sin(a)];
    s.push(...stars(range(560).map((): Dot => { const a = r() * TAU + bell(r) * 0.1; const q = Math.min(0.49, big + bell(r) * thick * 0.55); return [...at(q, a), 1.4 + r() ** 4 * 8]; }), ['star-blue', 'star-white', 'star-blue', 'star-blue', 'star-pink']));
    s.push(['g', cx, cy, W * 0.2, [[0, 0.85], [0.4, 0.4], [1, 0]], 'core', H * 0.2]);
    bulge(W * (wheel ? 0.06 : 0.115), H * (wheel ? 0.06 : 0.115), 8, 0.3);
  } else if (type === 'slice') {
    // A piece of a disc of stars seen edge-on, thinning out from the dusty middle: its thickness is measured.
    const h = 250;
    range(4).forEach((i) => s.push(['p', rect(0, h * (0.14 + i * 0.09), W, h * (0.72 - i * 0.18)), '', 0.12]));
    s.push(...stars(range(900).map((_, i): Dot => { const q = 1.4 + r() ** 3 * 7; return [q + r() * (W - 2 * q), i < 2 ? (i ? h - q : q) : h / 2 + bell(r) * (h / 2 - q), q]; }), [...STARS, 'star-white']));
    range(3).forEach((i) => s.push(['c', smooth([...range(21).map((j): Pt => [(j * W) / 20, h / 2 - 3 - r() * (18 - i * 5)]), ...range(21).map((j): Pt => [W - (j * W) / 20, h / 2 + 3 + r() * (18 - i * 5)])], true, 0.12), 0.45, 'lane']));
    return { w: W, h, s, m: ['y', 0, 1] };
  } else {
    const barred = type === 'barred';
    const r0 = barred ? 0.24 : 0.1;
    const q2 = Math.log(1 / r0);
    const angle = (q: number, a: number) => (a / arms) * TAU - turns * TAU * (1 - Math.log(q / r0) / q2);
    const at = (q: number, th: number): Pt => [cx + (W / 2) * q * Math.cos(th), cy + (H / 2) * q * Math.sin(th)];
    s.push(['g', cx, cy, W / 2, [[0, 0.6], [0.3, 0.3], [0.8, 0.12], [1, 0]], 'disc', H / 2], ['p', ellipse(cx, cy, W / 2, H / 2), '', 0.13]);
    // The arms end where the measured diameter does.
    const arm = (a: number, from: number, wide: number, back: number): string => {
      const [out, inn]: [Pt[], Pt[]] = [[], []];
      range(31).forEach((i) => { const t = i / 30; const q = r0 + (from - r0) * t; const w = wide * (Math.sin(Math.PI * Math.min(1, t * 0.84 + 0.16)) + 0.05); out.push(at(Math.min(1, q + w * 0.25), angle(q, a))); inn.unshift(at(Math.max(r0 * 0.6, q - w - back), angle(q, a))); });
      return smooth([...out, ...inn], true, 0.12);
    };
    range(arms).forEach((a) => s.push(['p', arm(a, 0.99, 0.25, 0), '', 0.2, 'disc'], ['p', arm(a, 0.99, 0.15, 0), '', 0.3], ['p', arm(a, 0.99, 0.07, 0), '', 0.5]));
    range(arms).forEach((a) => s.push(['s', smooth(range(22).map((i): Pt => { const q = r0 * 1.15 + (0.8 - r0) * (i / 21); return at(q * 0.93, angle(q, a)); }), false), 9, 0.4, 'lane']));
    const near = (spread: number): Pt => { const a = Math.floor(r() * arms); const q = r0 + (0.985 - r0) * r() ** 0.8; return at(Math.min(0.99, Math.max(r0, q + bell(r) * spread * 0.6 - spread * 0.2)), angle(q, a) + bell(r) * spread); };
    s.push(...stars(range(760).map((): Dot => [...near(0.16), 1.2 + r() ** 4 * 6]), ['star-blue', 'star-white', 'star-blue']));
    s.push(...stars(range(260).map((): Dot => { const a = r() * TAU; return [...at(Math.sqrt(r()) * 0.96, a), 1 + r() * 1.6]; }), ['star-gold', 'star-white']));
    s.push(...stars(range(34).map((): Dot => [...near(0.05), 4 + r() * 6]), ['hydrogen'], 0.85));
    if (barred) range(4).forEach((i) => s.push(on(ellipse(cx, cy, W * 0.15 * (1 - i * 0.12), H * 0.055 * (1 - i * 0.18), -3), 'core', 0.35)));
    s.push(['g', cx, cy, W * 0.24, [[0, 0.9], [0.4, 0.4], [1, 0]], 'core', H * 0.24]);
    bulge(W * 0.1, H * (barred ? 0.1 : 0.12), 9, 0.26);
  }
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Nebulae. `style`: cloud | dark | pillar | horsehead | crab | ring | rosette | shreds | hourglass | bubbles; `sky` = a cloud in our own air. */
export const nebula = ({ style = 'cloud', a = 0.8, sky = false }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = W * a;
  const [cx, cy] = [W / 2, H / 2];
  const s: Shape[] = [];
  const lump = (x: number, y: number, rx: number, ry: number, n: number, rough: number): Pt[] => range(n).map((i) => { const t = (i / n) * TAU; const q = 1 - rough * r(); return [x + rx * q * Math.cos(t), y + ry * q * Math.sin(t)]; });
  /** soft coloured light that never reaches beyond the picture */
  const haze = (n: number, reach: number, tone: string, alpha: number, big = 0.3) => range(n).forEach(() => { const t = r() * TAU; const q = Math.sqrt(r()) * reach; const [x, y] = [cx + cx * q * Math.cos(t), cy + cy * q * Math.sin(t)]; const z = Math.min(x, y, W - x, H - y, W * big * (0.5 + 0.5 * r())); if (z > 20) s.push(['g', x, y, z, [[0, alpha], [0.4, alpha * 0.62], [0.75, alpha * 0.2], [1, 0]], tone]); });
  const sprinkle = (n: number, reach = 0.95, big = 5): Shape[] => stars(range(n).map((): Dot => { const t = r() * TAU; const q = Math.sqrt(r()) * reach; return [cx + cx * q * Math.cos(t), cy + cy * q * Math.sin(t), 1.3 + r() ** 3 * big]; }));
  /** a wisp that runs around the middle */
  const wisp = (q: number, t: number, len: number, wide: number, alpha: number, tone?: string): Shape => ['s', smooth(range(6).map((i): Pt => { const u = t + (len * i) / 5; const k = q * (1 + bell(r) * 0.07); return [cx + cx * k * Math.cos(u), cy + cy * k * Math.sin(u)]; }), false), wide, alpha, tone];
  if (style === 'hourglass') s.push(['p', `M0 ${H * 0.1}Q${W * 0.3} ${H * 0.2} ${W * 0.47} ${H * 0.47}V${H * 0.53}Q${W * 0.3} ${H * 0.8} 0 ${H * 0.9}Q${W * 0.1} ${H / 2} 0 ${H * 0.1}z`, '', 0.75], ['p', `M${W} ${H * 0.1}Q${W * 0.7} ${H * 0.2} ${W * 0.53} ${H * 0.47}V${H * 0.53}Q${W * 0.7} ${H * 0.8} ${W} ${H * 0.9}Q${W * 0.9} ${H / 2} ${W} ${H * 0.1}z`, '', 0.75], ['s', line(20, cy, 480, cy), 9, 0.7, 'star-white'], ['s', line(520, cy, 980, cy), 9, 0.7, 'star-white'], on(circle(W / 2, H / 2, 24), 'core'));
  else if (style === 'bubbles') {
    // The two bubbles above and below the Milky Way, 50,000 light-years high, with its disc 100,000 wide.
    for (const d of [-1, 1]) {
      const lobe = `M500 250C450 ${250 + d * 60} 392 ${250 + d * 110} 395 ${250 + d * 170}C398 ${250 + d * 226} 440 ${250 + d * 247.5} 500 ${250 + d * 247.5}C560 ${250 + d * 247.5} 602 ${250 + d * 226} 605 ${250 + d * 170}C608 ${250 + d * 110} 550 ${250 + d * 60} 500 250z`;
      s.push(['p', lobe, '', 0.62], ['s', lobe, 5, 0.5, 'hydrogen'], ['g', 500, 250 + d * 160, 90, [[0, 0.5], [1, 0]]], ['k', `M452 ${250 + d * 218}Q500 ${250 + d * 236} 548 ${250 + d * 218}`, 6, 'hydrogen']);
    }
    range(5).forEach((i) => s.push(['p', ellipse(500, 250, 500 * (1 - i * 0.13), 13 * (1 - i * 0.13)), '', 0.42, 'disc']));
    s.push(['k', line(30, 251, 970, 251), 4, 'lane']);
    range(5).forEach((i) => s.push(on(ellipse(500, 250, 62 * (1 - i * 0.17), 30 * (1 - i * 0.17)), 'core', 0.5)));
    return { w: 1000, h: 500, s, m: ['y', 0, 1] };
  } else if (sky) {
    // A heap of cumulus with a flat base
    const n = 7;
    const low = range(n).map((i): Dot => { const q = H * (0.2 + 0.17 * Math.sin((Math.PI * (i + 0.5)) / n) + 0.03 * r()); const t = i / (n - 1); return [q + (W - 2 * q) * t, H - q, q]; });
    const high = range(5).map((i): Dot => { const q = H * (0.19 + 0.08 * r() + (i === 2 ? 0.05 : 0)); return [W * (0.27 + i * 0.115), i === 2 ? q : H * (0.27 + 0.1 * Math.abs(i - 2)) + H * 0.05 * r(), q]; });
    s.push(['p', poly([[H * 0.2, H], [W - H * 0.2, H], [W * 0.76, H * 0.42], [W * 0.26, H * 0.42]])], ...[...high, ...low].map(([x, y, q]): Shape => ['p', circle(x, y, q)]));
  } else if (style === 'pillar') {
    // Ragged columns of cold dust; their edges glow where starlight boils them away
    haze(16, 0.7, 'inner', 0.4, 0.42);
    haze(7, 0.5, 'hot', 0.3, 0.3);
    s.push(...sprinkle(70, 0.96, 6));
    const ragged = (pts: number[][]): Pt[] => pts.flatMap(([a, b], i): Pt[] => { const next = pts[i + 1]; if (!next) return [[W * a, H * b]]; return range(4).map((k): Pt => { const t = k / 4; const rough = k && b < 0.99 ? 1 : 0; return [W * (a + (next[0] - a) * t + rough * (r() - 0.5) * 0.026), H * Math.max(0.006, b + (next[1] - b) * t + rough * (r() - 0.5) * 0.012)]; }); });
    const columns: [number[][], number[][]][] = [
      [[[0.1, 1], [0.14, 0.86], [0.115, 0.7], [0.15, 0.56], [0.13, 0.42], [0.165, 0.3], [0.15, 0.17], [0.2, 0.08], [0.25, 0.025], [0.3, 0.004]], [[0.3, 0.004], [0.345, 0.03], [0.325, 0.075], [0.275, 0.12], [0.3, 0.2], [0.275, 0.3], [0.33, 0.4], [0.315, 0.52], [0.375, 0.62], [0.355, 0.74], [0.42, 0.85], [0.44, 1]]],
      [[[0.42, 1], [0.455, 0.88], [0.44, 0.76], [0.485, 0.64], [0.47, 0.54], [0.51, 0.44], [0.525, 0.37], [0.57, 0.325]], [[0.57, 0.325], [0.62, 0.34], [0.605, 0.395], [0.57, 0.45], [0.595, 0.56], [0.57, 0.66], [0.625, 0.78], [0.61, 0.88], [0.66, 1]]],
      [[[0.64, 1], [0.675, 0.9], [0.66, 0.82], [0.705, 0.72], [0.72, 0.62], [0.775, 0.555]], [[0.775, 0.555], [0.825, 0.575], [0.8, 0.63], [0.77, 0.7], [0.815, 0.8], [0.8, 0.9], [0.86, 1]]],
    ];
    for (const [left, right] of columns) {
      const [a, b] = [ragged(left), ragged(right)];
      const puff = ([x, y]: Pt, z: number, tone: string, alpha: number) => { const q = Math.min(z, x, y, W - x, H - y); if (q > 6) s.push(['g', x, y, q, [[0, alpha], [0.5, alpha * 0.5], [1, 0]], tone]); };
      [...a, ...b].forEach((q, i) => { if (i % 2 && q[1] < H * 0.9) puff(q, W * 0.05, 'hot', 0.34); });
      s.push(['p', smooth([...a, ...b.slice(1)], true, 0.1)]);
      // Folds in the dust, and light on the side of the young stars
      range(17).forEach((i) => { const y = 0.97 - (i * 0.055) - r() * 0.03; const near = (e: Pt[]): Pt => e.reduce((m, q) => (Math.abs(q[1] - H * y) < Math.abs(m[1] - H * y) ? q : m)); const [u, v] = [near(a), near(b)]; if (Math.abs(u[1] - H * y) > H * 0.03 || Math.abs(v[1] - H * y) > H * 0.03) return; const t = 0.5 + 0.34 * r(); const d = v[0] - u[0]; s.push(stain(u[0] + d * t, H * y, d * (0.3 + 0.24 * r()), H * 0.05, 'lane', 0.85), stain(u[0] + d * (0.04 + 0.14 * r()), H * (y - 0.02), d * 0.26, H * 0.04, 'hot', 0.5)); });
    }
    return { w: W, h: H, s, m: ['y', 0.004, 1] };
  } else if (style === 'horsehead') {
    // The dark head of a horse in front of glowing hydrogen, as in a photograph of this piece of sky
    const glow = (x: number, y: number, z: number, al: number, tone = 'hydrogen', tall = z) => s.push(['g', W * x, H * y, W * z, [[0, al], [0.5, al * 0.55], [1, 0]], tone, W * tall, true]);
    s.push(['p', rect(0, 0, W, H, 36), '', 1, 'outer']);
    glow(0.5, 0.42, 0.62, 0.6); glow(0.2, 0.62, 0.42, 0.4); glow(0.84, 0.58, 0.4, 0.4); glow(0.45, 0, 0.5, 0.3, 'umbra'); glow(0.98, 0.04, 0.4, 0.4, 'umbra'); glow(0, 0.1, 0.36, 0.4, 'umbra');
    range(40).forEach(() => glow(r(), 0.12 + 0.6 * r(), 0.01 + 0.03 * r(), 0.12 + 0.12 * r(), r() < 0.6 ? 'hot' : 'umbra', 0.1 + 0.22 * r()));
    s.push(...stars(range(64).map((): Dot => [W * (0.02 + 0.96 * r()), H * (0.02 + 0.96 * r()), 1.3 + r() ** 3 * 5])));
    // The outline, roughened again and again like the edge of a cloud
    let rim: Pt[] = [[-0.04, 1], [-0.04, 0.86], [0.07, 0.85], [0.16, 0.865], [0.24, 0.83], [0.31, 0.77], [0.35, 0.68], [0.355, 0.59], [0.325, 0.5], [0.32, 0.4], [0.35, 0.28], [0.415, 0.17], [0.47, 0.09], [0.495, 0.03], [0.53, 0.002], [0.56, 0.03], [0.57, 0.1], [0.65, 0.15], [0.73, 0.23], [0.8, 0.31], [0.85, 0.375], [0.845, 0.44], [0.79, 0.475], [0.72, 0.455], [0.66, 0.45], [0.625, 0.49], [0.62, 0.58], [0.65, 0.67], [0.71, 0.75], [0.8, 0.81], [0.88, 0.83], [0.95, 0.815], [1.04, 0.83], [1.04, 1]];
    for (const rough of [0.2, 0.18, 0.14]) rim = rim.flatMap((q, i): Pt[] => { const [a, b] = [q, rim[i + 1]]; if (!b || (a[1] > 0.89 && b[1] > 0.89)) return [q]; const o = (r() - 0.5) * rough * 2; return [q, [(a[0] + b[0]) / 2 + (b[1] - a[1]) * o, Math.max(0.002, (a[1] + b[1]) / 2 - (b[0] - a[0]) * o)]]; });
    const mist = (dx: number, dy: number) => poly(rim.map(([x, y]): Pt => [W * Math.min(1, Math.max(0, x + dx * Math.sin(y * 9))), H * Math.min(1, y + dy)]));
    s.push(['c', mist(0.014, 0.002), 0.3, 'lane'], ['c', mist(-0.012, 0.005), 0.4, 'lane'], ['c', mist(0, 0), 0.92, 'lane']);
    // Light from the left on the back of the head, faint folds inside
    rim.forEach(([x, y], i) => { if (i % 2 && y < 0.84 && x < 0.56) glow(x + 0.012, y + 0.004, 0.022 + 0.014 * r(), 0.3, 'hot'); });
    range(46).forEach(() => { const y = 0.14 + r() * 0.84; const half = 0.12 + Math.max(0, y - 0.62) * 0.9; glow(Math.min(0.97, Math.max(0.03, 0.49 + (r() - 0.42) * 2 * half)), y, 0.03 + 0.07 * r(), 0.16 + 0.12 * r(), r() < 0.55 ? 'shell' : 'umbra', 0.02 + 0.05 * r()); });
    return { w: W, h: H, s, m: ['y', 0, 1] };
  } else if (style === 'dark') {
    // So much dust that no star shines through; stars stand all around it.
    const w = 1500;
    const h = w * a;
    const around = range(420).map((): Dot => [r() * w, r() * h, 1.6 + r() ** 3 * 7]).filter(([x, y]) => Math.hypot((x - w / 2) / 500, (y - h / 2) / (500 * a)) > 0.93);
    s.push(['p', rect(0, 0, w, h, 60), '', 0.4, 'sky-night'], ...stars(around));
    const rim = (k: number, rough: number) => smooth(fit(lump(0, 0, 1, a, 15, rough), 1000 * k, 1000 * a * k).map(([x, y]): Pt => [x + w / 2 - 500 * k, y + h / 2 - 500 * a * k]));
    s.push(['p', rim(1, 0.16), '', 0.55], ['p', rim(0.9, 0.14), '', 0.75], ['p', rim(0.78, 0.12)]);
    return { w, h, s, m: ['x', 250 / w, 1 - 250 / w] };
  } else if (style === 'crab' || style === 'shreds') {
    const crab = style === 'crab';
    s.push(['p', smooth(fit(lump(cx, cy, cx, cy, 17, 0.16), W, H)), '', 0.26]);
    haze(crab ? 14 : 9, 0.5, crab ? 'inner' : 'outer', 0.4, 0.4);
    const tones = crab ? ['shell', 'hot', 'shell', 'hydrogen', 'star-green'] : ['hydrogen', 'star-green', 'hot', 'star-blue', 'shell'];
    if (crab) range(74).forEach((i) => { const t = r() * TAU; const [q0, q1] = [0.93 - r() * 0.12, 0.25 + r() * 0.45]; const u = t + bell(r) * 0.7; s.push(['s', smooth([[cx + cx * q0 * Math.cos(t), cy + cy * q0 * Math.sin(t)], [cx + cx * ((q0 + q1) / 2) * Math.cos(t + bell(r) * 0.25), cy + cy * ((q0 + q1) / 2) * Math.sin(t + bell(r) * 0.25)], [cx + cx * q1 * Math.cos(u), cy + cy * q1 * Math.sin(u)]], false), 4 + r() * 9, 0.62, tones[i % tones.length]]); });
    range(crab ? 40 : 130).forEach((i) => s.push(wisp(crab ? 0.84 + r() * 0.1 : 0.66 + r() * 0.29, r() * TAU, 0.14 + r() * 0.4, 5 + r() * 12, 0.6, tones[i % tones.length])));
    s.push(...sprinkle(18, 0.9));
    s.push(on(circle(cx, cy, 7), 'star-white'));
  } else if (style === 'ring') {
    // A dying star's shells of gas: blue inside, then green and yellow, red outside
    s.push(['g', cx, cy, cx, [[0, 0.5], [0.45, 0.45], [0.6, 0.2], [1, 0]], 'inner', cy], ['p', ellipse(cx, cy, cx, cy), '', 0.2, 'hydrogen']);
    [['#4f86d8', 0.4], ['#54b8c4', 0.47], ['#7fc890', 0.54], ['#d8d070', 0.61], ['#eeb050', 0.68], ['#e07a3c', 0.75], ['#c8482f', 0.83], ['#8f2c2a', 0.91]].forEach(([tone, q]) => { const k = q as number; s.push(['s', ellipse(cx, cy, cx * k, cy * k), 62, 0.34, tone as string]); range(9).forEach(() => s.push(wisp(k, r() * TAU, 0.2 + r() * 0.5, 9 + r() * 17, 0.36, tone as string))); });
    range(40).forEach((i) => { const t = (i / 40) * TAU + r() * 0.1; s.push(['s', line(cx + cx * 0.72 * Math.cos(t), cy + cy * 0.72 * Math.sin(t), cx + cx * 0.97 * Math.cos(t), cy + cy * 0.97 * Math.sin(t)), 4, 0.3, '#e07a3c']); });
    s.push(on(circle(cx, cy, 9), 'star-white'), ...sprinkle(12, 0.9, 4));
  } else {
    const rose = style === 'rosette';
    haze(rose ? 26 : 12, 0.86, 'outer', 0.5, 0.3);
    haze(12, 0.62, 'shell', 0.5, 0.26);
    if (!rose) haze(9, 0.34, 'inner', 0.55, 0.26);
    if (!rose) haze(4, 0.16, 'hot', 0.7, 0.14);
    s.push(['p', smooth(fit(lump(cx, cy, cx, cy, 17, 0.26), W, H)), '', 0.24, 'outer']);
    if (rose) range(6).forEach((i) => s.push(['p', `${smooth(lump(cx, cy, cx * (0.94 - i * 0.07), cy * (0.94 - i * 0.07), 15, 0.16))}${ellipse(cx, cy, cx * (0.26 + i * 0.03), cy * (0.26 + i * 0.03))}`, 'e', 0.24, i % 2 ? 'shell' : undefined]));
    else {
      range(9).forEach((i) => s.push(['p', smooth(lump(cx + bell(r) * 90, cy + bell(r) * 70 * a, cx * (0.88 - i * 0.075), cy * (0.82 - i * 0.07), 17, 0.4)), '', 0.13, i < 5 ? 'shell' : 'inner']));
      haze(10, 0.3, 'inner', 0.5, 0.2);
      haze(5, 0.14, 'hot', 0.6, 0.17);
    }
    // Dark dust that drifts in front: bands of soft puffs that follow one another, thinner towards their ends
    range(rose ? 7 : 6).forEach(() => {
      const t = r() * TAU;
      const q = (rose ? 0.42 : 0.16) + r() * 0.42;
      let [x, y, turn] = [cx + cx * q * Math.cos(t), cy + cy * q * Math.sin(t), r() * TAU];
      const wide = 26 + r() * 40;
      range(13).forEach((k) => { const z = wide * (0.35 + 0.65 * Math.sin((Math.PI * (k + 0.7)) / 13.4)) * (0.7 + 0.5 * r()); if (Math.hypot((x - cx) / (cx - z), (y - cy) / (cy - z)) < 0.86) s.push(['g', x, y, z, [[0, 0.62], [0.45, 0.42], [0.8, 0.1], [1, 0]], 'lane', z * (0.7 + 0.4 * r())]); turn += bell(r) * 0.5; x += Math.cos(turn) * z * 0.62; y += Math.sin(turn) * z * 0.5; });
    });
    s.push(...sprinkle(110, 0.95, 6), ...stars(range(rose ? 9 : 5).map((): Dot => [cx + bell(r) * 70, cy + bell(r) * 60 * a, 5 + r() * 6]), ['star-blue', 'star-white']));
  }
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** The seven sisters where they really stand, in minutes of arc from Alcyone (north up, east on the left): x, y, brightness. */
const SISTERS: Dot[] = [[0, 0, 13], [-23, 3, 10], [-23.4, -2, 6], [22.6, -16, 10], [35.6, -1, 10.5], [15.8, 9, 9.5], [31.3, -22, 9], [36.8, -11, 6], [21.7, -27, 6]];

/** Star clusters, galaxy clusters, superclusters and the cosmic web. `style`: globular | pleiades | galaxies | group | void | wall | web | flows. */
export const cluster = ({ style = 'globular', n = 220 }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  const c = 500;
  /** galaxies: a faint oval with a bright heart */
  const galaxies = (list: [number, number, number][]): Shape[] => {
    const turned = list.map(([x, y, z]) => [x, y, z, 0.3 + r() * 0.6, r() * 180] as const);
    const paint = (k: number, tones: string[], alpha: number): Shape[] => tones.map((tone, i): Shape => on(turned.filter((_, j) => j % tones.length === i).map(([x, y, z, b, t]) => ellipse(x, y, z * k, z * b * k, t)).join(''), tone, alpha));
    return [...paint(1, STARS, 0.5), ...paint(0.62, STARS, 0.65), ...paint(0.27, ['star-white'], 1)];
  };
  if (style === 'web') {
    // Galaxies line up in threads around empty bubbles; the oldest light rings it all.
    s.push(['g', c, c, 500, [[0, 0.5], [0.8, 0.4], [1, 0.3]], 'deepsky'], ['p', circle(c, c, 500), '', 0.25, 'deepsky']);
    const nodes: Pt[] = [];
    for (let t = 0; t < 2600 && nodes.length < 170; t++) { const a = r() * TAU; const q = Math.sqrt(r()) * 478; const p: Pt = [c + q * Math.cos(a), c + q * Math.sin(a)]; if (nodes.every((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) > 42)) nodes.push(p); }
    const links = nodes.flatMap((p, i) => nodes.map((q, j): [number, number] => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).filter(([, j]) => j !== i).sort((u, v) => u[0] - v[0]).slice(0, 3).map(([, j]): [Pt, Pt] => [p, nodes[j]]));
    const bend = ([p, q]: [Pt, Pt]) => { const [x, y] = [(p[0] + q[0]) / 2 + bell(r) * 13, (p[1] + q[1]) / 2 + bell(r) * 13]; return `M${p[0]} ${p[1]}Q${x} ${y} ${q[0]} ${q[1]}`; };
    s.push(['s', links.map(bend).join(''), 9, 0.22, 'filament'], ['s', links.map(bend).join(''), 3, 0.5, 'filament']);
    s.push(...stars(links.flatMap(([p, q]) => range(4).map((): Dot => { const t = r(); return [p[0] + (q[0] - p[0]) * t + bell(r) * 9, p[1] + (q[1] - p[1]) * t + bell(r) * 9, 1.2 + r() * 2.2]; })), ['star-blue', 'star-pink', 'star-white']), ...stars(nodes.map(([x, y]): Dot => [x, y, 2.6 + r() ** 2 * 6]), ['node', 'star-white']));
    range(4).forEach((i) => s.push(['s', circle(c, c, 496 - i * 5), 8, 0.4, i % 2 ? 'cmb' : 'cmb2']));
  } else if (style === 'flows') {
    // Everything inside this outline falls towards one place, the Great Attractor.
    const heart: Pt = [440, 520];
    const edge = fit(range(18).map((i): Pt => { const a = (i / 18) * TAU; const q = 0.7 + 0.3 * r(); return [q * Math.cos(a), q * Math.sin(a) * 0.92]; }), 993, 853, 0.15).map(([x, y]): Pt => [x + 3.5, y + 73.5]);
    s.push(['p', smooth(edge, true, 0.15), '', 0.2, 'deepsky']);
    range(150).forEach((i) => {
      const t = r() * edge.length; const [p, q] = [edge[Math.floor(t)], edge[(Math.floor(t) + 1) % edge.length]]; const k = 0.9 - r() * 0.5;
      const from: Pt = [heart[0] + (p[0] + (q[0] - p[0]) * (t % 1) - heart[0]) * k, heart[1] + (p[1] + (q[1] - p[1]) * (t % 1) - heart[1]) * k];
      const mid: Pt = [(from[0] + heart[0]) / 2 + bell(r) * 60, (from[1] + heart[1]) / 2 + bell(r) * 60];
      s.push(['s', smooth([from, mid, [heart[0] + bell(r) * 26, heart[1] + bell(r) * 26]], false), 3 + r() * 4, 0.38, ['filament', 'star-white', 'filament', 'node'][i % 4]]);
    });
    s.push(...stars(range(330).map((): Dot => { const p = edge[Math.floor(r() * edge.length)]; const k = r() ** 0.8 * 0.92; return [heart[0] + (p[0] - heart[0]) * k + bell(r) * 40, heart[1] + (p[1] - heart[1]) * k + bell(r) * 40, 1.4 + r() ** 3 * 5]; })));
    s.push(['s', smooth(edge, true, 0.15), 7, 0.85, 'cmb'], ['g', ...heart, 120, [[0, 0.8], [1, 0]], 'node']);
    return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
  } else if (style === 'wall') {
    const H = 300;
    const mid = (x: number) => H / 2 + 70 * Math.sin(x / 150) * (0.4 + 0.6 * Math.sin(x / 320));
    s.push(['s', smooth(range(21).map((i): Pt => [10 + i * 49, mid(10 + i * 49)]), false), 20, 0.14, 'filament']);
    s.push(...galaxies(range(n).map((i) => { const z = 4 + r() * 9; const x = i === 0 ? z : i === 1 ? 1000 - z : z + r() * (1000 - 2 * z); return [x, Math.max(z, Math.min(H - z, mid(x) + bell(r) * 95)), z]; })), on(ellipse(6, mid(6), 6, 3), 'star-white'), on(ellipse(994, mid(994), 6, 3), 'star-white'));
    return { w: 1000, h: H, s, m: ['x', 0, 1] };
  } else if (style === 'pleiades') {
    const k = 8.6;
    const all = SISTERS.map(([x, y, q]): Dot => [c + (x - 6.5) * k, c + (y + 6) * k, q]);
    all.forEach(([x, y, q]) => s.push(['g', x, y, q * 9, [[0, 0.75], [0.25, 0.3], [1, 0]], 'star-blue']));
    s.push(...stars(range(210).map((_, i): Dot => { const a = i < 4 ? (i * TAU) / 4 : r() * TAU; const q = i < 4 ? 494 : 480 * r() ** 0.75; return [c + q * Math.cos(a), c + q * Math.sin(a), i < 4 ? 6 : 2 + r() ** 3 * 5]; }), ['star-blue', 'star-white', 'star-blue', 'star-gold']));
    all.forEach(([x, y, q]) => s.push(['s', `${line(x - q * 4.4, y, x + q * 4.4, y)}${line(x, y - q * 4.4, x, y + q * 4.4)}`, 3, 0.55, 'star-blue'], on(circle(x, y, q), 'star-blue'), on(circle(x, y, q * 0.7), 'star-white')));
  } else if (style === 'void') {
    // Galaxies crowd around a nearly empty ball of space.
    const W = 1240;
    const m = W / 2;
    s.push(['p', circle(m, m, 500), '', 0.12, 'deepsky'], ...galaxies([...range(190).map((): Dot => { const a = r() * TAU; const q = 503 + r() ** 1.6 * 104; return [m + q * Math.cos(a), m + q * Math.sin(a), 5 + r() * 9]; }), ...range(8).map((): Dot => { const a = r() * TAU; const q = r() * 400; return [m + q * Math.cos(a), m + q * Math.sin(a), 5 + r() * 5]; })]));
    return { w: W, h: W, s, m: ['x', 120 / W, 1 - 120 / W] };
  } else if (style === 'galaxies' || style === 'group') {
    if (style === 'group') {
      // The Milky Way, the Andromeda Galaxy and little M33 with their crowd of dwarfs
      for (const [x, y, z, b, t] of [[330, 590, 92, 0.5, -20], [690, 390, 120, 0.36, 38], [742, 560, 52, 0.7, -30]]) range(5).forEach((i) => s.push(on(ellipse(x, y, z * (1 - i * 0.19), z * b * (1 - i * 0.19), t), i > 2 ? 'core' : 'star-blue', 0.34)));
    } else s.push(['g', c, c, 330, [[0, 0.25], [1, 0]], 'core']);
    const tight = style === 'group' ? 0.75 : 1.05;
    s.push(...galaxies(range(n).map((i) => { const a = i < 2 ? i * Math.PI : r() * TAU; const z = i < 2 ? 7 : (style === 'group' ? 4 : 5) + r() ** 2 * (style === 'group' ? 8 : 17); const q = i < 2 ? 493 : Math.min(500 - z, r() ** tight * 488); return [c + q * Math.cos(a), c + q * Math.sin(a), z]; })));
    if (style === 'galaxies') range(5).forEach((i) => s.push(on(ellipse(c - 20, c + 14, 44 * (1 - i * 0.18), 38 * (1 - i * 0.18)), 'core', 0.36)));
  } else {
    // Hundreds of thousands of old stars, packed ever closer towards the middle
    s.push(['g', c, c, 470, [[0, 0.9], [0.12, 0.6], [0.35, 0.2], [1, 0]], 'star-gold']);
    s.push(...stars(range(1500).map((_, i): Dot => { const a = i < 4 ? (i * TAU) / 4 : r() * TAU; const q = i < 4 ? 495 : 492 * r() ** 2.3; return [c + q * Math.cos(a), c + q * Math.sin(a), i < 4 ? 5 : 1.6 + r() ** 5 * 6]; }), ['star-gold', 'star-white', 'star-gold', 'star-white', 'star-pink', 'star-blue']));
  }
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
};

/** Black holes: the measured diameter is the event horizon, the black disc. `style`: disc | quiet (nothing falls in; the starlight behind it is bent into a ring). */
export const blackhole = ({ style = 'disc' }: P, id: string): Art => {
  const H = 1180;
  const W = style === 'quiet' ? H : 1700;
  const [x, y] = [W / 2, H / 2];
  const r = seeded(id);
  const s: Shape[] = [];
  const m: Art['m'] = ['x', (x - 400) / W, (x + 400) / W];
  if (style === 'quiet') {
    s.push(['g', x, y, 590, [[0.66, 0], [0.7, 0.7], [0.76, 0.3], [1, 0]], 'star-blue']);
    // Stars smeared into arcs around the ring
    range(130).forEach((i) => { const t = r() * TAU; const q = 440 + r() ** 1.7 * 145; const len = 0.02 + 0.32 * Math.exp(-(q - 430) / 45) * r(); s.push(['s', `M${x + q * Math.cos(t)} ${y + q * Math.sin(t)}A${q} ${q} 0 0 1 ${x + q * Math.cos(t + len)} ${y + q * Math.sin(t + len)}`, 3 + r() * 6, 0.85, STARS[i % 4]]); });
    s.push(['s', circle(x, y, 414), 14, 0.9, 'star-white'], on(circle(x, y, 400), 'hole'));
    return { w: W, h: H, s, m };
  }
  const heat = ['heat-white', 'heat-yellow', 'heat-orange', 'heat-red'];
  s.push(['g', x, y, 590, [[0.6, 0], [0.68, 0.7], [0.78, 0.34], [1, 0]], 'heat-orange'], ['g', x, y, 850, [[0.3, 0.4], [0.7, 0.3], [1, 0]], 'heat-red', 250]);
  // Light from the far side of the disc of hot gas is bent over and under the hole.
  range(9).forEach((i) => s.push(['s', circle(x, y, 414 + i * 13), 17, 0.85 - i * 0.075, heat[Math.min(3, Math.floor(i / 2.2))]]));
  s.push(on(circle(x, y, 400), 'hole'));
  range(22).forEach((i) => { const q = 430 + i * 19; s.push(['s', `M${x - q} ${y - 6}A${q} ${q * 0.17} 0 0 0 ${x + q} ${y - 6}`, 17, 0.92 - i * 0.03, heat[Math.min(3, Math.floor(i / 5))]]); if (i > 1) for (const d of [-1, 1]) s.push(['s', `M${x + d * q} ${y - 6}Q${x + d * q} ${y - 22 - q * 0.035} ${x + d * (430 + (q - 430) * 0.4)} ${y - 26 - q * 0.05}`, 12, 0.6 - i * 0.02, heat[Math.min(3, Math.floor(i / 5))]]); });
  return { w: W, h: H, s, m };
};
/** Marks on other worlds. `style`: storm | shadow | sunspot | granule | canyon. */
export const mark = ({ style = 'storm', a = 0.6 }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  if (style === 'storm') {
    // The Great Red Spot and the white clouds it pushes aside
    const [W, H] = [1300, 820];
    const [x, y] = [W / 2, H / 2];
    s.push(['p', smooth(fit(range(18).map((i): Pt => { const t = (i / 18) * TAU; const q = 0.93 + r() * 0.07; return [q * Math.cos(t), q * Math.sin(t)]; }), W, H, 0.16), true, 0.16), '', 1, 'halo']);
    range(9).forEach((i) => s.push(['k', smooth(range(9).map((j): Pt => { const t = -0.3 + (j / 8) * (3.7 - i * 0.05) + (i % 2) * Math.PI; const q = 1.1 + i * 0.022; return [x + 500 * q * Math.cos(t), y + 290 * q * Math.sin(t)]; }), false), 8 + r() * 12, i % 3 ? 'cloud-belt' : 'tint']));
    s.push(['k', ellipse(x, y, 507, 293), 16, 'cloud-belt'], on(ellipse(x, y, 500, 286), 'red-spot'));
    range(8).forEach((i) => s.push(['k', smooth(range(14).map((j): Pt => { const t = (j / 13) * TAU * 0.86 + i * 1.3; const q = 0.93 - i * 0.115 - j * 0.006; return [x + 500 * q * Math.cos(t), y + 286 * q * Math.sin(t)]; }), false), 10 + r() * 12, i % 2 ? '#e08a62' : '#a03a24']));
    s.push(inlay(ellipse(x, y, 90, 40, -8), '#8f2f1c', 0.8));
    return { w: W, h: H, s, m: ['x', 150 / W, 1 - 150 / W] };
  }
  if (style === 'shadow') {
    // The round shadow of the Moon on clouds and sea
    const W = 1500;
    const [x, y] = [W / 2, 520];
    const H = 1040;
    s.push(['p', rect(0, 0, W, H, 170)], inlay(smooth(range(17).map((i): Pt => { const t = (i / 17) * TAU; const q = 1 + 0.2 * Math.sin(3 * t + 1) + r() * 0.24; return [1330 + 300 * q * Math.cos(t), 180 + 250 * q * Math.sin(t)]; })), 'land'));
    range(24).forEach((i) => { const [p, q, len, bend] = [r() * W * 1.1 - 120, r() * H, 200 + r() * 420, (r() - 0.5) * 240]; s.push(...wisp(range(10).map((j): Pt => { const t = j / 9; return [p + t * len, q + bend * t * t + 14 * Math.sin(t * 8 + i)]; }), 26 + r() * 34, r, 0.3)); });
    range(22).forEach((i) => { const q = 590 - i * 9; s.push(inlay(ellipse(x, y, q, q * 0.84), '#04060a', i < 6 ? 0.045 : i < 14 ? 0.1 : 0.16)); });
    return { w: W, h: H, s, m: ['x', 250 / W, 1 - 250 / W] };
  }
  if (style === 'sunspot') {
    const [W, H] = [1300, 1160];
    const [x, y] = [W / 2, H / 2];
    const ragged = (q: number, rough: number, n = 26) => smooth(fit(range(n).map((i): Pt => { const t = (i / n) * TAU; const k = 1 - rough * r(); return [k * Math.cos(t), k * Math.sin(t) * 0.86]; }), 2 * q, 2 * q * 0.86, 0.14).map(([p, o]): Pt => [p + x - q, o + y - q * 0.86]), true, 0.14);
    s.push(['p', ragged(650, 0.1, 30)]);
    // Bubbles of hot gas all around
    range(90).forEach(() => { const t = r() * TAU; const q = 0.99 + r() * 0.25; s.push(['k', ellipse(x + 520 * q * Math.cos(t), y + 520 * 0.86 * q * Math.sin(t), 20 + r() * 16, 17 + r() * 12, r() * 180), 5, '#c9762a']); });
    s.push(on(ragged(500, 0.07), 'penumbra'));
    range(120).forEach((i) => { const t = (i / 120) * TAU; const [q0, q1] = [0.5 + r() * 0.08, 0.86 + r() * 0.1]; s.push(['k', line(x + 500 * q0 * Math.cos(t), y + 430 * q0 * Math.sin(t), x + 500 * q1 * Math.cos(t + 0.05), y + 430 * q1 * Math.sin(t + 0.05)), 6 + r() * 5, i % 2 ? '#7a3a14' : '#e0923c']); });
    s.push(on(ragged(275, 0.14, 18), 'umbra'));
    return { w: W, h: H, s, m: ['x', 150 / W, 1 - 150 / W] };
  }
  if (style === 'granule') {
    // One bubble of rising gas between its neighbours; it sinks again in the dark lanes.
    const cell = (x: number, y: number, q: number, n: number): string => smooth(fit(range(n).map((i): Pt => { const t = (i / n) * TAU + r() * 0.2; const k = 0.84 + r() * 0.16; return [k * Math.cos(t), k * Math.sin(t)]; }), 2 * q, 2 * q * 0.92, 0.1).map(([p, o]): Pt => [p + x - q, o + y - q * 0.92]), true, 0.1);
    const main = cell(500, 480, 500, 9);
    range(7).forEach((i) => s.push(['p', main, '', i ? 0 : 1, 'grain-rim']));
    s.length = 1;
    [0.94, 0.86, 0.74, 0.58, 0.4].forEach((q, i) => s.push(inlay(cell(500, 480, 500 * q, 9), ['#f0a83c', '#f7bd52', '#ffd070', '#ffdf94', '#ffeab4'][i], 0.75)));
    range(9).forEach(() => { const t = r() * TAU; const q = 120 + r() * 220; s.push(['k', smooth([[500 + 60 * Math.cos(t), 480 + 60 * Math.sin(t)], [500 + q * 0.6 * Math.cos(t + 0.2), 480 + q * 0.6 * Math.sin(t + 0.2)], [500 + q * 1.3 * Math.cos(t), 480 + q * 1.3 * Math.sin(t)]], false), 9, '#f2b04a']); });
    return { w: 1000, h: 960, s, m: ['x', 0, 1] };
  }
  // A canyon from above: steps down to a dark floor, with side valleys
  const W = 1000;
  const H = W * a;
  const mid = (x: number) => H * (0.44 + 0.13 * Math.sin(x * 5.2 + 0.6) - 0.05 * Math.sin(x * 13));
  const half = (x: number) => H * (0.06 + 0.36 * Math.exp(-(((x - 0.42) / 0.2) ** 2)) + 0.16 * Math.exp(-(((x - 0.78) / 0.13) ** 2)));
  const strip = (k: number, rough: number): string => { const xs = range(37).map((i) => i / 36); const q = (x: number) => half(x) * k * Math.min(1, Math.min(x, 1 - x) * 16) * (1 - rough * r()); return smooth([...xs.map((x): Pt => [W * x, mid(x) - q(x)]), ...xs.reverse().map((x): Pt => [W * x, mid(x) + q(x)])], true, 0.13); };
  s.push(['p', strip(1.12, 0.3)], on(strip(0.86, 0.34), 'canyon-step'), on(strip(0.62, 0.4), 'canyon-step2'), on(strip(0.36, 0.5), 'canyon-floor'));
  range(26).forEach((i) => { const x = 0.05 + (i / 26) * 0.9; const d = i % 2 ? 1 : -1; const y = mid(x) + d * half(x) * 0.7; s.push(['k', smooth([[W * x, y], [W * (x + bell(r) * 0.02), y + d * half(x) * 0.25], [W * (x + bell(r) * 0.03), y + d * half(x) * 0.46]], false), 6 + r() * 7, 'canyon-floor']); });
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** An orbit, a belt, a bubble or a planetary system seen from above; distances; the equator rolled out. */
export const orbit = ({ style = 'orbit', body = 26, orbits = [0.2, 0.35, 0.5, 0.7, 0.85, 1] }: P, id: string): Art => {
  const r = seeded(id);
  const c = 500;
  const s: Shape[] = [];
  const sun = (q: number) => s.push(['g', c, c, q * 2.6, [[0, 0.8], [0.4, 0.35], [1, 0]], 'from'], on(circle(c, c, q), 'from'));
  if (style === 'distance') return { w: 1000, h: 90, s: [['s', 'M30 45H970', 6, 0.7], ['g', 30, 45, 30, [[0, 0.5], [1, 0]], 'from'], on(circle(30, 45, 30), 'from'), on(circle(976, 45, 24), 'to')], m: ['x', 0.03, 0.976] };
  if (style === 'belt') {
    const rocks = (n: number, from: number, to: number, big: number): Dot[] => range(n).map((i) => { const a = i < 4 ? (i * Math.PI) / 2 : r() * TAU; const q = i < 4 ? to - 6 : from + ((r() + r()) / 2) * (to - from - big); return [c + q * Math.cos(a), c + q * Math.sin(a), i < 4 ? 5 : 1.3 + r() ** 4 * big]; });
    range(5).forEach((i) => s.push(['s', circle(c, c, 418), 150 - i * 27, 0.06]));
    s.push(['p', rocks(900, 330, 500, 7).map(([x, y, q]) => circle(x, y, q)).join('')], on(rocks(420, 330, 500, 6).map(([x, y, q]) => circle(x, y, q)).join(''), 'shade'));
    sun(34);
  } else if (style === 'oort') {
    s.push(['g', c, c, 500, [[0, 0.1], [0.55, 0.16], [0.85, 0.32], [1, 0.05]]], ...stars(range(1700).map((_, i): Dot => { const a = i < 4 ? (i * TAU) / 4 : r() * TAU; const q = i < 4 ? 495 : 494 * r() ** 0.36; return [c + q * Math.cos(a), c + q * Math.sin(a), i < 4 ? 4 : 1.1 + r() ** 4 * 4.4]; }), ['star-white', 'star-blue', 'star-white']));
    sun(16);
  } else if (style === 'cavity') {
    // Walls of gas and dust that exploding stars have pushed together
    const lump = (q: number, rough: number) => smooth(fit(range(19).map((i): Pt => { const t = (i / 19) * TAU; const k = 1 - rough * r(); return [k * Math.cos(t), k * Math.sin(t)]; }), 1000 * q, 1000 * q).map(([x, y]): Pt => [x + c - 500 * q, y + c - 500 * q]));
    range(5).forEach((i) => s.push(['p', `${lump(1 - i * 0.03, 0.16)}${lump(0.7 + i * 0.035, 0.14)}`, 'e', 0.34, i % 2 ? 'shell' : 'dust']));
    s.push(...stars(range(150).map((): Dot => { const a = r() * TAU; const q = Math.sqrt(r()) * 470; return [c + q * Math.cos(a), c + q * Math.sin(a), 1.6 + r() ** 3 * 6]; })));
    range(7).forEach((i) => { const t = i * 0.9 + r() * 0.4; const q = 400 + r() * 40; s.push(['g', c + q * Math.cos(t), c + q * Math.sin(t), 56, [[0, 0.8], [1, 0]], 'hydrogen']); });
    sun(15);
  } else if (style === 'bubble') {
    s.push(['g', c, c, 500, [[0, 0.16], [0.6, 0.14], [0.86, 0.34], [0.97, 0.7], [1, 0.4]]], ['p', circle(c, c, 500), '', 0.13]);
    range(3).forEach((i) => s.push(['s', circle(c, c, 494 - i * 7), 11, 0.4]));
    s.push(['s', circle(c, c, 372), 6, 0.35, 'star-white']);
    range(24).forEach((i) => { const t = (i / 24) * TAU; s.push(['s', line(c + 70 * Math.cos(t), c + 70 * Math.sin(t), c + 330 * Math.cos(t + 0.35), c + 330 * Math.sin(t + 0.35)), 4, 0.22, 'from']); });
    sun(20);
  } else if (style === 'system') {
    (orbits as number[]).map((q) => q * 482).forEach((q, i) => { const a = r() * TAU; s.push(['s', circle(c, c, q), 4, 0.6], on(circle(c + q * Math.cos(a), c + q * Math.sin(a), 11 + (i % 3) * 5), ['#b9a48c', '#b5603a', '#6fa8c8', '#8fb0a0'][i % 4])); });
    sun(32);
  } else { s.push(['s', circle(c, c, 500 - body), 9]); sun(44); s.push(on(circle(1000 - body, c, body), 'to')); }
  const edge = style === 'system' ? 0.018 : style === 'orbit' ? body / 1000 : 0;
  return { w: 1000, h: 1000, s, m: ['x', edge, 1 - edge] };
};
