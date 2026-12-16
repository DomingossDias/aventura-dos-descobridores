import { audio } from '../../audio/audio';
import { ITEM_ICONS } from '../../art/icons';
import { pick } from '../../core/rng';
import { button, fromHTML, h, icon, sleep } from '../../ui/dom';
import { genShareRound } from '../generators';
import { ENCOURAGE, Engine, PRAISE } from './common';

const mango = () => fromHTML(ITEM_ICONS.manga, 'mango');

export const shareEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const round = genShareRound(level(), shell.rng);
    shell.stage.replaceChildren();
    let pile = round.items;
    const counts = Array(round.baskets).fill(0) as number[];
    let roundMistakes = 0;
    let locked = false;

    const pileCount = h('span', { class: 'pile-count' }, String(pile));
    const pileEl = h('div', { class: 'pile', 'aria-label': 'Montão de mangas' });
    const pileLabel = h('div', { class: 'pile-label' }, 'Mangas para partilhar: ', pileCount);
    const basketsEl = h('div', { class: 'baskets' });
    const basketEls: HTMLElement[] = [];
    const countEls: HTMLElement[] = [];
    const fills: HTMLElement[] = [];

    const render = () => {
      pileCount.textContent = String(pile);
      pileEl.replaceChildren(...Array.from({ length: pile }, () => mango()));
      counts.forEach((c, i) => {
        countEls[i].textContent = String(c);
        fills[i].replaceChildren(...Array.from({ length: c }, () => mango()));
      });
      roundBtn.disabled = pile < round.baskets || locked;
    };

    const give = (i: number) => {
      if (locked || pile <= 0) return;
      pile--;
      counts[i]++;
      audio.unlock();
      audio.play('pop');
      render();
    };
    const take = (i: number) => {
      if (locked || counts[i] <= 0) return;
      counts[i]--;
      pile++;
      audio.play('tap');
      render();
    };

    for (let i = 0; i < round.baskets; i++) {
      const fill = h('div', { class: 'basket-fill' });
      const cnt = h('span', { class: 'basket-count' }, '0');
      const addBtn = h('button', { class: 'basket-add', type: 'button', 'aria-label': `Dar uma manga ao cesto ${i + 1}` }, fromHTML(ITEM_ICONS.cestoVazio, 'basket-art'), fill);
      addBtn.addEventListener('click', () => give(i));
      const minus = h('button', { class: 'basket-minus', type: 'button', 'aria-label': `Tirar uma manga do cesto ${i + 1}` });
      minus.append(icon('minus'));
      minus.addEventListener('click', () => take(i));
      const el = h('div', { class: 'basket' }, addBtn, h('div', { class: 'basket-foot' }, minus, h('span', { class: 'basket-n' }, cnt), ));
      basketEls.push(el);
      countEls.push(cnt);
      fills.push(fill);
      basketsEl.append(el);
    }

    const roundBtn = button('Dar uma ronda', async () => {
      if (locked || pile < round.baskets) return;
      for (let i = 0; i < round.baskets; i++) {
        give(i);
        await sleep(90);
      }
    }, 'btn btn-ghost', 'swap');

    const hintBtn = shell.hintButton(() => round.hint);
    const prompt = h(
      'p',
      { class: 'prompt' },
      `Reparte as ${round.items} mangas pelos ${round.baskets} cestos, em partes iguais. ${round.remainder ? 'Se sobrarem mangas que já não dão para todos, ficam de reserva.' : 'Não deve sobrar nenhuma.'}`,
    );

    await new Promise<void>((resolve) => {
      const check = button('Está justo!', async () => {
        if (locked) return;
        const equal = counts.every((c) => c === counts[0]);
        const canMore = pile >= round.baskets;
        if (equal && !canMore && counts[0] === round.each) {
          locked = true;
          audio.play('ok');
          basketEls.forEach((e) => e.classList.add('happy'));
          const eq = round.remainder
            ? `${round.items} ÷ ${round.baskets} = ${round.each} e sobram ${round.remainder}`
            : `${round.items} ÷ ${round.baskets} = ${round.each}`;
          shell.say(`${pick(shell.rng, PRAISE)} Cada cesto ficou com ${round.each}. (${eq})`, 'good');
          await sleep(1400);
          resolve();
          return;
        }
        mistakes++;
        roundMistakes++;
        audio.play('soft');
        if (!equal) {
          const max = Math.max(...counts);
          basketEls.forEach((e, i) => {
            if (counts[i] !== max || counts.every((c) => c === max)) return;
            e.classList.add('shake');
            setTimeout(() => e.classList.remove('shake'), 600);
          });
          const low = counts.filter((c) => c < max).length;
          shell.say(`Os cestos não têm todos o mesmo. ${low === 1 ? 'Há um cesto' : `Há ${low} cestos`} com menos mangas. ${ENCOURAGE[roundMistakes % 3]}`, 'soft');
        } else if (canMore) {
          shell.say('Ainda sobram mangas suficientes para dar uma a cada cesto. Continua a repartir!', 'soft');
        } else {
          shell.say('Os cestos estão iguais, mas as mangas não foram todas repartidas como deviam. Confere as contas!', 'soft');
        }
        if (roundMistakes >= 2) shell.say(round.hint, 'hint');
      }, 'btn btn-primary btn-big', 'check');
      shell.stage.append(
        prompt,
        h('div', { class: 'share-area' }, h('div', { class: 'pile-box' }, pileLabel, pileEl), basketsEl),
        h('div', { class: 'controls' }, roundBtn, check, hintBtn),
      );
      shell.say('Toca num cesto para lhe dar uma manga. Todos os cestos devem ficar com o mesmo!', 'info');
      render();
    });
    if (shell.exited) return mistakes;
    record(roundMistakes === 0);
    shell.setProgress(r + 1, def.rounds);
    if (r < def.rounds - 1) await shell.waitNext();
    if (shell.exited) return mistakes;
  }
  return mistakes;
};
