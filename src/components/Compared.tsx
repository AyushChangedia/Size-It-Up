import type { GameObject } from '../engine/types';
import { compared, type Quantity } from '../lib/words';

/** "Burj Khalifa is 2.5 times as tall as Eiffel Tower." The names stand out, and the one that was guessed keeps its colour. */
export function Compared({ target, reference, kind = 'size', yours }: { target: GameObject; reference: GameObject; kind?: Quantity; yours?: boolean }) {
  const { larger, first, how, second, end } = compared(target, reference, kind);
  const name = (text: string, isTarget: boolean) => <b className={isTarget && yours ? 'yours' : undefined}>{text}</b>;
  return <>{name(first, larger === target)} {how} {name(second, larger !== target)}{end}</>;
}
