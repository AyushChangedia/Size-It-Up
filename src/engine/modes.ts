import type { Gap } from './matchmaker';
import { EXTREME_RATIO } from './matchmaker';
import type { CategoryId } from './types';

export type ModeId = 'classic' | 'endless' | 'category' | 'extreme' | 'challenge' | 'weigh';

export interface Mode {
  id: ModeId;
  name: string;
  /** one line on the home screen */
  tagline: string;
  /** rounds per game; null = until the player stops */
  rounds: number | null;
  /** quantity being compared */
  quantity: 'size' | 'mass';
  /** fixed gap instead of the usual mix */
  gap?: Gap;
  bounds?: [number, number];
  /** show the size of the guess while resizing */
  liveEstimate: boolean;
}

export const MODES: Record<ModeId, Mode> = {
  classic: { id: 'classic', name: 'Classic', tagline: 'Five random comparisons', rounds: 5, quantity: 'size', liveEstimate: true },
  endless: { id: 'endless', name: 'Endless', tagline: 'Keep going until you stop. Nothing repeats.', rounds: null, quantity: 'size', liveEstimate: true },
  category: { id: 'category', name: 'Category', tagline: 'Animals, space, vehicles: you choose', rounds: 5, quantity: 'size', liveEstimate: true },
  extreme: { id: 'extreme', name: 'Extreme Scale', tagline: 'The tiniest things against the largest', rounds: 5, quantity: 'size', gap: 'extreme', bounds: [Math.log10(EXTREME_RATIO), Infinity], liveEstimate: true },
  challenge: { id: 'challenge', name: 'Challenge', tagline: 'Surprising pairs, trick questions, no live reading', rounds: 5, quantity: 'size', gap: 'near', liveEstimate: false },
  weigh: { id: 'weigh', name: 'Weigh-In', tagline: 'Compare mass instead of size', rounds: 5, quantity: 'mass', liveEstimate: true },
};
export const MODE_LIST: Mode[] = Object.values(MODES);
export const LENGTHS = [5, 10, 20] as const;

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  hint: string;
}
export const CATEGORIES: CategoryInfo[] = [
  { id: 'everyday', name: 'Everyday things', hint: 'Coins, cutlery, sports gear' },
  { id: 'animals', name: 'Animals', hint: 'From ants to blue whales' },
  { id: 'human', name: 'Human body', hint: 'Bones, cells and people' },
  { id: 'vehicles', name: 'Vehicles', hint: 'Bikes, ships, aircraft' },
  { id: 'buildings', name: 'Buildings', hint: 'Towers, bridges, monuments' },
  { id: 'nature', name: 'Nature', hint: 'Mountains, trees, rivers' },
  { id: 'geography', name: 'Geography', hint: 'Countries, islands, oceans' },
  { id: 'prehistoric', name: 'Prehistoric life', hint: 'Dinosaurs and lost giants' },
  { id: 'space', name: 'Space', hint: 'Moons, stars, galaxies' },
  { id: 'science', name: 'Microscopic', hint: 'Atoms, viruses, cells' },
  { id: 'technology', name: 'Technology', hint: 'Phones, chips, telescopes' },
  { id: 'oddities', name: 'Curiosities', hint: 'Records and strange things' },
];
export const categoryName = (id: string): string => CATEGORIES.find((c) => c.id === id)?.name ?? id;
