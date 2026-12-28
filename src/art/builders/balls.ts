/** Seams of sports balls where they really run: curves on a sphere, turned a little and seen from the front. */
import type { Shape } from '../types';

type V = [number, number, number];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const unit = ([x, y, z]: V): V => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Turns the ball about the upright axis, then towards the viewer, then in the plane of the picture (degrees). */
const view = (a: number, b: number, c: number) => {
  const [p, q, r] = [a, b, c].map((v) => (v * Math.PI) / 180);
  return ([x, y, z]: V): V => {
    const [x1, z1] = [x * Math.cos(p) + z * Math.sin(p), z * Math.cos(p) - x * Math.sin(p)];
    const [y2, z2] = [y * Math.cos(q) - z1 * Math.sin(q), z1 * Math.cos(q) + y * Math.sin(q)];
    return [x1 * Math.cos(r) - y2 * Math.sin(r), y2 * Math.cos(r) + x1 * Math.sin(r), z2];
  };
};
const at = ([x, y]: V, k = 500): string => `${Math.round(500 + x * k)} ${Math.round(500 + y * k)}`;
/** The stretches of a curve on the near side. */
const near = (pts: V[]): string => {
  let d = '';
  let pen = false;
  for (const p of pts) {
    if (p[2] > -0.02) d += `${pen ? 'L' : 'M'}${at(p)}`;
    pen = p[2] > -0.02;
  }
  return d;
};
/** A patch on the ball, given by its corners; what lies behind the horizon is laid on the rim. */
const patch = (corners: V[], turn: (v: V) => V): string => {
  const pts = corners.flatMap((a, i) => range(6).map((j) => turn(unit(mix(a, corners[(i + 1) % corners.length], j / 6)))));
  if (pts.every((p) => p[2] < 0)) return '';
  return `M${pts.map((p) => { if (p[2] >= 0) return at(p); const l = Math.hypot(p[0], p[1]) || 1; return at([p[0] / l, p[1] / l, 0], 520); }).join('L')}z`;
};

/** An oval turned by `a` degrees. */
const oval = (x: number, y: number, rx: number, ry: number, a: number): string => {
  const [c, q] = [Math.cos((a * Math.PI) / 180) * rx, Math.sin((a * Math.PI) / 180) * rx];
  const f = (v: number) => v.toFixed(1);
  return `M${f(x - c)} ${f(y - q)}A${f(rx)} ${f(ry)} ${f(a)} 1 0 ${f(x + c)} ${f(y + q)}A${f(rx)} ${f(ry)} ${f(a)} 1 0 ${f(x - c)} ${f(y - q)}z`;
};

/** The one seam of tennis balls and baseballs, which winds around two halves of equal shape. */
const winding = (n: number): V[] => range(n + 1).map((i) => {
  const t = (i / n) * Math.PI * 4;
  const a = 0.44;
  const lat = Math.PI / 2 - (Math.PI / 2 - a) * Math.cos(t);
  const lon = t / 2 + a * Math.sin(2 * t);
  return [Math.sin(lat) * Math.cos(lon), Math.sin(lat) * Math.sin(lon), Math.cos(lat)];
});

const G = (1 + Math.sqrt(5)) / 2;
const ICOSA: V[] = [-1, 1].flatMap((a) => [-1, 1].flatMap((b): V[] => [[0, a, b * G], [a, b * G, 0], [b * G, 0, a]]));

