/** Tiny helpers that return SVG path data. */
export type Pt = [number, number];

const n = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return r === 0 ? '0' : String(r);
};

export const rect = (x: number, y: number, w: number, h: number, r = 0): string => {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  if (!q) return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
  const a = (dx: number, dy: number) => `a${n(q)} ${n(q)} 0 0 1 ${n(dx)} ${n(dy)}`;
  return `M${n(x + q)} ${n(y)}h${n(w - 2 * q)}${a(q, q)}v${n(h - 2 * q)}${a(-q, q)}h${n(2 * q - w)}${a(-q, -q)}v${n(2 * q - h)}${a(q, -q)}z`;
};

export const ellipse = (cx: number, cy: number, rx: number, ry: number, deg = 0): string => {
  const t = (deg * Math.PI) / 180;
  const dx = rx * Math.cos(t);
  const dy = rx * Math.sin(t);
  return `M${n(cx - dx)} ${n(cy - dy)}A${n(rx)} ${n(ry)} ${n(deg)} 1 1 ${n(cx + dx)} ${n(cy + dy)}A${n(rx)} ${n(ry)} ${n(deg)} 1 1 ${n(cx - dx)} ${n(cy - dy)}z`;
};
export const circle = (cx: number, cy: number, r: number): string => ellipse(cx, cy, r, r);

export const poly = (pts: Pt[], closed = true): string =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('') + (closed ? 'z' : '');

export const line = (x1: number, y1: number, x2: number, y2: number): string => `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`;

/** Smooth curve through points (Catmull-Rom converted to cubics). */
export const smooth = (pts: Pt[], closed = true, k = 0.17): string => {
  const c = pts.length;
  const at = (i: number): Pt => (closed ? pts[((i % c) + c) % c] : pts[Math.max(0, Math.min(c - 1, i))]);
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < (closed ? c : c - 1); i++) {
    const [a, b, e, f] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (e[0] - a[0]) * k)} ${n(b[1] + (e[1] - a[1]) * k)} ${n(e[0] - (f[0] - b[0]) * k)} ${n(e[1] - (f[1] - b[1]) * k)} ${n(e[0])} ${n(e[1])}`;
  }
  return closed ? `${d}z` : d;
};

/** Moves and stretches points so that the smooth curve through them spans exactly 0…w and 0…h. `k` as in `smooth`, 0 for a polygon. */
export const fit = (pts: Pt[], w: number, h: number, k = 0.17): Pt[] => {
  const c = pts.length;
  const at = (i: number): Pt => pts[(i + c) % c];
  const span = [0, 1].map((ax) => {
    let [lo, hi] = [Infinity, -Infinity];
    for (let i = 0; i < c; i++) {
      const [a, b, e, f] = [at(i - 1)[ax], at(i)[ax], at(i + 1)[ax], at(i + 2)[ax]];
      for (let j = 0; j < 12; j++) {
        const t = j / 12;
        const v = (1 - t) ** 3 * b + 3 * (1 - t) ** 2 * t * (b + (e - a) * k) + 3 * (1 - t) * t * t * (e - (f - b) * k) + t ** 3 * e;
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
    return [lo, hi];
  });
  return pts.map(([x, y]) => [((x - span[0][0]) / (span[0][1] - span[0][0])) * w, ((y - span[1][0]) / (span[1][1] - span[1][0])) * h]);
};

/** Regular polygon. */
export const ngon = (cx: number, cy: number, r: number, sides: number, rot = 0): string =>
  poly(Array.from({ length: sides }, (_, i): Pt => {
    const a = (i / sides) * Math.PI * 2 + (rot * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }));

/** Horizontal slice of a circle between two heights (−1…1 of the radius). */
export const band = (cx: number, cy: number, r: number, a: number, b: number): string => {
  const xa = Math.sqrt(Math.max(0, 1 - a * a)) * r;
  const xb = Math.sqrt(Math.max(0, 1 - b * b)) * r;
  return `M${n(cx - xa)} ${n(cy + a * r)}H${n(cx + xa)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + xb)} ${n(cy + b * r)}H${n(cx - xb)}A${n(r)} ${n(r)} 0 0 1 ${n(cx - xa)} ${n(cy + a * r)}z`;
};

export const translate = (d: string, dx: number, dy: number, s = 1): string =>
  d.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, (_, c: string, x: string, y: string) => `${c}${n(+x * s + dx)} ${n(+y * s + dy)}`);

/** Deterministic random numbers, so a drawing always looks the same. */
export const seeded = (text: string): (() => number) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Curve through the points, straight into and out of the corners. */
export const outline = (pts: Pt[], corner: boolean[], closed = true): string => {
  const c = pts.length;
  const at = (i: number) => (closed ? ((i % c) + c) % c : Math.max(0, Math.min(c - 1, i)));
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < (closed ? c : c - 1); i++) {
    const [a, b, e, f] = [at(i - 1), i, at(i + 1), at(i + 2)];
    const lean = (p: number, q: number, r: number, dir: number): Pt => (corner[q] ? pts[q] : [pts[q][0] + dir * (pts[r][0] - pts[p][0]) * 0.17, pts[q][1] + dir * (pts[r][1] - pts[p][1]) * 0.17]);
    d += `C${[lean(a, b, e, 1), lean(b, e, f, -1), pts[e]].flat().map(n).join(' ')}`;
  }
  return closed ? `${d}z` : d;
};

/** The same for points written as "x,y x,y!", where ! makes a corner. */
export const through = (text: string, at: (x: number, y: number) => Pt = (x, y) => [x, y], closed = true): string => {
  const words = text.trim().split(/\s+/);
  return outline(words.map((q) => at(...(q.replace('!', '').split(',').map(Number) as Pt))), words.map((q) => q.endsWith('!')), closed);
};
