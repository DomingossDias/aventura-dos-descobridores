import { audio } from '../../audio/audio';
import { pick } from '../../core/rng';
import { h, sleep } from '../../ui/dom';
import { genSyllableRound } from '../generatorsWords';
import { ENCOURAGE, Engine, PRAISE } from './common';

export const syllablesEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  const used: string[] = [];
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const round = genSyllableRound(level(), shell.rng, used);
    used.push(round.word);
    shell.stage.replaceChildren();
    const n = round.syllables.length;
    /** índice do chip em cada espaço (null = vazio) */
    const slots: (number | null)[] = Array(n).fill(null);
    const locked: boolean[] = Array(n).fill(false);
    let roundMistakes = 0;
    let busy = false;

    const clue = h('p', { class: 'prompt word-clue' }, h('small', {}, 'Pista'), round.clue);
    const slotRow = h('div', { class: 'syl-slots', role: 'list', 'aria-label': 'Palavra a formar' });
    const chipRow = h('div', { class: 'syl-chips', role: 'group', 'aria-label': 'Sílabas disponíveis' });
    const chipEls = round.chips.map((text, i) => {
      const b = h('button', { class: 'syl-chip', type: 'button', 'data-syl': text }, text);
      b.addEventListener('click', () => place(i));
      return b;
    });
    chipRow.append(...chipEls);
    const slotEls = slots.map((_, i) => {
      const b = h('button', { class: 'syl-slot', type: 'button', role: 'listitem', 'aria-label': `Espaço ${i + 1}` });
      b.addEventListener('click', () => remove(i));
      return b;
    });
    slotRow.append(...slotEls);

    const paint = () => {
      slotEls.forEach((el, i) => {
        const c = slots[i];
        el.textContent = c === null ? '' : round.chips[c];
        el.classList.toggle('filled', c !== null);
        el.classList.toggle('locked', locked[i]);
        el.setAttribute('aria-label', c === null ? `Espaço ${i + 1}, vazio` : `Espaço ${i + 1}: ${round.chips[c]}`);
      });
      chipEls.forEach((el, i) => (el.disabled = slots.includes(i)));
    };

    let done: () => void = () => {};
    const finished = new Promise<void>((res) => (done = res));

    const check = async () => {
      busy = true;
      const got = slots.map((c) => round.chips[c as number]);
      if (got.every((g, i) => g === round.syllables[i])) {
        audio.play('ok');
        slotEls.forEach((e) => e.classList.add('right'));
        shell.say(`${pick(shell.rng, PRAISE)} A palavra é «${round.word}».`, 'good');
        await sleep(1300);
        done();
        return;
      }
      mistakes++;
      roundMistakes++;
      audio.play('soft');
      got.forEach((g, i) => {
        if (g === round.syllables[i]) locked[i] = true;
        else {
          slotEls[i].classList.add('shake');
          setTimeout(() => slotEls[i].classList.remove('shake'), 500);
        }
      });
      const right = locked.filter(Boolean).length;
      shell.say(
        right
          ? `${right === 1 ? 'Uma sílaba já está' : `${right} sílabas já estão`} no sítio certo. Troca as outras!`
          : `${ENCOURAGE[roundMistakes % 3]} ${roundMistakes >= 2 ? round.hint : ''}`.trim(),
        right ? 'soft' : roundMistakes >= 2 ? 'hint' : 'soft',
      );
      await sleep(500);
      slots.forEach((c, i) => {
        if (!locked[i]) slots[i] = null;
        void c;
      });
      paint();
      busy = false;
    };

    function place(i: number) {
      if (busy || slots.includes(i)) return;
      const free = slots.findIndex((s) => s === null);
      if (free < 0) return;
      audio.unlock();
      audio.play('tap');
      slots[free] = i;
      paint();
      if (!slots.includes(null)) void check();
    }
    function remove(i: number) {
      if (busy || locked[i] || slots[i] === null) return;
      audio.play('pop');
      slots[i] = null;
      paint();
    }

    shell.stage.append(clue, slotRow, chipRow, h('div', { class: 'controls' }, shell.hintButton(() => round.hint)));
    shell.say('Lê a pista e toca nas sílabas pela ordem certa para formar a palavra.', 'info');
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
