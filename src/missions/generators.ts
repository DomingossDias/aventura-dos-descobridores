import { Rng, pick, randInt, shuffle } from '../core/rng';
import { BridgeRound, SequenceRound, Shape, ShareRound, Tile } from './types';

export function clampLevel(l: number) {
  return Math.max(1, Math.min(5, Math.round(l)));
}

/* ---------------- Ponte (multiplicação / divisão) ---------------- */
export function genBridgeRound(levelIn: number, rng: Rng): BridgeRound {
  const level = clampLevel(levelIn);
  let plank = 1;
  let k = 4;
  let nailsPer = 0;
  switch (level) {
    case 1: plank = 1; k = randInt(rng, 3, 6); break;
    case 2: plank = 2; k = randInt(rng, 2, 6); break;
    case 3: plank = pick(rng, [3, 4]); k = randInt(rng, 3, 6); break;
    case 4: plank = pick(rng, [2, 3, 4, 5]); k = randInt(rng, 4, 8); nailsPer = randInt(rng, 2, 4); break;
    default: plank = randInt(rng, 4, 8); k = randInt(rng, 5, 9); nailsPer = randInt(rng, 3, 6); break;
  }
  const length = plank * k;
  const steps: BridgeRound['steps'] = [
    {
      ask: `O rio tem ${length} metros de largura e cada prancha cobre ${plank} ${plank === 1 ? 'metro' : 'metros'}. Quantas pranchas são precisas?`,
      answer: k,
      unit: 'pranchas',
      hint:
        plank === 1
          ? 'Cada prancha cobre 1 metro. Conta os metros do rio, um a um.'
          : `Quantas vezes o ${plank} cabe em ${length}? Podes contar de ${plank} em ${plank}: ${Array.from({ length: Math.min(k, 5) }, (_, i) => plank * (i + 1)).join(', ')}…`,
    },
  ];
  if (nailsPer) {
    steps.push({
      ask: `Cada prancha leva ${nailsPer} pregos. Quantos pregos são precisos para as ${k} pranchas?`,
      answer: k * nailsPer,
      unit: 'pregos',
      hint: `Repete ${nailsPer}, ${k} vezes: ${Array.from({ length: Math.min(k, 4) }, (_, i) => nailsPer * (i + 1)).join(', ')}…`,
    });
  }
  return { length, plank, planks: k, steps };
}

/* ---------------- Padrões / sequências ---------------- */
const SHAPES: Shape[] = ['circle', 'triangle', 'square', 'star'];
const COLORS = ['#ff7a45', '#2ec4b6', '#ffbf1f', '#7b5cff', '#ef476f'];

function numTiles(ns: number[]): Tile[] {
  return ns.map((n) => ({ kind: 'num', n }));
}
const same = (a: Tile, b: Tile) => JSON.stringify(a) === JSON.stringify(b);

function buildNumRound(seq: number[], missing: number, hint: string, rng: Rng, step: number): SequenceRound {
  const answerN = seq[missing];
  const cand = new Set<number>();
  const deltas = shuffle(rng, [1, 2, step, step * 2, 10, 3].filter((d) => d > 0));
  for (const d of deltas) {
    for (const v of [answerN + d, answerN - d]) {
      if (v > 0 && v !== answerN) cand.add(v);
    }
    if (cand.size >= 3) break;
  }
  const opts = shuffle(rng, [answerN, ...Array.from(cand).slice(0, 3)]);
  const tiles = numTiles(seq);
  return { tiles, missing, options: numTiles(opts), answer: opts.indexOf(answerN), hint };
}

