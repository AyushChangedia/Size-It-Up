import type { Art, Span } from '../art';

/** A drawing with real-world dimensions, in metres per unit of measured size. */
export interface Body {
  art: Art;
  span: Span;
}

/** Width and height of the whole drawing when its measured stretch is `size` metres. */
export function extent({ art, span }: Body, size: number): { w: number; h: number; perUnit: number } {
  const [axis, a, b] = span;
  const measured = Math.abs(b - a) * (axis === 'x' ? art.w : art.h);
  const perUnit = size / measured;
  return { w: art.w * perUnit, h: art.h * perUnit, perUnit };
}

export interface Stage {
  w: number;
  h: number;
  top: number;
  bottom: number;
  side: number;
}

export interface View {
  /** pixels per metre */
  scale: number;
  /** left edge of each drawing's box and the shared ground line, in pixels */
  refX: number;
  targetX: number;
  ground: number;
  /** true once the picture has to zoom out for the target to grow */
  saturated: boolean;
}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Smallest room reserved for an object, so a tiny one still has space for its magnifier. */
const MIN_SLOT = 96;

const fitScale = (st: Stage, r: { w: number; h: number }, t: { w: number; h: number }): number => {
  const gap = gapOf(st);
  const width = st.w - 2 * st.side - gap;
  const height = st.h - st.top - st.bottom;
  const slot = Math.min(MIN_SLOT, width * 0.3);
  // Try the plain fit first; if one object ends up smaller than its slot, give it the slot.
  let s = Math.min(width / (r.w + t.w), height / Math.max(r.h, t.h));
  if (r.w * s < slot) s = Math.min((width - slot) / t.w, height / Math.max(r.h, t.h));
  else if (t.w * s < slot) s = Math.min((width - slot) / r.w, height / Math.max(r.h, t.h));
  return s;
};
const gapOf = (st: Stage) => clamp(st.w * 0.06, 20, 90);

/**
 * Camera for the game board. Near the start the yardstick keeps its size on
 * screen while the other shape grows or shrinks under the finger; once
 * something would leave the board, the view zooms out instead.
 * `fill` (0–1) moves from that resizing view to one that fills the board.
 */
export function frame(st: Stage, reference: Body, refSize: number, target: Body, size: number, startSize: number, fill = 0): View {
  const r = extent(reference, refSize);
  const t = extent(target, size);
  const fit = fitScale(st, r, t);
  const base = fitScale(st, r, extent(target, startSize)) * 0.56;
  // A shape that shrinks away leaves room: zoom in on the yardstick, up to most of the board.
  const alone = fitScale(st, r, { w: 0, h: 0 }) * 0.8;
  const zoomIn = clamp((refSize / size) ** 0.4, 1, Math.max(2.2, alone / base));
  const wanted = (base * zoomIn) ** (1 - fill) * fit ** fill;
  const scale = Math.min(fit, wanted);
  const gap = gapOf(st);
  const slot = Math.min(MIN_SLOT, (st.w - 2 * st.side - gap) * 0.3);
  const rw = Math.max(r.w * scale, slot);
  const tw = Math.max(t.w * scale, slot);
  const left = (st.w - rw - tw - gap) / 2;
  return {
    scale,
    refX: left + (rw - r.w * scale) / 2,
    targetX: left + rw + gap + (tw - t.w * scale) / 2,
    ground: st.h - st.bottom,
    saturated: fit <= wanted * 1.0001,
  };
}

/** Decade ticks for the grid: lines every 10^n metres with an opacity that fades with density. */
export function gridSteps(scale: number): { step: number; alpha: number }[] {
  const out: { step: number; alpha: number }[] = [];
  const n0 = Math.ceil(Math.log10(9 / scale));
  for (let n = n0; n < n0 + 3; n++) {
    const px = 10 ** n * scale;
    out.push({ step: px, alpha: clamp((Math.log10(px) - 0.95) / 1.25, 0, 1) });
  }
  return out;
}

/** A round length for the scale bar and its width in pixels. */
export function scaleBar(scale: number, target = 110): { meters: number; px: number } {
  const raw = target / scale;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p >= 5 ? 5 * p : raw / p >= 2 ? 2 * p : p;
  return { meters: m, px: m * scale };
}
