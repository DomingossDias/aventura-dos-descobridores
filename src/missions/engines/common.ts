import { MissionDef } from '../types';
import { Shell } from '../shell';
import { button, h, icon } from '../../ui/dom';
import { audio } from '../../audio/audio';

export interface EngineCtx {
  def: MissionDef;
  shell: Shell;
  level(): number;
  /** Regista o resultado de uma ronda (true = certa à primeira). */
  record(firstTry: boolean): void;
}
/** Devolve o número total de erros cometidos na missão. */
export type Engine = (ctx: EngineCtx) => Promise<number>;

export const PRAISE = ['Muito bem!', 'Excelente!', 'Fantástico!', 'Boa, descobridor!', 'Isso mesmo!', 'Que esperteza!'];
export const ENCOURAGE = [
  'Quase! Vamos tentar outra vez.',
  'Ainda não, mas estás a aprender. Tenta de novo!',
  'Não faz mal errar. Pensa com calma e tenta outra vez.',
];

/** Contador +/- com teclado (setas) e botões grandes. */
export function stepper(opts: { value: number; min: number; max: number; unit: string; bigSteps?: boolean }) {
  let value = opts.value;
  const out = h('output', { class: 'step-value', 'aria-live': 'polite' }, String(value));
  const unit = h('span', { class: 'step-unit' }, opts.unit);
  const listeners: Array<(v: number) => void> = [];
  const set = (v: number) => {
    value = Math.max(opts.min, Math.min(opts.max, v));
    out.textContent = String(value);
    listeners.forEach((l) => l(value));
  };
  const mk = (label: string, aria: string, d: number, cls: string, ico?: 'plus' | 'minus') => {
    const b = h('button', { class: cls, type: 'button', 'aria-label': aria });
    if (ico) b.append(icon(ico));
    else b.textContent = label;
    b.addEventListener('click', () => {
      audio.unlock();
      audio.play('tap');
      set(value + d);
    });
    return b;
  };
  const el = h(
    'div',
    { class: 'stepper', role: 'group', 'aria-label': `Quantidade de ${opts.unit}`, tabindex: '0' },
    ...(opts.bigSteps ? [mk('−5', 'Menos cinco', -5, 'step-btn small')] : []),
    mk('', 'Menos um', -1, 'step-btn', 'minus'),
    h('div', { class: 'step-display' }, out, unit),
    mk('', 'Mais um', 1, 'step-btn', 'plus'),
    ...(opts.bigSteps ? [mk('+5', 'Mais cinco', 5, 'step-btn small')] : []),
  );
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); set(value + 1); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); set(value - 1); }
  });
  return { el, get: () => value, set, onChange: (fn: (v: number) => void) => listeners.push(fn) };
}

export { button };
