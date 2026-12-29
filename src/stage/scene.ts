import { measuredSpan, resolveArt } from '../art';
import { picture, type Picture, type Subject } from '../art/gallery';
import { rgb } from '../art/look';
import { lookOf } from '../art/looks';
import { outlineOf } from '../art/render';
import { extent, frame, gridSteps, scaleBar, type Body, type Stage, type View } from '../engine/camera';
import type { GameObject } from '../engine/types';
import { formatRatio } from '../engine/units';
import type { Quantity } from '../lib/words';

export const COLOR = { void: '#08090a', coal: '#141618', line: '#2c3136', chalk: '#f1f3ee', ash: '#9aa19b', volt: '#e6ff2b', guess: '#8fb4ff' };
const FONT = '"Mona Sans Variable", system-ui, sans-serif';

/** An object's drawing, what it is made of, and the stretch of it that is measured. */
export type Sight = Body & Subject;
const WATER = { k: 'masscube' };
const bodies = new WeakMap<GameObject, Partial<Record<Quantity, Sight>>>();
export function bodyOf(o: GameObject, quantity: Quantity = 'size'): Sight {
  const known = bodies.get(o) ?? {};
  let body = known[quantity];
  if (!body) {
    if (quantity === 'mass') {
      const art = resolveArt(WATER, 'cube');
      body = { art, look: lookOf({ art: WATER }), span: art.m ?? ['x', 0, 1] };
    } else {
      const art = resolveArt(o.art, o.id);
      body = { art, look: lookOf(o), span: measuredSpan(art, o.art, o.dimension) };
    }
    bodies.set(o, { ...known, [quantity]: body });
  }
  return body;
}

export interface Scene {
  w: number;
  h: number;
  reference: Sight;
  refSize: number;
  target: Sight;
  /** size of the adjustable shape right now */
  size: number;
  /** where the round started; keeps the camera steady */
  start: number;
  /** the locked guess, drawn as an outline */
  guess?: number;
  /** the camera is moving, so speed matters more than a perfect line */
  moving?: boolean;
  /** another size the camera should keep on the board */
  also?: number;
  fill?: number;
  refLabel: string;
  label?: string;
  /** visibility of the resizing frame, 0–1 */
  grip?: number;
  /** attention ring around the grip, 0–1 */
  pulse?: number;
  /** formats the scale bar; leave out to hide it */
  scaleText?: (meters: number) => string;
  /** colour of the adjustable shape */
  accent?: string;
  /** 0–1 while a new round comes in */
  entered?: number;
  /** pixels kept free at the top for the question */
  head?: number;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  /** pixels per drawing unit */
  k: number;
}
export interface Placed {
  stage: Stage;
  view: View;
  reference: Box;
  target: Box;
  guess?: Box;
  /** where the grip sits */
  grip: { x: number; y: number };
  /** radius of the magnifier: smaller on low boards */
  lens: number;
}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** Shapes smaller than this (in pixels) get a magnifier. */
const TINY = 26;
/** Height of the magnifier's centre above the ground, in radii. */
const STEM = 2.1;
/** How far the magnifier has faded in, 0–1. */
const magnified = (w: number, h: number) => clamp((TINY - Math.max(w, h)) / 8, 0, 1);

export const stageFor = (w: number, h: number, head = 0): Stage => ({ w, h, top: Math.max(head, clamp(h * 0.14, 42, 62)), bottom: clamp(h * 0.12, 36, 60), side: clamp(w * 0.05, 18, 72) });

export function place(s: Scene): Placed {
  const stage = stageFor(s.w, s.h, s.head);
  const big = Math.max(s.size, s.also ?? 0);
  const view = frame(stage, s.reference, s.refSize, s.target, big, s.start, s.fill ?? 0);
  const boxOf = (body: Body, size: number, x: number): Box => {
    const e = extent(body, size);
    return { x, y: view.ground - e.h * view.scale, w: e.w * view.scale, h: e.h * view.scale, k: e.perUnit * view.scale };
  };
  const room = extent(s.target, big).w * view.scale;
  const [axis, a, b] = s.target.span;
  // Two sizes of one shape share the start of their measured stretch, or their middle when height counts.
  // Under a magnifier it is always the middle, where the lens has room.
  const inside = (size: number): Box => {
    const e = extent(s.target, size);
    const [w, h] = [e.w * view.scale, e.h * view.scale];
    const anchor = axis === 'x' ? Math.min(a, b) : 0.5;
    return boxOf(s.target, size, view.targetX + (anchor + (0.5 - anchor) * magnified(w, h)) * (room - w));
  };
  const target = inside(s.size);
  const tiny = Math.max(target.w, target.h) < TINY;
  const lens = clamp((view.ground - stage.top) / (STEM + 1), 18, 44);
  const grip = tiny
    ? { x: target.x + target.w / 2 + lens * 0.8, y: view.ground - lens * (STEM + 0.8) }
    : { x: Math.min(s.w - 16, target.x + target.w + 9), y: Math.max(16, Math.min(target.y - 9, view.ground - 34)) };
  return { stage, view, reference: boxOf(s.reference, s.refSize, view.refX), target, guess: s.guess ? inside(s.guess) : undefined, grip, lens };
}

