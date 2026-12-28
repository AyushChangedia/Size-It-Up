import earth from '../earth.json';
import { band, circle, ellipse, fit, line, ngon, poly, rect, seeded, smooth, translate, type Pt } from '../path';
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

/** Planets, moons and dwarf planets. */
export const planet = ({ style = 'cratered', ring = 0, n = 16, view = 'afro' }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  const body: Shape = ['p', circle(R, R, R)];
  const over: Shape[] = [];
  if (style === 'cratered') over.push(...craters(id, n));
  else if (style === 'earth') over.push(...Object.entries((earth as unknown as Record<string, Record<string, string>>)[view]).map(([zone, d]): Shape => (zone === 'land' ? ['p', d, '', 1, 'land'] : ['c', d, 1, zone])));
  else if (style === 'banded') { if (id.includes('jupiter')) over.push(inlay(ellipse(R * 1.4, R * 1.36, 116, 66), 'halo', 0.6), inlay(ellipse(R * 1.4, R * 1.36, 90, 50), 'red-spot')); }
  else if (style === 'mars') over.push(['c', ellipse(R, 20, 170, 40), 1, 'ice'], ['c', smooth([[R * 0.35, R * 1.1], [R * 0.8, R * 0.95], [R * 1.25, R * 1.12], [R * 1.6, R * 1.05], [R * 1.5, R * 1.3], [R * 1.05, R * 1.32], [R * 0.6, R * 1.36]]), 1, 'maria'], ['c', smooth([[R * 0.86, R * 0.36], [R * 1.2, R * 0.3], [R * 1.3, R * 0.5], [R * 1.0, R * 0.56]]), 1, 'maria'], ...pit(R * 1.35, R * 0.72, 30), ...pit(R * 0.56, R * 0.66, 24), ...pit(R * 0.7, R * 0.78, 20), ['k', `M${R * 0.8} ${R * 0.93}Q${R * 1.05} ${R * 0.86} ${R * 1.36} ${R * 0.95}`, 15, 'crack']);
  else if (style === 'moon') over.push(['c', smooth([[R * 0.55, R * 0.5], [R * 0.95, R * 0.36], [R * 1.2, R * 0.6], [R * 1.05, R * 0.9], [R * 0.6, R * 1.05], [R * 0.4, R * 0.8]]), 1, 'maria'], ['c', ellipse(R * 1.42, R * 0.78, 95, 78), 1, 'maria'], ['c', ellipse(R * 1.6, R * 1.12, 50, 66), 1, 'maria'], ['c', smooth([[R * 0.5, R * 1.1], [R * 0.86, R * 1.06], [R * 0.9, R * 1.3], [R * 0.6, R * 1.34]]), 1, 'maria'], ...craters(id, 26, 0.045), ...pit(R * 0.9, R * 1.66, 30), ...range(9).map((i): Shape => ['k', line(R * 0.9 + 44 * Math.cos(i * 0.7), R * 1.66 + 44 * Math.sin(i * 0.7), R * 0.9 + (130 + (i % 3) * 40) * Math.cos(i * 0.7), R * 1.66 + (130 + (i % 3) * 40) * Math.sin(i * 0.7)), 5, 'ray']), ...pit(R * 0.58, R * 1.02, 22));
  else if (style === 'cracked') { over.push(...range(9).map((): Shape => { const a = r() * 6.28; const b = a + 1.8 + r() * 1.6; return ['k', `M${R + R * 0.98 * Math.cos(a)} ${R + R * 0.98 * Math.sin(a)}Q${R + R * (r() - 0.5)} ${R + R * (r() - 0.5)} ${R + R * 0.98 * Math.cos(b)} ${R + R * 0.98 * Math.sin(b)}`, 5 + r() * 8, 'crack']; })); }
  else if (style === 'spotted') range(n).forEach((i) => { const a = r() * 6.283; const d = Math.sqrt(r()) * R * 0.82; const q = R * (0.05 + 0.13 * r() ** 2); over.push(['c', ellipse(R + d * Math.cos(a), R + d * Math.sin(a), q * 1.5, q, r() * 60 - 30), 1, i % 3 ? 'maria' : 'heart']); });
  else if (style === 'heart') over.push(['c', `M${R * 1.0} ${R * 1.02}C${R * 0.72} ${R * 0.72} ${R * 0.62} ${R * 1.22} ${R * 1.06} ${R * 1.62}C${R * 1.62} ${R * 1.3} ${R * 1.56} ${R * 0.74} ${R * 1.0} ${R * 1.02}z`, 1, 'heart'], ['c', smooth([[R * 0.12, R * 1.0], [R * 0.5, R * 0.98], [R * 0.62, R * 1.2], [R * 0.4, R * 1.36], [R * 0.16, R * 1.25]]), 1, 'maria'], ...craters(id, 9, 0.04));
  else if (style === 'deathstar') over.push(...craters(id, 24, 0.06), ...pit(R * 1.36, R * 0.62, 150), on(circle(R * 1.36, R * 0.62, 30), 'tint'));
  if (!ring) return { w: 2 * R, h: 2 * R, s: [body, ...over], ms: { diameter: ['x', 0, 1] } };
  const W = 2 * R * ring;
  const cx = W / 2;
  const tilt = 0.2;
  const rx = W / 2;
  const half = (q: number, up: boolean) => `M${cx - rx * q} ${R}A${rx * q} ${rx * q * tilt} 0 0 ${up ? 1 : 0} ${cx + rx * q} ${R}`;
  const shift = (sh: Shape): Shape => (sh[0] === 'p' || sh[0] === 'c' || sh[0] === 'k' ? ([sh[0], moveX(sh[1] as string, cx - R), ...sh.slice(2)] as unknown as Shape) : sh);
  const thick = rx * (ring > 2 ? 0.13 : 0.03);
  s.push(['s', half(0.93, true), thick, 1, 'ring'], ['s', half(0.72, true), thick * 0.9, 1, 'ring2'], shift(body), ...over.map(shift), ['k', half(0.93, false), thick * 1.12], ['s', half(0.93, false), thick, 1, 'ring'], ['s', half(0.72, false), thick * 0.9, 1, 'ring2']);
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
  else if (style === 'brown') for (const y of [-0.5, -0.12, 0.3, 0.62]) s.push(['c', band(c, c, 500, y, y + 0.13), 0.35]);
  const a = (c - 500) / W;
  return { w: W, h: W, s, m: ['x', a, 1 - a] };
};

