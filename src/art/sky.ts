/** Clouds and globes: helpers shared by drawings of worlds. */
import { ellipse, smooth, type Pt } from './path';
import type { Shape } from './types';

const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/** A soft streak of cloud along a line: many faint ovals add up to white. */
export const wisp = (line: Pt[], thick: number, r: () => number, alpha = 0.3, color = '#ffffff'): Shape[] => {
  const n = line.length;
  return line.flatMap(([x, y], i): Shape[] => {
    const q = thick * (0.35 + 0.65 * Math.sin((Math.PI * (i + 0.6)) / (n + 0.2)));
    return range(3).map((): Shape => ['c', ellipse(x + (r() - 0.5) * q * 2.4, y + (r() - 0.5) * q * 1.1, q * (0.9 + r() * 1.1), q * (0.35 + r() * 0.4), r() * 40 - 20), alpha * (0.6 + 0.8 * r()), color]);
  });
};

/** Weather on a globe of radius R in a box of 2R: bands along the equator, swirls further away. */
export const weather = (R: number, r: () => number, n: number, alpha = 0.3): Shape[] => range(n).flatMap((i): Shape[] => {
  const v = i % 4 === 0 ? (r() - 0.5) * 0.24 : (r() * 0.62 + 0.24) * (r() < 0.5 ? -1 : 1);
  const half = Math.sqrt(1 - v * v) * 0.94;
  const [u, len, bend] = [(r() * 1.7 - 0.85) * half, 0.16 + r() * 0.42, (r() - 0.3) * 0.26 * -Math.sign(v)];
  const pts = range(9).map((j): Pt => { const t = j / 8; const x = Math.max(-half, Math.min(half, u + (t - 0.5) * len)); return [R + R * x, R + R * Math.max(-0.95, Math.min(0.95, v + bend * Math.sin(t * 2.4) * t + 0.012 * Math.sin(t * 9 + i)))]; });
  return wisp(pts, R * (0.018 + 0.036 * r()), r, alpha);
});

/** Where a place on a globe is seen, with `mid` degrees of longitude in the middle and north up. Places behind the edge land on it. */
export const place = (R: number, mid = 0) => (lon: number, lat: number): Pt => {
  const [a, b] = [((lon - mid) * Math.PI) / 180, (lat * Math.PI) / 180];
  const x = Math.cos(b) * Math.sin(a);
  const y = Math.sin(b);
  const k = Math.cos(a) * Math.cos(b) < 0 ? 1 / Math.max(1e-6, Math.hypot(x, y)) : 1;
  return [R + R * x * k * 0.998, R - R * y * k * 0.998];
};

/** An uneven round patch on a globe: centre and half sizes in degrees. */
export const spotOn = (at: (lon: number, lat: number) => Pt, r: () => number, lon: number, lat: number, a: number, b = a, rough = 0.16): string => {
  const c = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  return smooth(range(18).map((i): Pt => { const t = (i / 18) * 6.2832; const k = 1 - rough * r(); return at(lon + (a * k * Math.cos(t)) / c, lat + b * k * Math.sin(t)); }), true, 0.15);
};
