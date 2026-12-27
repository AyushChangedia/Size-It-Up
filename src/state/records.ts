import type { Session } from '../engine/session';
import { totalPoints } from '../engine/session';
import { load, save } from '../engine/store';

const KEY = 'records:v1';
const nameOf = (s: Session): string => `${s.mode}:${s.length ?? 'open'}`;

/** Best total so far for this mode and length, or undefined. */
export const bestSoFar = (s: Session): number | undefined => load<Record<string, number>>(KEY, {})?.[nameOf(s)];

/** Saves the result and says whether it beats an earlier one. */
export function recordResult(s: Session): { best: number; improved: boolean } {
  const before = bestSoFar(s);
  const now = totalPoints(s);
  if (before === undefined || now > before) save(KEY, { ...load<Record<string, number>>(KEY, {}), [nameOf(s)]: now });
  return { best: Math.max(before ?? 0, now), improved: before !== undefined && now > before };
}
