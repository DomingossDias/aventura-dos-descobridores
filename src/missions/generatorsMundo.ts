import { pick, Rng, shuffle } from '../core/rng';
import { SORT_TOPICS, SortTopic } from './content/ciencia-data';
import { BUDGET_SCENARIOS, DECISOES_TOPICS } from './content/decisoes-data';
import { BudgetItem, BudgetRound, ClassifyRound, MissionDef } from './types';
import { clampLevel } from './generators';

const TOPIC_BANKS: Record<string, SortTopic[]> = { animais: SORT_TOPICS, cidadania: DECISOES_TOPICS };

/** Cinco itens a classificar, de um tema adequado ao nível, com os dois grupos representados. */
export function genClassifyRound(levelIn: number, rng: Rng, usedTopics: string[] = [], bank: MissionDef['bank'] = 'animais'): ClassifyRound {
  const level = clampLevel(levelIn);
  const all = TOPIC_BANKS[bank ?? 'animais'] ?? SORT_TOPICS;
  const ok = all.filter((t) => t.minLevel <= level);
  const fresh = ok.filter((t) => !usedTopics.includes(t.id));
  const topic = pick(rng, fresh.length ? fresh : ok);
  const nA = 2 + Math.floor(rng() * 2); // 2 ou 3 de um grupo, 3 ou 2 do outro
  const as = shuffle(rng, topic.a).slice(0, nA).map((text) => ({ text, group: 0 as const }));
  const bs = shuffle(rng, topic.b).slice(0, 5 - nA).map((text) => ({ text, group: 1 as const }));
  return { id: topic.id, title: topic.title, prompt: topic.prompt, groups: topic.groups, items: shuffle(rng, [...as, ...bs]), hint: topic.hint };
}
export const classifyKey = (r: ClassifyRound) => r.id;

/** Uma sobra de moedas cada vez mais curta com o nível: obriga a pensar em prioridades. */
const SLACK: Record<number, number> = { 1: 5, 2: 4, 3: 3, 4: 2, 5: 1 };

export function genBudgetRound(levelIn: number, rng: Rng, usedIds: string[] = []): BudgetRound {
  const level = clampLevel(levelIn);
  const fresh = BUDGET_SCENARIOS.filter((s) => !usedIds.includes(s.id));
  const sc = pick(rng, fresh.length ? fresh : BUDGET_SCENARIOS);
  const nWants = level <= 2 ? 2 : level === 3 ? 3 : 4;
  const wants = shuffle(rng, sc.wants).slice(0, nWants);
  const needsSum = sc.needs.reduce((a, n) => a + n.cost, 0);
  const wantsSum = wants.reduce((a, n) => a + n.cost, 0);
  const budget = needsSum + Math.min(SLACK[level], wantsSum - 1);
  const items: BudgetItem[] = shuffle(rng, [
    ...sc.needs.map((n) => ({ ...n, need: true })),
    ...wants.map((n) => ({ ...n, need: false })),
  ]);
  return {
    title: sc.title,
    budget,
    items,
    hint: 'Escolhe primeiro o que a aldeia precisa mesmo. Só depois, se sobrarem moedas, pensa nos extras.',
  };
}
export const budgetKey = (r: BudgetRound) => BUDGET_SCENARIOS.find((s) => s.title === r.title)?.id ?? r.title;
