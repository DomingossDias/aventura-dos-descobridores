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
