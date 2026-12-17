import { audio } from '../../audio/audio';
import { pick } from '../../core/rng';
import { button, h, sleep } from '../../ui/dom';
import { genOrderRound, storyIdOf } from '../generatorsWords';
import { ENCOURAGE, Engine, PRAISE } from './common';

export const orderEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  const used: string[] = [];
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const round = genOrderRound(level(), shell.rng, used, def.bank);
    used.push(storyIdOf(round.title));
    shell.stage.replaceChildren();
    /** índices (em round.cards) por ordem escolhida */
    const placed: number[] = [];
    const wrongAt = new Set<number>();
    let roundMistakes = 0;
    let busy = false;

    const prompt = h('p', { class: 'prompt' }, h('small', {}, round.title), (def.bank === 'ciclos' ? 'Põe os passos pela ordem em que acontecem.' : 'Põe as frases pela ordem em que a história acontece.'));
    const listEl = h('ol', { class: 'story-slots', 'aria-label': 'Ordem da história' });
    const poolEl = h('div', { class: 'story-pool', role: 'group', 'aria-label': 'Frases por ordenar' });
    const checkBtn = button('Está pronta!', () => void check(), 'btn btn-primary btn-big', 'check');

    const paint = () => {
      listEl.replaceChildren(
        ...round.cards.map((_, pos) => {
          const ci = placed[pos];
          const li = h('li', { class: `story-slot ${ci === undefined ? 'empty' : 'filled'} ${wrongAt.has(pos) ? 'wrong' : ''}` });
          li.append(h('span', { class: 'story-n' }, String(pos + 1)));
          if (ci === undefined) li.append(h('span', { class: 'story-ph' }, 'Toca numa frase'));
          else {
            const b = h('button', { class: 'story-card in', type: 'button', 'aria-label': `Frase ${pos + 1}: ${round.cards[ci]}. Toca para tirar.` }, round.cards[ci]);
            b.addEventListener('click', () => {
              if (busy) return;
              audio.play('pop');
              placed.splice(pos, 1);
              wrongAt.clear();
              paint();
            });
            li.append(b);
          }
          return li;
        }),
      );
      poolEl.replaceChildren(
        ...round.cards.map((text, ci) => {
          const b = h('button', { class: 'story-card', type: 'button', 'data-line': text }, text);
          if (placed.includes(ci)) b.classList.add('gone');
          b.disabled = placed.includes(ci);
          b.addEventListener('click', () => {
            if (busy) return;
            audio.unlock();
            audio.play('tap');
            placed.push(ci);
            wrongAt.clear();
            paint();
          });
          return b;
        }),
      );
      checkBtn.disabled = placed.length !== round.cards.length;
    };

    let done: () => void = () => {};
    const finished = new Promise<void>((res) => (done = res));

    const check = async () => {
      if (busy || placed.length !== round.cards.length) return;
      busy = true;
      const wrong = placed.map((ci, pos) => (round.cards[ci] === round.lines[pos] ? -1 : pos)).filter((x) => x >= 0);
      if (!wrong.length) {
        audio.play('ok');
        listEl.classList.add('right');
        shell.say(`${pick(shell.rng, PRAISE)} Agora a história faz sentido!`, 'good');
        await sleep(1500);
        done();
        return;
      }
      mistakes++;
      roundMistakes++;
      audio.play('soft');
      wrong.forEach((p) => wrongAt.add(p));
      paint();
      const okN = round.cards.length - wrong.length;
      shell.say(
        `${okN ? `${okN === 1 ? 'Uma frase está' : `${okN} frases estão`} no sítio certo. ` : ''}${ENCOURAGE[roundMistakes % 3]} ${roundMistakes >= 2 ? round.hint : ''}`.trim(),
        roundMistakes >= 2 ? 'hint' : 'soft',
      );
      busy = false;
    };

    shell.stage.append(prompt, listEl, poolEl, h('div', { class: 'controls' }, shell.hintButton(() => round.hint), checkBtn));
    shell.say((def.bank === 'ciclos' ? 'O que acontece primeiro? E depois? Toca nos passos pela ordem!' : 'Pensa no que acontece primeiro, no meio e no fim. Toca nas frases pela ordem!'), 'info');
    paint();
    await finished;
    if (shell.exited) return mistakes;
    record(roundMistakes === 0);
    shell.setProgress(r + 1, def.rounds);
    if (r < def.rounds - 1) await shell.waitNext();
    if (shell.exited) return mistakes;
  }
  return mistakes;
};
