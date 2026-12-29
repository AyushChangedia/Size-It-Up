import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compared } from '../components/Compared';
import { CountUp } from '../components/CountUp';
import { Icon } from '../components/Icon';
import { Picture } from '../components/Picture';
import { SizeForm } from '../components/SizeForm';
import { SourceList } from '../components/SourceList';
import { TrickQuestion } from '../components/TrickQuestion';
import { MODES, categoryName } from '../engine/modes';
import { TIER_LABEL } from '../engine/scoring';
import { roundPoints, totalPoints, type Session, type SizeRound } from '../engine/session';
import type { Dataset, GameObject } from '../engine/types';
import { formatPublished } from '../engine/units';
import { sound } from '../lib/sound';
import { useValue } from '../lib/value';
import { actualLabel, measuredText, oneOfAKind, question, verdict } from '../lib/words';
import { Board, guessText, sizeText } from '../stage/board';
import { Dial } from '../stage/Dial';
import { bodyOf } from '../stage/scene';
import { StageCanvas } from '../stage/StageCanvas';
import { answerQuestion, endGame, leaveGame, nextRound, resetAndGoOn, submitGuess } from '../state/game';
import { changeSettings, useSettings } from '../state/settings';

export function Play({ data, session }: { data: Dataset; session: Session }) {
  const index = session.rounds.length - 1;
  const round = session.rounds[index];
  const [settled, setSettled] = useState(-1);
  const total = totalPoints(session);
  // The score only moves once the answer is on the board.
  const done = settled >= index || (round?.kind === 'concept' && round.choice !== undefined);
  const score = done || !round ? total : total - roundPoints(round);
  const settle = useCallback(() => setSettled(index), [index]);
  const reference = round && round.kind !== 'concept' ? data.byId.get(round.reference) : undefined;
  const target = round && round.kind !== 'concept' ? data.byId.get(round.target) : undefined;

  return (
    <main className="play">
      <PlayBar session={session} score={score} index={index} done={done} />
      {session.exhausted ? <Exhausted session={session} />
        : round?.kind === 'concept' ? <TrickQuestion key={index} data={data} round={round} last={index + 1 === session.length} onAnswer={answerQuestion} onNext={nextRound} />
          : round && reference && target ? <SizeRoundView key={`${index}/${round.reference}/${round.target}`} data={data} session={session} round={round} reference={reference} target={target} onSettled={settle} last={index + 1 === session.length} />
            : null}
    </main>
  );
}

function PlayBar({ session, score, index, done }: { session: Session; score: number; index: number; done: boolean }) {
  const { sound: on } = useSettings();
  const { name } = MODES[session.mode];
  const n = Math.max(1, index + 1);
  return (
    <header className="play-bar">
      <button type="button" className="icon-button" onClick={() => { sound.select(); leaveGame(); }} aria-label="Leave the game. It stays saved."><Icon name="close" /></button>
      <div className="play-where">
        <p><strong>{session.length ? `Round ${n} of ${session.length}` : `Round ${n}`}</strong> <span className="mode-name">{name}{session.categories.length === 1 ? `: ${categoryName(session.categories[0])}` : ''}</span></p>
        {session.length !== null && (
          <ol className="progress" aria-label={`Round ${n} of ${session.length}`}>
            {Array.from({ length: session.length }, (_, i) => {
              const r = session.rounds[i];
              const finished = !!r && (i < index || done);
              return <li key={i} className={finished ? 'done' : i === index ? 'now' : ''}><i style={finished ? { inlineSize: `${Math.max(6, roundPoints(r) / 10)}%` } : undefined} /></li>;
            })}
          </ol>
        )}
      </div>
      {session.length === null && <button type="button" className="quiet-button" onClick={endGame}>Finish</button>}
      <p className="play-score"><span className="sr-only">Score </span><CountUp value={score} /><small aria-hidden="true">points</small></p>
      <button type="button" className="icon-button" aria-pressed={!on} aria-label="Mute" onClick={() => { changeSettings({ sound: !on }); if (!on) sound.select(); }}><Icon name={on ? 'soundOn' : 'soundOff'} /></button>
    </header>
  );
}

interface RoundProps {
  data: Dataset;
  session: Session;
  round: SizeRound;
  reference: GameObject;
  target: GameObject;
  onSettled: () => void;
  last: boolean;
}

