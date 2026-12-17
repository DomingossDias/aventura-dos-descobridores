import { audio } from '../../audio/audio';
import { pick } from '../../core/rng';
import { h, sleep } from '../../ui/dom';
import { choiceKey, genChoiceRound } from '../generatorsWords';
import { ENCOURAGE, Engine, PRAISE } from './common';

/** Pergunta de escolha múltipla com 3 opções (ortografia, frases, vocabulário). */
export const choiceEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  const used: string[] = [];
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const round = genChoiceRound(level(), shell.rng, used, def.bank);
    used.push(choiceKey(round));
    shell.stage.replaceChildren();
    let roundMistakes = 0;
    let locked = false;
    const buttons: HTMLButtonElement[] = [];
    const hasGap = round.prompt.includes('___');
    const promptEl = h('p', { class: 'prompt big-prompt' }, round.prompt);
    const opts = h('div', { class: 'choice-row' });

    await new Promise<void>((resolve) => {
      round.options.forEach((text, i) => {
        const b = h('button', { class: 'choice', type: 'button', 'data-opt': text }, text);
        b.addEventListener('click', async () => {
          if (locked) return;
          audio.unlock();
          if (i === round.answer) {
            locked = true;
            buttons.forEach((x) => (x.disabled = true));
            b.classList.add('right');
            audio.play('ok');
            if (hasGap) promptEl.textContent = round.prompt.replace('___', text);
            shell.say(`${pick(shell.rng, PRAISE)} ${hasGap ? '' : `«${text}» é a resposta certa.`}`.trim(), 'good');
            await sleep(1400);
            resolve();
          } else {
            mistakes++;
            roundMistakes++;
            audio.play('soft');
            b.disabled = true;
            b.classList.add('wrong');
            shell.say(`${ENCOURAGE[roundMistakes % 3]} ${round.hint}`, roundMistakes === 1 ? 'hint' : 'soft');
            if (roundMistakes >= 2) buttons[round.answer].classList.add('glow');
          }
        });
        buttons.push(b);
        opts.append(b);
      });
      shell.stage.append(promptEl, opts, h('div', { class: 'controls' }, shell.hintButton(() => round.hint)));
      shell.say('Lê com atenção e toca na resposta certa.', 'info');
    });
    if (shell.exited) return mistakes;
    record(roundMistakes === 0);
    shell.setProgress(r + 1, def.rounds);
    if (r < def.rounds - 1) await shell.waitNext();
    if (shell.exited) return mistakes;
  }
  return mistakes;
};
