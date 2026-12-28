import type { Concept, Dataset, GameObject, Source } from '../engine/types';
import { Icon } from './Icon';

export const sourceName = (s: Source): string => (s.publisher ? `${s.publisher}, ${s.title}` : s.title);

/** Where the number comes from, and an article for reading on. */
export function SourceList({ data, o }: { data: Dataset; o: GameObject | Concept }) {
  const wiki = 'wiki' in o ? o.wiki : undefined;
  const sources = o.source.map((id) => data.sources.get(id)).filter((s) => s !== undefined);
  return (
    <p className="sources">
      <span>Source: </span>
      {sources.map((s, i) => (
        <span key={s.id}>
          {i > 0 && '; '}
          {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{sourceName(s)}<Icon name="open" size={13} /></a> : sourceName(s)}
        </span>
      ))}
      {wiki && <>{sources.length > 0 && '. '}<a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(wiki.replaceAll(' ', '_'))}`} target="_blank" rel="noopener noreferrer">Read more on Wikipedia<Icon name="open" size={13} /></a></>}
    </p>
  );
}