function SizeRoundView({ data, session, round, reference, target, onSettled, last }: RoundProps) {
  const { system } = useSettings();
  const mode = MODES[session.mode];
  const board = useMemo(() => new Board(reference, target, round, mode.liveEstimate, system), []); // one board per round
  const phase = useValue(board.phase);
  const touched = useValue(board.touched);
  const goal = useValue(board.goal);
  const [typing, setTyping] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  const ask = useRef<HTMLParagraphElement>(null);
  const reading = guessText(10 ** goal, round.kind, system);

  useEffect(() => board.useSystem(system), [board, system]);

  // The drawing stays clear of the question, however many lines that takes.
  useEffect(() => {
    const el = ask.current;
    if (!el) return;
    const watch = new ResizeObserver(() => { board.head = el.offsetTop + el.offsetHeight + 40; board.loop.wake(); });
    watch.observe(el);
    return () => watch.disconnect();
  }, [board]);

  const submit = useCallback(() => {
    if (board.phase.get() !== 'guess') return;
    const guess = 10 ** board.goal.get();
    sound.submit();
    board.reveal(guess);
    submitGuess(guess);
  }, [board]);
  const advance = useCallback(() => { sound.select(); nextRound(); }, []);

  const tier = round.score?.tier;
  useEffect(() => {
    if (phase !== 'done') return;
    onSettled();
    next.current?.focus({ preventScroll: true });
  }, [phase, onSettled]);
  useEffect(() => {
    board.onDone = () => tier && sound.score(tier);
    return () => { board.onDone = undefined; };
  }, [board, tier]);

  // Keyboard: arrows change the size from anywhere, Enter submits, skips the reveal and goes on.
  useEffect(() => {
    let repeats = 0;
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || el.closest?.('input, select, textarea, dialog')) return;
      const dir = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 1, PageDown: -1 }[e.key];
      if (dir && board.phase.get() === 'guess') {
        e.preventDefault();
        repeats = e.repeat ? repeats + 1 : 0;
        const step = e.key.startsWith('Page') ? 0.5 : e.shiftKey ? 0.1 : 0.009 * (1 + Math.min(9, repeats / 7));
        board.stop();
        board.nudge(dir * step);
      } else if (e.key === 'Enter' && e.repeat) {
        // A key that is held down must not run on into the next round.
        e.preventDefault();
      } else if (e.key === 'Enter' && !el.closest?.('button, a')) {
        e.preventDefault();
        if (board.phase.get() === 'guess') submit();
        else if (board.phase.get() === 'reveal') board.skip();
        else advance();
      } else if (e.key.toLowerCase() === 'm' && !e.repeat) {
        const on = document.querySelector<HTMLButtonElement>('.play-bar [aria-label="Mute"]');
        on?.click();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [board, submit, advance]);

  const hint = round.kind === 'mass' ? 'Each cube is water that weighs as much as the thing itself. Resize the one in the yellow frame.' : 'Drag the one in the yellow frame until its size looks right.';
  return (
    <div className="round" data-phase={phase}>
      <section className="board" aria-label="Board">
        <StageCanvas board={board} label={`Size of ${target.name}`} valueText={mode.liveEstimate ? reading : 'hidden in Challenge'} />
        <p ref={ask} className={`ask ${phase === 'guess' ? '' : 'gone'}`}><strong>{question(target, round.kind)}</strong> <span className={touched && session.rounds.length > 1 ? 'gone' : ''}>{hint}</span></p>
      </section>

      <div className="deck">
        <div className="fold" data-open={phase !== 'done'} inert={phase === 'done'}>
          <div><div className="controls">
            <Caption o={reference} kind={round.kind} side="known" value={sizeText(reference, round.kind, system)} />
            <Caption o={target} kind={round.kind} side="yours" value={mode.liveEstimate ? reading : 'Your call'} onEdit={mode.liveEstimate && phase === 'guess' ? () => setTyping(true) : undefined} />
            <div className="knobs">
              <HoldButton board={board} dir={-1} label="Smaller" />
              <Dial board={board} system={system} blind={!mode.liveEstimate} />
              <HoldButton board={board} dir={1} label="Bigger" />
              <button type="button" className="main-button" onClick={submit} disabled={phase !== 'guess'}>Submit guess</button>
            </div>
          </div></div>
        </div>
        <div className="fold" data-open={phase === 'done'} inert={phase !== 'done'}>
          {round.score && round.guess !== undefined && phase === 'done' && (
            <Outcome data={data} round={round} reference={reference} target={target}>
              <button type="button" ref={next} className="main-button" onClick={advance}>{last ? 'See results' : 'Next round'}</button>
            </Outcome>
          )}
        </div>
      </div>
      {typing && <SizeForm board={board} name={target.name} system={system} onClose={() => setTyping(false)} />}
      <p className="sr-only" aria-live="polite">{phase === 'done' && round.score ? `${verdict(round.kind === 'mass' ? round.score.ratio ** 3 : round.score.ratio, round.kind === 'mass' ? 'mass' : target.dimension)}. ${target.name}: ${sizeText(target, round.kind, system)}. ${round.score.points} points.` : ''}</p>
    </div>
  );
}

