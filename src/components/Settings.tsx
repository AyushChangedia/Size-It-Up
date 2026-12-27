import { useState } from 'react';
import { sound } from '../lib/sound';
import { plural } from '../lib/words';
import { resetHistory, useGame } from '../state/game';
import { changeSettings, useSettings } from '../state/settings';
import { Dialog } from './Dialog';

export function Settings({ onClose, onCredits }: { onClose: () => void; onCredits: () => void }) {
  const s = useSettings();
  const { seen } = useGame();
  const [step, setStep] = useState<'idle' | 'asking' | 'cleared'>('idle');
  return (
    <Dialog title="Settings" onClose={onClose}>
      <div className="setting">
        <div><h3 id="set-sound">Sound</h3><p>Soft tones while you resize, submit and score.</p></div>
        <button type="button" role="switch" aria-checked={s.sound} aria-labelledby="set-sound" className="switch" onClick={() => { changeSettings({ sound: !s.sound }); if (!s.sound) sound.select(); }}><i /></button>
      </div>
      <div className="setting">
        <div><h3 id="set-units">Units</h3><p>Atoms and galaxies use scientific units either way.</p></div>
        <fieldset className="segments" aria-labelledby="set-units">
          {(['metric', 'imperial'] as const).map((u) => (
            <label key={u}><input type="radio" name="units" checked={s.system === u} onChange={() => { sound.select(); changeSettings({ system: u }); }} /><span>{u === 'metric' ? 'Metric' : 'Imperial'}</span></label>
          ))}
        </fieldset>
      </div>
      <div className="setting">
        <div>
          <h3>Seen comparisons</h3>
          <p role="status">{step === 'cleared' ? 'Your history is empty. Earlier pairs can come up again.'
            : step === 'asking' ? `This forgets ${plural(seen.pairs, 'pair')}. They may then come up again. Your best results stay.`
              : seen.pairs ? `${plural(seen.pairs, 'pair')} with ${plural(seen.objects, 'object')}, stored only in this browser. They will not come up again.` : 'None yet. Pairs you have seen never come up again.'}</p>
        </div>
        {step === 'asking' ? (
          <div className="buttons">
            <button type="button" className="danger-button" onClick={() => { resetHistory(); setStep('cleared'); }}>Clear history</button>
            <button type="button" className="quiet-button" onClick={() => setStep('idle')}>Keep it</button>
          </div>
        ) : seen.pairs > 0 && <button type="button" className="quiet-button" onClick={() => setStep('asking')}>Clear history</button>}
      </div>
      <button type="button" className="text-button" onClick={onCredits}>Credits and sources</button>
    </Dialog>
  );
}