/** Draws the board. Returns how many pictures are still being painted. */
export function paint(ctx: CanvasRenderingContext2D, s: Scene, p: Placed = place(s)): number {
  const { view, lens } = p;
  const accent = s.accent ?? COLOR.volt;
  ctx.fillStyle = COLOR.void;
  ctx.fillRect(0, 0, s.w, s.h);
  ctx.imageSmoothingQuality = 'high';
  grid(ctx, s, p);

  const { target } = p;
  const guess = p.guess && p.guess.w < s.w * 40 && p.guess.h < s.h * 40 ? p.guess : undefined;
  let waiting = body(ctx, s.reference, p.reference, view.ground, COLOR.chalk, lens) ? 0 : 1;
  // The outline of the guess lies behind a smaller truth and in front of a larger one.
  const before = !!guess && guess.w > target.w;
  if (guess && before) ghost(ctx, s, guess, view.ground);
  if (!body(ctx, s.target, target, view.ground, accent, lens)) waiting++;
  if (guess && !before) ghost(ctx, s, guess, view.ground);

  if (s.grip) grip(ctx, s, p, accent);
  const a = caption(ctx, s, s.reference, p.reference, view.ground - lens * (STEM + 1), s.refLabel, COLOR.chalk);
  if (s.label !== undefined) caption(ctx, s, s.target, target, view.ground - lens * (STEM + 1), s.label, accent, a, s.grip ? p.grip : undefined);
  if (s.entered !== undefined && s.entered < 1) {
    ctx.globalAlpha = 1 - s.entered;
    ctx.fillStyle = COLOR.void;
    ctx.fillRect(0, 0, s.w, view.ground - 1);
    ctx.globalAlpha = 1;
  }
  return waiting;
}

/** Pixels on the screen for one unit of the drawing board. */
const density = (ctx: CanvasRenderingContext2D): number => ctx.getTransform().a;
/** Puts a picture where its drawing belongs: top-left corner, and pixels per drawing unit. Threads stay three pixels thick, or nobody could see them. */
export function hangAt(ctx: CanvasRenderingContext2D, { image, k, pad }: Picture, x: number, y: number, scale: number): void {
  const [w, h] = [image.width - 2 * pad, image.height - 2 * pad].map((v) => (v * scale) / k);
  const [p, q] = [Math.max(w, 3) / (image.width - 2 * pad), Math.max(h, 3) / (image.height - 2 * pad)];
  ctx.drawImage(image, x - Math.max(0, 3 - w) / 2 - pad * p, y - Math.max(0, 3 - h) - pad * q, image.width * p, image.height * q);
}

/** A plain silhouette stands in for a picture that is still being painted. */
function sketch(ctx: CanvasRenderingContext2D, { art, look }: Subject, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.fillStyle = ctx.strokeStyle = `rgb(${rgb(look.base.color).map((c) => Math.round(18 + c * 0.3)).join(',')})`;
  for (const s of art.s) {
    if (s[0] === 'p') ctx.fill(outlineOf(s), s[2] === 'e' ? 'evenodd' : 'nonzero');
    if (s[0] === 's') { ctx.lineWidth = s[2]; ctx.stroke(outlineOf(s)); }
  }
  ctx.restore();
}

