// Small SVG path toolkit used at build time to straighten, crop and compact artwork.
// Paths are normalised to absolute M / L / C / Z segments.

const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

function tokenize(d) {
  const out = [];
  const re = /([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;
  let i = 0;
  let cmd = null;
  let argIndex = 0;
  while (i < d.length) {
    // Arc flags may be packed without separators ("a1 1 0 01.5.5").
    if (cmd && cmd.toUpperCase() === 'A' && (argIndex % 7 === 3 || argIndex % 7 === 4)) {
      const m = /^[\s,]*([01])/.exec(d.slice(i));
      if (m) {
        out.push(Number(m[1]));
        i += m[0].length;
        argIndex++;
        continue;
      }
    }
    re.lastIndex = i;
    const m = re.exec(d);
    if (!m) break;
    i = re.lastIndex;
    if (m[1]) {
      cmd = m[1];
      argIndex = 0;
      out.push(cmd);
    } else {
      out.push(Number(m[2]));
      argIndex++;
    }
  }
  return out;
}

function arcToCubics(x1, y1, rx, ry, phi, fa, fs, x2, y2) {
  if (x1 === x2 && y1 === y2) return [];
  if (!rx || !ry) return [['L', x2, y2]];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const p = (phi * Math.PI) / 180;
  const c = Math.cos(p);
  const s = Math.sin(p);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const xp = c * dx + s * dy;
  const yp = -s * dx + c * dy;
  const l = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (l > 1) {
    rx *= Math.sqrt(l);
    ry *= Math.sqrt(l);
  }
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
  const den = rx * rx * yp * yp + ry * ry * xp * xp;
  const k = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
  const cxp = (k * rx * yp) / ry;
  const cyp = (-k * ry * xp) / rx;
  const cx = c * cxp - s * cyp + (x1 + x2) / 2;
  const cy = s * cxp + c * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
  let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!fs && dt > 0) dt -= 2 * Math.PI;
  if (fs && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9));
  const segs = [];
  const d = dt / n;
  const t = (4 / 3) * Math.tan(d / 4);
  const pt = (a, ex, ey) => [cx + rx * c * ex - ry * s * ey, cy + rx * s * ex + ry * c * ey];
  for (let i = 0; i < n; i++) {
    const a = t1 + i * d;
    const b = a + d;
    const p1 = pt(a, Math.cos(a) - t * Math.sin(a), Math.sin(a) + t * Math.cos(a));
    const p2 = pt(b, Math.cos(b) + t * Math.sin(b), Math.sin(b) - t * Math.cos(b));
    const p3 = pt(b, Math.cos(b), Math.sin(b));
    segs.push(['C', ...p1, ...p2, ...p3]);
  }
  return segs;
}

export function parsePath(d) {
  const tk = tokenize(d);
  const out = [];
  let i = 0;
  let cmd = 'M';
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let pcx = null;
  let pcy = null;
  let last = '';
  while (i < tk.length) {
    if (typeof tk[i] === 'string') cmd = tk[i++];
    const U = cmd.toUpperCase();
    const rel = cmd !== U;
    if (U === 'Z') {
      out.push(['Z']);
      x = sx;
      y = sy;
      last = 'Z';
      continue;
    }
    const a = tk.slice(i, i + ARGS[U]);
    if (a.length < ARGS[U] || a.some((v) => typeof v !== 'number')) break;
    i += ARGS[U];
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    if (U === 'M') {
      x = a[0] + ox;
      y = a[1] + oy;
      sx = x;
      sy = y;
      out.push(['M', x, y]);
      cmd = rel ? 'l' : 'L';
    } else if (U === 'L') {
      x = a[0] + ox;
      y = a[1] + oy;
      out.push(['L', x, y]);
    } else if (U === 'H') {
      x = a[0] + ox;
      out.push(['L', x, y]);
    } else if (U === 'V') {
      y = a[0] + oy;
      out.push(['L', x, y]);
    } else if (U === 'C') {
      out.push(['C', a[0] + ox, a[1] + oy, a[2] + ox, a[3] + oy, a[4] + ox, a[5] + oy]);
      pcx = a[2] + ox;
      pcy = a[3] + oy;
      x = a[4] + ox;
      y = a[5] + oy;
    } else if (U === 'S') {
      const c1x = last === 'C' || last === 'S' ? 2 * x - pcx : x;
      const c1y = last === 'C' || last === 'S' ? 2 * y - pcy : y;
      out.push(['C', c1x, c1y, a[0] + ox, a[1] + oy, a[2] + ox, a[3] + oy]);
      pcx = a[0] + ox;
      pcy = a[1] + oy;
      x = a[2] + ox;
      y = a[3] + oy;
    } else if (U === 'Q' || U === 'T') {
      let qx;
      let qy;
      let ex;
      let ey;
      if (U === 'Q') {
        qx = a[0] + ox;
        qy = a[1] + oy;
        ex = a[2] + ox;
        ey = a[3] + oy;
      } else {
        qx = last === 'Q' || last === 'T' ? 2 * x - pcx : x;
        qy = last === 'Q' || last === 'T' ? 2 * y - pcy : y;
        ex = a[0] + ox;
        ey = a[1] + oy;
      }
      out.push(['C', x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey]);
      pcx = qx;
      pcy = qy;
      x = ex;
      y = ey;
    } else if (U === 'A') {
      const ex = a[5] + ox;
      const ey = a[6] + oy;
      out.push(...arcToCubics(x, y, a[0], a[1], a[2], a[3], a[4], ex, ey));
      x = ex;
      y = ey;
    }
    last = U;
  }
  return out;
}

