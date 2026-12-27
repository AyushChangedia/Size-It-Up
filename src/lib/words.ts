import type { Dimension, GameObject } from '../engine/types';
import { formatRatio } from '../engine/units';

export type Quantity = 'size' | 'mass';

export const DIMENSION: Record<Dimension, string> = { length: 'Length', height: 'Height', width: 'Width', diameter: 'Diameter', depth: 'Depth', wingspan: 'Wingspan' };
const ASK: Record<Dimension | 'mass', string> = {
  length: 'How long is it?', height: 'How tall is it?', width: 'How wide is it?', diameter: 'How wide is it across?', depth: 'How deep is it?', wingspan: 'How wide do its wings spread?', mass: 'How heavy is it?',
};
const TOO: Record<Dimension | 'mass', [more: string, less: string]> = {
  length: ['too long', 'too short'], height: ['too tall', 'too short'], width: ['too wide', 'too narrow'], diameter: ['too wide', 'too narrow'],
  depth: ['too deep', 'too shallow'], wingspan: ['too wide', 'too narrow'], mass: ['too heavy', 'too light'],
};
export const question = (o: GameObject, kind: Quantity): string => ASK[kind === 'mass' ? 'mass' : o.dimension];

/** What is being compared: the dimension, and how it was measured when that needs saying. */
export function measuredText(o: GameObject): { dimension: string; detail?: string } {
  const title = DIMENSION[o.dimension];
  if (/^(overall |total )?(length|height|width|depth|diameter|wingspan)$/i.test(o.measured)) return { dimension: title };
  return o.measured.toLowerCase().includes(o.dimension) ? { dimension: o.measured } : { dimension: title, detail: o.measured };
}

/** "Actual height", "Actual mass" */
export function actualLabel(o: GameObject, kind: Quantity): string {
  if (kind === 'mass') return 'Actual mass';
  const said = measuredText(o).dimension.toLowerCase();
  return `Actual ${said.split(/[ ,]/).includes(o.dimension) ? o.dimension : said}`;
}

/** "Spot on", "38% too long", "2.4 times too tall" */
export function verdict(ratio: number, what: Dimension | 'mass'): string {
  const [more, less] = TOO[what];
  const word = ratio > 1 ? more : less;
  const off = Math.max(ratio, 1 / ratio);
  if (off <= 1.03) return 'Spot on';
  if (off < 1.995) return `${Math.round(Math.abs(1 - ratio) * 100)}% ${word}`;
  return `${formatRatio(off)} times ${word}`;
}

/** "4.6 times larger", "about the same size" */
export function relation(a: number, b: number, kind: Quantity): string {
  const r = a / b;
  const off = Math.max(r, 1 / r);
  if (off < 1.03) return kind === 'mass' ? 'as heavy as' : 'the same size as';
  const word = kind === 'mass' ? (r > 1 ? 'heavier than' : 'lighter than') : r > 1 ? 'larger than' : 'smaller than';
  return off < 1.995 && r > 1 ? `${Math.round((off - 1) * 100)}% ${word}` : off < 1.995 ? `${Math.round((1 - 1 / off) * 100)}% ${word}` : `${formatRatio(off)} times ${word}`;
}

export const plural = (n: number, one: string, many = `${one}s`): string => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