/** The silhouette of a picture in one colour, `scale` times as large, with a margin around it. */
function silhouette(p: Picture, color: string, scale: number, margin: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const [w, h] = [p.image.width * scale, p.image.height * scale];
  c.width = Math.ceil(w) + 2 * margin;
  c.height = Math.ceil(h) + 2 * margin;
  const x = c.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  // Several coats, so that thin and see-through parts count as well.
  for (let i = 0; i < 4; i++) x.drawImage(p.image, margin, margin, w, h);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

/**
 * A line around a picture and a breath of colour inside it: `k` pixels to the unit, made from a picture with `from` pixels to the
 * unit, with a line for `d` pixels per unit of the screen. Costly to make, so there is one for each thing, used as long as it fits.
 */
interface Outline { k: number; from: number; d: number; pad: number; margin: number; line: HTMLCanvasElement; veil: HTMLCanvasElement }
const outlines = new WeakMap<object, Outline>();
function outline(p: Picture, k: number, d: number): Outline {
  const scale = k / p.k;
  const margin = Math.ceil(4 * d);
  const veil = silhouette(p, COLOR.guess, scale, margin);
  const sheet = (): CanvasRenderingContext2D => {
    const c = document.createElement('canvas');
    c.width = veil.width;
    c.height = veil.height;
    return c.getContext('2d')!;
  };
  // Copies pushed outwards in every direction make a shape thicker.
  const swell = (x: CanvasRenderingContext2D, shape: HTMLCanvasElement, r: number) => {
    const n = r * d < 3 ? 8 : 12;
    for (let i = 0; i < n; i++) x.drawImage(shape, r * d * Math.cos((i * 2 * Math.PI) / n), r * d * Math.sin((i * 2 * Math.PI) / n));
  };
  const grown = sheet();
  swell(grown, veil, 2);
  // Swelling the surroundings as well brings the border back to where it was, but gaps too small for a line (in lattice, between legs) stay closed.
  const around = sheet();
  around.fillStyle = COLOR.guess;
  around.fillRect(0, 0, veil.width, veil.height);
  around.globalCompositeOperation = 'destination-out';
  around.drawImage(grown.canvas, 0, 0);
  const inside = sheet();
  inside.drawImage(grown.canvas, 0, 0);
  inside.globalCompositeOperation = 'destination-out';
  swell(inside, around.canvas, 2);
  inside.globalCompositeOperation = 'source-over';
  inside.drawImage(veil, 0, 0);
  // What the thicker shape has more than the shape itself is a line around it, set off by a dark rim.
  const line = sheet();
  swell(line, veil, 3.4);
  line.globalCompositeOperation = 'source-in';
  line.fillStyle = COLOR.void;
  line.fillRect(0, 0, veil.width, veil.height);
  line.globalCompositeOperation = 'source-over';
  line.drawImage(grown.canvas, 0, 0);
  line.globalCompositeOperation = 'destination-out';
  line.drawImage(inside.canvas, 0, 0);
  for (const c of [veil, grown.canvas, around.canvas]) c.width = 0;
  return { k, from: p.k, d, pad: p.pad / p.k, margin, line: line.canvas, veil: inside.canvas };
}

/** The guess stays on the board as an outline. */
function ghost(ctx: CanvasRenderingContext2D, s: Scene, g: Box, ground: number): void {
  const p = picture(s.target, Math.max(g.w, g.h) * density(ctx));
  if (!p) return;
  // Two pixels per unit are plenty for a line, even on phones that have three.
  const d = Math.min(2, density(ctx));
  // A guess can be far larger than the board. Its outline is then made smaller, with a finer line, and stretched.
  const k = Math.min(g.k * d, p.k * Math.sqrt((s.moving ? 0.8e6 : 1.2e6) / (p.image.width * p.image.height)));
  let o = outlines.get(s.target.art);
  const width = o ? (o.d * g.k) / o.k : 0;
  const fits = o && Math.abs(Math.log2(k / o.k)) < (s.moving ? 0.8 : 0.3) && width > 0.6 && (width < 1.6 || o.d === 0.5) && !(o.k > o.from && p.k > o.from * 1.3);
  if (!o || !fits) outlines.set(s.target.art, (o = outline(p, k, clamp(k / g.k, 0.5, d))));
  const { line, veil } = o;
  const q = g.k / o.k;
  const [x, y] = [g.x - o.pad * g.k - o.margin * q, g.y - o.pad * g.k - o.margin * q];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, s.w, ground + 2);
  ctx.clip();
  ctx.globalAlpha = 0.13;
  ctx.drawImage(veil, x, y, veil.width * q, veil.height * q);
  ctx.globalAlpha = 1;
  ctx.drawImage(line, x, y, line.width * q, line.height * q);
  ctx.restore();
}

