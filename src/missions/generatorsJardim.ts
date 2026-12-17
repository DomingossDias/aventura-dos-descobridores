import { pick, randInt, Rng, shuffle } from '../core/rng';
import { AgeGroup, isOlder } from '../core/adaptive';
import { clampLevel } from './generators';
import { Glyph, QuestGoal, QuestItemSpec, QuestPlan, SayLine, Shape } from './types';

const pt = (text: string): SayLine => ({ text });
const en = (text: string): SayLine => ({ text, lang: 'en' });

export const NUM_WORDS = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];

/* ------------------------------------------------------------------ cenouras */
const CARROTS: Record<AgeGroup, number[]> = { A: [2, 3, 3, 4, 5], B: [3, 4, 6, 7, 9], C: [5, 7, 8, 10, 12], D: [6, 8, 10, 12, 15] };

export function genCarrots(age: AgeGroup, levelIn: number, rng: Rng): QuestPlan {
  const lv = clampLevel(levelIn);
  let count = CARROTS[age][lv - 1];
  let caption = `${count} cenouras`;
  let say = [pt(`Traz-me ${NUM_WORDS[count]} cenouras, por favor!`)];
  // B (nível 4+) e C: duas parcelas, para somar
  if ((age === 'B' && lv >= 4) || isOlder(age)) {
    const a = randInt(rng, 2, Math.max(2, Math.floor(count / 2)));
    const b = count - a;
    if (b >= 1) {
      caption = `${a} + ${b} cenouras`;
      say = [pt(`Quero ${NUM_WORDS[a]} cenouras e mais ${NUM_WORDS[b]}. Quantas são ao todo?`)];
    }
  }
  const decoys: Glyph[] = [{ kind: 'emoji', text: '🥔' }, { kind: 'emoji', text: '🧅' }, { kind: 'emoji', text: '🍆' }];
  const items: QuestItemSpec[] = [
    ...Array.from({ length: count }, () => ({ glyph: { kind: 'emoji', text: '🥕' } as Glyph, right: true, name: pt('cenoura') })),
    ...Array.from({ length: age === 'A' ? 2 : 4 }, () => ({ glyph: pick(rng, decoys), right: false, name: pt('Isso não é uma cenoura') })),
  ];
  return {
    goals: [{
      glyph: { kind: 'emoji', text: '🥕' }, count, caption, say, items,
      wrong: pt('Hum, isso não é uma cenoura. Procura uma cenoura laranja!'),
      counting: Array.from({ length: count }, (_, i) => pt(NUM_WORDS[i + 1])),
    }],
    finish: [pt(`${NUM_WORDS[count]}! Contámos ${count} cenouras. Muito bem!`)],
  };
}

/* ------------------------------------------------------------------ letras */
const LETTER_WORDS: Record<string, string> = { A: 'avião', O: 'ovo', M: 'macaco', S: 'sapo', B: 'bola', P: 'pato', L: 'lua', T: 'tambor' };
const LOOKALIKE: Record<string, string[]> = { A: ['V', 'H', 'E'], O: ['X', 'T', 'L'], M: ['O', 'T', 'S'], S: ['M', 'L', 'T'], B: ['O', 'M', 'T'], P: ['A', 'M', 'S'], L: ['O', 'M', 'B'], T: ['O', 'B', 'M'] };
const VOWELS = ['A', 'E', 'I', 'O', 'U'];
const CONSONANTS = ['B', 'M', 'P', 'S', 'T', 'L', 'R', 'N'];

