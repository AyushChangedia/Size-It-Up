import { useState } from 'react';
import { ladder, massLadder, sig, waterCubeEdge, waterCubeMass, type System } from '../engine/units';
import type { Board } from '../stage/board';
import { Dialog } from './Dialog';

/** Type an exact size instead of dragging. */
export function SizeForm({ board, name, system, onClose }: { board: Board; name: string; system: System; onClose: () => void }) {
  const mass = board.kind === 'mass';
  const steps = mass ? massLadder(system) : ladder(system);
  const now = mass ? waterCubeMass(10 ** board.goal.get()) : 10 ** board.goal.get();
  const best = steps.findLast((s) => now >= s[0]) ?? steps[0];
  const [text, setText] = useState(String(sig(now / best[1], 3)));
  const [unit, setUnit] = useState(best[2]);
  const value = Number(text.replaceAll(',', '.').trim());
  const valid = Number.isFinite(value) && value > 0;
  return (
    <Dialog title={mass ? 'Type a mass' : 'Type a size'} onClose={onClose}>
      <form
        className="size-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          const x = value * (steps.find((s) => s[2] === unit)?.[1] ?? 1);
          board.stop();
          board.set(Math.log10(mass ? waterCubeEdge(x) : x));
          onClose();
        }}
      >
        <label htmlFor="exact-size">{name}</label>
        <div className="size-fields">
          <input id="exact-size" inputMode="decimal" autoComplete="off" value={text} aria-invalid={!valid} onChange={(e) => setText(e.target.value)} onFocus={(e) => e.target.select()} />
          <select id="exact-unit" aria-label="Unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
            {steps.map((s) => <option key={s[2]}>{s[2]}</option>)}
          </select>
        </div>
        <p className="note" role="status">{valid ? 'This resizes it on the board. You still submit the guess yourself.' : 'Enter a number greater than zero.'}</p>
        <button type="submit" className="main-button" disabled={!valid}>Set size</button>
      </form>
    </Dialog>
  );
}
