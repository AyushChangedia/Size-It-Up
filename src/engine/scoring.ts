/**
 * Scoring works on ratios: guessing half the size is exactly as wrong as
 * guessing double. Rounds with a bigger gap between the two things are judged
 * more gently, because nobody has a feeling for "a billion times bigger".
 */
export type Tier = 'bullseye' | 'great' | 'close' | 'rough' | 'off';

export interface Score {
  /** guess ÷ actual */
  ratio: number;
  /** 0–100 */
  accuracy: number;
  /** 0–1000 */
  points: number;
  tier: Tier;
}

/** Error, in powers of ten, that still earns half the points. */
export const tolerance = (gap: number): number => 0.16 + 0.055 * Math.abs(gap);

const PERFECT = Math.log10(1.03);

export function scoreGuess(guess: number, actual: number, reference: number): Score {
  const ratio = guess / actual;
  const e = Math.abs(Math.log10(ratio));
  const t = tolerance(Math.log10(actual / reference));
  const raw = e <= PERFECT ? 100 : 100 * Math.exp(-Math.LN2 * ((e - PERFECT) / t) ** 1.3);
  const accuracy = Math.round(raw * 10) / 10;
  return { ratio, accuracy, points: Math.round(raw * 10), tier: tierOf(accuracy) };
}

export const tierOf = (accuracy: number): Tier => (accuracy >= 95 ? 'bullseye' : accuracy >= 80 ? 'great' : accuracy >= 60 ? 'close' : accuracy >= 30 ? 'rough' : 'off');

export const TIER_LABEL: Record<Tier, string> = { bullseye: 'Bullseye', great: 'Great eye', close: 'Close', rough: 'Rough guess', off: 'Way off' };

export const MAX_POINTS = 1000;

/** Trick questions are right or wrong. */
export const conceptPoints = (right: boolean): number => (right ? MAX_POINTS : 0);
