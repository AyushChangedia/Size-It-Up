/** A pen for real measures: x runs from the back to the front, y up from the ground, both in the unit of the length given. */
import { circle, ellipse, line, poly, rect, through, type Pt } from './path';
import type { Shape } from './types';

export const measured = (l: number, h: number) => {
  const u = 1000 / Math.max(l, h);
  const at = (x: number, y: number): Pt => [x * u, (h - y) * u];
  /** Outline and open curve through points written "x,y x,y!", where ! makes a corner */
  const O = (text: string) => through(text, at);
  const N = (text: string) => through(text, at, false);
  // Circle, ellipse, rectangle from its lower left corner, line, polygon
  const C = (x: number, y: number, r: number) => circle(...at(x, y), r * u);
  const E = (x: number, y: number, a: number, b: number, turn = 0) => ellipse(...at(x, y), a * u, b * u, -turn);
  const B = (x: number, y: number, a: number, b: number, r = 0) => rect(x * u, (h - y - b) * u, a * u, b * u, r * u);
  const L = (x1: number, y1: number, x2: number, y2: number) => line(...at(x1, y1), ...at(x2, y2));
  const G = (...pts: Pt[]) => poly(pts.map(([x, y]) => at(x, y)));
  // A piece of its own, a ring, a patch and a line on what is there already, and a rod
  const body = (d: string, tone?: string): Shape => (tone ? ['p', d, '', 1, tone] : ['p', d]);
  const ring = (x: number, y: number, r: number, q: number, tone: string): Shape => ['p', C(x, y, r) + C(x, y, q), 'e', 1, tone];
  const on = (d: string, tone: string, alpha = 1): Shape => ['c', d, alpha, tone];
  const cut = (d: string, wide: number, tone = 'shade'): Shape => ['k', d, wide * u, tone];
  const bar = (d: string, wide: number, tone: string): Shape => ['s', d, wide * u, 1, tone];
  return { u, at, O, N, C, E, B, L, G, body, ring, on, cut, bar, W: l * u, H: h * u };
};
export type Pen = ReturnType<typeof measured>;
