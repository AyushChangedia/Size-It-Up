/** Paints a drawing with its look: flat colours first, then light and texture. */
import { rgb, toneSurface, ZONES, type Look, type Region } from './look';
import { cloudy, MATERIALS, paintGaps, reliefSteps, type Layer, type Part } from './relief';
import type { Art, Shape } from './types';

export interface Picture {
  image: HTMLCanvasElement | OffscreenCanvas | ImageBitmap;
  /** pixels per drawing unit */
  k: number;
  /** empty margin around the drawing, in pixels */
  pad: number;
}

export const FACE = 'Mona Sans Variable';
const FONT = `"${FACE}", system-ui, sans-serif`;
/** An empty sheet, on the page or in a worker. */
const board = (w: number, h: number): CanvasRenderingContext2D => {
  const c = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  return c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
};
let honest: boolean | undefined;
/** Some browsers give out made-up pixels to protect people from tracking. Pictures then keep their plain colours. */
const readable = (): boolean => {
  if (honest === undefined) {
    const c = board(8, 1);
    c.fillStyle = '#286432';
    c.fillRect(0, 0, 8, 1);
    honest = c.getImageData(0, 0, 8, 1).data.every((v, i) => Math.abs(v - [40, 100, 50, 255][i % 4]) < 6);
  }
  return honest;
};
const withAlpha = (hex: string, a: number): string => `rgba(${rgb(hex).join(',')},${a})`;
const outlines = new WeakMap<Shape, Path2D>();
export const outlineOf = (s: Shape): Path2D => {
  let p = outlines.get(s);
  if (!p) outlines.set(s, (p = new Path2D(s[1] as string)));
  return p;
};
const dim = (color: string, by: number): string => { const [r, g, b] = rgb(color); return `rgb(${r * by},${g * by},${b * by})`; };
/** A ball seen from the front: each colour says which way the surface faces there. */
let ball: HTMLCanvasElement | undefined;
const faces = (): HTMLCanvasElement => {
  if (ball) return ball;
  const n = 160;
  const c = board(n, n);
  const d = c.createImageData(n, n);
  for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o += 4) {
    const [u, v] = [(x + 0.5) / (n / 2) - 1, (y + 0.5) / (n / 2) - 1];
    const q = Math.min(1, Math.hypot(u, v));
    d.data.set([(u + 1) * 127.5, (v + 1) * 127.5, Math.sqrt(1 - q * q) * 255, 255], o);
  }
  c.putImageData(d, 0, 0);
  return (ball = c.canvas);
};
const ROUND = /^M(-?[\d.]+) (-?[\d.]+)A([\d.]+) ([\d.]+) (-?[\d.]+) 1 1 (-?[\d.]+) (-?[\d.]+)A[^A]*z$/;

/** The tag of a shape, such as "glass" or "wood"; undefined for the main surface. */
export const toneOf = (s: Shape): string | undefined => (s[0] === 'p' || s[0] === 's' ? s[4] : s[0] === 'c' || s[0] === 'k' ? s[3] : s[0] === 'g' ? s[5] : undefined);

/** Traces a painted region; `soft` returns a gradient that fades at its border. */
function regionPath(where: Region, w: number, h: number): Path2D {
  const p = new Path2D();
  const big = Math.max(w, h) * 0.05;
  switch (where.kind) {
    case 'top': p.rect(-big, -big, w + 2 * big, h * where.at + big); break;
    case 'bottom': p.rect(-big, h * (1 - where.at), w + 2 * big, h * where.at + big); break;
    case 'left': p.rect(-big, -big, w * where.at + big, h + 2 * big); break;
    case 'right': p.rect(w * (1 - where.at), -big, w * where.at + big, h + 2 * big); break;
    case 'box': p.rect(where.at[0] * w, where.at[1] * h, (where.at[2] - where.at[0]) * w, (where.at[3] - where.at[1]) * h); break;
    case 'oval': p.ellipse(where.at[0] * w, where.at[1] * h, where.at[2] * w, where.at[3] * h, 0, 0, 7); break;
    case 'area': where.at.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x * w, y * h)); p.closePath(); break;
  }
  return p;
}

