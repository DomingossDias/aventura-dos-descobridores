/**
 * Dificuldade adaptativa. Nunca penaliza: só ajusta o nível (1–5) de cada competência.
 * - 4 respostas seguidas certas à primeira → sobe de nível.
 * - 3 falhas nas últimas 4 respostas → desce de nível.
 */
/** A = 4–5 anos (sem leitura), B = 6–8 anos, C = 9–12 anos, D = 13–17 anos. */
export type AgeGroup = 'A' | 'B' | 'C' | 'D';
export const AGE_LABEL: Record<AgeGroup, string> = { A: '4 a 5 anos', B: '6 a 8 anos', C: '9 a 12 anos', D: '13 a 17 anos' };
/** C e D (9+) usam os desafios «avançados» */
export const isOlder = (age: AgeGroup) => age === 'C' || age === 'D';
export const MIN_LEVEL = 1;
export const MAX_LEVEL = 5;

export interface SkillState {
  level: number;
  /** últimas respostas (true = certa à primeira) */
  recent: boolean[];
}

export function initialLevel(age: AgeGroup): number {
  return age === 'D' ? 4 : age === 'C' ? 3 : age === 'B' ? 2 : 1;
}

export function newSkill(age: AgeGroup): SkillState {
  return { level: initialLevel(age), recent: [] };
}

export function recordAnswer(s: SkillState, firstTry: boolean): SkillState {
  const recent = [...s.recent, firstTry].slice(-4);
  let level = s.level;
  let out = recent;
  if (recent.length >= 4 && recent.every(Boolean)) {
    level = Math.min(MAX_LEVEL, level + 1);
    out = [];
  } else if (recent.length >= 4 && recent.filter((x) => !x).length >= 3) {
    level = Math.max(MIN_LEVEL, level - 1);
    out = [];
  } else if (recent.length === 3 && recent.filter((x) => !x).length === 3) {
    // três falhas seguidas: desce já, para não frustrar
    level = Math.max(MIN_LEVEL, level - 1);
    out = [];
  }
  return { level, recent: out };
}

/** Estrelas por missão: 3 sem erros, 2 até 2 erros, 1 caso contrário. */
export function starsFor(mistakes: number): 1 | 2 | 3 {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}
