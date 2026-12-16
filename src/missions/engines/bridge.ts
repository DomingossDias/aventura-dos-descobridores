import { audio } from '../../audio/audio';
import { genBridgeRound } from '../generators';
import { BridgeRound } from '../types';
import { button, fromHTML, h, sleep } from '../../ui/dom';
import { ENCOURAGE, Engine, PRAISE, stepper } from './common';
import { ITEM_ICONS } from '../../art/icons';
import { pick } from '../../core/rng';

const NS = 'http://www.w3.org/2000/svg';
const GAP_X = 150;
const GAP_W = 700;
const DECK_Y = 168;

function s(tag: string, attrs: Record<string, string | number>, parent?: Element): SVGElement {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  parent?.append(el);
  return el as SVGElement;
}

function buildRiver(round: BridgeRound) {
  const root = s('svg', { viewBox: '0 0 1000 330', class: 'bridge-svg', role: 'img', 'aria-label': `Rio com ${round.length} metros de largura` });
  const defs = s('defs', {}, root);
  const wg = s('linearGradient', { id: 'wtr', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  s('stop', { offset: 0, 'stop-color': '#7adcf7' }, wg);
  s('stop', { offset: 1, 'stop-color': '#2f9bd8' }, wg);
  s('rect', { x: 0, y: DECK_Y + 6, width: 1000, height: 160, fill: 'url(#wtr)' }, root);
  for (let i = 0; i < 9; i++) s('path', { d: `M${GAP_X + 40 + i * 78} ${DECK_Y + 50 + (i % 3) * 32} q10 -7 20 0 t20 0`, stroke: '#fff', 'stroke-width': 3, fill: 'none', opacity: 0.5, 'stroke-linecap': 'round' }, root);
  // margens
  s('path', { d: `M0 ${DECK_Y} H${GAP_X} V330 H0Z`, fill: '#5fb55a' }, root);
  s('path', { d: `M${GAP_X + GAP_W} ${DECK_Y} H1000 V330 H${GAP_X + GAP_W}Z`, fill: '#5fb55a' }, root);
  s('rect', { x: 0, y: DECK_Y, width: GAP_X, height: 14, fill: '#86d36b' }, root);
  s('rect', { x: GAP_X + GAP_W, y: DECK_Y, width: GAP_X, height: 14, fill: '#86d36b' }, root);
  s('rect', { x: GAP_X - 10, y: DECK_Y + 14, width: 10, height: 150, fill: '#4a9a49' }, root);
  s('rect', { x: GAP_X + GAP_W, y: DECK_Y + 14, width: 10, height: 150, fill: '#4a9a49' }, root);
  // régua em metros
  const unit = GAP_W / round.length;
  const ruler = s('g', { class: 'ruler' }, root);
  for (let m = 0; m <= round.length; m++) {
    const x = GAP_X + m * unit;
    s('path', { d: `M${x} ${DECK_Y - 26} V${DECK_Y - 12}`, stroke: '#1b2a41', 'stroke-width': m % 5 === 0 ? 4 : 2, opacity: 0.8 }, ruler);
    if (round.length <= 14 || m % 5 === 0 || m === round.length) {
      const t = s('text', { x, y: DECK_Y - 32, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1b2a41' }, ruler);
      t.textContent = String(m);
    }
  }
  const lab = s('text', { x: GAP_X + GAP_W / 2, y: 40, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#1b2a41' }, root);
  lab.textContent = `${round.length} metros`;
  s('path', { d: `M${GAP_X} 52 H${GAP_X + GAP_W}`, stroke: '#1b2a41', 'stroke-width': 3, 'marker-start': '', opacity: 0.6 }, root);
  const layer = s('g', {}, root);
  return { root, layer, unit };
}

function plankRect(layer: Element, i: number, plank: number, unit: number, nails: number): SVGElement {
  const x = GAP_X + i * plank * unit;
  const g = s('g', { class: 'plank-in' }, layer);
  s('rect', { x: x + 2, y: DECK_Y - 2, width: plank * unit - 4, height: 26, rx: 4, fill: i % 2 ? '#c98b45' : '#d49a52', stroke: '#8a5a2b', 'stroke-width': 2 }, g);
  s('rect', { x: x + 4, y: DECK_Y, width: plank * unit - 8, height: 7, rx: 3, fill: '#e5b36d' }, g);
  for (let k = 0; k < nails; k++) {
    const nx = x + 8 + ((plank * unit - 16) * (k + 0.5)) / nails;
    s('circle', { cx: nx, cy: DECK_Y + 16, r: 3.2, fill: '#6c7a93' }, g);
  }
  return g;
}

export const bridgeEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const round = genBridgeRound(level(), shell.rng);
    shell.stage.replaceChildren();
    const { root, layer, unit } = buildRiver(round);
    const sceneWrap = h('div', { class: 'bridge-scene' });
    sceneWrap.append(root);
    shell.stage.append(sceneWrap);
    let roundMistakes = 0;

    for (let si = 0; si < round.steps.length; si++) {
      const step = round.steps[si];
      const isPlanks = si === 0;
      const prompt = h('p', { class: 'prompt' }, step.ask);
      const st = stepper({ value: 0, min: 0, max: Math.min(99, step.answer * 2 + 4), unit: step.unit, bigSteps: step.answer > 12 });
      const hintBtn = shell.hintButton(() => step.hint, () => {
        if (isPlanks) {
          // dica visual: marca onde começa cada prancha
          layer.querySelectorAll('.ghost').forEach((e) => e.remove());
          for (let i = 0; i < round.planks; i++) {
            s('rect', { class: 'ghost', x: GAP_X + i * round.plank * unit + 2, y: DECK_Y - 2, width: round.plank * unit - 4, height: 26, rx: 4, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, layer);
          }
        }
      });
      const wrap = h('div', { class: 'cart' }, fromHTML(ITEM_ICONS[isPlanks ? 'prancha' : 'prego'], 'cart-ico'));
      let busy = false;
      const done = new Promise<void>((resolve) => {
        const go = button(isPlanks ? 'Construir!' : 'Confirmar', async () => {
          if (busy) return;
          busy = true;
          go.disabled = true;
          const n = st.get();
          if (isPlanks) {
            layer.replaceChildren();
            const placed = Math.min(n, round.planks + 2);
            for (let i = 0; i < placed; i++) {
              plankRect(layer, i, round.plank, unit, 0);
              audio.play('build');
              await sleep(260);
            }
            if (n === step.answer) {
              audio.play('ok');
              shell.say(`${pick(shell.rng, PRAISE)} ${n} pranchas cobrem exatamente ${round.length} metros.`, 'good');
              sceneWrap.classList.add('bridge-done');
              await sleep(900);
              resolve();
              return;
            }
            mistakes++;
            roundMistakes++;
            audio.play('soft');
            const covered = n * round.plank;
            if (covered < round.length) shell.say(`Faltam ${round.length - covered} metros por cobrir. Precisas de mais pranchas.`, 'soft');
            else shell.say(`Com ${n} pranchas cobres ${covered} metros, mas o rio só tem ${round.length}. Sobram pranchas!`, 'soft');
            await sleep(1500);
            layer.replaceChildren();
            if (roundMistakes >= 2) shell.say(step.hint, 'hint');
            busy = false;
            go.disabled = false;
          } else if (n === step.answer) {
            audio.play('ok');
            shell.say(`${pick(shell.rng, PRAISE)} ${n} pregos para as ${round.planks} pranchas.`, 'good');
            await sleep(900);
            resolve();
          } else {
            mistakes++;
            roundMistakes++;
            audio.play('soft');
            shell.say(n < step.answer ? 'São mais pregos do que isso. ' + ENCOURAGE[roundMistakes % 3] : 'São menos pregos do que isso. ' + ENCOURAGE[roundMistakes % 3], 'soft');
            if (roundMistakes >= 1) {
              // mostra os pregos em cada prancha para contar
              layer.replaceChildren();
              const per = step.answer / round.planks;
              for (let i = 0; i < round.planks; i++) plankRect(layer, i, round.plank, unit, per);
            }
            busy = false;
            go.disabled = false;
          }
        }, 'btn btn-primary btn-big', 'check');
        const controls = h('div', { class: 'controls' }, wrap, st.el, go, hintBtn);
        shell.stage.append(prompt, controls);
        shell.say(isPlanks ? 'Escolhe quantas pranchas vais usar e carrega em Construir!' : 'Agora os pregos! Pensa em quantos leva cada prancha.', 'info');
        if (!isPlanks) {
          layer.replaceChildren();
          for (let i = 0; i < round.planks; i++) plankRect(layer, i, round.plank, unit, 0);
        }
      });
      await done;
      if (shell.exited) return mistakes;
      prompt.remove();
      shell.stage.querySelector('.controls')?.remove();
    }
    record(roundMistakes === 0);
    shell.setProgress(r + 1, def.rounds);
    if (r < def.rounds - 1) await shell.waitNext();
    if (shell.exited) return mistakes;
  }
  return mistakes;
};
