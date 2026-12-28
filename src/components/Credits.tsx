import type { Dataset } from '../engine/types';
import counts from '../generated/counts.json';
import { Dialog } from './Dialog';
import { sourceName } from './SourceList';

const LINKS: [string, string, string][] = [
  ['game-icons.net', 'https://game-icons.net', 'silhouettes by Lorc, Delapouite and contributors, CC BY 3.0'],
  ['Pinhead', 'https://pinhead.ink', 'silhouettes, CC0'],
  ['Health Icons', 'https://healthicons.org', 'silhouettes, MIT'],
  ['Font Awesome Free', 'https://fontawesome.com', 'silhouettes, CC BY 4.0'],
  ['Material Design Icons', 'https://pictogrammers.com', 'a silhouette, Apache 2.0'],
  ['Natural Earth', 'https://www.naturalearthdata.com', 'outlines of countries, islands and lakes, public domain'],
  ['Mona Sans', 'https://github.com/github/mona-sans', 'typeface by GitHub, SIL Open Font License'],
];

export function Credits({ data, onClose }: { data?: Dataset; onClose: () => void }) {
  const sources = data ? [...data.sources.values()].sort((a, b) => sourceName(a).localeCompare(sourceName(b), 'en')) : [];
  return (
    <Dialog title="Credits and sources" onClose={onClose} wide className="credits">
      <h3>Drawings and type</h3>
      <p>Nearly everything on the board was drawn for this game, much of it by code that works from the real dimensions. Fur, bark, brushed metal and all other textures are computed as you play; there are no photographs. A few silhouettes come from open collections and were trimmed, coloured and measured for this game:</p>
      <ul>
        {LINKS.map(([name, url, what]) => <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a>: {what}</li>)}
      </ul>
      <p>Very long and thin things, such as bridges and rivers, are drawn a little thicker than they are, or you would not see them.</p>
      <h3>Maps</h3>
      <p>Outlines are simplified. Some borders are disputed. India is shown with the borders it claims, everything else follows the map source, and the game takes no position.</p>
      <h3>Measurements</h3>
      <p>{counts.total.toLocaleString('en-US')} objects carry a size, what was measured, and a source. The figures were compiled and reviewed for this game; the source says where one can be checked. Living things and natural features vary, so their sizes are typical or record values and marked “about”. Things without a size of their own appear only as trick questions.</p>
      <details>
        <summary>All {sources.length || ''} sources</summary>
        <ul className="source-list">
          {sources.map((s) => <li key={s.id}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{sourceName(s)}</a> : sourceName(s)}</li>)}
        </ul>
      </details>
    </Dialog>
  );
}