/** Fills holes that are completely surrounded by the drawing. */
function fillHoles(px: Uint8ClampedArray, map: Uint8Array | undefined, w: number, h: number, color: [number, number, number], part: number): void {
  const outside = new Uint8Array(w * h);
  const queue: number[] = [];
  const visit = (i: number) => { if (!outside[i] && px[i * 4 + 3] < 128) { outside[i] = 1; queue.push(i); } };
  for (let x = 0; x < w; x++) { visit(x); visit((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { visit(y * w); visit(y * w + w - 1); }
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
    const x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < (h - 1) * w) visit(i + w);
  }
  // Half-covered pixels at the rim of a hole belong to it as well.
  const near = (i: number) => outside[i] || (i % w > 0 && outside[i - 1]) || (i % w < w - 1 && outside[i + 1]) || (i >= w && outside[i - w]) || (i < (h - 1) * w && outside[i + w]);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    const a = px[o + 3];
    if (a === 255 || near(i)) continue;
    for (let c = 0; c < 3; c++) px[o + c] = (px[o + c] * a + color[c] * (255 - a)) / 255;
    px[o + 3] = 255;
    if (map && a < 128) map[i] = part;
  }
}

/** Reads the numbers of the parts. Two parts blend where they meet, so the green value has to match the red one; blends count as their neighbour. */
function partsOf(px: Uint8ClampedArray, w: number): Uint8Array {
  const out = new Uint8Array(px.length / 4);
  for (let i = 0, o = 0; i < out.length; i++, o += 4) {
    const n = Math.round(px[o] / 20);
    if (Math.abs(px[o] - n * 20) < 3 && Math.abs(px[o + 1] - ((n * 97) % 251)) < 4) out[i] = n;
    else out[i] = i % w ? out[i - 1] : i >= w ? out[i - w] : 0;
  }
  return out;
}

/** Tints the zones of a map. A coarse picture of the zone is enlarged, which makes its border soft; noise then frays it. */
function tintZones(px: Uint8ClampedArray, zones: { path: Path2D; color: string }[], w: number, h: number, k: number, pad: number): void {
  const size = Math.max(w, h);
  const q = Math.min(1, 40 / size);
  const [far, near, fine] = [cloudy(size * 0.16, 41), cloudy(size * 0.05, 43), cloudy(size * 0.016, 47)];
  for (const { path, color } of zones) {
    const small = board(Math.ceil(w * q) + 1, Math.ceil(h * q) + 1);
    small.setTransform(k * q, 0, 0, k * q, pad * q, pad * q);
    small.fill(path);
    const large = board(w, h);
    large.imageSmoothingQuality = 'high';
    large.drawImage(small.canvas, 0, 0, small.canvas.width / q, small.canvas.height / q);
    const veil = large.getImageData(0, 0, w, h).data;
    const c = rgb(color);
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
      const v = veil[o + 3];
      if (!v || !px[o + 3]) continue;
      let a = (v / 255 - 0.5) * 2.2 + far(x, y) * 0.5 + near(x, y) * 0.55 + fine(x, y) * 0.3 + 0.5;
      if (a <= 0) continue;
      if (a > 1) a = 1;
      for (let j = 0; j < 3; j++) px[o + j] += (c[j] - px[o + j]) * a;
    }
  }
}

/** Gaps up to this share of the size close: drawings from the file part their pieces with lines, computed ones have hairline cracks at most. */
const seamOf = (art: Art, look: Look): number => look.seam ?? (art.by ? 0.02 : 0.006);