function grid(ctx: CanvasRenderingContext2D, s: Scene, { view, stage }: Placed): void {
  const { ground, refX, scale } = view;
  ctx.lineWidth = 1;
  for (const { step, alpha } of gridSteps(scale)) {
    if (alpha < 0.02) continue;
    ctx.strokeStyle = `rgba(214,224,214,${(0.105 * alpha).toFixed(3)})`;
    ctx.beginPath();
    for (let x = refX - Math.ceil(refX / step) * step; x < s.w; x += step) { const q = Math.round(x) + 0.5; ctx.moveTo(q, 0); ctx.lineTo(q, ground); }
    for (let y = ground - step; y > 0; y -= step) { const q = Math.round(y) + 0.5; ctx.moveTo(0, q); ctx.lineTo(s.w, q); }
    ctx.stroke();
  }
  ctx.fillStyle = '#0d0f10';
  ctx.fillRect(0, ground, s.w, s.h - ground);
  ctx.fillStyle = COLOR.line;
  ctx.fillRect(0, Math.round(ground), s.w, 1.5);
  if (!s.scaleText) return;
  const bar = scaleBar(scale, clamp(s.w * 0.2, 70, 150));
  const [x, y] = [stage.side, ground + Math.min(22, (s.h - ground) * 0.55)];
  ctx.strokeStyle = COLOR.ash;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.moveTo(x, y); ctx.lineTo(x + bar.px, y); ctx.moveTo(x + bar.px, y - 4); ctx.lineTo(x + bar.px, y + 4);
  ctx.stroke();
  text(ctx, s.scaleText(bar.meters), x + bar.px + 9, y + 4.5, COLOR.ash, 12.5, 500, 'left');
}

function text(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, color: string, size: number, weight: number, align: CanvasTextAlign): void {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(t, x, y);
}

/** One object on the ground, or a dot with a magnifier when it is too small to see. */
function body(ctx: CanvasRenderingContext2D, thing: Subject, b: Box, ground: number, ink: string, lens: number): boolean {
  const { art } = thing;
  const m = Math.max(b.w, b.h);
  const p = picture(thing, Math.max(m, lens * 1.6) * density(ctx));
  if (m >= 1.2) (p ? hangAt(ctx, p, b.x, b.y, b.k) : sketch(ctx, thing, b.x, b.y, b.k));
  if (m >= TINY) return !!p;
  const show = magnified(b.w, b.h);
  const cx = b.x + b.w / 2;
  const cy = ground - lens * STEM;
  if (m < 4) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx, ground - 2.5, 2.5, 0, 7);
    ctx.fill();
  }
  ctx.save();
  ctx.globalAlpha = show;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(cx, cy + lens);
  ctx.lineTo(cx, ground - Math.max(b.h, 5) - 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, lens, 0, 7);
  ctx.fillStyle = COLOR.coal;
  ctx.fill();
  ctx.save();
  ctx.clip();
  const fit = (lens * 1.6) / Math.hypot(art.w, art.h);
  const [x, y] = [cx - (art.w * fit) / 2, cy - lens * 0.09 - (art.h * fit) / 2];
  if (p) hangAt(ctx, p, x, y, fit);
  else sketch(ctx, thing, x, y, fit);
  ctx.restore();
  ctx.stroke();
  const zoom = fit / b.k;
  const note = zoom > 1e12 ? 'far too small to see' : `${formatRatio(zoom)}× enlarged`;
  ctx.font = `500 11.5px ${FONT}`;
  const w = ctx.measureText(note).width + 14;
  ctx.fillStyle = COLOR.void;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy + lens - 10, w, 19, 9.5);
  ctx.fill();
  ctx.strokeStyle = COLOR.line;
  ctx.stroke();
  text(ctx, note, cx, cy + lens + 3.5, COLOR.ash, 11.5, 500, 'center');
  ctx.restore();
  return !!p;
}

interface Mark { left: number; right: number; y: number }

/** The same line, `d` pixels to the left of its way: outside the curve it follows. */
const beside = (line: [number, number][], d: number): [number, number][] =>
  line.map(([x, y], i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x + (d * (b[1] - a[1])) / len, y - (d * (b[0] - a[0])) / len];
  });

