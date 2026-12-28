/** The parts of path.mjs that the tests use. */
export type Segment = [letter: string, ...numbers: number[]];
export function parsePath(d: string): Segment[];
/** Exact bounds, curves included: left, top, right, bottom. */
export function bbox(segments: Segment[]): [left: number, top: number, right: number, bottom: number];