export function genLetters(age: AgeGroup, levelIn: number, rng: Rng): QuestPlan {
  const lv = clampLevel(levelIn);
  const L = (text: string): Glyph => ({ kind: 'letter', text });
  const goals: QuestGoal[] = [];
  if (isOlder(age)) {
    // vogais no meio de consoantes
    const count = 4 + Math.min(2, lv - 1);
    const items: QuestItemSpec[] = [
      ...Array.from({ length: count }, (_, i) => ({ glyph: L(VOWELS[i % 5]), right: true, name: pt(VOWELS[i % 5]) })),
      ...shuffle(rng, CONSONANTS).slice(0, 5).map((c) => ({ glyph: L(c), right: false, name: pt(c) })),
    ];
    goals.push({
      glyph: L('A E I O U'), count, caption: 'Encontra as vogais: A, E, I, O, U', items, wrong: pt('Essa é uma consoante. Procura as vogais!'),
      say: [pt('Encontra as vogais! São A, E, I, O, U.')],
    });
  } else {
    const keys = age === 'A' ? ['A', 'O', 'M', 'S'] : Object.keys(LETTER_WORDS);
    const target = pick(rng, keys);
    const word = LETTER_WORDS[target];
    const count = age === 'A' ? 2 + Math.min(3, Math.floor(lv / 2) + 1) : 3 + Math.min(3, lv);
    const lower = age === 'B' && lv >= 3; // maiúsculas e minúsculas
    const rightGlyph = (i: number) => L(lower && i % 2 ? target.toLowerCase() : target);
    const decoyPool = LOOKALIKE[target];
    const decoys = Array.from({ length: age === 'A' ? 3 : 5 }, (_, i) => decoyPool[i % decoyPool.length]);
    goals.push({
      glyph: L(target),
      count,
      caption: lower ? `Letra ${target} (maiúscula e minúscula)` : `Letra ${target}`,
      say: [pt(`Encontra a letra ${target}. ${target}, como em ${word}!`)],
      items: [
        ...Array.from({ length: count }, (_, i) => ({ glyph: rightGlyph(i), right: true, name: pt(`${target}, como em ${word}`) })),
        ...decoys.map((d) => ({ glyph: L(lower && rng() > 0.5 ? d.toLowerCase() : d), right: false, name: pt(d) })),
      ],
      wrong: pt(`Essa não é a letra ${target}. Procura outra!`),
      counting: Array.from({ length: count }, () => pt(`${target}, como em ${word}`)),
    });
  }
  return { goals, finish: [pt('Todas as letras voltaram! Parabéns!')] };
}

/* ------------------------------------------------------------------ cores e formas */
export const COLORS = [
  { id: 'vermelho', hex: '#e63946', m: 'vermelho', f: 'vermelha' },
  { id: 'amarelo', hex: '#ffd23f', m: 'amarelo', f: 'amarela' },
  { id: 'azul', hex: '#3a86ff', m: 'azul', f: 'azul' },
  { id: 'verde', hex: '#43b05c', m: 'verde', f: 'verde' },
  { id: 'laranja', hex: '#ff9f1c', m: 'laranja', f: 'laranja' },
  { id: 'roxo', hex: '#7b5cff', m: 'roxo', f: 'roxa' },
] as const;
const SHAPES: Record<Shape, { one: string; many: string; gender: 'm' | 'f' }> = {
  circle: { one: 'círculo', many: 'círculos', gender: 'm' },
  star: { one: 'estrela', many: 'estrelas', gender: 'f' },
  square: { one: 'quadrado', many: 'quadrados', gender: 'm' },
  triangle: { one: 'triângulo', many: 'triângulos', gender: 'm' },
};

