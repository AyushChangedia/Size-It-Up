/**
 * Which look an object has. The most general comes first, each step may change the one before:
 * category, group, drawing, and at last the object's own "look". All of them live in data/looks.json.
 */
import { readLook, type Look } from './look';
import type { ArtRef } from './types';

export interface Looks {
  /** looks with a name of their own, to be used by several others: "desert", "tabby" */
  named: Record<string, string>;
  categories: Record<string, string>;
  /** "animals/birds" */
  groups: Record<string, string>;
  /** by the name of a silhouette */
  drawings: Record<string, string>;
  /** by recipe, "car", or recipe and style, "car:bus" */
  recipes: Record<string, string>;
}
interface Drawn {
  category?: string;
  group?: string;
  art: ArtRef;
  look?: string;
}

let looks: Looks = { named: {}, categories: {}, groups: {}, drawings: {}, recipes: {} };
export const setLooks = (all: Looks): void => { looks = all; };

/** Replaces a name at the start of a description by what it stands for. */
const expand = (text: string | undefined): string | undefined => text?.replace(/^\s*([a-z-]+)(?=\s*(;|$))/, (word) => looks.named[word.trim()] ?? word);

export const recipeKeys = (art: Exclude<ArtRef, string>): string[] => {
  const style = art.style ?? art.type ?? art.kind ?? art.shape;
  return style ? [art.k, `${art.k}:${style as string}`] : [art.k];
};

export function lookOf({ category, group, art, look }: Drawn): Look {
  const drawing = typeof art === 'string' ? [looks.drawings[art.split(':')[0]]] : recipeKeys(art).map((k) => looks.recipes[k]);
  return readLook(...[looks.categories[category ?? ''], looks.groups[`${category}/${group}`], ...drawing, look].map(expand));
}
