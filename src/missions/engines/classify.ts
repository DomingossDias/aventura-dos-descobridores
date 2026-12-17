import { audio } from '../../audio/audio';
import { pick } from '../../core/rng';
import { h, sleep } from '../../ui/dom';
import { classifyKey, genClassifyRound } from '../generatorsMundo';
import { ENCOURAGE, Engine, PRAISE } from './common';

/** Um cartão de cada vez: a criança toca no grupo certo (dois grupos). */
export const classifyEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  const used: string[] = [];
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const round = genClassifyRound(level(), shell.rng, used, def.bank);
    used.push(classifyKey(round));
    shell.stage.replaceChildren();
    let roundMistakes = 0;
    let idx = 0;
    let locked = false;
    const done = [0, 0];

    const prompt = h('p', { class: 'prompt' }, h('small', {}, round.title), round.prompt);
    const card = h('div', { class: 'sort-card', 'aria-live': 'polite' });
    const counter = h('p', { class: 'sort-count' });
    const bins = round.groups.map((label, g) => {
      const b = h('button', { class: `sort-bin sort-bin-${g}`, type: 'button', 'data-group': String(g) }, h('span', { class: 'sort-label' }, label), h('span', { class: 'sort-tally' }));
      return b;
    });
    const tally = () => bins.forEach((b, g) => ((b.querySelector('.sort-tally') as HTMLElement).textContent = '●'.repeat(done[g])));
    const show = () => {
      card.textContent = round.items[idx].text;
      card.classList.remove('right', 'wrong');
      counter.textContent = `Cartão ${idx + 1} de ${round.items.length}`;
      tally();
    };

    let finish: () => void = () => {};
    const finished = new Promise<void>((res) => (finish = res));
    bins.forEach((b, g) =>
      b.addEventListener('click', async () => {
        if (locked) return;
        audio.unlock();
        const item = round.items[idx];
        if (item.group === g) {
          locked = true;
          audio.play('ok');
          card.classList.add('right');
          done[g]++;
          tally();
          await sleep(550);
          idx++;
          if (idx >= round.items.length) {
            shell.say(`${pick(shell.rng, PRAISE)} Arrumaste tudo no sítio certo!`, 'good');
            await sleep(1300);
            finish();
            return;
          }
          locked = false;
          show();
          shell.say('Muito bem! Qual é o próximo?', 'good');
        } else {
          mistakes++;
          roundMistakes++;
          audio.play('soft');
          card.classList.add('wrong');
          b.classList.add('nope');
          setTimeout(() => { card.classList.remove('wrong'); b.classList.remove('nope'); }, 600);
          shell.say(`${ENCOURAGE[roundMistakes % 3]} ${roundMistakes >= 2 ? round.hint : ''}`.trim(), roundMistakes >= 2 ? 'hint' : 'soft');
          if (roundMistakes >= 3) bins[item.group].classList.add('glow');
        }
      }),
    );

    shell.stage.append(prompt, counter, card, h('div', { class: 'sort-bins' }, ...bins), h('div', { class: 'controls' }, shell.hintButton(() => round.hint)));
    shell.say('Lê o cartão e toca no grupo a que pertence.', 'info');
    show();
    await finished;
    if (shell.exited) return mistakes;
    record(roundMistakes === 0);
    shell.setProgress(r + 1, def.rounds);
    if (r < def.rounds - 1) await shell.waitNext();
    if (shell.exited) return mistakes;
  }
  return mistakes;
};
