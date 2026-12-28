/**
 * Looks: short descriptions of what a thing is made of, for example
 *   "fur #d5812c; belly cream; stripes black"
 *   "leaf #5d8a35; bottom 30 bark #6b4a30"
 * See docs/ADDING_OBJECTS.md for every word that may be used.
 */
import { MATERIALS, type Mark, type Material, type Part, type RGB } from './relief';

export const COLORS: Record<string, string> = {
  white: '#eceae4', black: '#2b2d32', grey: '#8d9196', silver: '#c3c8cc', steel: '#9aa6b0', iron: '#5f666d', rust: '#a3542e',
  gold: '#e2b23a', brass: '#c9a24a', copper: '#c27a4a', bronze: '#9a6b3c', verdigris: '#7fae98',
  red: '#c8342c', orange: '#e08228', yellow: '#eec52e', green: '#3f8a3c', blue: '#2f6ec0', navy: '#2c4168', purple: '#7a4aa0', pink: '#e59ab0', turquoise: '#3fb0ac',
  brown: '#7a5334', tan: '#c9a877', cream: '#efe3c8', ivory: '#eee6d0', sand: '#d8bf8f', skin: '#dca582',
  oak: '#b98a52', pine: '#d3ac6f', walnut: '#6b452b', mahogany: '#7d3b25', ebony: '#38302c', bark: '#6e5138',
  leaf: '#5a8a34', grass: '#6f9a3c', olive: '#7b7d3a', moss: '#4d6b30',
  stone: '#b1a892', limestone: '#d9ceb0', sandstone: '#c9a06a', granite: '#8c8a88', marble: '#e6e2da', slate: '#59626c', brick: '#a65a42', concrete: '#a9a79f', terracotta: '#c0714a',
  sky: '#6fa8dc', sea: '#2b6c9e', glass: '#a9c6d4', window: '#3b5568', tyre: '#303338', rubber: '#3a3c40', blood: '#a81f24', bone: '#e6dcc4',
};

/** Surfaces of tagged pieces of a drawing (wheels, windows, leaves …) unless a look says otherwise. */
export const TONES: Record<string, string> = {
  glass: 'glass window', tyre: 'rubber tyre', metal: 'metal steel', wood: 'wood oak', leaf: 'leaf leaf', trunk: 'bark bark', stem: 'blade grass',
  light: 'lamp #ffe6a0', dark: 'plain #202226', white: 'plain white', screen: 'screen #18222c', water: 'water sea', flame: 'fire #ffab3d', gold: 'gold gold', ground: 'rock #77705f', snow: 'snow white',
};

const PATTERNS = new Set<string>(['belly', 'back', 'deep', 'stripes', 'bands', 'rings', 'spots', 'rosettes', 'patches', 'blotches', 'mottle', 'peaks', 'floors']);

interface Surface {
  material?: Material;
  color?: string;
}
export type Region =
  | { kind: 'top' | 'bottom' | 'left' | 'right'; at: number }
  | { kind: 'box'; at: [number, number, number, number] }
  | { kind: 'oval'; at: [number, number, number, number] }
  | { kind: 'area'; at: [number, number][] }
  | { kind: 'holes' };
export interface Look {
  base: { material: Material; color: string };
  marks: Mark[];
  regions: { where: Region; surface: Surface }[];
  tones: Record<string, Surface>;
  /** settings of the main surface */
  tune: Pick<Part, 'gloss' | 'grain' | 'thick' | 'scale' | 'run'>;
  /** share of the size up to which gaps close to dark seams */
  seam?: number;
  /** painted regions fade into each other */
  soft?: boolean;
}

