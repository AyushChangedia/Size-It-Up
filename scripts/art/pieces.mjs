// Numbers the separate pieces of a drawing and gives some of them a name, so that a leaf can be green and a window glass.
// Pieces count from 0 in drawing order; one filled outline that consists of several islands counts as several pieces.
import { bbox, flattenPath, parsePath, toCompact } from './path.mjs';

const area = (pts) => pts.reduce((a, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return a + x * v - u * y; }, 0) / 2;
const inside = ([x, y], pts) => {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [[a, b], [c, d]] = [pts[i], pts[j]];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
};

/** Splits path segments into islands, each together with its holes. */
export function islands(segs, evenodd) {
  const subs = [];
  for (const s of segs) {
    if (s[0] === 'M') subs.push([]);
    subs[subs.length - 1].push(s);
  }
  const all = subs.map((sub) => { const pts = flattenPath(sub); return { sub, pts, a: area(pts), b: bbox(sub) }; }).filter((q) => q.pts.length > 2);
  const parents = (q) => all.filter((o) => o !== q && Math.abs(o.a) > Math.abs(q.a) && o.b[0] <= q.b[0] + 0.5 && o.b[1] <= q.b[1] + 0.5 && o.b[2] >= q.b[2] - 0.5 && o.b[3] >= q.b[3] - 0.5 && q.pts.filter((_, i) => i % Math.max(1, Math.floor(q.pts.length / 9)) === 0).filter((p) => inside(p, o.pts)).length > 4);
  const out = [];
  for (const q of all) {
    const up = parents(q).sort((m, n) => Math.abs(m.a) - Math.abs(n.a));
    q.hole = evenodd ? up.length % 2 === 1 : up.length > 0 && up.reduce((n, o) => n + Math.sign(o.a), 0) + Math.sign(q.a) === 0;
    q.owner = up[0];
  }
  for (const q of all) if (!q.hole) out.push((q.island = [q]));
  for (const q of all) if (q.hole) { let o = q.owner; while (o && o.hole) o = o.owner; (o?.island ?? out[0]).push(q); }
  return out.map((l) => ({ segs: l.flatMap((q) => q.sub), pts: l[0].pts, holes: l.slice(1).map((q) => q.pts) }));
}

/** All pieces of a finished drawing: `{ shape, kind, segs, pts }`. */
export function piecesOf(glyph) {
  return glyph.s.flatMap((s, shape) => {
    const segs = parsePath(s[1]);
    if (s[0] !== 'p') return [{ shape, kind: s[0], segs, pts: flattenPath(segs), holes: [] }];
    return islands(segs, s[2] === 'e').map((q) => ({ shape, kind: 'p', ...q }));
  });
}

const KINDS = { fills: 'p', strokes: 's', cuts: 'c', lines: 'k', rest: '' };
/**
 * Reads "leaf 0, trunk 1 4-6" into a list that holds the name of every named piece. Instead of numbers there may be
 * all "fills", drawn "strokes", "cuts" or cut "lines", or the "rest", as far as they have no name yet.
 */
export function readNames(text, pieces) {
  const names = [];
  const count = pieces.length;
  for (const part of text.split(',')) {
    const [name, ...which] = part.trim().split(/\s+/);
    for (const w of which) {
      if (w in KINDS) { pieces.forEach((q, i) => { if (!KINDS[w] || q.kind === KINDS[w]) names[i] ??= name; }); continue; }
      const [a, b] = w.split('-').map(Number);
      if (!Number.isInteger(a) || (b ?? a) >= count) throw new Error(`"${part.trim()}": there are only ${count} pieces`);
      for (let i = a; i <= (b ?? a); i++) names[i] = name;
    }
  }
  return names;
}

/** Writes the names into the drawing. Pieces of one outline with the same name stay together. */
export function namePieces(glyph, text) {
  const pieces = piecesOf(glyph);
  const names = readNames(text, pieces);
  let i = 0;
  const s = glyph.s.flatMap((shape, at) => {
    const own = pieces.filter((q) => q.shape === at);
    const mine = own.map((_, j) => names[i + j]);
    i += own.length;
    if (mine.every((n) => !n)) return [shape];
    const [kind, d, x, y] = shape;
    if (kind === 'c') return [['c', d, x ?? 1, mine[0]]];
    if (kind === 'k') return [['k', d, x, mine[0]]];
    if (kind === 's') return [['s', d, x, y ?? 1, mine[0]]];
    return [...new Set(mine)].map((n) => {
      const path = own.filter((_, j) => mine[j] === n).map((q) => toCompact(q.segs)).join('');
      return n ? ['p', path, x ?? '', y ?? 1, n] : y ? ['p', path, x ?? '', y] : x ? ['p', path, x] : ['p', path];
    });
  });
  return { ...glyph, s };
}
