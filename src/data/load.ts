import { setGeo, setGlyphs, type GeoOutline, type Glyphs } from '../art';
import { setLooks, type Looks } from '../art/looks';
import type { Concept, Dataset, GameObject, Source, Surprise } from '../engine/types';

// Vite turns every file into its own chunk, fetched only when asked for.
const files = import.meta.glob('../generated/{objects,extra,geo,glyphs,looks}.json', { import: 'default' });
const file = async <T>(name: string): Promise<T> => {
  const load = files[name];
  if (!load) throw new Error(`${name} is missing. Run "npm run data".`);
  return (await load()) as T;
};

interface Extra {
  sources: Source[];
  concepts: Concept[];
  surprises: Surprise[];
}

let pending: Promise<Dataset> | undefined;

/** The whole collection. The files are requested once and then kept. */
export function loadData(): Promise<Dataset> {
  pending ??= Promise.all([
    file<GameObject[]>('../generated/objects.json'),
    file<Extra>('../generated/extra.json'),
    file<Record<string, GeoOutline>>('../generated/geo.json'),
    file<Glyphs>('../generated/glyphs.json'),
    file<Looks>('../generated/looks.json'),
  ]).then(([objects, extra, geo, glyphs, looks]) => {
    setGlyphs(glyphs);
    setLooks(looks);
    setGeo(geo);
    return {
      objects,
      byId: new Map(objects.map((o) => [o.id, o])),
      sources: new Map(extra.sources.map((s) => [s.id, s])),
      concepts: extra.concepts,
      surprises: extra.surprises,
    };
  }).catch((error: unknown) => {
    pending = undefined; // a later attempt may succeed
    throw error;
  });
  return pending;
}
