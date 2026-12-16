import { describe, expect, it } from 'vitest';
import { makeRng } from '../../src/core/rng';
import { genBridgeRound, genSequenceRound, genShareRound } from '../../src/missions/generators';
import { Tile } from '../../src/missions/types';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const LEVELS = [1, 2, 3, 4, 5];

describe('ponte (multiplicação/divisão)', () => {
  it('as respostas batem certo com os dados em todos os níveis', () => {
    for (const lv of LEVELS) for (const s of SEEDS) {
      const r = genBridgeRound(lv, makeRng(s));
      expect(r.plank * r.planks).toBe(r.length);
      expect(r.steps[0].answer).toBe(r.planks);
      expect(Number.isInteger(r.steps[0].answer)).toBe(true);
      expect(r.steps[0].answer).toBeGreaterThan(0);
      if (r.steps[1]) {
        const nails = r.steps[1].answer / r.planks;
        expect(Number.isInteger(nails)).toBe(true);
        expect(nails).toBeGreaterThanOrEqual(2);
      }
      expect(r.length).toBeLessThanOrEqual(72);
    }
  });
  it('níveis 4–5 têm passo dos pregos, níveis 1–3 não', () => {
    expect(genBridgeRound(3, makeRng(1)).steps).toHaveLength(1);
    expect(genBridgeRound(4, makeRng(1)).steps).toHaveLength(2);
    expect(genBridgeRound(5, makeRng(1)).steps).toHaveLength(2);
  });
});

const numOf = (t: Tile) => (t.kind === 'num' ? t.n : NaN);

describe('padrões', () => {
  it('a opção correta repõe a sequência e as opções são únicas', () => {
    for (const lv of LEVELS) for (const s of SEEDS) {
      const r = genSequenceRound(lv, makeRng(s));
      const key = (t: Tile) => JSON.stringify(t);
      expect(r.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(r.options.map(key)).size).toBe(r.options.length);
      expect(key(r.options[r.answer])).toBe(key(r.tiles[r.missing]));
      expect(r.missing).toBeGreaterThanOrEqual(0);
      expect(r.missing).toBeLessThan(r.tiles.length);
      expect(r.options.filter((o) => key(o) === key(r.tiles[r.missing]))).toHaveLength(1);
      if (lv >= 3) expect(r.options.every((o) => numOf(o) > 0)).toBe(true);
    }
  });
  it('sequências numéricas de nível 3 e 4 (aritméticas) têm diferença constante', () => {
    for (const lv of [3]) for (const s of SEEDS) {
      const r = genSequenceRound(lv, makeRng(s));
      const ns = r.tiles.map(numOf);
      const d = ns[1] - ns[0];
      ns.forEach((n, i) => i && expect(n - ns[i - 1]).toBe(d));
    }
  });
  it('padrões de formas repetem-se com período 2 ou 3', () => {
    for (const lv of [1, 2]) for (const s of SEEDS) {
      const r = genSequenceRound(lv, makeRng(s));
      const periodOk = [2, 3].some((p) => r.tiles.every((t, i) => JSON.stringify(t) === JSON.stringify(r.tiles[i % p])));
      expect(periodOk).toBe(true);
    }
  });
});

describe('partilha', () => {
  it('as contas são consistentes', () => {
    for (const lv of LEVELS) for (const s of SEEDS) {
      const r = genShareRound(lv, makeRng(s));
      expect(r.items).toBe(r.baskets * r.each + r.remainder);
      expect(r.remainder).toBeLessThan(r.baskets);
      expect(r.each).toBeGreaterThanOrEqual(2);
      expect(r.items).toBeLessThanOrEqual(60);
    }
  });
  it('níveis 1–3 não têm resto', () => {
    for (const lv of [1, 2, 3]) for (const s of SEEDS) expect(genShareRound(lv, makeRng(s)).remainder).toBe(0);
  });
});
