/**
 * A drawing is a list of simple shapes. What it is made of is a separate matter (look.ts), and both
 * together become a picture in render.ts.
 * Coordinates use the drawing's own units: origin top-left, y pointing down.
 */
export type Shape =
  /** filled path: data, 'e' for the even-odd rule, opacity, tag of its surface such as "wood" (see look.ts) */
  | ['p', string, ('e' | '')?, number?, string?]
  /** cut-out: shows the background, strength 0–1, tag of the surface seen instead, such as "glass" */
  | ['c', string, number?, string?]
  /** cut line: data, width, tag */
  | ['k', string, number, string?]
  /** drawn line: data, width, opacity, tag */
  | ['s', string, number, number?, string?]
  /** soft glow behind everything: centre x, centre y, radius, [position, opacity] stops, tag of its colour, radius upwards if it is an oval; true at the end = a soft stain on what is there already */
  | ['g', number, number, number, [number, number][], string?, number?, boolean?]
  /** centred text: string, x, baseline y, size, painted as cut-out or ink */
  | ['t', string, number, number, number, ('cut' | 'ink')?];

/**
 * A measured stretch of a drawing: axis plus start/end as fractions of its box. What is measured along a curve
 * adds that curve as points in fractions of the box; the stretch is then as long as the curve and may exceed the box.
 */
export type Span = [axis: 'x' | 'y', from: number, to: number, curve?: [number, number][]];

export interface Art {
  w: number;
  h: number;
  s: Shape[];
  /** the icon set it comes from, or "own"; only drawings from the file have it, and those part their pieces with lines */
  by?: string;
  /** default measured span */
  m?: Span;
  /** named measured spans, e.g. shoulder, wingspan */
  ms?: Record<string, Span>;
}

export type Params = Record<string, unknown> & { k: string };
export type ArtRef = string | Params;
