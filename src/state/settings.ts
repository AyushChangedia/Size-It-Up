import { load, save } from '../engine/store';
import type { System } from '../engine/units';
import { createValue, useValue } from '../lib/value';

export interface Settings {
  sound: boolean;
  system: System;
  /** rounds per game */
  length: number;
  /** the short introduction was shown */
  introduced: boolean;
}

const KEY = 'settings:v1';
const saved = load<Partial<Settings>>(KEY, {});
export const settings = createValue<Settings>({
  sound: saved?.sound !== false,
  system: saved?.system === 'imperial' ? 'imperial' : 'metric',
  length: [5, 10, 20].includes(saved?.length ?? 0) ? (saved.length as number) : 5,
  introduced: saved?.introduced === true,
});
export const changeSettings = (part: Partial<Settings>): void => {
  settings.set({ ...settings.get(), ...part });
  save(KEY, settings.get());
};
export const useSettings = (): Settings => useValue(settings);

export const calm = (): boolean => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