export function transform(segs, [a, b, c, d, e, f]) {
  return segs.map((s) => {
    const o = [s[0]];
    for (let i = 1; i < s.length; i += 2) o.push(a * s[i] + c * s[i + 1] + e, b * s[i] + d * s[i + 1] + f);
    return o;
  });
}

export const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
export const rotate = (deg) => {
  const r = (deg * Math.PI) / 180;
  return [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
};

export function bbox(segs) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const add = (x, y) => {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  };
  let px = 0;
  let py = 0;
  for (const s of segs) {
    if (s[0] === 'M' || s[0] === 'L') {
      add(s[1], s[2]);
      px = s[1];
      py = s[2];
    } else if (s[0] === 'C') {
      add(s[5], s[6]);
      for (const k of [0, 1]) {
        const p0 = k ? py : px;
        const p1 = s[1 + k];
        const p2 = s[3 + k];
        const p3 = s[5 + k];
        const A = -p0 + 3 * p1 - 3 * p2 + p3;
        const B = 2 * (p0 - 2 * p1 + p2);
        const C = p1 - p0;
        const ts = [];
        if (Math.abs(A) < 1e-12) {
          if (Math.abs(B) > 1e-12) ts.push(-C / B);
        } else {
          const D = B * B - 4 * A * C;
          if (D >= 0) ts.push((-B + Math.sqrt(D)) / (2 * A), (-B - Math.sqrt(D)) / (2 * A));
        }
        for (const t of ts) {
          if (t <= 0 || t >= 1) continue;
          const f = (q0, q1, q2, q3) => (1 - t) ** 3 * q0 + 3 * (1 - t) ** 2 * t * q1 + 3 * (1 - t) * t * t * q2 + t ** 3 * q3;
          add(f(px, s[1], s[3], s[5]), f(py, s[2], s[4], s[6]));
        }
      }
      px = s[5];
      py = s[6];
    }
  }
  return [x0, y0, x1, y1];
}

/** Corner points of a path, with curves cut into short straight pieces. */
export function flattenPath(segs, steps = 6) {
  const out = [];
  for (const s of segs) {
    if (s[0] === 'M' || s[0] === 'L') out.push([s[1], s[2]]);
    else if (s[0] === 'C') {
      const [x, y] = out[out.length - 1];
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        const at = (p0, p1, p2, p3) => u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
        out.push([at(x, s[1], s[3], s[5]), at(y, s[2], s[4], s[6])]);
      }
    }
  }
  return out;
}

/** Compact relative path string with integer coordinates. */
export function toCompact(segs) {
  let out = '';
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let prev = '';
  const R = Math.round;
  const num = (v, first) => (v < 0 || first ? `${v}` : ` ${v}`);
  for (const s of segs) {
    if (s[0] === 'Z') {
      out += 'z';
      x = sx;
      y = sy;
      prev = 'z';
      continue;
    }
    const v = s.slice(1).map(R);
    if (s[0] === 'M') {
      out += `M${v[0]}${num(v[1])}`;
      x = sx = v[0];
      y = sy = v[1];
      prev = 'M';
      continue;
    }
    if (s[0] === 'L') {
      const dx = v[0] - x;
      const dy = v[1] - y;
      if (!dx && !dy) continue;
      if (!dx || !dy) {
        const k = dx ? 'h' : 'v';
        out += `${k}${dx || dy}`;
        prev = k;
      } else {
        out += (prev === 'l' ? num(dx) : `l${dx}`) + num(dy);
        prev = 'l';
      }
      x = v[0];
      y = v[1];
    } else {
      const r = [v[0] - x, v[1] - y, v[2] - x, v[3] - y, v[4] - x, v[5] - y];
      if (r.every((q) => q === 0)) continue;
      out += (prev === 'c' ? num(r[0]) : `c${r[0]}`) + r.slice(1).map((q) => num(q)).join('');
      prev = 'c';
      x = v[4];
      y = v[5];
    }
  }
  return out;
}

/**
 * Closed or open Catmull-Rom spline through points given as "x,y x,y! …".
 * A trailing "!" marks a sharp corner. Returns absolute segments.
 */
export function spline(text, { closed = true, tension = 0.5 } = {}) {
  const pts = text
    .trim()
    .split(/\s+/)
    .map((p) => {
      const c = p.endsWith('!');
      const [x, y] = p.replace('!', '').split(',').map(Number);
      return { x, y, c };
    });
  const n = pts.length;
  const at = (i) => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs = [['M', pts[0].x, pts[0].y]];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    if (p1.c && p2.c) {
      segs.push(['L', p2.x, p2.y]);
      continue;
    }
    // Centripetal-style handles: clamp by segment length to avoid loops.
    const d = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const h = (a, b) => {
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const k = (d * tension * 0.68) / l;
      return [(b.x - a.x) * k, (b.y - a.y) * k];
    };
    const t1 = p1.c ? h(p1, p2) : h(p0, p2);
    const t2 = p2.c ? h(p1, p2) : h(p1, p3);
    segs.push(['C', p1.x + t1[0], p1.y + t1[1], p2.x - t2[0], p2.y - t2[1], p2.x, p2.y]);
  }
  if (closed) segs.push(['Z']);
  return segs;
}