export function genColors(age: AgeGroup, levelIn: number, rng: Rng): QuestPlan {
  const lv = clampLevel(levelIn);
  const nGoals = age === 'A' ? 1 : 2;
  const useShapes = age !== 'A' || lv >= 4;
  const colors = shuffle(rng, COLORS).slice(0, 4);
  const goals: QuestGoal[] = [];
  for (let gi = 0; gi < nGoals; gi++) {
    const col = colors[gi];
    const shape = pick(rng, Object.keys(SHAPES) as Shape[]);
    const count = age === 'A' ? 2 + Math.min(3, lv) : 3 + Math.min(3, lv);
    const sh = SHAPES[shape];
    const mk = (c: (typeof COLORS)[number], s: Shape): Glyph => (useShapes ? { kind: 'shape', shape: s, color: c.hex } : { kind: 'flower', color: c.hex });
    const others = colors.filter((c) => c !== col);
    const items: QuestItemSpec[] = [
      ...Array.from({ length: count }, () => ({ glyph: mk(col, shape), right: true, name: pt(useShapes ? `${sh.one} ${col[sh.gender]}` : `flor ${col.f}`) })),
      ...Array.from({ length: 3 }, (_, i) => ({ glyph: mk(others[i % others.length], shape), right: false, name: pt('Outra cor') })),
    ];
    if (useShapes) {
      const otherShapes = (Object.keys(SHAPES) as Shape[]).filter((s) => s !== shape);
      items.push(...otherShapes.slice(0, 2).map((s) => ({ glyph: mk(col, s), right: false, name: pt('Outra forma') })));
    }
    const what = useShapes ? `${NUM_WORDS[count]} ${sh.many} ${col[sh.gender]}s` : `${NUM_WORDS[count]} flores ${col.f}s`;
    goals.push({
      glyph: mk(col, shape), count,
      caption: useShapes ? `${count} ${sh.many} ${col[sh.gender]}s` : `${count} flores ${col.f}s`,
      say: [pt(`Encontra ${what}!`)],
      items,
      wrong: pt(useShapes ? `Procura ${sh.many} ${col[sh.gender]}s, com a mesma cor e a mesma forma.` : `Essa flor tem outra cor. Procura as flores ${col.f}s!`),
      counting: Array.from({ length: count }, (_, i) => pt(NUM_WORDS[i + 1])),
    });
  }
  return { goals, finish: [pt('Que cores lindas! A abelha está muito feliz.')] };
}

/* ------------------------------------------------------------------ inglês */
export const WORDS_EN = [
  { en: 'apple', pt: 'maçã', e: '🍎' }, { en: 'banana', pt: 'banana', e: '🍌' }, { en: 'orange', pt: 'laranja', e: '🍊' },
  { en: 'dog', pt: 'cão', e: '🐶' }, { en: 'cat', pt: 'gato', e: '🐱' }, { en: 'fish', pt: 'peixe', e: '🐟' },
  { en: 'ball', pt: 'bola', e: '⚽' }, { en: 'sun', pt: 'sol', e: '☀️' }, { en: 'star', pt: 'estrela', e: '⭐' },
] as const;

export function genEnglish(age: AgeGroup, levelIn: number, rng: Rng): QuestPlan {
  const lv = clampLevel(levelIn);
  const picks = shuffle(rng, WORDS_EN).slice(0, 3);
  const goals: QuestGoal[] = picks.map((w) => {
    const plural = isOlder(age) && lv >= 2;
    const count = plural ? 2 : 1;
    const decoys = shuffle(rng, WORDS_EN.filter((x) => x.en !== w.en)).slice(0, 3);
    const cap = `${w.en[0].toUpperCase()}${w.en.slice(1)}`;
    const clean = plural ? `Two ${w.en}s, please!` : `${cap}, please!`;
    return {
      glyph: { kind: 'emoji', text: w.e } as Glyph,
      count,
      caption: age === 'A' ? '' : clean,
      say: [en(clean), pt(`${plural ? 'Dois' : 'Um'} ${w.pt}${plural ? 's' : ''}, por favor!`)],
      items: [
        ...Array.from({ length: count }, () => ({ glyph: { kind: 'emoji', text: w.e } as Glyph, right: true, name: en(w.en) })),
        ...decoys.map((d) => ({ glyph: { kind: 'emoji', text: d.e } as Glyph, right: false, name: en(d.en) })),
      ],
      wrong: pt(`Esse é outro objeto. Ouve outra vez: ${w.en}!`),
      counting: Array.from({ length: count }, () => en(w.en)),
    };
  });
  return { goals, finish: [en('Thank you! Bye-bye!'), pt('Obrigado! Adeus!')] };
}

export type PlanGen = (age: AgeGroup, level: number, rng: Rng) => QuestPlan;
export const QUEST_PLANS: Record<string, PlanGen> = {
  'jardim-cenouras': genCarrots,
  'jardim-letras': genLetters,
  'jardim-cores': genColors,
  'jardim-ingles': genEnglish,
};
