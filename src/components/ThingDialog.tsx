import type { Concept, Dataset, GameObject } from '../engine/types';
import { categoryName } from '../engine/modes';
import { formatPublished } from '../engine/units';
import { measuredText, oneOfAKind } from '../lib/words';
import { sizeText } from '../stage/board';
import { useSettings } from '../state/settings';
import { Compared } from './Compared';
import { Comparison } from './Comparison';
import { Dialog } from './Dialog';
import { SourceList } from './SourceList';

/** Familiar things that serve as a yardstick, from small to large. */
const YARDSTICKS = ['proton', 'hydrogen-atom', 'width-of-the-dna-double-helix', 'coronavirus-sars-cov-2', 'gut-bacterium-e-coli', 'red-blood-cell', 'human-egg-cell', 'black-garden-ant', 'us-penny', 'house-mouse', 'house-cat', 'average-man', 'giraffe', 'blue-whale', 'eiffel-tower', 'mount-everest', 'manhattan', 'iceland', 'africa', 'the-moon', 'earth', 'jupiter', 'the-sun', 'orbit-of-the-earth', 'orbit-of-neptune', 'orion-nebula', 'milky-way', 'andromeda-galaxy', 'observable-universe'];

function yardstickFor(o: GameObject, data: Dataset): GameObject | undefined {
  let best: GameObject | undefined;
  let cost = Infinity;
  for (const id of YARDSTICKS) {
    const y = data.byId.get(id);
    if (!y || y.id === o.id) continue;
    // Slightly smaller or larger is ideal; nearly equal sizes say little.
    const d = Math.abs(Math.log10(y.meters / o.meters));
    const c = d < 0.12 ? 0.5 : d;
    if (c < cost) { cost = c; best = y; }
  }
  return best;
}

export function ThingDialog({ data, o, onClose }: { data: Dataset; o: GameObject; onClose: () => void }) {
  const { system } = useSettings();
  const y = yardstickFor(o, data);
  const { dimension, detail } = measuredText(o);
  const range = o.range?.map((v) => formatPublished(v, o.unit, (v / o.value) * o.meters, system, true).text);
  return (
    <Dialog title={o.name} onClose={onClose} wide className="thing-dialog">
      {y && <Comparison left={y} right={o} system={system} />}
      {y && <p className="note"><Compared target={o} reference={y} /> Both are drawn at the same scale.</p>}
      <p>{o.description}</p>
      <dl className="facts">
        <div><dt>{dimension}</dt><dd>{sizeText(o, 'size', system)}{detail && <span className="note">{detail}</span>}</dd></div>
        {range && <div><dt>{oneOfAKind(o) ? 'Published figures' : 'Usual range'}</dt><dd>{range[0]} to {range[1]}</dd></div>}
        {o.mass && <div><dt>Mass</dt><dd>{sizeText(o, 'mass', system)}</dd></div>}
        <div><dt>Category</dt><dd>{categoryName(o.category)}</dd></div>
      </dl>
      {o.approx && <p className="note">This size varies or is an estimate, so the game treats it as a typical value.</p>}
      <SourceList data={data} o={o} />
    </Dialog>
  );
}

export function ConceptDialog({ data, c, onClose }: { data: Dataset; c: Concept; onClose: () => void }) {
  return (
    <Dialog title={c.name} onClose={onClose} className="thing-dialog">
      <p className="lead">{c.question}</p>
      <p><strong>{c.options[c.answer]}.</strong> {c.explanation}</p>
      <SourceList data={data} o={c} />
    </Dialog>
  );
}