export function genSequenceRound(levelIn: number, rng: Rng): SequenceRound {
  const level = clampLevel(levelIn);
  if (level <= 2) {
    const [s1, s2, s3] = shuffle(rng, SHAPES);
    const [c1, c2, c3] = shuffle(rng, COLORS);
    const A: Tile = { kind: 'shape', shape: s1, color: c1 };
    const B: Tile = { kind: 'shape', shape: s2, color: c2 };
    const C: Tile = { kind: 'shape', shape: s3, color: c3 };
    let unit: Tile[];
    let hint: string;
    if (level === 1) {
      unit = [A, B];
      hint = 'Repara: duas figuras repetem-se sempre pela mesma ordem.';
    } else {
      unit = rng() < 0.5 ? [A, B, C] : [A, A, B];
      hint = 'Procura o grupo de figuras que se repete. Onde é que ele começa de novo?';
    }
    const n = level === 1 ? 7 : 8;
    const tiles = Array.from({ length: n }, (_, i) => unit[i % unit.length]);
    const missing = randInt(rng, n - 3, n - 1);
    const ans = tiles[missing];
    const pool: Tile[] = [A, B, C, { kind: 'shape', shape: pick(rng, SHAPES), color: pick(rng, COLORS) }];
    const opts: Tile[] = [ans];
    for (const p of shuffle(rng, pool)) if (!opts.some((o) => same(o, p))) opts.push(p);
    const four = shuffle(rng, opts.slice(0, 4));
    return { tiles, missing, options: four, answer: four.findIndex((o) => same(o, ans)), hint };
  }
  if (level === 3) {
    const step = pick(rng, [2, 3, 5, 10]);
    const start = randInt(rng, 0, 2) * step + (step === 10 ? 0 : randInt(rng, 0, 4));
    const seq = Array.from({ length: 6 }, (_, i) => start + step * i);
    const missing = randInt(rng, 4, 5);
    return buildNumRound(seq, missing, `Vê quanto sobe de cada vez: de ${seq[0]} para ${seq[1]} sobe ${step}.`, rng, step);
  }
  if (level === 4) {
    if (rng() < 0.5) {
      const step = randInt(rng, 3, 9);
      const start = randInt(rng, 1, 20);
      const seq = Array.from({ length: 6 }, (_, i) => start + step * i);
      const missing = randInt(rng, 2, 4);
      return buildNumRound(seq, missing, `A diferença entre números vizinhos é sempre a mesma: ${seq[1] - seq[0]}.`, rng, step);
    }
    const start = randInt(rng, 1, 3);
    const seq = Array.from({ length: 6 }, (_, i) => start * 2 ** i);
    const missing = randInt(rng, 3, 5);
    return buildNumRound(seq, missing, 'Cada número é o dobro do anterior.', rng, seq[1]);
  }
  // nível 5
  const t = randInt(rng, 0, 2);
  if (t === 0) {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 1, 3);
    const seq = [randInt(rng, 1, 10)];
    for (let i = 0; i < 6; i++) seq.push(seq[i] + (i % 2 === 0 ? a : b));
    const missing = randInt(rng, 3, 6);
    return buildNumRound(seq, missing, `Os saltos alternam: soma ${a}, depois soma ${b}, e repete.`, rng, a);
  }
  if (t === 1) {
    const start = randInt(rng, 1, 2);
    const seq = Array.from({ length: 5 }, (_, i) => start * 3 ** i);
    const missing = randInt(rng, 2, 4);
    return buildNumRound(seq, missing, 'Cada número é o triplo do anterior.', rng, seq[1]);
  }
  const step = randInt(rng, 4, 9);
  const start = step * randInt(rng, 6, 9);
  const seq = Array.from({ length: 6 }, (_, i) => start - step * i);
  const missing = randInt(rng, 2, 5);
  return buildNumRound(seq, missing, `Os números descem ${step} de cada vez.`, rng, step);
}

/* ---------------- Partilha (divisão em partes iguais) ---------------- */
export function genShareRound(levelIn: number, rng: Rng): ShareRound {
  const level = clampLevel(levelIn);
  let baskets: number;
  let each: number;
  let remainder = 0;
  switch (level) {
    case 1: baskets = 2; each = randInt(rng, 2, 4); break;
    case 2: baskets = pick(rng, [2, 3]); each = randInt(rng, 2, 5); break;
    case 3: baskets = pick(rng, [4, 5]); each = randInt(rng, 3, 5); break;
    case 4: baskets = randInt(rng, 3, 5); each = randInt(rng, 3, 6); remainder = randInt(rng, 1, baskets - 1); break;
    default: baskets = randInt(rng, 4, 6); each = randInt(rng, 5, 8); remainder = rng() < 0.2 ? 0 : randInt(rng, 1, baskets - 1); break;
  }
  const items = baskets * each + remainder;
  const hint = remainder
    ? 'Dá uma manga a cada cesto, de ronda em ronda. Quando já não der para todos, o que sobrar fica de reserva.'
    : 'Dá uma manga a cada cesto, de ronda em ronda, até acabarem. Todos os cestos devem ficar com o mesmo.';
  return { items, baskets, each, remainder, hint };
}
