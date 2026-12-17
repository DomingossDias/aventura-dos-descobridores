import { isOlder } from '../../core/adaptive';
import { audio } from '../../audio/audio';
import { genBridgeRound } from '../generators';
import { BridgeRound } from '../types';
import { button, fromHTML, h, sleep } from '../../ui/dom';
import { ENCOURAGE, Engine, PRAISE, stepper } from './common';
import { store } from '../../core/store';
import { shuffle } from '../../core/rng';
import { Shell } from '../shell';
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


/** Pranchas numeradas, para a criança poder contá-las no rio. */
function badge(layer: Element, i: number, plank: number, unit: number) {
  const x = GAP_X + i * plank * unit + (plank * unit) / 2;
  const g = s('g', { class: 'plank-badge' }, layer);
  s('circle', { cx: x, cy: DECK_Y + 11, r: 15, fill: '#fff', opacity: 0.95 }, g);
  const t = s('text', { x, y: DECK_Y + 18, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#1b2a41' }, g);
  t.textContent = String(i + 1);
}

/**
 * Modo prático (crianças pequenas): põe as pranchas uma a uma até cobrir o rio,
 * conta-as e só depois responde «quantas usaste?». Sem divisões abstratas.
 * Devolve o número de erros da ronda.
 */
async function playHandsOn(round: BridgeRound, layer: SVGElement, unit: number, sceneWrap: HTMLElement, shell: Shell): Promise<number> {
  const k = round.planks;
  const word = round.plank === 1 ? 'metro' : 'metros';
  const prompt = h('p', { class: 'prompt' }, `Cobre o rio com pranchas. Cada prancha tapa ${round.plank} ${word}.`);
  const count = h('output', { class: 'plank-count', 'aria-live': 'polite' }, '0');
  const countBox = h('div', { class: 'plank-count-box' }, h('div', { class: 'cart' }, fromHTML(ITEM_ICONS.prancha, 'cart-ico')), count, h('span', {}, 'pranchas'));
  const skip = Array.from({ length: Math.min(k, 5) }, (_, i) => round.plank * (i + 1)).join(', ');
  const hintText = round.plank === 1 ? 'Põe uma prancha de cada vez e conta-as: 1, 2, 3…' : `Cada prancha tapa ${round.plank}. Podes contar de ${round.plank} em ${round.plank}: ${skip}…`;
  let placed = 0;
  let locked = false;
  let mistakes = 0;
  const groups: SVGElement[] = [];

  const paintCount = () => {
    count.textContent = String(placed);
  };
  let finishAsk: () => void = () => {};
  const asked = new Promise<void>((res) => (finishAsk = res));

  const ask = () => {
    locked = true;
    const q = h('p', { class: 'prompt' }, 'O rio está coberto! Quantas pranchas usaste?');
    const opts = new Set<number>([k]);
    for (const d of [1, -1, 2]) if (opts.size < 3 && k + d > 0) opts.add(k + d);
    const row = h('div', { class: 'choice-row' });
    const btns: HTMLButtonElement[] = [];
    for (const n of shuffle(shell.rng, [...opts])) {
      const b = h('button', { class: 'choice', type: 'button', 'data-opt': String(n) }, String(n));
      b.addEventListener('click', async () => {
        audio.unlock();
        if (n === k) {
          btns.forEach((x) => (x.disabled = true));
          b.classList.add('right');
          audio.play('ok');
          sceneWrap.classList.add('bridge-done');
          shell.say(`${pick(shell.rng, PRAISE)} ${k} pranchas tapam ${round.length} metros.`, 'good');
          await sleep(1300);
          finishAsk();
        } else {
          mistakes++;
          audio.play('soft');
          b.disabled = true;
          b.classList.add('wrong');
          shell.say(`${ENCOURAGE[mistakes % 3]} Conta os números que estão nas pranchas.`, 'soft');
          if (mistakes >= 2) {
            shell.say(hintText, 'hint');
            btns.find((x) => x.dataset.opt === String(k))?.classList.add('glow');
          }
        }
      });
      btns.push(b);
      row.append(b);
    }
    prompt.replaceWith(q);
    controls.replaceWith(row);
    prompt2 = q;
    controls2 = row;
  };

  const add = () => {
    if (locked) return;
    if (placed >= k) return;
    audio.unlock();
    const g = plankRect(layer, placed, round.plank, unit, 0);
    groups.push(g);
    badge(layer, placed, round.plank, unit);
    audio.play('build');
    placed++;
    paintCount();
    if (placed === k) {
      shell.say(`${placed} pranchas! Cobriste ${round.length} metros.`, 'good');
      setTimeout(ask, 700);
    } else shell.say(`${placed} ${placed === 1 ? 'prancha tapa' : 'pranchas tapam'} ${placed * round.plank} metros. Continua!`, 'info');
  };
  const undo = () => {
    if (locked || placed === 0) return;
    audio.play('pop');
    groups.pop()?.remove();
    layer.querySelectorAll('.plank-badge')[placed - 1]?.remove();
    placed--;
    paintCount();
  };

  const addBtn = button('Pôr uma prancha', add, 'btn btn-primary btn-big', 'plus');
  const undoBtn = button('Tirar', undo, 'btn btn-ghost', 'minus');
  const controls = h('div', { class: 'controls' }, countBox, addBtn, undoBtn, shell.hintButton(() => hintText));
  let prompt2: HTMLElement = prompt;
  let controls2: HTMLElement = controls;
  sceneWrap.addEventListener('click', (e) => {
    if ((e.target as Element).closest('button')) return;
    add();
  });
  shell.stage.append(prompt, controls);
  shell.say('Toca em «Pôr uma prancha» para tapar o rio. Cada prancha tem um número para ajudar a contar!', 'info');
  await asked;
  prompt2.remove();
  controls2.remove();
  return mistakes;
}

export const bridgeEngine: Engine = async ({ def, shell, level, record }) => {
  let mistakes = 0;
  for (let r = 0; r < def.rounds; r++) {
    shell.setProgress(r, def.rounds);
    const age = store.data.profile?.age ?? 'B';
    // 6–8 anos: nunca passa da fase prática (sem divisões abstratas nem pregos)
    const lv = !isOlder(age) ? Math.min(level(), 3) : level();
    const handsOn = !isOlder(age) ? lv <= 3 : lv <= 2;
    const round = genBridgeRound(lv, shell.rng);
    shell.stage.replaceChildren();
    const { root, layer, unit } = buildRiver(round);
    const sceneWrap = h('div', { class: 'bridge-scene' });
    sceneWrap.append(root);
    shell.stage.append(sceneWrap);
    let roundMistakes = 0;

    if (handsOn) {
      const m = await playHandsOn(round, layer as SVGElement, unit, sceneWrap, shell);
      mistakes += m;
      roundMistakes = m;
    } else for (let si = 0; si < round.steps.length; si++) {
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