/** Dimension line along the measured stretch, with its size above the shape. */
function caption(ctx: CanvasRenderingContext2D, s: Scene, b: Body, box: Box, lensTop: number, label: string, color: string, before?: Mark, avoid?: { x: number; y: number }): Mark {
  const [axis, p, q, curve] = b.span;
  const tiny = Math.max(box.w, box.h) < TINY;
  let top = tiny ? lensTop : box.y;
  let [m0, m1] = axis === 'x' && !tiny ? [box.x + p * box.w, box.x + q * box.w] : [box.x, box.x + box.w];
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  if (!tiny) {
    ctx.beginPath();
    if (curve) {
      const line = beside(curve.map(([u, v]) => [box.x + u * box.w, box.y + v * box.h]), 11);
      line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      for (const [end, next] of [[line[0], line[1]], [line[line.length - 1], line[line.length - 2]]]) {
        const d = Math.hypot(next[0] - end[0], next[1] - end[1]) || 1;
        const [nx, ny] = [((next[1] - end[1]) / d) * 4.5, ((end[0] - next[0]) / d) * 4.5];
        ctx.moveTo(end[0] - nx, end[1] - ny); ctx.lineTo(end[0] + nx, end[1] + ny);
      }
      [m0, m1] = [Math.min(...line.map((o) => o[0])), Math.max(...line.map((o) => o[0]))];
      top = Math.min(...line.map((o) => o[1]));
    } else if (axis === 'x') {
      const [x0, x1] = [box.x + Math.min(p, q) * box.w, box.x + Math.max(p, q) * box.w];
      const y = Math.max(box.y - 11, 26);
      ctx.moveTo(x0, y - 4.5); ctx.lineTo(x0, y + 4.5); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x1, y - 4.5); ctx.lineTo(x1, y + 4.5);
      top = y;
    } else {
      const [y0, y1] = [box.y + Math.min(p, q) * box.h, box.y + Math.max(p, q) * box.h];
      const x = Math.max(box.x - 11, 6);
      ctx.moveTo(x - 4.5, y0); ctx.lineTo(x + 4.5, y0); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.moveTo(x - 4.5, y1); ctx.lineTo(x + 4.5, y1);
    }
    ctx.globalAlpha = 0.85;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (!label) return { left: 0, right: -1, y: 0 };
  ctx.font = `650 15px ${FONT}`;
  const w = ctx.measureText(label).width;
  const x = clamp((m0 + m1) / 2, w / 2 + 10, s.w - w / 2 - 10);
  let y = Math.max(18, top - 10);
  if (avoid && x + w / 2 > avoid.x - 20 && x - w / 2 < avoid.x + 20 && y > avoid.y - 22 && y - 12 < avoid.y + 18) y = avoid.y > 44 ? avoid.y - 23 : avoid.y + 32;
  const mine = { left: x - w / 2, right: x + w / 2, y };
  if (before && mine.left < before.right + 12 && mine.right > before.left - 12 && Math.abs(before.y - y) < 20) y = before.y > 40 ? before.y - 20 : before.y + 20;
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLOR.void;
  ctx.lineJoin = 'round';
  ctx.textAlign = 'center';
  ctx.strokeText(label, x, y);
  text(ctx, label, x, y, color, 15, 650, 'center');
  return { ...mine, y };
}

/** Frame and corner handle that say "this one can be resized". */
function grip(ctx: CanvasRenderingContext2D, s: Scene, { target: t, grip: g }: Placed, color: string): void {
  ctx.save();
  ctx.globalAlpha = s.grip ?? 1;
  if (Math.max(t.w, t.h) >= TINY) {
    const [x0, y0, x1, y1] = [t.x - 7, t.y - 7, t.x + t.w + 7, t.y + t.h];
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = (s.grip ?? 1) * 0.36;
    // The ground closes the frame at the bottom.
    ctx.beginPath();
    ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y1);
    ctx.stroke();
    // Strong corners make the frame easy to find on any colour.
    const arm = clamp(Math.min(t.w, t.h) * 0.3, 7, 20);
    ctx.globalAlpha = s.grip ?? 1;
    ctx.lineWidth = 2.5;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { ctx.moveTo(x + dx * arm, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * arm); }
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
  }
  if (s.pulse) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = (s.grip ?? 1) * (1 - s.pulse) * 0.8;
    ctx.beginPath();
    ctx.arc(g.x, g.y, 14 + s.pulse * 18, 0, 7);
    ctx.stroke();
    ctx.globalAlpha = s.grip ?? 1;
  }
  ctx.fillStyle = color;
  ctx.strokeStyle = COLOR.void;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(g.x, g.y, 14, 0, 7);
  ctx.stroke();
  ctx.fill();
  // double arrow along the diagonal
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(g.x - 5, g.y + 5); ctx.lineTo(g.x + 5, g.y - 5);
  ctx.moveTo(g.x + 0.4, g.y - 5.4); ctx.lineTo(g.x + 5.4, g.y - 5.4); ctx.lineTo(g.x + 5.4, g.y - 0.4);
  ctx.moveTo(g.x - 0.4, g.y + 5.4); ctx.lineTo(g.x - 5.4, g.y + 5.4); ctx.lineTo(g.x - 5.4, g.y + 0.4);
  ctx.stroke();
  ctx.restore();
}
