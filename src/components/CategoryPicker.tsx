import { useState } from 'react';
import { ArtSvg } from '../art/ArtSvg';
import { resolveArt } from '../art';
import { CATEGORIES, LENGTHS } from '../engine/modes';
import type { CategoryId, Dataset } from '../engine/types';
import counts from '../generated/counts.json';
import { sound } from '../lib/sound';
import { load, save } from '../engine/store';
import { changeSettings, useSettings } from '../state/settings';
import { Dialog } from './Dialog';

const FACE: Record<CategoryId, string> = {
  everyday: 'bicycle', animals: 'giraffe', human: 'human-heart', vehicles: 'london-double-decker-bus', buildings: 'eiffel-tower', nature: 'mount-everest',
  geography: 'italy', prehistoric: 'triceratops', space: 'saturn', science: 'bacteriophage-t4', technology: 'first-smartphone', oddities: 'largest-rubiks-cube',
};

export function CategoryPicker({ data, onClose, onStart }: { data?: Dataset; onClose: () => void; onStart: (c: CategoryId[]) => void }) {
  const [chosen, setChosen] = useState<CategoryId[]>(() => load<CategoryId[]>('categories:v1', []).filter((c) => CATEGORIES.some((k) => k.id === c)));
  const { length } = useSettings();
  const things = chosen.reduce((n, c) => n + counts.categories[c], 0);
  const toggle = (id: CategoryId) => { sound.select(); setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id])); };
  return (
    <Dialog title="Choose your categories" onClose={onClose} wide className="picker">
      <ul className="category-grid">
        {CATEGORIES.map((c) => {
          const o = data?.byId.get(FACE[c.id]) ?? data?.objects.find((x) => x.category === c.id && x.familiarity === 3);
          return (
            <li key={c.id}>
              <button type="button" aria-pressed={chosen.includes(c.id)} onClick={() => toggle(c.id)}>
                <span className="category-art">{o && <ArtSvg art={resolveArt(o.art, o.id)} paper="var(--coal)" />}</span>
                <strong>{c.name}</strong>
                <span>{c.hint}</span>
                <small>{counts.categories[c.id]}</small>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="picker-foot">
        <fieldset className="segments">
          <legend>Rounds per game</legend>
          {LENGTHS.map((n) => <label key={n}><input type="radio" name="picker-length" checked={length === n} onChange={() => { sound.select(); changeSettings({ length: n }); }} /><span>{n}</span></label>)}
        </fieldset>
        <p className="note" role="status">{chosen.length ? `${things.toLocaleString('en-US')} things to compare` : 'Pick one or more'}</p>
        <button type="button" className="main-button" disabled={!chosen.length} onClick={() => { save('categories:v1', chosen); onStart(chosen); }}>Start game</button>
      </div>
    </Dialog>
  );
}
