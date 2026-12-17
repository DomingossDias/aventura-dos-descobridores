import { pick, Rng, shuffle } from '../core/rng';
import { CHOICES, STORIES, WORDS } from './content/palavras-data';
import { CICLOS, CIENCIA_CHOICES } from './content/ciencia-data';
import { CONFLITOS_CHOICES } from './content/decisoes-data';
import { ChoiceRound, MissionDef, OrderRound, SyllableRound } from './types';

type Bank = NonNullable<MissionDef['bank']>;
const CHOICE_BANKS: Record<string, typeof CHOICES> = { ortografia: CHOICES, ciencia: CIENCIA_CHOICES, conflitos: CONFLITOS_CHOICES };
const STORY_BANKS: Record<string, typeof STORIES> = { ciclos: CICLOS };
import { clampLevel } from './generators';

/** Escolhe um item do conjunto, evitando os já usados na missão (se houver alternativa). */
function choose<T>(rng: Rng, pool: T[], used: (t: T) => boolean): T {
  const fresh = pool.filter((t) => !used(t));
  return pick(rng, fresh.length ? fresh : pool);
}

/* ---------------- Sílabas ---------------- */
const SYL_BY_LEVEL: Record<number, { n: number[]; decoys: number }> = {
  1: { n: [2], decoys: 0 },
  2: { n: [2], decoys: 2 },
  3: { n: [3], decoys: 1 },
  4: { n: [3, 4], decoys: 2 },
  5: { n: [4], decoys: 3 },
};

export function genSyllableRound(levelIn: number, rng: Rng, usedWords: string[] = []): SyllableRound {
  const level = clampLevel(levelIn);
  const cfg = SYL_BY_LEVEL[level];
  const pool = WORDS.filter((w) => cfg.n.includes(w.syllables.length));
  const w = choose(rng, pool, (x) => usedWords.includes(x.word));
  const own = new Set(w.syllables);
  const others = shuffle(rng, Array.from(new Set(WORDS.flatMap((x) => x.syllables))).filter((s) => !own.has(s)));
  const chips = shuffle(rng, [...w.syllables, ...others.slice(0, cfg.decoys)]);
  // com poucas sílabas, evita que as peças saiam já pela ordem certa
  if (chips.length === w.syllables.length && chips.join('|') === w.syllables.join('|') && new Set(chips).size > 1) chips.reverse();
  return {
    word: w.word,
    syllables: w.syllables,
    clue: w.clue,
    chips,
    hint: `A palavra tem ${w.syllables.length} sílabas e começa por «${w.syllables[0]}».`,
  };
}

/* ---------------- Ordenar histórias ---------------- */
export function genOrderRound(levelIn: number, rng: Rng, usedIds: string[] = [], bank?: Bank): OrderRound {
  const level = clampLevel(levelIn);
  const n = level <= 2 ? 3 : level <= 4 ? 4 : 5;
  const pool = (STORY_BANKS[bank ?? ''] ?? STORIES).filter((s) => s.lines.length === n);
  const s = choose(rng, pool, (x) => usedIds.includes(x.id));
  let cards = shuffle(rng, s.lines);
  let guard = 0;
  while (cards.every((c, i) => c === s.lines[i]) && guard++ < 20) cards = shuffle(rng, s.lines);
  return {
    title: s.title,
    lines: s.lines,
    cards,
    hint: bank === 'ciclos' ? `O primeiro passo é: «${s.lines[0]}»` : `A história começa assim: «${s.lines[0]}»`,
  };
}
export const storyIdOf = (title: string) => [...STORIES, ...CICLOS].find((s) => s.title === title)?.id ?? '';

/* ---------------- Ortografia e frases ---------------- */
export function genChoiceRound(levelIn: number, rng: Rng, usedPrompts: string[] = [], bank?: Bank): ChoiceRound {
  const ALL = CHOICE_BANKS[bank ?? 'ortografia'] ?? CHOICES;
  const level = clampLevel(levelIn);
  const key = (c: { prompt: string; right: string }) => `${c.prompt}|${c.right}`;
  let pool = ALL.filter((c) => c.level === level);
  const near = ALL.filter((c) => Math.abs(c.level - level) <= 1);
  if (pool.filter((c) => !usedPrompts.includes(key(c))).length === 0) pool = near;
  const item = choose(rng, pool, (c) => usedPrompts.includes(key(c)));
  const options = shuffle(rng, [item.right, ...item.wrong]);
  return { prompt: item.prompt, options, answer: options.indexOf(item.right), hint: item.hint };
}
export const choiceKey = (c: { prompt: string; options: string[]; answer: number }) => `${c.prompt}|${c.options[c.answer]}`;
