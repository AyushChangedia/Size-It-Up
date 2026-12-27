import { useEffect, useState } from 'react';
import { CategoryPicker } from './components/CategoryPicker';
import { Credits } from './components/Credits';
import { Settings } from './components/Settings';
import { ConceptDialog, ThingDialog } from './components/ThingDialog';
import { Tutorial } from './components/Tutorial';
import { APP_NAME } from './config';
import type { ModeId } from './engine/modes';
import type { CategoryId, Concept } from './engine/types';
import { go, useRoute } from './lib/router';
import { sound } from './lib/sound';
import { Home } from './screens/Home';
import { EMPTY_VIEW, Library, type LibraryView } from './screens/Library';
import { Play } from './screens/Play';
import { Results } from './screens/Results';
import { prepare, startGame, syncWithRoute, useGame } from './state/game';
import { changeSettings, settings } from './state/settings';

type Sheet = 'settings' | 'credits' | 'help' | 'categories' | null;
interface Wish { mode: ModeId; categories: CategoryId[] }

export function App() {
  const route = useRoute();
  const { data, session, saved, record, seen, problem } = useGame();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [wish, setWish] = useState<Wish | null>(null);
  const [view, setView] = useState<LibraryView>(EMPTY_VIEW);
  const [concept, setConcept] = useState<Concept | null>(null);

  useEffect(() => { void prepare(); }, []);
  useEffect(() => { syncWithRoute(route.name); }, [route.name, data]);
  useEffect(() => { setSheet(null); }, [route.name]);
  const thing = route.name === 'thing' ? data?.byId.get(route.id) : undefined;
  useEffect(() => { if (route.name === 'thing' && data && !thing) go('library', true); }, [route, data, thing]);
  const page = route.name === 'thing' ? 'library' : route.name;
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  useEffect(() => {
    document.title = thing ? `${thing.name}, ${APP_NAME}` : { home: APP_NAME, library: `Library, ${APP_NAME}`, play: `Playing ${APP_NAME}`, results: `Results, ${APP_NAME}` }[page];
  }, [page, thing]);

  const play = (mode: ModeId, categories: CategoryId[] = []) => {
    sound.select();
    if (mode === 'category' && !categories.length) return setSheet('categories');
    if (settings.get().introduced) void startGame(mode, categories);
    else { setWish({ mode, categories }); setSheet('help'); }
  };
  const closeHelp = (start: boolean) => {
    changeSettings({ introduced: true });
    setSheet(null);
    if (start) { sound.select(); void startGame(wish?.mode ?? 'classic', wish?.categories); }
    setWish(null);
  };
  const open = (s: Sheet) => () => { sound.select(); setSheet(s); };

  const playing = page === 'play' && data && session && !session.finished;
  const finished = page === 'results' && data && session?.finished;
  return (
    <>
      {playing ? <Play data={data} session={session} />
        : finished ? <Results data={data} session={session} record={record} />
          : page === 'library' ? <Library data={data} view={view} onView={setView} onConcept={(c) => { sound.select(); setConcept(c); }} />
            : page === 'home' || !data ? (
              <Home data={data} saved={saved} seen={seen.objects} problem={problem} onPlay={play} onRetry={() => void prepare()} onSettings={open('settings')} onCredits={open('credits')} onHelp={open('help')} onSearch={(query) => { setView({ ...EMPTY_VIEW, query }); go('library'); }} />
            ) : null}
      {thing && data && <ThingDialog key={thing.id} data={data} o={thing} onClose={() => go('library')} />}
      {concept && data && <ConceptDialog data={data} c={concept} onClose={() => setConcept(null)} />}
      {sheet === 'settings' && <Settings onClose={() => setSheet(null)} onCredits={open('credits')} />}
      {sheet === 'credits' && <Credits data={data} onClose={() => setSheet(null)} />}
      {sheet === 'categories' && <CategoryPicker data={data} onClose={() => setSheet(null)} onStart={(c) => { setSheet(null); play('category', c); }} />}
      {sheet === 'help' && <Tutorial data={data} starting={!!wish} onClose={closeHelp} />}
    </>
  );
}