/** Black holes: the measured diameter is the event horizon (dark disc). */
export const blackhole = (): Art => {
  const W = 1700;
  const H = 1180;
  const [x, y] = [W / 2, H / 2];
  return {
    w: W, h: H, m: ['x', (x - 400) / W, (x + 400) / W],
    s: [['g', x, y, 590, [[0.62, 0], [0.7, 0.5], [0.86, 0.12], [1, 0]]], ['s', circle(x, y, 440), 44], ['s', `M${x - 420} ${y - 40}C${x - 1000} ${y + 130} ${x + 1000} ${y + 130} ${x + 420} ${y - 40}`, 40], ['s', `M${x - 470} ${y + 30}C${x - 1080} ${y + 190} ${x + 1080} ${y + 190} ${x + 470} ${y + 30}`, 16, 0.7]],
  };
};

/** Galaxies. `type`: spiral | barred | elliptical | irregular | edge | ring | lens. */
const sparks = ['star-white', 'star-blue', 'star-gold', 'star-blue', 'star-pink'];
export const galaxy = ({ type = 'spiral', arms = 2, tilt = 0.62, turns = 0.9 }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = type === 'edge' ? 190 : Math.max(230, W * tilt);
  const [cx, cy] = [W / 2, H / 2];
  const s: Shape[] = [];
  const dot = (x: number, y: number, q: number) => void s.push(on(circle(x, y, q), sparks[Math.floor(q * 7) % sparks.length]));
  if (type === 'elliptical') {
    range(9).forEach((i) => s.push(['p', ellipse(cx, cy, (W / 2) * (1 - i * 0.105), (H / 2) * (1 - i * 0.105)), '', 0.14 + i * 0.05, i > 6 ? 'core' : undefined]));
    range(26).forEach(() => { const a = r() * 6.28; const q = 0.35 + r() * 0.6; dot(cx + (W / 2) * q * Math.cos(a), cy + (H / 2) * q * Math.sin(a), 2 + r() * 2.5); });
  } else if (type === 'edge') {
    s.push(['p', `M0 ${cy}Q${W * 0.3} ${cy - H * 0.2} ${W * 0.38} ${cy - H * 0.24}Q${cx} ${-H * 0.16} ${W * 0.62} ${cy - H * 0.24}Q${W * 0.7} ${cy - H * 0.2} ${W} ${cy}Q${W * 0.7} ${cy + H * 0.2} ${W * 0.62} ${cy + H * 0.24}Q${cx} ${H * 1.16} ${W * 0.38} ${cy + H * 0.24}Q${W * 0.3} ${cy + H * 0.2} 0 ${cy}z`], inlay(ellipse(cx, cy, W * 0.13, H * 0.34), 'core', 0.8), ['k', `M${W * 0.04} ${cy}H${W * 0.96}`, 11, 'lane'], ['k', `M${W * 0.2} ${cy + 9}Q${W * 0.5} ${cy + 3} ${W * 0.8} ${cy + 11}`, 5, 'lane']);
  } else if (type === 'irregular') {
    const pts: Pt[] = range(11).map((i) => { const a = (i / 11) * 6.283; const q = 0.55 + r() * 0.45; return [cx + (W / 2) * q * Math.cos(a), cy + (H / 2) * q * Math.sin(a)]; });
    s.push(['p', smooth(fit(pts, W, H)), '', 0.35], ['p', ellipse(cx * (0.86 + r() * 0.2), cy, W * 0.24, H * 0.13, -18), '', 0.8, 'core']);
    range(60).forEach(() => { const a = r() * 6.28; const q = r() ** 0.7 * 0.86; dot(cx + (W / 2) * q * Math.cos(a), cy + (H / 2) * q * Math.sin(a), 3 + r() * 9); });
  } else if (type === 'ring') {
    s.push(['p', ellipse(cx, cy, W * 0.48, H * 0.48), '', 0.1], ['s', ellipse(cx, cy, W / 2 - 33, H / 2 - 33), 66, 0.9], ['p', ellipse(cx, cy, W * 0.13, H * 0.13), '', 1, 'core']);
    range(60).forEach(() => { const a = r() * 6.28; const q = (r() - 0.5) * 46; dot(cx + (W / 2 - 33 + q) * Math.cos(a), cy + (H / 2 - 33 + q) * Math.sin(a), 3 + r() * 7); });
  } else if (type === 'slice') {
    // A piece of a disc of stars seen edge-on, thinning out from the dusty middle: its thickness is measured.
    const h = 250;
    range(330).forEach((i) => { const q = 2.5 + r() ** 2 * 9; const x = q + r() * (W - 2 * q); const y = i < 2 ? (i ? h - q : q) : h / 2 + (r() + r() - 1) * (h / 2 - q); dot(x, y, q); });
    s.push(['c', smooth([...range(21).map((i): Pt => [(i * W) / 20, h / 2 - 4 - r() * 11]), ...range(21).map((i): Pt => [W - (i * W) / 20, h / 2 + 4 + r() * 11])], true, 0.12), 0.9, 'lane']);
    return { w: W, h, s, m: ['y', 0, 1] };
  } else {
    const barred = type === 'barred';
    s.push(['p', ellipse(cx, cy, W / 2, H / 2), '', 0.16]);
    const r0 = barred ? 0.24 : 0.09;
    range(arms).forEach((a) => {
      // The arms end where the measured diameter does.
      const base = (a / arms) * Math.PI * 2 - turns * Math.PI * 2;
      const out: Pt[] = [];
      const inn: Pt[] = [];
      range(27).forEach((i) => { const t = i / 26; const q = r0 + (0.995 - r0) * t; const th = base + turns * Math.PI * 2 * (Math.log(q / r0) / Math.log(1 / r0)); const wd = 0.085 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) + 0.006; out.push([cx + (W / 2) * Math.min(1, q) * Math.cos(th), cy + (H / 2) * Math.min(1, q) * Math.sin(th)]); inn.unshift([cx + (W / 2) * (q - wd * 1.5) * Math.cos(th), cy + (H / 2) * (q - wd * 1.5) * Math.sin(th)]); });
      s.push(['p', smooth([...out, ...inn], true, 0.12)]);
      range(14).forEach(() => { const t = 0.2 + r() * 0.78; const q = r0 + (1 - r0) * t; const th = base + turns * Math.PI * 2 * (Math.log(q / r0) / Math.log(1 / r0)) + 0.16; dot(cx + (W / 2) * q * 0.95 * Math.cos(th), cy + (H / 2) * q * 0.95 * Math.sin(th), 3 + r() * 6); });
    });
    if (barred) s.push(['p', ellipse(cx, cy, W * 0.15, H * 0.045), '', 1, 'core']);
    s.push(['p', ellipse(cx, cy, W * 0.085, H * (barred ? 0.085 : 0.1)), '', 1, 'core']);
  }
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Nebulae: soft clouds. `style`: cloud | shell | pillar | hourglass. */
export const nebula = ({ style = 'cloud', a = 0.8, sky = false }: P, id: string): Art => {
  const r = seeded(id);
  const W = 1000;
  const H = W * a;
  const s: Shape[] = [];
  const lump = (cx: number, cy: number, rx: number, ry: number, n: number, rough: number): Pt[] => range(n).map((i) => { const t = (i / n) * 6.283; const q = 1 - rough * r(); return [cx + rx * q * Math.cos(t), cy + ry * q * Math.sin(t)]; });
  const blob = (...a: Parameters<typeof lump>): string => smooth(lump(...a));
  if (style === 'shell') {
    s.push(['p', ellipse(W / 2, H / 2, W / 2, H / 2), '', 0.24], ['s', ellipse(W / 2, H / 2, W * 0.42, H * 0.42), W * 0.075, 0.8, 'shell'], ['p', ellipse(W / 2, H / 2, W * 0.3, H * 0.29), '', 0.4, 'inner'], on(circle(W / 2, H / 2, 14), 'star-white'));
    range(28).forEach((i) => { const t = (i / 28) * 6.283; s.push(['s', line(W / 2 + W * 0.3 * Math.cos(t), H / 2 + H * 0.3 * Math.sin(t), W / 2 + W * 0.49 * Math.cos(t), H / 2 + H * 0.49 * Math.sin(t)), 4, 0.5, 'shell']); });
  } else if (style === 'hourglass') s.push(['p', `M0 ${H * 0.1}Q${W * 0.3} ${H * 0.2} ${W * 0.47} ${H * 0.47}V${H * 0.53}Q${W * 0.3} ${H * 0.8} 0 ${H * 0.9}Q${W * 0.1} ${H / 2} 0 ${H * 0.1}z`, '', 0.75], ['p', `M${W} ${H * 0.1}Q${W * 0.7} ${H * 0.2} ${W * 0.53} ${H * 0.47}V${H * 0.53}Q${W * 0.7} ${H * 0.8} ${W} ${H * 0.9}Q${W * 0.9} ${H / 2} ${W} ${H * 0.1}z`, '', 0.75], on(circle(W / 2, H / 2, 24), 'core'));
  else if (style === 'bubbles') {
    // The two bubbles above and below the Milky Way, 50,000 light-years high, with its disc 100,000 wide.
    for (const d of [-1, 1]) s.push(['p', `M500 250C${450} ${250 + d * 60} ${392} ${250 + d * 110} ${395} ${250 + d * 170}C${398} ${250 + d * 226} ${440} ${250 + d * 250} 500 ${250 + d * 250}C${560} ${250 + d * 250} ${602} ${250 + d * 226} ${605} ${250 + d * 170}C${608} ${250 + d * 110} ${550} ${250 + d * 60} 500 250z`, '', 0.72], ['k', `M${452} ${250 + d * 218}Q500 ${250 + d * 236} ${548} ${250 + d * 218}`, 6]);
    s.push(['k', ellipse(500, 250, 504, 11), 8], on(ellipse(500, 250, 500, 7), 'disc'), on(ellipse(500, 250, 62, 30), 'core'));
    return { w: 1000, h: 500, s, m: ['y', 0, 1] };
  } else if (sky && style === 'cloud') {
    // A heap of cumulus with a flat base
    const n = 7;
    const low = range(n).map((i): [number, number, number] => { const q = H * (0.2 + 0.17 * Math.sin((Math.PI * (i + 0.5)) / n) + 0.03 * r()); const t = i / (n - 1); return [q + (W - 2 * q) * t, H - q, q]; });
    const high = range(5).map((i): [number, number, number] => { const q = H * (0.19 + 0.08 * r() + (i === 2 ? 0.05 : 0)); return [W * (0.27 + i * 0.115), i === 2 ? q : H * (0.27 + 0.1 * Math.abs(i - 2)) + H * 0.05 * r(), q]; });
    s.push(['p', poly([[H * 0.2, H], [W - H * 0.2, H], [W * 0.76, H * 0.42], [W * 0.26, H * 0.42]])], ...[...high, ...low].map(([x, y, q]): Shape => ['p', circle(x, y, q)]));
  } else if (style === 'pillar') s.push(['p', smooth(fit([[W * 0.2, H], [W * 0.24, H * 0.6], [W * 0.14, H * 0.3], [W * 0.24, H * 0.02], [W * 0.4, H * 0.1], [W * 0.42, H * 0.5], [W * 0.5, H * 0.66], [W * 0.52, H * 0.34], [W * 0.62, H * 0.26], [W * 0.68, H * 0.44], [W * 0.68, H * 0.74], [W * 0.76, H * 0.6], [W * 0.84, H * 0.62], [W * 0.84, H]], W * 0.7, H, 0.14).map(([x, y]): Pt => [x + W * 0.14, y]), true, 0.14)], on(circle(W * 0.05, H * 0.2, 7), 'star-white'), on(circle(W * 0.93, H * 0.12, 9), 'star-blue'));
  else {
    s.push(['p', smooth(fit(lump(W / 2, H / 2, W / 2, H / 2, 15, 0.24), W, H)), '', 0.3], ['p', blob(W * 0.52, H * 0.5, W * 0.38, H * 0.37, 12, 0.35), '', 0.38, 'shell'], ['p', blob(W * 0.46, H * 0.48, W * 0.22, H * 0.2, 9, 0.4), '', 0.6, 'inner']);
    if (!sky) range(24).forEach((i) => s.push(on(circle(W * (0.12 + r() * 0.76), H * (0.15 + r() * 0.7), 3 + r() * 6), sparks[i % sparks.length])));
  }
  return { w: W, h: H, s, m: ['x', 0, 1] };
};

