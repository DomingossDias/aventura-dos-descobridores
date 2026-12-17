import { audio } from '../../audio/audio';
import { pick } from '../../core/rng';
import { button, h, sleep } from '../../ui/dom';
import { budgetKey, genBudgetRound } from '../generatorsMundo';
import { ENCOURAGE, Engine, PRAISE } from './common';

/** Orçamento fictício: a criança escolhe o que comprar sem gastar mais do que tem. */
export const budgetEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  const used: string[] = [];
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const round = genBudgetRound(level(), shell.rng, used);
    used.push(budgetKey(round));
    shell.stage.replaceChildren();
    const chosen = new Set<number>();
    let roundMistakes = 0;
    let busy = false;

    const prompt = h('p', { class: 'prompt' }, h('small', {}, round.title), 'Compra o que a aldeia precisa, sem gastar mais moedas do que tens.');
    const purse = h('div', { class: 'purse', 'aria-live': 'polite' });
    const grid = h('div', { class: 'shop-grid', role: 'group', 'aria-label': 'Coisas à venda' });
    const checkBtn = button('Fechar a compra', () => void check(), 'btn btn-primary btn-big', 'check');
    const spent = () => [...chosen].reduce((a, i) => a + round.items[i].cost, 0);

    const paint = () => {
      const s = spent();
      const left = round.budget - s;
      purse.className = `purse ${left < 0 ? 'over' : ''}`;
      purse.replaceChildren(
        h('span', { class: 'purse-main' }, `🪙 Tens ${round.budget} moedas`),
        h('span', { class: 'purse-sub' }, `Gastas ${s} · ${left >= 0 ? `Sobram ${left}` : `Faltam ${-left}`}`),
      );
      grid.replaceChildren(
        ...round.items.map((item, i) => {
          const on = chosen.has(i);
          const b = h(
            'button',
            { class: `shop-item ${on ? 'on' : ''}`, type: 'button', 'aria-pressed': String(on), 'data-item': item.name },
            h('span', { class: 'shop-icon' }, item.icon),
            h('span', { class: 'shop-name' }, item.name),
            h('span', { class: 'shop-cost' }, `🪙 ${item.cost}`),
          );
          b.addEventListener('click', () => {
            if (busy) return;
            audio.unlock();
            audio.play(on ? 'pop' : 'tap');
            if (on) chosen.delete(i);
            else chosen.add(i);
            paint();
          });
          return b;
        }),
      );
      checkBtn.disabled = chosen.size === 0;
    };

    let done: () => void = () => {};
    const finished = new Promise<void>((res) => (done = res));
    const check = async () => {
      if (busy || !chosen.size) return;
      const s = spent();
      const missing = round.items.filter((it, i) => it.need && !chosen.has(i));
      if (s > round.budget) {
        mistakes++;
        roundMistakes++;
        audio.play('soft');
        shell.say(`Gastaste ${s - round.budget} moedas a mais do que tens! Tira alguma coisa. ${roundMistakes >= 2 ? round.hint : ''}`.trim(), 'soft');
        return;
      }
      if (missing.length) {
        mistakes++;
        roundMistakes++;
        audio.play('soft');
        shell.say(`${ENCOURAGE[roundMistakes % 3]} ${missing.length === 1 ? 'Falta uma coisa' : `Faltam ${missing.length} coisas`} de que a aldeia precisa mesmo. ${roundMistakes >= 2 ? round.hint : ''}`.trim(), roundMistakes >= 2 ? 'hint' : 'soft');
        return;
      }
      busy = true;
      audio.play('ok');
      const left = round.budget - s;
      const extras = [...chosen].filter((i) => !round.items[i].need).length;
      shell.say(
        `${pick(shell.rng, PRAISE)} Compraste o essencial${extras ? ' e ainda um extra' : ''}${left ? `, e sobraram ${left} moedas para poupar.` : ', sem desperdiçar nenhuma moeda.'}`,
        'good',
      );
      await sleep(1900);
      done();
    };

    shell.stage.append(prompt, purse, grid, h('div', { class: 'controls' }, shell.hintButton(() => round.hint), checkBtn));
    shell.say('Primeiro o que é preciso. Os extras só se sobrarem moedas.', 'info');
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
