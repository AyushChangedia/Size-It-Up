import { useEffect, useRef } from 'react';
import type { ConceptRound } from '../engine/session';
import type { Dataset } from '../engine/types';
import { sound } from '../lib/sound';
import { CountUp } from './CountUp';
import { Icon } from './Icon';
import { SourceList } from './SourceList';

interface Props {
  data: Dataset;
  round: ConceptRound;
  last: boolean;
  onAnswer: (choice: number) => void;
  onNext: () => void;
}

/** Things without a size of their own, such as the Big Bang: a question instead of an invented number. */
export function TrickQuestion({ data, round, last, onAnswer, onNext }: Props) {
  const c = data.concepts.find((x) => x.id === round.concept);
  const next = useRef<HTMLButtonElement>(null);
  const answered = round.choice !== undefined;
  useEffect(() => { if (answered) next.current?.focus({ preventScroll: true }); }, [answered]);
  if (!c) return null;
  const right = round.choice === c.answer;
  return (
    <section className="trick" data-answered={answered}>
      <div className="trick-body">
        <p className="trick-kind">Trick question</p>
        <h1>{c.question}</h1>
        <ul className="options">
          {round.order.map((i) => (
            <li key={i}>
              <button
                type="button"
                className={answered ? (i === c.answer ? 'right' : i === round.choice ? 'wrong' : 'other') : ''}
                disabled={answered}
                onClick={() => { onAnswer(i); sound.score(i === c.answer ? 'bullseye' : 'off'); }}
              >
                <span>{c.options[i]}</span>
                {answered && i === c.answer && <Icon name="check" />}
                {answered && i === round.choice && i !== c.answer && <Icon name="close" />}
              </button>
            </li>
          ))}
        </ul>
        {answered && (
          <div className="trick-answer" role="status">
            <h2>{right ? 'Right' : 'Not quite'} <span className="points"><CountUp value={round.points ?? 0} from={0} prefix="+" /> <small>points</small></span></h2>
            <p>{c.explanation}</p>
            <SourceList data={data} o={c} />
          </div>
        )}
      </div>
      <div className="trick-next">
        <button type="button" ref={next} className="main-button" disabled={!answered} onClick={() => { sound.select(); onNext(); }}>{last ? 'See results' : 'Next round'}</button>
      </div>
    </section>
  );
}
