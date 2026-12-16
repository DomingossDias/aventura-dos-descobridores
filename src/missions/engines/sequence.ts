import { audio } from '../../audio/audio';
import { pick } from '../../core/rng';
import { fromHTML, h, sleep } from '../../ui/dom';
import { genSequenceRound } from '../generators';
import { Tile } from '../types';
import { ENCOURAGE, Engine, PRAISE } from './common';

function shapeSVG(shape: string, color: string): string {
  const body = {
    circle: `<circle cx="32" cy="32" r="20" fill="${color}"/><circle cx="25" cy="25" r="6" fill="#fff" opacity=".4"/>`,
    triangle: `<path d="M32 10 L56 52 H8Z" fill="${color}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/><path d="M32 22 L24 38" stroke="#fff" stroke-width="4" opacity=".4" stroke-linecap="round"/>`,
    square: `<rect x="12" y="12" width="40" height="40" rx="8" fill="${color}"/><rect x="18" y="18" width="12" height="8" rx="4" fill="#fff" opacity=".4"/>`,
    star: `<path d="M32 6 L39 24 L58 26 L43.5 39 L48 58 L32 48 L16 58 L20.5 39 L6 26 L25 24Z" fill="${color}" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`,
  }[shape];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}

function tileLabel(t: Tile): string {
  if (t.kind === 'num') return String(t.n);
  const names = { circle: 'círculo', triangle: 'triângulo', square: 'quadrado', star: 'estrela' } as const;
  return names[t.shape];
}

function tileEl(t: Tile, cls = 'tile'): HTMLElement {
  const el = h('div', { class: cls });
  if (t.kind === 'num') el.append(h('span', { class: 'tile-num' }, String(t.n)));
  else el.append(fromHTML(shapeSVG(t.shape, t.color), 'tile-shape'));
  return el;
}

export const sequenceEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const round = genSequenceRound(level(), shell.rng);
    shell.stage.replaceChildren();
    const row = h('div', { class: 'tile-row', role: 'list', 'aria-label': 'Sequência' });
    const slot = h('div', { class: 'tile slot', role: 'listitem', 'aria-label': 'Peça em falta' }, h('span', { class: 'tile-num' }, '?'));
    round.tiles.forEach((t, i) => {
      const e = i === round.missing ? slot : tileEl(t);
      if (i !== round.missing) {
        e.setAttribute('role', 'listitem');
        e.setAttribute('aria-label', tileLabel(t));
      }
      row.append(e);
    });
    const prompt = h('p', { class: 'prompt' }, 'Qual é a peça que falta para continuar o ritmo?');
    const optRow = h('div', { class: 'drum-row' });
    let roundMistakes = 0;
    const buttons: HTMLButtonElement[] = [];
    const hintBtn = shell.hintButton(() => round.hint);

    await new Promise<void>((resolve) => {
      round.options.forEach((o, i) => {
        const b = h('button', { class: 'drum', type: 'button', 'aria-label': `Tambor com ${tileLabel(o)}` });
        b.append(tileEl(o, 'drum-face'));
        b.addEventListener('click', async () => {
          audio.unlock();
          if (i === round.answer) {
            buttons.forEach((x) => (x.disabled = true));
            slot.replaceWith(Object.assign(tileEl(o, 'tile filled'), {}));
            audio.play('ok');
            // toca a sequência como ritmo
            const tiles = Array.from(row.children) as HTMLElement[];
            for (let k = 0; k < tiles.length; k++) {
              tiles[k].classList.add('bounce');
              audio.play('drum');
              await sleep(170);
            }
            shell.say(`${pick(shell.rng, PRAISE)} ${round.hint}`, 'good');
            await sleep(700);
            resolve();
          } else {
            mistakes++;
            roundMistakes++;
            audio.play('soft');
            b.disabled = true;
            b.classList.add('wrong');
            shell.say(roundMistakes === 1 ? `${ENCOURAGE[0]} ${round.hint}` : ENCOURAGE[roundMistakes % 3], roundMistakes === 1 ? 'hint' : 'soft');
            if (roundMistakes >= 2) buttons[round.answer].classList.add('glow');
          }
        });
        buttons.push(b);
        optRow.append(b);
      });
      shell.stage.append(prompt, row, optRow, h('div', { class: 'controls' }, hintBtn));
      shell.say('Repara bem nas peças e descobre o padrão. Depois toca no tambor certo!', 'info');
    });
    if (shell.exited) return mistakes;
    record(roundMistakes === 0);
    shell.setProgress(r + 1, def.rounds);
    if (r < def.rounds - 1) await shell.waitNext();
    if (shell.exited) return mistakes;
  }
  return mistakes;
};
