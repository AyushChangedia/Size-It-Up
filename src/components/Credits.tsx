import type { Dataset } from '../engine/types';
import counts from '../generated/counts.json';
import { Dialog } from './Dialog';

const LINKS: [string, string, string][] = [
  ['game-icons.net', 'https://game-icons.net', 'silhouettes by Lorc, Delapouite and contributors, CC BY 3.0'],
  ['Font Awesome Free', 'https://fontawesome.com', 'some silhouettes, CC BY 4.0'],
  ['Material Design Icons', 'https://pictogrammers.com', 'some silhouettes, Apache 2.0'],
  ['Health Icons', 'https://healthicons.org', 'some silhouettes, MIT'],
  ['Pinhead', 'https://pinhead.ink', 'some silhouettes, CC0'],
  ['Temaki', 'https://github.com/rapideditor/temaki', 'some silhouettes, CC0'],
  ['Natural Earth', 'https://www.naturalearthdata.com', 'outlines of countries, islands and lakes, public domain'],
  ['Mona Sans', 'https://github.com/github/mona-sans', 'typeface by GitHub, SIL Open Font License'],
];

export function Credits({ data, onClose }: { data?: Dataset; onClose: () => void }) {
  const sources = data ? [...data.sources.values()].sort((a, b) => a.publisher.localeCompare(b.publisher, 'en')) : [];
  return (
    <Dialog title="Credits and sources" onClose={onClose} wide className="credits">
      <h3>Drawings and type</h3>
      <ul>
        {LINKS.map(([name, url, what]) => <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a>: {what}</li>)}
      </ul>
      <p>Icons were recoloured, trimmed and measured for this game. Towers, planets, molecules, vehicles and many other shapes are drawn by its own code. Very long and thin things, such as bridges and rivers, are drawn a little thicker than they are, or you would not see them.</p>
      <h3>Maps</h3>
      <p>Outlines are simplified. Some borders are disputed. India is shown with the borders it claims, everything else follows the map source, and the game takes no position.</p>
      <h3>Measurements</h3>
      <p>{counts.total.toLocaleString('en-US')} objects carry a size, what was measured, and a source. The figures were compiled and reviewed for this game; the source says where one can be checked. Living things and natural features vary, so their sizes are typical or record values and marked “about”. Things without a size of their own appear only as trick questions.</p>
      <details>
        <summary>All {sources.length || ''} sources</summary>
        <ul className="source-list">
          {sources.map((s) => <li key={s.id}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.publisher}</a> : s.publisher}: {s.title}</li>)}
        </ul>
      </details>
    </Dialog>
  );
}
