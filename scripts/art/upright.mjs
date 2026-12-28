// Pen for things measured from the ground up: positive y points upwards, the ground lies at y = 0.
import { arch, as, f, k, l, mirror, p, rad } from './pen.mjs';
import { transform } from './path.mjs';

export const round = (v) => +v.toFixed(3);
/** Turns written points over. */
export const U = (pts) => pts.replace(/,(-?)([\d.]+)/g, (_, s, v) => `,${s || +v === 0 ? '' : '-'}${v}`);
export const F = (pts) => f(U(pts));
export const K = (pts, w) => k(U(pts), w);
export const L = (pts, w) => l(U(pts), w);
/** Closed outline of which only the right half is written. */
export const M = (half) => f(U(mirror(half)));
export const both = (make) => [1, -1].flatMap(make);
/** Moves pieces to x, y. */
export const shift = (x, y, ...shapes) => shapes.flat(3).map((s) => ({ ...s, segs: transform(s.segs, [1, 0, 0, 1, x, -y]) }));
/** Turns pieces about the origin, clockwise. */
export const turn = (deg, ...shapes) => shapes.flat(3).map((s) => ({ ...s, segs: transform(s.segs, [Math.cos(rad(deg)), Math.sin(rad(deg)), -Math.sin(rad(deg)), Math.cos(rad(deg)), 0, 0]) }));
/** Pointed Gothic opening standing on x, y (its middle). */
export const lancet = (x, y, w, h) => p(`M${round(x - w / 2)} ${-y}V${round(-(y + h - w * 0.9))}Q${round(x - w / 2)} ${round(-(y + h - w * 0.3))} ${x} ${round(-(y + h))}Q${round(x + w / 2)} ${round(-(y + h - w * 0.3))} ${round(x + w / 2)} ${round(-(y + h - w * 0.9))}V${-y}z`);
/** Round-headed opening. */
export const vault = (x, y, w, h) => ({ ...arch(x - w / 2, y, w, h), kind: undefined });
export const dark = (...shapes) => as('dark', ...shapes);
export const shade = (...shapes) => as('shade', ...shapes);
/** Pinnacle on x, y. */
export const pinnacle = (x, y, w, h) => p(`M${x - w / 2} ${-y}V${-(y + h * 0.36)}L${x} ${-(y + h)}L${x + w / 2} ${-(y + h * 0.36)}V${-y}z`);