function Caption({ o, kind, side, value, onEdit }: { o: GameObject; kind: 'size' | 'mass'; side: 'known' | 'yours'; value: string; onEdit?: () => void }) {
  const { dimension, detail } = measuredText(o);
  return (
    <div className={`caption ${side}`}>
      {kind === 'mass' && <Picture of={bodyOf(o)} className="caption-art" />}
      <div>
        <h2>{o.name}</h2>
        <p className="what">{kind === 'mass' ? 'Mass' : dimension}{kind === 'size' && detail && <span>{detail}</span>}</p>
        {onEdit ? <button type="button" className="value" onClick={onEdit} title="Type an exact size"><span>{value}</span><Icon name="edit" size={15} /><span className="sr-only">Type an exact size</span></button> : <p className="value">{value}</p>}
      </div>
    </div>
  );
}

function HoldButton({ board, dir, label }: { board: Board; dir: 1 | -1; label: string }) {
  const start = () => { board.nudge(dir * 0.012); board.run(dir * 0.32); };
  return (
    <button
      type="button"
      className="hold-button"
      aria-label={label}
      onPointerDown={(e) => { if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); start(); } }}
      onPointerUp={() => board.stop()}
      onPointerCancel={() => board.stop()}
      onLostPointerCapture={() => board.stop()}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); board.nudge(dir * 0.02); } }}
    >
      <Icon name={dir > 0 ? 'plus' : 'minus'} size={24} />
    </button>
  );
}

function Outcome({ data, round, reference, target, children }: { data: Dataset; round: SizeRound; reference: GameObject; target: GameObject; children: React.ReactNode }) {
  const { system } = useSettings();
  const score = round.score!;
  const mass = round.kind === 'mass';
  const ratio = mass ? score.ratio ** 3 : score.ratio;
  const range = !mass && target.range ? target.range.map((v) => formatPublished(v, target.unit, (v / target.value) * target.meters, system, true).text) : undefined;
  return (
    <section className={`outcome ${score.tier}`} aria-label="Result">
      <div className="outcome-score">
        <h2>{verdict(ratio, mass ? 'mass' : target.dimension)}</h2>
        <p className="tier">{TIER_LABEL[score.tier]}, {score.accuracy}% accurate</p>
        <p className="points"><CountUp value={score.points} from={0} prefix="+" /> <small>points</small></p>
      </div>
      <div className="outcome-facts">
        <dl>
          <div className="was"><dt>Your guess</dt><dd>{guessText(round.guess ?? 0, round.kind, system, target)}</dd></div>
          <div className="is"><dt>{actualLabel(target, round.kind)}</dt><dd>{sizeText(target, round.kind, system)}</dd></div>
        </dl>
        <p className="why">{round.why ? <b>{round.why}</b> : <Compared target={target} reference={reference} kind={round.kind} yours />}</p>
        <p>{target.description}</p>
        {range && <p className="note">{oneOfAKind(target) ? `Published figures range from ${range[0]} to ${range[1]}` : `Usually between ${range[0]} and ${range[1]}`}.</p>}
        <SourceList data={data} o={target} />
      </div>
      <div className="outcome-next">{children}</div>
    </section>
  );
}

function Exhausted({ session }: { session: Session }) {
  const played = session.rounds.length > 0;
  const allSeen = session.exhausted === 'history';
  return (
    <section className="exhausted">
      <h1>{allSeen ? 'You have seen every pair here' : 'Every object has had its turn'}</h1>
      <p>{allSeen
        ? 'Comparisons never repeat, and this selection has no new pair left. Pick another mode or category, or clear your history so that earlier pairs can come back.'
        : 'Within one game nothing appears twice, and this selection has been used up. Finish here and start a new game to go on.'}</p>
      <div className="buttons">
        {played && <button type="button" className="main-button" onClick={endGame}>See results</button>}
        {!played && <button type="button" className="main-button" onClick={endGame}>Choose another mode</button>}
        {allSeen && <button type="button" className="quiet-button" onClick={resetAndGoOn}>Clear history and go on</button>}
      </div>
    </section>
  );
}
