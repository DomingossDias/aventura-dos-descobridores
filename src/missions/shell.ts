import { audio, speak } from '../audio/audio';
import { ITEM_ICONS } from '../art/icons';
import { BackdropKind, missionBackdrop } from '../art/scenes';
import { tukaSVG } from '../art/guide';
import { Rng } from '../core/rng';
import { store } from '../core/store';
import { button, coverSVG, fromHTML, h, iconButton, sleep } from '../ui/dom';
import { MissionDef } from './types';

export type FeedbackKind = 'good' | 'soft' | 'hint' | 'info';

export interface Shell {
  el: HTMLElement;
  stage: HTMLElement;
  rng: Rng;
  say(text: string, kind?: FeedbackKind): void;
  setProgress(done: number, total: number): void;
  waitNext(label?: string): Promise<void>;
  /** Cria o botão de dica (sem penalização). */
  hintButton(getText: () => string, onUse?: () => void): HTMLButtonElement;
  exited: boolean;
}

const BACKDROP: Record<string, BackdropKind> = {
  bridge: 'river', sequence: 'drums', share: 'orchard', syllables: 'forest', order: 'glade', choice: 'grove', classify: 'grove', budget: 'orchard', world: 'glade',
};

export function createShell(def: MissionDef, rng: Rng, onExit: () => void): Shell {
  const progress = h('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Progresso da missão' });
  const stage = h('div', { class: 'stage' });
  const feedbackText = h('p', { class: 'fb-text', 'aria-live': 'polite' });
  const feedback = h('div', { class: 'feedback fb-info' }, fromHTML(tukaSVG(), 'fb-tuka'), feedbackText);
  const listen = iconButton('speak', 'Ouvir a mensagem', () => speak(feedbackText.textContent ?? ''), 'icon-btn small');
  feedback.append(listen);
  const bar = h(
    'div',
    { class: 'mission-bar' },
    iconButton('back', 'Sair da missão', () => {
      shell.exited = true;
      onExit();
    }),
    h('div', { class: 'mission-title' }, def.title),
    progress,
  );
  const el = h('div', { class: 'screen mission-screen' }, coverSVG(missionBackdrop(def.region === 'ciencia' ? 'vale' : def.region === 'decisoes' ? 'cidade' : BACKDROP[def.engine]), 'mission-bg'), bar, stage, feedback);

  const shell: Shell = {
    el,
    stage,
    rng,
    exited: false,
    say(text, kind = 'info') {
      feedback.className = `feedback fb-${kind}`;
      feedbackText.textContent = text;
      if (store.data.settings.narration) speak(text);
    },
    setProgress(done, total) {
      progress.replaceChildren(
        ...Array.from({ length: total }, (_, i) => h('span', { class: `dot ${i < done ? 'on' : i === done ? 'cur' : ''}` })),
      );
      progress.setAttribute('aria-valuenow', String(done));
      progress.setAttribute('aria-valuemax', String(total));
    },
    waitNext(label = 'Seguinte') {
      return new Promise<void>((resolve) => {
        const b = button(label, () => {
          b.remove();
          resolve();
        }, 'btn btn-primary next-btn');
        stage.append(b);
        b.focus();
      });
    },
    hintButton(getText, onUse) {
      const b = button('Dica', () => {
        onUse?.();
        shell.say(getText(), 'hint');
      }, 'btn btn-ghost hint-btn', 'hint');
      return b;
    },
  };
  return shell;
}

/** Ecrã de resultados com estrelas e recompensa. */
export async function resultScreen(
  def: MissionDef,
  stars: number,
  firstTime: boolean,
  medal: { id: string; name: string } | null,
  onDone: () => void,
): Promise<HTMLElement> {
  const starRow = h('div', { class: 'stars-row', 'aria-label': `${stars} de 3 estrelas` });
  for (let i = 0; i < 3; i++) starRow.append(fromHTML(i < stars ? ITEM_ICONS.estrela : ITEM_ICONS.estrelaVazia, `big-star ${i < stars ? 'on' : ''}`));
  const reward = h(
    'div',
    { class: 'reward' },
    fromHTML(ITEM_ICONS[def.reward.item], 'reward-ico'),
    h('div', {}, h('div', { class: 'reward-title' }, firstTime ? 'Novo objeto!' : 'Objeto do teu saco'), h('div', { class: 'reward-name' }, def.reward.name)),
  );
  const card = h(
    'div',
    { class: 'result-card' },
    h('h2', {}, 'Missão cumprida!'),
    h('p', { class: 'result-sub' }, def.title),
    starRow,
    reward,
    medal ? h('div', { class: 'reward medal' }, fromHTML(ITEM_ICONS.medalha, 'reward-ico'), h('div', {}, h('div', { class: 'reward-title' }, 'Nova medalha!'), h('div', { class: 'reward-name' }, medal.name))) : null,
    h('p', { class: 'result-msg' }, stars === 3 ? 'Perfeito! Resolveste tudo à primeira.' : 'Aprendeste imenso. Podes repetir a missão para ganhar mais estrelas.'),
    button('Continuar a aventura', onDone, 'btn btn-primary btn-big', 'map'),
  );
  const el = h('div', { class: 'screen result-screen' }, coverSVG(missionBackdrop(def.region === 'ciencia' ? 'vale' : def.region === 'decisoes' ? 'cidade' : BACKDROP[def.engine]), 'mission-bg'), card);
  void (async () => {
    audio.play('win');
    const stars = Array.from(starRow.children);
    for (let i = 0; i < stars.length; i++) {
      await sleep(350 + i * 250);
      stars[i].classList.add('pop');
      if (stars[i].classList.contains('on')) audio.play('star');
    }
  })();
  return el;
}