/** Flat colours, the map of parts and the grooves of a drawing. */
export function flatten(art: Art, look: Look, k: number, pad: number): { plain: HTMLCanvasElement; layer?: Layer; parts: Part[]; glow?: HTMLCanvasElement } {
  const w = Math.max(1, Math.ceil(art.w * k)) + 2 * pad;
  const h = Math.max(1, Math.ceil(art.h * k)) + 2 * pad;
  const place = (c: CanvasRenderingContext2D) => { c.setTransform(k, 0, 0, k, pad, pad); c.lineJoin = c.lineCap = 'round'; return c; };
  const { base } = look;
  const parts: Part[] = [{ material: base.material, color: rgb(base.color), marks: look.marks, ...look.tune }];
  const partOf = (material: Part['material'] | undefined, color: string): number => {
    if (!material) return 0;
    const same = parts.findIndex((p, i) => i > 0 && p.material === material && String(p.color) === String(rgb(color)));
    if (same > 0) return same;
    // Pieces of the same stuff as the whole share its texture: the far leg has scales as fine as the near one.
    const { thick: _, ...texture } = material === base.material ? look.tune : {};
    return parts.length < 12 ? parts.push({ material, color: rgb(color), marks: [], ...texture }) - 1 : 0;
  };
  const paint = place(board(w, h));
  const map = place(board(w, h));
  let cuts: CanvasRenderingContext2D | undefined;
  let glow: CanvasRenderingContext2D | undefined;
  let balls: CanvasRenderingContext2D | undefined;
  const zones: { path: Path2D; color: string }[] = [];
  const code = (part: number) => `rgb(${part * 20},${(part * 97) % 251},0)`;
  // A picture made of nothing but lines, a hair or a thread, keeps lines that can be seen when it is small.
  const thinnest = art.s.every((s) => s[0] === 's') ? 1.7 / k : 0;

  for (const s of art.s) {
    const tone = toneOf(s);
    const t = tone ? toneSurface(look, tone) : {};
    const color = t.color ?? base.color;
    const part = tone ? partOf(t.material, color) : 0;
    const path = s[0] === 'g' || s[0] === 't' ? undefined : outlineOf(s);
    paint.globalAlpha = 1;
    paint.globalCompositeOperation = map.globalCompositeOperation = 'source-over';
    paint.fillStyle = paint.strokeStyle = color;
    map.fillStyle = map.strokeStyle = code(part);
    switch (s[0]) {
      case 'p': {
        const rule = s[2] === 'e' ? 'evenodd' : 'nonzero';
        paint.globalAlpha = s[3] ?? 1;
        paint.fill(path!, rule);
        map.fill(path!, rule);
        if (cuts && (s[3] ?? 1) > 0.5) { cuts.fillStyle = '#000'; cuts.fill(path!, rule); }
        if (look.balls && (s[3] ?? 1) > 0.5) {
          balls ??= place(board(w, h));
          const d = ROUND.exec(s[1])?.slice(1).map(Number);
          if (d) {
            const [x, y, rx, ry, turn, x1, y1] = d;
            balls.save();
            balls.clip(path!);
            balls.translate((x + x1) / 2, (y + y1) / 2);
            // Only discs keep their light when turned, so tilted ovals stay as they are.
            if (turn % 90 === 0) balls.scale(...((turn / 90) % 2 ? [ry, rx] : [rx, ry]) as [number, number]);
            else balls.scale(Math.min(rx, ry), Math.min(rx, ry));
            balls.drawImage(faces(), -1, -1, 2, 2);
            balls.restore();
          } else { balls.globalCompositeOperation = 'destination-out'; balls.fill(path!, rule); balls.globalCompositeOperation = 'source-over'; }
        }
        break;
      }
      case 's':
        paint.globalAlpha = s[3] ?? 1;
        paint.lineWidth = map.lineWidth = Math.max(s[2], thinnest);
        paint.stroke(path!);
        map.stroke(path!);
        if (cuts && (s[3] ?? 1) > 0.5) { cuts.strokeStyle = '#000'; cuts.lineWidth = s[2]; cuts.stroke(path!); }
        break;
      case 'c':
        if (tone && ZONES.has(tone)) zones.push({ path: path!, color });
        else if (tone || (s[2] ?? 1) < 1) {
          // A tinted patch: windows, markings, craters.
          paint.globalCompositeOperation = map.globalCompositeOperation = 'source-atop';
          paint.globalAlpha = s[2] ?? 1;
          if (!tone) paint.fillStyle = dim(base.color, 0.3);
          paint.fill(path!);
          if (part || tone === 'self') map.fill(path!);
        } else {
          paint.globalCompositeOperation = map.globalCompositeOperation = 'destination-out';
          paint.fill(path!);
          map.fill(path!);
        }
        break;
      case 'k':
        if (tone) {
          paint.globalCompositeOperation = map.globalCompositeOperation = 'source-atop';
          paint.lineWidth = map.lineWidth = s[2];
          paint.stroke(path!);
          // A line of a few pixels is only a colour: with joints on both sides it would look ragged.
          if ((part || tone === 'self') && s[2] * k > 3) map.stroke(path!);
        } else {
          if (!cuts) { cuts = place(board(w, h)); cuts.setTransform(1, 0, 0, 1, 0, 0); cuts.fillStyle = '#000'; cuts.fillRect(0, 0, w, h); place(cuts); }
          cuts.strokeStyle = '#f00';
          cuts.lineWidth = s[2];
          cuts.stroke(path!);
        }
        break;
      case 'g': {
        const [, x, y, r, stops, , ry = r, tint] = s;
        // Light behind everything, or a soft change of colour on what is there already
        const to = tint ? paint : (glow ??= place(board(w, h)));
        const g = to.createRadialGradient(0, 0, 0, 0, 0, r);
        for (const [at, a] of stops) g.addColorStop(at, withAlpha(tone ? color : look.tones.glow?.color ?? base.color, a));
        to.save();
        if (tint) to.globalCompositeOperation = 'source-atop';
        to.translate(x, y);
        to.scale(1, ry / r);
        to.fillStyle = g;
        to.beginPath();
        to.arc(0, 0, r, 0, 6.2832);
        to.fill();
        to.restore();
        break;
      }
      case 't':
        paint.globalCompositeOperation = 'source-atop';
        paint.fillStyle = look.tones.text?.color ?? (s[5] === 'ink' ? base.color : dim(base.color, 0.16));
        paint.font = `700 ${s[4]}px ${FONT}`;
        paint.textAlign = 'center';
        paint.fillText(s[1], s[2], s[3]);
        break;
    }
  }

  const weave = MATERIALS[base.material].weave;
  const soft = look.soft ?? (weave === 'coat' || weave === 'strands' || base.material === 'skin' || base.material === 'wet' || base.material === 'fruit' || base.material === 'hide' || base.material === 'reptile');
  let holes: { color: [number, number, number]; part: number } | undefined;
  let gaps: typeof holes;
  for (const { where, surface } of look.regions) {
    const color = surface.color ?? base.color;
    const part = partOf(surface.material, color);
    if (where.kind === 'holes') { holes = { color: rgb(color), part }; continue; }
    if (where.kind === 'gaps') { gaps = { color: rgb(color), part }; continue; }
    paint.globalAlpha = 1;
    paint.globalCompositeOperation = map.globalCompositeOperation = 'source-atop';
    const path = regionPath(where, art.w, art.h);
    if (soft && (where.kind === 'oval' || where.kind === 'top' || where.kind === 'bottom' || where.kind === 'left' || where.kind === 'right')) {
      const clear = withAlpha(color, 0);
      let g: CanvasGradient;
      paint.save();
      if (where.kind === 'oval') {
        const [x, y, rx, ry] = where.at;
        paint.translate(x * art.w, y * art.h);
        paint.scale(rx * art.w, ry * art.h);
        g = paint.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0.72, color);
        g.addColorStop(1, clear);
        paint.fillStyle = g;
        paint.fillRect(-1, -1, 2, 2);
      } else {
        const upright = where.kind === 'top' || where.kind === 'bottom';
        const len = upright ? art.h : art.w;
        const near = where.kind === 'top' || where.kind === 'left';
        const [from, to] = near ? [len * (where.at - 0.05), len * (where.at + 0.05)] : [len * (1 - where.at + 0.05), len * (1 - where.at - 0.05)];
        g = upright ? paint.createLinearGradient(0, from, 0, to) : paint.createLinearGradient(from, 0, to, 0);
        g.addColorStop(0, color);
        g.addColorStop(1, clear);
        paint.fillStyle = g;
        paint.fillRect(-art.w, -art.h, 3 * art.w, 3 * art.h);
      }
      paint.restore();
    } else {
      paint.fillStyle = color;
      paint.fill(path);
    }
    if (surface.material) { map.fillStyle = code(part); map.fill(path); }
  }

  if (!readable()) return { plain: paint.canvas, parts, glow: glow?.canvas };
  if (look.globe) for (const p of parts) { p.bump = 0.3; p.grain = (p.grain ?? MATERIALS[p.material].grain) * 0.42; p.thick = 9; }
  const layer: Layer = { w, h, rgba: paint.getImageData(0, 0, w, h).data };
  if (parts.length > 1) layer.parts = partsOf(map.getImageData(0, 0, w, h).data, w);
  if (cuts) layer.grooves = cuts.getImageData(0, 0, w, h).data;
  if (balls) layer.balls = balls.getImageData(0, 0, w, h).data;
  if (zones.length) tintZones(layer.rgba, zones, w, h, k, pad);
  if (gaps) paintGaps(layer, seamOf(art, look), gaps.color, gaps.part);
  if (holes) fillHoles(layer.rgba, layer.parts, w, h, holes.color, holes.part);
  return { plain: paint.canvas, layer, parts, glow: glow?.canvas };
}

/** Paints a drawing in small steps; the last one returns the picture. `side` = pixels along the longer side. */
export function* renderSteps(art: Art, look: Look, side: number): Generator<void, Picture> {
  const k = side / Math.max(art.w, art.h);
  const pad = Math.max(1, Math.ceil(side * 0.012));
  const { plain, layer, parts, glow } = flatten(art, look, k, pad);
  yield;
  const out = board(plain.width, plain.height);
  if (layer) out.putImageData(new ImageData(yield* reliefSteps(layer, parts, { seam: seamOf(art, look), turned: look.turned }), layer.w, layer.h), 0, 0);
  else out.drawImage(plain, 0, 0);
  if (glow) {
    out.globalCompositeOperation = 'destination-over';
    out.drawImage(glow, 0, 0);
  }
  return { image: out.canvas, k, pad };
}

export function render(art: Art, look: Look, side: number): Picture {
  const steps = renderSteps(art, look, side);
  for (;;) { const s = steps.next(); if (s.done) return s.value; }
}
