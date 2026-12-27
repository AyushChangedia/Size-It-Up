import { ArtSvg } from '../art/ArtSvg';
import { resolveArt } from '../art';
import { Comparison } from '../components/Comparison';
import { CountUp } from '../components/CountUp';
import { MODES, categoryName } from '../engine/modes';
import { MAX_POINTS, TIER_LABEL } from '../engine/scoring';
import { roundPoints, summarize, type Round, type Session } from '../engine/session';
import type { Dataset } from '../engine/types';
import type { System } from '../engine/units';
import { actualLabel, plural, verdict } from '../lib/words';
import { guessText, sizeText } from '../stage/board';
import { leaveGame, startGame } from '../state/game';
import { useSettings } from '../state/settings';

const PRAISE: [min: number, text: string][] = [
  [90, 'You see the world to scale.'],
  [75, 'A sharp eye for size.'],
  [55, 'A solid feeling for scale.'],
  [35, 'Some of those were deceptive.'],
  [0, 'The world is bigger, and smaller, than it looks.'],
];

export function Results({ data, session, record }: { data: Dataset; session: Session; record?: { best: number; improved: boolean } }) {
  const { system } = useSettings();
  const s = summarize(session);
  const mode = MODES[session.mode];
  const best = s.best && describe(s.best.round, data, system);
  const pair = s.best?.round.kind === 'size' ? [data.byId.get(s.best.round.reference), data.byId.get(s.best.round.target)] : [];
  const rounds = session.rounds.length;
  return (
    <main className="results">
      <section className="results-head">
        <h1><CountUp value={s.points} from={0} seconds={1.1} /> <small>of {s.max.toLocaleString('en-US')} points</small></h1>
        <p className="lead">{PRAISE.find(([min]) => s.percent >= min)![1]}</p>
        <p className="note">
          {mode.name}{session.categories.length ? `: ${session.categories.map(categoryName).join(', ')}` : ''}, {plural(rounds, 'round')}.
          {record && (record.improved ? ' That is your best result for this game so far.' : record.best > s.points ? ` Your best here is ${record.best.toLocaleString('en-US')}.` : '')}
        </p>
        <div className="buttons">
          <button type="button" className="main-button" onClick={() => void startGame(session.mode, session.categories)}>Play again</button>
          <button type="button" className="quiet-button" onClick={leaveGame}>Change mode</button>
        </div>
        {pair[0] && pair[1] && s.best && roundPoints(s.best.round) > 0 && (
          <figure>
            <Comparison left={pair[0]} right={pair[1]} system={system} />
            <figcaption><strong>Your best round:</strong> {pair[1].name} next to {pair[0].name}</figcaption>
          </figure>
        )}
      </section>

      <dl className="tally">
        <div><dt>Correct</dt><dd>{s.correct}</dd><dd className="note">80% accurate or better</dd></div>
        <div><dt>Close</dt><dd>{s.close}</dd><dd className="note">60 to 80% accurate</dd></div>
        <div><dt>Average accuracy</dt><dd>{s.percent}%</dd><dd className="note">over {plural(rounds, 'round')}</dd></div>
        {best && s.best && <div className="tally-best"><dt>Best round</dt><dd>{best.title}</dd><dd className="note">Round {s.best.index + 1}, {plural(roundPoints(s.best.round), 'point')}</dd></div>}
      </dl>

      <section className="recap" aria-labelledby="recap-title">
        <h2 id="recap-title">Round by round</h2>
        <ol>
          {session.rounds.map((r, i) => {
            const d = describe(r, data, system);
            const p = roundPoints(r);
            return (
              <li key={i} data-best={s.best?.index === i}>
                <span className="recap-art">{d.art}</span>
                <div className="recap-text">
                  <h3>{d.title}{d.versus && <small> vs {d.versus}</small>}</h3>
                  <p>{d.text}</p>
                  <p className="note">{d.verdict}</p>
                </div>
                <div className="recap-points">
                  <strong>{p.toLocaleString('en-US')}</strong>
                  <span className="bar" aria-hidden="true"><i style={{ inlineSize: `${(p / MAX_POINTS) * 100}%` }} /></span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}

function describe(r: Round, data: Dataset, system: System): { title: string; versus?: string; text: string; verdict: string; art: React.ReactNode } {
  if (r.kind === 'concept') {
    const c = data.concepts.find((x) => x.id === r.concept);
    return { title: c?.name ?? 'Trick question', text: c ? c.options[c.answer] : '', verdict: r.points ? 'Trick question, answered correctly' : 'Trick question, missed', art: <span className="recap-mark">?</span> };
  }
  const target = data.byId.get(r.target);
  const reference = data.byId.get(r.reference);
  if (!target || !reference) return { title: 'Round', text: '', verdict: '', art: null };
  const mass = r.kind === 'mass';
  const ratio = (r.score?.ratio ?? 1) ** (mass ? 3 : 1);
  return {
    title: target.name,
    versus: reference.name,
    text: `You said ${guessText(r.guess ?? 0, r.kind, system, target)}. ${actualLabel(target, r.kind)}: ${sizeText(target, r.kind, system)}.`,
    verdict: `${verdict(ratio, mass ? 'mass' : target.dimension)}${r.score ? `, ${TIER_LABEL[r.score.tier].toLowerCase()}` : ''}`,
    art: <ArtSvg art={resolveArt(target.art, target.id)} paper="var(--void)" />,
  };
}
