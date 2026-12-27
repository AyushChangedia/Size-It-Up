import { useState, type ReactNode } from 'react';
import { ArtSvg } from '../art/ArtSvg';
import { resolveArt } from '../art';
import { Icon } from '../components/Icon';
import { Wordmark } from '../components/Wordmark';
import { ZoomScene } from '../components/ZoomScene';
import { TAGLINE } from '../config';
import { extent } from '../engine/camera';
import { LENGTHS, MODES, type ModeId } from '../engine/modes';
import type { Session } from '../engine/session';
import type { Dataset } from '../engine/types';
import { waterCubeEdge } from '../engine/units';
import counts from '../generated/counts.json';
import { sound } from '../lib/sound';
import { go } from '../lib/router';
import { bodyOf } from '../stage/scene';
import { continueGame } from '../state/game';
import { changeSettings, useSettings } from '../state/settings';

interface Props {
  data?: Dataset;
  saved?: Session;
  seen: number;
  problem?: string;
  onPlay: (mode: ModeId) => void;
  onRetry: () => void;
  onSettings: () => void;
  onCredits: () => void;
  onHelp: () => void;
  onSearch: (query: string) => void;
}

export function Home({ data, saved, seen, problem, onPlay, onRetry, onSettings, onCredits, onHelp, onSearch }: Props) {
  const { length } = useSettings();
  const [query, setQuery] = useState('');
  const total = counts.total.toLocaleString('en-US');
  return (
    <main className="home">
      <section className="hero">
        <div className="hero-scene">{data && <ZoomScene data={data} />}</div>
        <nav className="hero-nav" aria-label="Main">
          <button type="button" className="icon-text" onClick={() => go('library')}><Icon name="library" size={20} />Library</button>
          <button type="button" className="icon-text" onClick={onHelp}>How to play</button>
          <button type="button" className="icon-button" onClick={onSettings} aria-label="Settings"><Icon name="settings" /></button>
        </nav>
        <div className="hero-text">
          <h1><Wordmark /></h1>
          <p className="tagline">{TAGLINE}</p>
          <p className="lead">Two things meet on one board. The white one has its true size. Resize the yellow one until it looks right.</p>
          {problem ? (
            <div className="problem" role="alert"><p>{problem}</p><button type="button" className="main-button" onClick={onRetry}>Try again</button></div>
          ) : (
            <div className="hero-actions">
              <button type="button" className="main-button large" onClick={() => onPlay('classic')}>Play Classic</button>
              {saved && <button type="button" className="quiet-button large" onClick={() => { sound.select(); continueGame(); }}>Continue {MODES[saved.mode].name}, round {saved.rounds.length}</button>}
              <fieldset className="segments">
                <legend>Rounds per game</legend>
                {LENGTHS.map((n) => (
                  <label key={n}><input type="radio" name="length" value={n} checked={length === n} onChange={() => { sound.select(); changeSettings({ length: n }); }} /><span>{n}</span></label>
                ))}
              </fieldset>
            </div>
          )}
        </div>
      </section>

      <section className="modes" aria-labelledby="modes-title">
        <h2 id="modes-title">Other ways to play</h2>
        <div className="mode-grid">
          <Mode id="endless" onPlay={onPlay}>{data && <ToScale data={data} ids={['house-cat', 'average-woman', 'giraffe', 'tyrannosaurus-rex', 'blue-whale']} />}</Mode>
          <Mode id="category" onPlay={onPlay}>{data && ['triceratops', 'saturn', 'london-double-decker-bus', 'red-blood-cell', 'italy'].map((id) => { const o = data.byId.get(id); return o && <ArtSvg key={id} art={resolveArt(o.art, o.id)} />; })}</Mode>
          <Mode id="extreme" onPlay={onPlay}>{data && <><ToScale data={data} ids={['earth', 'the-sun']} unit={1e6} /><span className="lens"><Thing data={data} id="earth" /></span></>}</Mode>
          <Mode id="challenge" onPlay={onPlay}>{data && <ToScale data={data} ids={['the-moon', 'australia']} unit={1e6} />}</Mode>
          <Mode id="weigh" onPlay={onPlay}>{data && <ToScale data={data} ids={['african-bush-elephant', 'african-bush-elephant']} water />}</Mode>
        </div>
      </section>

      <section className="shelf" aria-labelledby="shelf-title">
        <div>
          <h2 id="shelf-title">{total} things, measured</h2>
          <p>Every object comes with its size, what exactly was measured, and where the number comes from. {seen > 0 ? `You have met ${seen.toLocaleString('en-US')} of them so far.` : 'Nothing repeats until you have seen it all.'}</p>
        </div>
        <form role="search" onSubmit={(e) => { e.preventDefault(); onSearch(query); }}>
          <label className="sr-only" htmlFor="home-search">Search the library</label>
          <Icon name="search" />
          <input id="home-search" type="search" placeholder="Blue whale, proton, Iceland" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
          <button type="submit" className="quiet-button">Search library</button>
        </form>
      </section>

      <footer className="foot">
        <button type="button" onClick={onCredits}>Credits and sources</button>
        <button type="button" onClick={onSettings}>Settings</button>
        <button type="button" onClick={onHelp}>How to play</button>
      </footer>
    </main>
  );
}

function Mode({ id, children, onPlay }: { id: ModeId; children?: ReactNode; onPlay: (m: ModeId) => void }) {
  const m = MODES[id];
  return (
    <button type="button" className={`mode mode-${id}`} onClick={() => onPlay(id)}>
      <span className="mode-scene" aria-hidden="true">{children}</span>
      <span className="mode-text"><strong>{m.name}</strong><span>{m.tagline}</span></span>
    </button>
  );
}

const Thing = ({ data, id }: { data: Dataset; id: string }) => {
  const o = data.byId.get(id);
  return o ? <ArtSvg art={resolveArt(o.art, o.id)} /> : null;
};

/** Things on one ground line at their true relative size. `--m` in the styles sets the pixels per unit. */
function ToScale({ data, ids, unit = 1, water = false }: { data: Dataset; ids: string[]; unit?: number; /** the last one as an equally heavy cube of water */ water?: boolean }) {
  return ids.map((id, i) => {
    const o = data.byId.get(id);
    if (!o) return null;
    const cube = water && i === ids.length - 1;
    const body = bodyOf(o, cube ? 'mass' : 'size');
    const e = extent(body, (cube ? waterCubeEdge(o.kg ?? 1) : o.meters) / unit);
    return <span key={i} className="to-scale" style={{ inlineSize: `calc(${e.w.toFixed(4)} * var(--m))`, blockSize: `calc(${e.h.toFixed(4)} * var(--m))` }}><ArtSvg art={body.art} /></span>;
  });
}
