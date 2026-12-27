import { ladder, massLadder, unitFor, waterCubeEdge, type System } from '../engine/units';
import type { Quantity } from '../lib/words';

export interface Tick {
  /** position on the ruler: power of ten of the size in metres */
  at: number;
  /** 3 = a full power of ten, 2 = halfway mark, 1 = small mark */
  weight: 1 | 2 | 3;
  digit: number;
  label: string;
}

const cache = new Map<string, Tick[]>();

/** Marks of a ruler that runs from a femtometre to a hundred billion light-years, in everyday units. */
export function ticks(system: System, quantity: Quantity): Tick[] {
  const key = `${system}/${quantity}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const steps = quantity === 'mass' ? massLadder(system) : ladder(system);
  const [low, high] = quantity === 'mass' ? [1e-15, 1e17] : [1e-16, 1e28];
  const place = (x: number) => Math.log10(quantity === 'mass' ? waterCubeEdge(x) : x);
  const out: Tick[] = [];
  steps.forEach(([min, factor, unit], i) => {
    const from = Math.max(min, low);
    const to = steps[i + 1]?.[0] ?? high;
    for (let n = Math.floor(Math.log10(from / factor)); 10 ** n * factor < to; n++) {
      for (let digit = 1; digit <= 9; digit++) {
        const value = Number((digit * 10 ** n).toPrecision(1));
        const x = value * factor;
        if (x < from * 0.999999 || x > to * 0.999999) continue;
        const text = value.toLocaleString('en-US', { maximumFractionDigits: 20 });
        out.push({ at: place(x), weight: digit === 1 ? 3 : digit === 5 ? 2 : 1, digit, label: `${text} ${unitFor(text, unit)}` });
      }
    }
  });
  cache.set(key, out);
  return out;
}
