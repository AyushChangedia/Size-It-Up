import earth from '../earth.json';
import { circle, ellipse, fit, line, ngon, poly, rect, seeded, smooth, translate, type Pt } from '../path';
import { FACES, craters, pit } from '../planets';
import { weather } from '../sky';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
/** A piece made of something else, such as "leaf" or "metal" (see TONES in look.ts): on top of everything, or only where the drawing is. */
const on = (d: string, tone: string, alpha = 1): Shape => ['p', d, '', alpha, tone];
const inlay = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
const R = 500;

/** Planets, moons and dwarf planets. */
export const planet = ({ style = 'cratered', ring = 0, n = 16, view = 'afro' }: P, id: string): Art => {
  const r = seeded(id);
  const s: Shape[] = [];
  const body: Shape = ['p', circle(R, R, R)];
  const over: Shape[] = [];
  if (style === 'cratered') over.push(...craters(id, n));
  else if (style === 'earth') over.push(...Object.entries((earth as unknown as Record<string, Record<string, string>>)[view]).map(([zone, d]): Shape => (zone === 'land' ? ['p', d, '', 1, 'land'] : ['c', d, 1, zone])), ...weather(R, r, 30));
  else if (style === 'world') over.push(...range(n > 9 ? 6 : n).map((): Shape => { const a = r() * 6.283; const q = 0.2 + r() * 0.6; const z = R * (0.16 + r() * 0.24); return inlay(smooth(range(11).map((i): Pt => { const t = (i / 11) * 6.283; const k = z * (0.55 + r() * 0.6); return [R + R * q * Math.cos(a) + k * 1.25 * Math.cos(t), R + R * q * Math.sin(a) + k * 0.8 * Math.sin(t)]; })), 'land2'); }), ...weather(R, r, 28));
  else if (FACES[style]) over.push(...FACES[style](id));
  else if (style === 'deathstar') over.push(...craters(id, 24, 0.06), ...pit(R * 1.36, R * 0.62, 150), on(circle(R * 1.36, R * 0.62, 30), 'tint'));
  if (!ring) return { w: 2 * R, h: 2 * R, s: [body, ...over], ms: { diameter: ['x', 0, 1] } };
  const W = 2 * R * ring;
  const cx = W / 2;
  const tilt = 0.24;
  const shift = (sh: Shape): Shape => (sh[0] === 'g' ? (['g', sh[1] + cx - R, ...sh.slice(2)] as unknown as Shape) : sh[0] === 'p' || sh[0] === 'c' || sh[0] === 'k' ? ([sh[0], moveX(sh[1] as string, cx - R), ...sh.slice(2)] as unknown as Shape) : sh);
  const q = ring / 2.35;
  /** A flat ring between two distances from the middle, in radii of the planet. */
  const whole = (a: number, b: number): string => ellipse(cx, R, R * b * q, R * b * q * tilt) + ellipse(cx, R, R * a * q, R * a * q * tilt);
  /** The part of it that passes in front of the planet. */
  const front = (a: number, b: number): string => {
    const edge = (d: number): [number, number, number] => { const z = R * d * q; const x = Math.sqrt(Math.max(0, (R * R - (tilt * z) ** 2) / (1 - tilt * tilt))); return [z, Math.min(x, z), R + tilt * Math.sqrt(Math.max(0, z * z - Math.min(x, z) ** 2))]; };
    const [[o, x, y], [i, u, v]] = [edge(b), edge(a)];
    return `M${cx - x} ${y}A${o} ${o * tilt} 0 0 0 ${cx + x} ${y}L${cx + u} ${v}A${i} ${i * tilt} 0 0 1 ${cx - u} ${v}z`;
  };
  // Faint C ring, bright B ring, the Cassini Division, A ring with its narrow gap, and the thread of the F ring
  const bands: [number, number, string, number][] = [[1.24, 1.33, 'ring3', 0.42], [1.33, 1.45, 'ring3', 0.6], [1.45, 1.525, 'ring3', 0.78], [1.525, 1.6, 'ring', 0.95], [1.6, 1.655, 'ring2', 1], [1.655, 1.74, 'ring', 1], [1.74, 1.79, 'ring4', 1], [1.79, 1.82, 'ring', 1], [1.82, 1.95, 'ring4', 1], [1.95, 2.03, 'ring3', 0.24], [2.03, 2.1, 'ring', 0.95], [2.1, 2.21, 'ring2', 0.95], [2.222, 2.27, 'ring2', 0.9], [2.336, 2.35, 'ring', 0.4]];
  s.push(...bands.map(([a, b, tone, alpha]): Shape => ['p', whole(a, b), 'e', alpha, tone]), shift(body), ...over.map(shift), inlay(front(1.03, 1.24), 'shade', 0.5), ...bands.slice(0, -1).map(([a, b, tone, alpha]): Shape => inlay(front(a, b), tone, Math.min(1, alpha * (a < 1.52 ? 0.9 : 1)))), inlay(front(1.95, 2.03), 'shade', 0.4));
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
