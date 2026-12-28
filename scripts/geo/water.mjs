// Island groups that are mostly sea: a piece of chart around the islands, so that a scatter of specks reads as one place.
// It ends where the outermost islands end, so the measured stretch stays the same.

/** Rings of points of a path that has M, L, H, V and Z in both spellings. */
const rings = (d) => {
  const out = [];
  let [x, y] = [0, 0];
  for (const [, c, rest] of d.matchAll(/([MLHVZ])([^MLHVZ]*)/gi)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    const own = c === c.toUpperCase();
    if (/z/i.test(c)) { [x, y] = out.at(-1)[0]; continue; }
    if (/m/i.test(c)) out.push([]);
    while (n.length) {
      if (!/v/i.test(c)) x = own ? n.shift() : x + n.shift();
      if (!/h/i.test(c)) y = own ? n.shift() : y + n.shift();
      out.at(-1).push([x, y]);
    }
  }
  return out;
};
const area = (ring) => Math.abs(ring.reduce((sum, [x, y], i) => { const [u, v] = ring[(i + 1) % ring.length]; return sum + x * v - u * y; }, 0)) / 2;
/** Rubber band around points, clockwise on the screen. */
const hull = (points) => {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const kept = [];
    for (const q of list) {
      while (kept.length > 1 && (kept.at(-1)[0] - kept.at(-2)[0]) * (q[1] - kept.at(-2)[1]) - (kept.at(-1)[1] - kept.at(-2)[1]) * (q[0] - kept.at(-2)[0]) <= 0) kept.pop();
      kept.push(q);
    }
    return kept.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
};
/** The same band r further out, with round corners. */
const wider = (points, r) => hull(hull(points).flatMap(([x, y]) => Array.from({ length: 20 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 10), y + r * Math.sin((i * Math.PI) / 10)])));
/** What lies inside the box from 0, 0 to w, h. */
const within = (ring, w, h) => [[0, 0, 1], [0, w, -1], [1, 0, 1], [1, h, -1]].reduce((points, [axis, limit, sign]) => points.flatMap((a, i) => {
  const b = points[(i + 1) % points.length];
  const [p, q] = [(a[axis] - limit) * sign, (b[axis] - limit) * sign];
  const cross = () => { const t = p / (p - q); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  return p >= 0 ? (q >= 0 ? [a] : [a, cross()]) : q >= 0 ? [cross()] : [];
}), ring);
const path = (ring) => `M${ring.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L')}z`;

/** The sea around the islands as a path, or null where there is land enough. */
export const seaAround = ([w, h, d]) => {
  const parts = rings(d);
  const all = hull(parts.flat());
  if (parts.length < 2 || parts.reduce((sum, ring) => sum + area(ring), 0) > 0.25 * area(all)) return null;
  return path(within(wider(all, Math.max(w, h) * 0.045), w, h));
};