export const rgb = (hex: string): RGB => { const n = Number.parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const isColor = (w: string | undefined): w is string => !!w && (/^#[0-9a-f]{6}$/.test(w) || Object.hasOwn(COLORS, w));
const hex = (w: string): string => (w[0] === '#' ? w : COLORS[w]);

/** Reads "[material] [colour]" from a list of words, leaving what follows. A colour name wins only where no material can stand. */
function surface(words: string[], where: string): Surface {
  const s: Surface = {};
  if (words[0] && Object.hasOwn(MATERIALS, words[0]) && (words.length > 1 || !isColor(words[0]))) s.material = words.shift() as Material;
  if (isColor(words[0])) s.color = hex(words.shift() as string);
  if (!s.material && !s.color) throw new Error(`"${where}" names neither a material nor a colour`);
  return s;
}
const number = (w: string | undefined, where: string): number => {
  const v = Number(w);
  if (w === undefined || !Number.isFinite(v)) throw new Error(`"${where}" needs a number instead of "${w ?? ''}"`);
  return v;
};

/** Adds one description on top of another. Throws when a word is not understood. */
function extend(look: Look, text: string): Look {
  const out: Look = { ...look, marks: [...look.marks], regions: [...look.regions], tones: { ...look.tones }, tune: { ...look.tune } };
  text.split(';').map((c) => c.trim()).filter(Boolean).forEach((clause, i) => {
    const words = clause.split(/\s+/);
    const [head] = words;
    const end = () => { if (words.length) throw new Error(`"${clause}": "${words.join(' ')}" is not understood`); };
    if (i === 0 && (Object.hasOwn(MATERIALS, head) || isColor(head))) {
      const s = surface(words, clause);
      // A new material starts afresh, a new colour alone keeps the rest of the look.
      if (s.material) { out.marks = []; out.regions = []; out.tune = {}; }
      out.base = { material: s.material ?? out.base.material, color: s.color ?? out.base.color };
      return end();
    }
    words.shift();
    if (PATTERNS.has(head)) {
      if (words[0] === 'none') { out.marks = out.marks.filter((m) => m.kind !== head); return; }
      const mark: Mark = { kind: head as Mark['kind'], color: rgb(surface(words, clause).color ?? '#000000') };
      if (words.length) mark.size = number(words.shift(), clause);
      if (words.length) mark.strength = number(words.shift(), clause);
      out.marks = [...out.marks.filter((m) => m.kind !== head), mark];
      return end();
    }
    switch (head) {
      case 'top': case 'bottom': case 'left': case 'right': out.regions.push({ where: { kind: head, at: number(words.shift(), clause) / 100 }, surface: surface(words, clause) }); break;
      case 'box': case 'oval': out.regions.push({ where: { kind: head as 'box', at: [0, 1, 2, 3].map(() => number(words.shift(), clause) / 100) as [number, number, number, number] }, surface: surface(words, clause) }); break;
      case 'area': {
        const at: [number, number][] = [];
        while (words[0]?.includes(',')) at.push((words.shift() as string).split(',').map((v) => number(v, clause) / 100) as [number, number]);
        if (at.length < 3) throw new Error(`"${clause}" needs at least three points`);
        out.regions.push({ where: { kind: 'area', at }, surface: surface(words, clause) });
        break;
      }
      case 'holes': out.regions.push({ where: { kind: 'holes' }, surface: surface(words, clause) }); break;
      case 'plain-regions': out.regions = []; break;
      case 'gloss': case 'grain': case 'thick': case 'scale': out.tune[head] = number(words.shift(), clause); break;
      case 'round': out.tune.thick = 9; break;
      case 'flat': out.tune.thick = 0.01; break;
      case 'run': out.tune.run = words.shift() as Part['run']; break;
      case 'seam': out.seam = number(words.shift(), clause) / 100; break;
      case 'open': out.seam = 0; break;
      case 'soft': out.soft = true; break;
      case 'hard': out.soft = false; break;
      default:
        if (!head.endsWith(':')) throw new Error(`"${head}" in "${clause}" is not understood`);
        out.tones[head.slice(0, -1)] = surface(words, clause);
    }
    end();
  });
  return out;
}

const PLAIN: Look = { base: { material: 'plain', color: '#b9bcb6' }, marks: [], regions: [], tones: {}, tune: {} };
const known = new Map<string, Look>();
/** Combines descriptions, the most general first. */
export function readLook(...texts: (string | undefined)[]): Look {
  const key = texts.filter(Boolean).join(' | ');
  let look = known.get(key);
  if (!look) {
    look = texts.reduce<Look>((l, t) => (t ? extend(l, t) : l), PLAIN);
    known.set(key, look);
  }
  return look;
}
export const toneSurface = (look: Look, tone: string): Surface => look.tones[tone] ?? (TONES[tone] ? surface(TONES[tone].split(' '), tone) : isColor(tone) ? { color: hex(tone) } : {});