export const seams = (style: string): Shape[] => {
  if (style === 'tennis') return [['k', near(winding(160).map(view(38, 24, 28))), 30, 'white']];
  if (style === 'baseball') {
    const turn = view(38, 24, 28);
    const pts = winding(216);
    const stitches = pts.slice(1, -1).map((p, i): string => {
      const next = pts[i + 2];
      const along = unit([next[0] - pts[i][0], next[1] - pts[i][1], next[2] - pts[i][2]]);
      const side: V = [p[1] * along[2] - p[2] * along[1], p[2] * along[0] - p[0] * along[2], p[0] * along[1] - p[1] * along[0]];
      const arm = (s: number): V => turn(unit([p[0] + side[0] * s + along[0] * 0.035, p[1] + side[1] * s + along[1] * 0.035, p[2] + side[2] * s + along[2] * 0.035]));
      const mid = turn(p);
      return i % 2 || mid[2] < 0.04 ? '' : `M${at(arm(-0.085))}L${at(mid)}L${at(arm(0.085))}`;
    });
    return [['k', near(pts.map(turn)), 9], ['k', stitches.join(''), 13, 'red']];
  }
  if (style === 'basketball') {
    const turn = view(24, 14, -18);
    const loop = (fn: (a: number) => V): V[] => range(97).map((i) => turn(unit(fn((i / 96) * Math.PI * 2))));
    const side = (s: number) => loop((a) => { const x = 0.62 + 0.16 * Math.cos(2 * a); const r = Math.sqrt(1 - x * x); return [s * x, r * Math.cos(a), r * Math.sin(a)]; });
    return [['k', [loop((a) => [0, Math.cos(a), Math.sin(a)]), loop((a) => [Math.cos(a), 0, Math.sin(a)]), side(1), side(-1)].map(near).join(''), 17, 'dark']];
  }
  if (style === 'volleyball') {
    // Six sides with three strips each; the strips of neighbouring sides stand across each other.
    const turn = view(32, 28, 10);
    const sides: [V, V, V][] = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [0, 0, 1], [1, 0, 0]]];
    const point = ([n, u, v]: [V, V, V], a: number, b: number): V => [n[0] + u[0] * a + v[0] * b, n[1] + u[1] * a + v[1] * b, n[2] + u[2] * a + v[2] * b];
    const strip = (s: [V, V, V], b0: number, b1: number): string => patch([point(s, -1, b0), point(s, -0.5, b0), point(s, 0, b0), point(s, 0.5, b0), point(s, 1, b0), point(s, 1, b1), point(s, 0.5, b1), point(s, 0, b1), point(s, -0.5, b1), point(s, -1, b1)], turn);
    const lines = sides.map((s) => [-1, -0.36, 0.36, 1].map((b) => near(range(25).map((i) => turn(unit(point(s, -1 + i / 12, b)))))).join('')).join('');
    return [['c', sides.map((s) => strip(s, -0.36, 0.36)).join(''), 1, 'tint'], ['k', lines, 13, 'shade']];
  }
  if (style === 'football') {
    // Twelve pentagons and twenty hexagons: an icosahedron with its corners cut off.
    const turn = view(12, 10, 6);
    const edge = 2.01;
    const near5 = (v: V) => ICOSA.filter((o) => o !== v && Math.hypot(o[0] - v[0], o[1] - v[1], o[2] - v[2]) < edge);
    const five = ICOSA.map((v): string => {
      const ring = near5(v);
      const order: V[] = [ring[0]];
      while (order.length < 5) order.push(ring.find((o) => !order.includes(o) && Math.hypot(o[0] - order.at(-1)![0], o[1] - order.at(-1)![1], o[2] - order.at(-1)![2]) < edge)!);
      return patch(order.map((o) => mix(v, o, 1 / 3)), turn);
    });
    const joints = ICOSA.flatMap((v, i) => near5(v).filter((o) => ICOSA.indexOf(o) > i).map((o) => near(range(7).map((j) => turn(unit(mix(v, o, 1 / 3 + j / 18)))))));
    return [['c', five.join(''), 1, 'dark'], ['k', joints.join(''), 9, 'shade']];
  }
  if (style === 'golf') {
    // Dimples spread evenly by the golden angle; towards the rim they are seen at a slant.
    const n = 340;
    const dents = range(n).map((i) => {
      const y = 1 - (2 * i + 1) / n;
      const r = Math.sqrt(1 - y * y);
      const a = i * Math.PI * (3 - Math.sqrt(5));
      const [px, py, pz] = view(20, 24, 14)([r * Math.cos(a), y, r * Math.sin(a)]);
      return pz < 0.12 ? '' : oval(500 + 500 * px, 500 + 500 * py, 20 * pz, 20, (Math.atan2(py, px) * 180) / Math.PI);
    });
    return [['c', dents.join(''), 0.16], ['k', dents.join(''), 5]];
  }
  if (style === 'tiles') {
    // Square mirrors in rows around the ball.
    const turn = view(8, 16, -6);
    const rows = 20;
    const cell = (lat: number, lon: number): V => turn([Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]);
    const [bright, dull]: string[][] = [[], []];
    const lines: string[] = [];
    range(rows).forEach((j) => {
      const [a, b] = [(j / rows - 0.5) * Math.PI, ((j + 1) / rows - 0.5) * Math.PI];
      const n = Math.max(3, Math.round(rows * 2 * Math.cos((a + b) / 2)));
      lines.push(near(range(65).map((i) => cell(b, (i / 32) * Math.PI))));
      range(n).forEach((i) => {
        const [c, d] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI];
        const corners = [cell(a, c), cell(a, d), cell(b, d), cell(b, c)];
        lines.push(near([corners[0], corners[3]]));
        const dice = (i * 7 + j * 13 + ((i * i * 3 + j * 5) % 11)) % 7;
        if (dice < 3 && corners.every((q) => q[2] > 0)) (dice === 0 ? bright : dull).push(`M${corners.map((q) => at(q)).join('L')}z`);
      });
    });
    return [['c', bright.join(''), 0.85, 'white'], ['c', dull.join(''), 0.55, 'shade'], ['k', lines.join(''), 6]];
  }
  if (style === 'facets') {
    // A dome of triangles: every face of an icosahedron divided five times each way.
    const turn = view(12, 10, 6);
    const n = 5;
    const faces = ICOSA.flatMap((a, i) => ICOSA.slice(i + 1).flatMap((b, j) => ICOSA.slice(i + j + 2).map((c): V[] => [a, b, c]))).filter((t) => t.every((v, i) => Math.hypot(v[0] - t[(i + 1) % 3][0], v[1] - t[(i + 1) % 3][1], v[2] - t[(i + 1) % 3][2]) < 2.01));
    const [tint, shade]: string[][] = [[], []];
    const lines: string[] = [];
    for (const [a, b, c] of faces) {
      const at3 = (i: number, j: number): V => turn(unit([0, 1, 2].map((q) => a[q] + ((b[q] - a[q]) * i) / n + ((c[q] - a[q]) * j) / n) as V));
      range(n).forEach((i) => range(n - i).forEach((j) => {
        const t = [at3(i, j), at3(i + 1, j), at3(i, j + 1)];
        if (t.every((q) => q[2] < 0)) return;
        lines.push(near([...t, t[0]]));
        if (t.every((q) => q[2] > 0)) { const m = unit([0, 1, 2].map((q) => t[0][q] + t[1][q] + t[2][q]) as V); const mid = t.map((q) => mix(m, q, 0.52)); (t[0][1] < t[1][1] === t[1][1] < t[2][1] ? tint : shade).push(`M${mid.map((q) => at(q)).join('L')}z`); }
      }));
    }
    return [['c', tint.join(''), 0.5, 'tint'], ['c', shade.join(''), 0.45, 'shade'], ['k', lines.join(''), 5]];
  }
  return [];
};
