import { describe, expect, it, vi } from 'vitest';
import { makeRng } from '../../src/core/rng';
import { CICLOS, CIENCIA_CHOICES, SORT_TOPICS } from '../../src/missions/content/ciencia-data';
import { BUDGET_SCENARIOS, CONFLITOS_CHOICES, DECISOES_TOPICS } from '../../src/missions/content/decisoes-data';
import { genBudgetRound, genClassifyRound } from '../../src/missions/generatorsMundo';
import { genChoiceRound, genOrderRound } from '../../src/missions/generatorsWords';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const LEVELS = [1, 2, 3, 4, 5];

describe('bancos do Vale da Ciência e da Cidade das Decisões', () => {
  it('perguntas de escolha válidas e pelo menos 6 por nível', () => {
    for (const bank of [CIENCIA_CHOICES, CONFLITOS_CHOICES]) {
      for (const c of bank) {
        expect(c.wrong).toHaveLength(2);
        expect(new Set([c.right, ...c.wrong]).size).toBe(3);
        expect(c.hint.length).toBeGreaterThan(8);
      }
      for (const l of LEVELS) expect(bank.filter((c) => c.level === l).length).toBeGreaterThanOrEqual(6);
      expect(new Set(bank.map((c) => `${c.prompt}|${c.right}`)).size).toBe(bank.length);
    }
  });
  it('ciclos: frases únicas e pelo menos 4 por tamanho', () => {
    for (const n of [3, 4, 5]) expect(CICLOS.filter((s) => s.lines.length === n).length).toBeGreaterThanOrEqual(4);
    for (const s of CICLOS) expect(new Set(s.lines).size).toBe(s.lines.length);
    expect(new Set(CICLOS.map((s) => s.id)).size).toBe(CICLOS.length);
  });
  it('temas de classificação: grupos disjuntos e cartões suficientes', () => {
    for (const t of [...SORT_TOPICS, ...DECISOES_TOPICS]) {
      expect(t.a.length).toBeGreaterThanOrEqual(5);
      expect(t.b.length).toBeGreaterThanOrEqual(5);
      expect(new Set([...t.a, ...t.b]).size).toBe(t.a.length + t.b.length);
    }
    expect(SORT_TOPICS.some((t) => t.minLevel === 1)).toBe(true);
    expect(DECISOES_TOPICS.some((t) => t.minLevel === 1)).toBe(true);
  });
  it('cenários de orçamento têm 3 necessidades e 4 extras', () => {
    for (const s of BUDGET_SCENARIOS) {
      expect(s.needs).toHaveLength(3);
      expect(s.wants).toHaveLength(4);
    }
  });
});

describe('geradores novos', () => {
  it('escolha com banco: opções únicas e resposta certa no sítio', () => {
    for (const bank of ['ciencia', 'conflitos'] as const)
      for (const l of LEVELS) for (const s of SEEDS) {
        const r = genChoiceRound(l, makeRng(s), [], bank);
        expect(new Set(r.options).size).toBe(3);
        expect(r.options[r.answer]).toBeTruthy();
      }
  });
  it('ordenar ciclos nunca sai já ordenado', () => {
    for (const l of LEVELS) for (const s of SEEDS) {
      const r = genOrderRound(l, makeRng(s), [], 'ciclos');
      expect(r.cards.slice().sort()).toEqual(r.lines.slice().sort());
      expect(r.cards.every((c, i) => c === r.lines[i])).toBe(false);
    }
  });
  it('classificar: 5 cartões, os dois grupos presentes, certos pertencem ao tema', () => {
    for (const bank of ['animais', 'cidadania'] as const)
      for (const l of LEVELS) for (const s of SEEDS) {
        const r = genClassifyRound(l, makeRng(s), [], bank);
        const topic = [...SORT_TOPICS, ...DECISOES_TOPICS].find((t) => t.id === r.id)!;
        expect(topic.minLevel).toBeLessThanOrEqual(l);
        expect(r.items).toHaveLength(5);
        expect(new Set(r.items.map((i) => i.group)).size).toBe(2);
        for (const it of r.items) expect((it.group === 0 ? topic.a : topic.b).includes(it.text)).toBe(true);
      }
  });
  it('orçamento: as necessidades cabem sempre, mas não se compra tudo', () => {
    for (const l of LEVELS) for (const s of SEEDS) {
      const r = genBudgetRound(l, makeRng(s));
      const need = r.items.filter((i) => i.need).reduce((a, i) => a + i.cost, 0);
      const all = r.items.reduce((a, i) => a + i.cost, 0);
      expect(r.budget).toBeGreaterThanOrEqual(need);
      expect(r.budget).toBeLessThan(all);
      expect(r.items.filter((i) => i.need)).toHaveLength(3);
    }
  });
});

describe('regiões', () => {
  it('cinco regiões com missões, competências e motores válidos', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    const { REGIONS, allMissions } = await import('../../src/missions/regions');
    expect(REGIONS.map((r) => r.id)).toEqual(['jardim', 'numeros', 'palavras', 'ciencia', 'decisoes']);
    for (const r of REGIONS) {
      expect(r.missions).toHaveLength(r.id === 'jardim' ? 4 : 3);
      for (const m of r.missions) expect(Object.keys(r.skills)).toContain(m.skill);
    }
    const ids = allMissions().map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
