import { describe, expect, it } from 'vitest';
import { makeRng } from '../../src/core/rng';
import { buildLevel, categoryFor, isSpecial, MAX_LEVEL, MODES, numberRule, safariItems, starsForLives, themeFor, tierOf, unlockedLevel } from '../../src/arcade/levels';
import { parseSave, emptySave } from '../../src/core/save';

const AGES = ['A', 'B', 'C'] as const;

describe('regras com números', () => {
  it('make() respeita sempre o pedido (certo/errado) em todos os níveis e idades', () => {
    for (const age of AGES) for (let lv = 1; lv <= MAX_LEVEL; lv++) {
      const rng = makeRng(lv * 31 + age.charCodeAt(0));
      const rule = numberRule(age, lv, rng);
      for (let i = 0; i < 40; i++) {
        const want = i % 2 === 0;
        const v = rule.make(rng, want);
        expect(rule.test(v.value), `${age}${lv} ${rule.phrase} ${v.label}`).toBe(want);
      }
    }
  });
  it('os mais pequenos ficam em números fáceis; os mais velhos chegam aos primos', () => {
    expect(tierOf('A', 30)).toBe(7);
    const kinds = new Set(Array.from({ length: 40 }, (_, i) => numberRule('C', 30, makeRng(i)).kind));
    expect([...kinds].some((k) => k === 'prime' || k === 'square')).toBe(true);
    for (let i = 0; i < 30; i++) expect(['equal', 'even', 'odd', 'gt']).toContain(numberRule('A', 30, makeRng(i)).kind);
  });
});

describe('níveis', () => {
  it('a dificuldade cresce e o cenário muda a cada 3 níveis', () => {
    expect(themeFor(1).id).toBe(themeFor(3).id);
    expect(themeFor(4).id).not.toBe(themeFor(3).id);
    expect(isSpecial(5)).toBe(true);
    for (const m of MODES) {
      const a = buildLevel(m.id, 1, 'B', makeRng(1));
      const b = buildLevel(m.id, 20, 'B', makeRng(1));
      expect(b.goal).toBeGreaterThanOrEqual(a.goal);
      expect(b.speed).toBeGreaterThan(a.speed);
      expect(a.instruction.length).toBeGreaterThan(5);
    }
  });
  it('o perfil A tem mais vidas e é mais lento', () => {
    const a = buildLevel('zumbis', 5, 'A', makeRng(1));
    const c = buildLevel('zumbis', 5, 'C', makeRng(1));
    expect(a.lives).toBeGreaterThan(c.lives);
    expect(a.speed).toBeLessThan(c.speed);
  });
  it('safari: tem alvos suficientes e distrações', () => {
    for (const age of AGES) for (let lv = 1; lv <= 15; lv++) {
      const spec = buildLevel('cacador', lv, age, makeRng(lv));
      const items = safariItems(spec, makeRng(lv));
      expect(items.filter((i) => i.target)).toHaveLength(spec.goal);
      expect(items.filter((i) => !i.target).length).toBe(spec.distractors);
      expect(categoryFor(age, lv, makeRng(1)).targets.length).toBeGreaterThan(0);
    }
  });
  it('estrelas e desbloqueio', () => {
    expect(starsForLives(0)).toBe(3);
    expect(starsForLives(1)).toBe(2);
    expect(starsForLives(3)).toBe(1);
    expect(unlockedLevel(0)).toBe(1);
    expect(unlockedLevel(7)).toBe(8);
    expect(unlockedLevel(99)).toBe(MAX_LEVEL);
  });
  it('saves antigos sem arena continuam a abrir', () => {
    const old = { ...emptySave(), arcade: undefined };
    expect(parseSave(JSON.stringify(old)).arcade).toEqual({});
  });
});

import { perksFor, questionFor, rankOf, RANKS, xpForWin } from '../../src/arcade/levels';

describe('13–17 anos, bichos, chefe e evolução', () => {
  it('perfil D recebe equações e as regras continuam consistentes', () => {
    const kinds = new Set<string>();
    for (let lv = 1; lv <= 30; lv++) for (let i = 0; i < 6; i++) {
      const rng = makeRng(lv * 13 + i);
      const rule = numberRule('D', lv, rng);
      kinds.add(rule.phrase.startsWith('equações') ? 'solve' : rule.kind);
      for (let k = 0; k < 20; k++) {
        const want = k % 2 === 0;
        const v = rule.make(rng, want);
        expect(rule.test(v.value), `${lv} ${rule.phrase} ${v.label}`).toBe(want);
      }
    }
    expect(kinds.has('solve')).toBe(true);
  });
  it('caça aos bichos alterna números e categorias; chefe só nos níveis especiais', () => {
    expect(buildLevel('bichos', 1, 'B', makeRng(1)).bugKind).toBe('numbers');
    expect(buildLevel('bichos', 2, 'B', makeRng(1)).bugKind).toBe('category');
    expect(buildLevel('bichos', 4, 'B', makeRng(1)).boss).toBeUndefined();
    const b5 = buildLevel('bichos', 5, 'B', makeRng(1));
    expect(b5.boss?.hp).toBeGreaterThanOrEqual(3);
    expect(buildLevel('bichos', 30, 'D', makeRng(1)).boss!.hp).toBeGreaterThan(b5.boss!.hp);
  });
  it('perguntas do chefe: a resposta certa está sempre nas opções, sem repetidas', () => {
    for (const age of ['A', 'B', 'C', 'D'] as const) for (let lv = 1; lv <= 30; lv++) for (let i = 0; i < 10; i++) {
      const q = questionFor(age, lv, makeRng(lv * 100 + i));
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(3);
    }
    // contas verificáveis: B soma
    const q = questionFor('B', 1, makeRng(5));
    const m = /(\d+) ([+−]) (\d+)/.exec(q.text)!;
    const r = m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3];
    expect(q.options[q.answer]).toBe(String(r));
  });
  it('evolução: patentes, vidas extra e escudo', () => {
    expect(rankOf(0)).toBe(0);
    expect(rankOf(RANKS[3].xp)).toBe(3);
    expect(rankOf(99999)).toBe(RANKS.length - 1);
    expect(perksFor(0)).toEqual({ lives: 0, shield: false });
    expect(perksFor(4).lives).toBe(2);
    expect(perksFor(5).shield).toBe(true);
    expect(buildLevel('zumbis', 1, 'B', makeRng(1), perksFor(5)).lives).toBe(buildLevel('zumbis', 1, 'B', makeRng(1)).lives + 2);
    expect(xpForWin(3, 3, true)).toBeGreaterThan(xpForWin(3, 0, false));
  });
});
