import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ArtSvg } from '../art/ArtSvg';
import { resolveArt } from '../art';
import { Icon } from '../components/Icon';
import { CATEGORIES, categoryName } from '../engine/modes';
import type { CategoryId, Concept, Dataset, GameObject } from '../engine/types';
import { sound } from '../lib/sound';
import { go } from '../lib/router';
import { plural } from '../lib/words';
import { sizeText } from '../stage/board';
import { useSettings } from '../state/settings';

type Order = 'name' | 'small' | 'large';
export interface LibraryView {
  query: string;
  category: CategoryId | 'all' | 'concepts';
  order: Order;
}
export const EMPTY_VIEW: LibraryView = { query: '', category: 'all', order: 'small' };

const PAGE = 72;
/** Lower case without accents, so "Curacao" finds "Curaçao". */
export const plain = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const index = new WeakMap<Dataset, { o: GameObject; name: string; text: string }[]>();
const indexOf = (data: Dataset) => {
  let list = index.get(data);
  if (!list) {
    list = data.objects.map((o) => ({ o, name: plain(o.name), text: plain(`${o.name} ${categoryName(o.category)} ${o.group} ${o.measured} ${o.description}`) }));
    index.set(data, list);
  }
  return list;
};

/** Best matches first: names that start with the words, then names that contain them, then descriptions. */
export function find(data: Dataset, { query, category, order }: LibraryView): GameObject[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  const hits: { o: GameObject; rank: number }[] = [];
  for (const { o, name, text } of indexOf(data)) {
    if (category !== 'all' && o.category !== category) continue;
    if (!words.every((w) => text.includes(w))) continue;
    const rank = !words.length ? 0 : name === words.join(' ') ? 0 : name.startsWith(words[0]) && words.every((w) => name.includes(w)) ? 1 : words.every((w) => name.includes(w)) ? 2 : 3;
    hits.push({ o, rank });
  }
  const by = { name: (a: GameObject, b: GameObject) => a.name.localeCompare(b.name, 'en'), small: (a: GameObject, b: GameObject) => a.meters - b.meters, large: (a: GameObject, b: GameObject) => b.meters - a.meters }[order];
  return hits.sort((a, b) => a.rank - b.rank || by(a.o, b.o)).map((h) => h.o);
}

interface Props {
  data?: Dataset;
  view: LibraryView;
  onView: (v: LibraryView) => void;
  onConcept: (c: Concept) => void;
}

export function Library({ data, view, onView, onConcept }: Props) {
  const { system } = useSettings();
  const query = useDeferredValue(view.query);
  const list = useMemo(() => (data && view.category !== 'concepts' ? find(data, { ...view, query }) : []), [data, view, query]);
  const concepts = useMemo(() => {
    if (!data || (view.category !== 'all' && view.category !== 'concepts')) return [];
    const words = plain(query).split(/\s+/).filter(Boolean);
    if (view.category === 'all' && !words.length) return [];
    return data.concepts.filter((c) => { const t = plain(`${c.name} ${view.category === 'concepts' ? c.question : ''}`); return words.every((w) => t.includes(w)); });
  }, [data, view.category, query]);
  const [limit, setLimit] = useState(PAGE);
  const more = useRef<HTMLDivElement>(null);

  useEffect(() => setLimit(PAGE), [query, view.category, view.order]);
  useEffect(() => {
    const el = more.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setLimit((n) => n + PAGE), { rootMargin: '900px' });
    watch.observe(el);
    return () => watch.disconnect();
  }, [list, limit]);

  const found = list.length + concepts.length;
  return (
    <main className="library">
      <header className="page-bar">
        <button type="button" className="icon-text" onClick={() => go('')}><Icon name="back" size={20} />Home</button>
      </header>
      <h1>Library</h1>
      <div className="library-tools">
        <div className="search-field">
          <Icon name="search" />
          <label className="sr-only" htmlFor="library-search">Search by name</label>
          <input id="library-search" type="search" placeholder="Search by name" value={view.query} onChange={(e) => onView({ ...view, query: e.target.value })} autoComplete="off" />
        </div>
        <label className="order"><span>Sort by</span>
          <select id="library-order" value={view.order} onChange={(e) => onView({ ...view, order: e.target.value as Order })}>
            <option value="small">Smallest first</option>
            <option value="large">Largest first</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <div className="chips" role="group" aria-label="Category">
        {[{ id: 'all' as const, name: 'Everything' }, ...CATEGORIES, { id: 'concepts' as const, name: 'No size at all' }].map((c) => (
          <button key={c.id} type="button" aria-pressed={view.category === c.id} onClick={() => { sound.select(); onView({ ...view, category: c.id }); }}>{c.name}</button>
        ))}
      </div>
      <p className="found" role="status">{!data ? 'Loading the collection' : found ? plural(found, 'thing') : ''}</p>
      {data && !found && (
        <div className="empty">
          <h2>Nothing here by that name</h2>
          <p>Try a shorter word{view.category !== 'all' ? ' or look in every category' : ''}.</p>
          <button type="button" className="quiet-button" onClick={() => onView(EMPTY_VIEW)}>Show everything</button>
        </div>
      )}
      <ul className="things">
        {concepts.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => onConcept(c)}>
              <span className="thing-art"><span className="recap-mark">?</span></span>
              <strong>{c.name}</strong>
              <span className="thing-size">No size of its own</span>
            </button>
          </li>
        ))}
        {list.slice(0, limit).map((o) => (
          <li key={o.id}>
            <a href={`#thing-${o.id}`}>
              <span className="thing-art"><ArtSvg art={resolveArt(o.art, o.id)} paper="var(--void)" /></span>
              <strong>{o.name}</strong>
              <span className="thing-size">{sizeText(o, 'size', system)}</span>
            </a>
          </li>
        ))}
      </ul>
      {limit < list.length && <div ref={more} className="more" />}
    </main>
  );
}