/** Star clusters, galaxy clusters, superclusters and the cosmic web. */
export const cluster = ({ style = 'globular', n = 220 }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  const c = 500;
  if (style === 'web') {
    const nodes: Pt[] = range(34).map(() => { const a = r() * 6.283; const q = Math.sqrt(r()) * 470; return [c + q * Math.cos(a), c + q * Math.sin(a)]; });
    nodes.forEach((p, i) => nodes.map((q, j): [number, number] => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).filter(([d, j]) => j !== i && d > 0).sort((u, v) => u[0] - v[0]).slice(0, 3).forEach(([, j]) => s.push(['s', line(p[0], p[1], nodes[j][0], nodes[j][1]), 5, 0.4])));
    nodes.forEach(([x, y]) => s.push(['p', circle(x, y, 7 + r() * 13), '', 1, 'node']));
    s.push(['s', circle(c, c, 494), 8, 0.7]);
  } else if (style === 'wall') {
    const H = 300;
    const mid = (x: number) => H / 2 + 70 * Math.sin(x / 150) * (0.4 + 0.6 * Math.sin(x / 320));
    range(n).forEach((i) => { const x = i === 0 ? 7 : i === 1 ? 993 : r() * 986 + 7; const y = mid(x) + (r() + r() - 1) * 85; const z = 4 + r() * 9; s.push(['p', ellipse(i < 2 ? x : Math.max(z * 1.4, Math.min(1000 - z * 1.4, x)), Math.max(z * 1.4, Math.min(H - z * 1.4, y)), i < 2 ? 7 : z * 1.4, z * 0.6, i < 2 ? 0 : r() * 180), '', 1, sparks[i % sparks.length]]); });
    return { w: 1000, h: H, s, m: ['x', 0, 1] };
  } else {
    const tight = style === 'globular' ? 2.1 : 0.9;
    range(n).forEach((i) => {
      const a = r() * 6.283;
      const q = r() ** tight * 488;
      const z = style === 'galaxies' ? 5 + r() * 15 : 3 + r() * 7;
      const [x, y] = [c + q * Math.cos(a), c + q * Math.sin(a)];
      s.push(on(style === 'galaxies' ? ellipse(x, y, z * 1.5, z * 0.55, r() * 180) : circle(x, y, z), sparks[i % sparks.length]));
    });
    if (style === 'globular') s.push(on(circle(c, c, 60), 'star-gold'));
    s.push(on(circle(6, c, 6), 'star-white'), on(circle(994, c, 6), 'star-white'));
  }
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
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

/** An orbit, a belt or a planetary system seen from above. */
export const orbit = ({ style = 'orbit', body = 26, orbits = [0.2, 0.35, 0.5, 0.7, 0.85, 1] }: P, id: string): Art => {
  const r = seeded(id);
  const c = 500;
  const s: Shape[] = [];
  if (style === 'belt') range(260).forEach((i) => { const a = i < 4 ? (i * Math.PI) / 2 : r() * 6.283; const q = i < 4 ? 493 : 340 + r() * 153; s.push(['p', circle(c + q * Math.cos(a), c + q * Math.sin(a), 2 + r() * 5)]); });
  else if (style === 'system') (orbits as number[]).map((q) => q * 482).forEach((q, i) => { const a = r() * 6.283; s.push(['s', circle(c, c, q), 4, 0.6], ['p', circle(c + q * Math.cos(a), c + q * Math.sin(a), 8 + (i % 3) * 5), '', 1, ['to', 'rust', 'sky'][i % 3]]); });
  else if (style === 'bubble') s.push(['g', c, c, 500, [[0, 0.3], [0.9, 0.12], [1, 0.3]]], ['s', circle(c, c, 490), 18]);
  else s.push(['s', circle(c, c, 500 - body), 9], on(circle(1000 - body, c, body), 'to'));
  s.push(on(circle(c, c, style === 'system' ? 30 : 36), 'from'));
  if (style === 'distance') return { w: 1000, h: 90, s: [['s', 'M30 45H970', 6, 0.7], on(circle(30, 45, 30), 'from'), on(circle(976, 45, 24), 'to')], m: ['x', 0.03, 0.976] };
  // Once around a globe, rolled out: the ball is as wide as the line divided by π.
  if (style === 'unrolled') {
    const q = 1000 / Math.PI / 2;
    const ball = (x: number): string => circle(x, q, q);
    return { w: 1000 + 2 * q, h: 2 * q + 22, m: ['x', q / (1000 + 2 * q), 1 - q / (1000 + 2 * q)], s: [['p', rect(q, 2 * q + 6, 1000, 16, 3), '', 1, 'yellow'], on(ball(q), 'sea-ball'), on(scale((earth as unknown as Record<string, Record<string, string>>).afro.land, q / R), 'land'), ['k', line(0, q, 2 * q, q), 8, 'yellow'], ['s', circle(1000 + q, q, q - 4), 8, 0.6], ...range(9).map((i): Shape => ['p', rect(2 * q + 40 + i * 66, q - 4, 34, 8, 4), '', 0.8]), ['p', poly([[2 * q + 640, q - 20], [2 * q + 676, q], [2 * q + 640, q + 20]]), '', 0.8]] };
  }
  const edge = style === 'system' ? 0.018 : style === 'orbit' ? body / 1000 : 0;
  return { w: 1000, h: 1000, s, m: ['x', edge, 1 - edge] };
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
  const r = seeded(id);
  const rim: Pt[] = range(22).map((i) => { const t = (i / 22) * 6.283; const q = 470 + r() * 28; return [q * Math.cos(t), q * Math.sin(t)]; });
  const s: Shape[] = [['p', smooth(fit(rim, 1000, 1000))], inlay(circle(500, 500, 400), 'shade', 0.55), inlay(circle(545, 545, 345), 'tint', 0.3), inlay(circle(515, 515, 270), 'floor')];
  if (style === 'complex') s.push(['p', smooth(range(7).map((i): Pt => { const t = (i / 7) * 6.283; const q = 60 + r() * 40; return [500 + q * Math.cos(t), 500 + q * Math.sin(t)]; }))], ['s', circle(515, 515, 200), 14, 0.35]);
  return { w: 1000, h: 1000, s, m: ['x', 0, 1] };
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
