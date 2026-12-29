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

const HOW: Record<Dimension | 'any', [plain: string, more: string]> = {
  length: ['long', 'longer'], height: ['tall', 'taller'], width: ['wide', 'wider'], diameter: ['wide', 'wider'], depth: ['deep', 'deeper'], wingspan: ['wide', 'wider'], any: ['large', 'larger'],
};
const QUANTITY = /\b(width|height|length|depth|thickness)\b/i;
const MANY = /\b(sticks|scissors|glasses|lungs|towers|pylons|cliffs|crystals|falls|tides|andes|himalayas|mountains|alps|pyrenees|ghats|vosges|plains|dardanelles|hips|antlers|rings|pillars|pleiades|bubbles|jets|reels)$/i;
const are = (o: GameObject) => (MANY.test(o.name.split(/,| (?:of|on|in|for) /)[0]) ? 'are' : 'is');

/** The sentence that compares two things, in pieces, so that their names can be set off from the rest. The larger one comes first. */
export function compared(a: GameObject, b: GameObject, kind: Quantity): { larger: GameObject; smaller: GameObject; first: string; how: string; second: string; end: string } {
  const size = (o: GameObject) => (kind === 'mass' ? (o.kg ?? 1) : o.meters);
  const [x, y] = size(a) >= size(b) ? [a, b] : [b, a];
  const r = size(x) / size(y);
  let [plain, more] = ['heavy', 'heavier'];
  let end = '';
  if (kind === 'size') {
    // The thickness of a hair is neither long nor wide: such things are simply "larger".
    const what = QUANTITY.test(x.name) || QUANTITY.test(y.name) ? 'any' : x.dimension;
    [plain, more] = HOW[what];
    if (what !== 'any' && HOW[y.dimension][0] !== plain) end = ` ${are(y)} ${HOW[y.dimension][0]}`;
  }
  const times = formatRatio(r);
  const much = r < 1.03 ? `as ${plain} as` : r < 1.995 ? `${Math.round((r - 1) * 100)}% ${more} than` : `${times === '2' ? 'twice' : `${times} times`} as ${plain} as`;
  return { larger: x, smaller: y, first: x.name, how: `${are(x)} ${much}`, second: y.name.replace(/^The /, 'the '), end: `${end}.` };
}
/** "Burj Khalifa is 2.5 times as tall as Eiffel Tower." */
export function comparison(a: GameObject, b: GameObject, kind: Quantity): string {
  const { first, how, second, end } = compared(a, b, kind);
  return `${first} ${how} ${second}${end}`;
}

export const plural = (n: number, one: string, many = `${one}s`): string => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

/** A place or a heavenly body has one size; where a range is given, the published figures differ. A cat has a usual range. */
export const oneOfAKind = (o: GameObject): boolean => o.category === 'geography' || o.category === 'space';
