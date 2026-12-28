import type { Art, Shape } from './types';

const paths = new WeakMap<Shape, Path2D>();
const pathOf = (s: Shape): Path2D => {
  let p = paths.get(s);
  if (!p) {
    p = new Path2D(s[1] as string);
    paths.set(s, p);
  }
  return p;
};

export interface Paint {
  /** main colour */
  ink: string;
  /** colour seen through cut-outs */
  paper: string;
}

/** Paint a drawing with its box's top-left corner at (x, y), `scale` pixels per art unit. */
export function drawArt(ctx: CanvasRenderingContext2D, art: Art, x: number, y: number, scale: number, { ink, paper }: Paint, alpha = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Cut-outs are painted in the background colour, so they stop at the drawing's box: they must not erase the ground line.
  let inside = false;
  for (const s of art.s) {
    const cut = s[0] === 'c' || s[0] === 'k';
    if (cut && !inside) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, art.w, art.h);
      ctx.clip();
    } else if (!cut && inside) ctx.restore();
    inside = cut;
    switch (s[0]) {
      case 'p':
        ctx.globalAlpha = alpha * (s[3] ?? 1);
        ctx.fillStyle = ink;
        ctx.fill(pathOf(s), s[2] === 'e' ? 'evenodd' : 'nonzero');
        break;
      case 'c':
        ctx.globalAlpha = alpha * (s[2] ?? 1);
        ctx.fillStyle = paper;
        ctx.fill(pathOf(s));
        break;
      case 'k':
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = paper;
        ctx.lineWidth = s[2];
        ctx.stroke(pathOf(s));
        break;
      case 's':
        ctx.globalAlpha = alpha * (s[3] ?? 1);
        ctx.strokeStyle = ink;
        ctx.lineWidth = s[2];
        ctx.stroke(pathOf(s));
        break;
      case 'g': {
        const [, cx, cy, r, stops] = s;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        for (const [at, a] of stops) g.addColorStop(at, withAlpha(ink, a));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = g;
        ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        break;
      }
      case 't':
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s[5] === 'ink' ? ink : paper;
        ctx.font = `700 ${s[4]}px "Mona Sans Variable", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(s[1], s[2], s[3]);
        break;
    }
  }
  if (inside) ctx.restore();
  ctx.restore();
}

/** Outline only: used for the ghost of a guess. */
export function strokeArt(ctx: CanvasRenderingContext2D, art: Art, x: number, y: number, scale: number, color: string, width: number, alpha = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width / scale;
  for (const s of art.s) if ((s[0] === 'p' && (s[3] ?? 1) > 0.2) || s[0] === 's') ctx.stroke(pathOf(s));
  ctx.restore();
}

export function withAlpha(hex: string, a: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
