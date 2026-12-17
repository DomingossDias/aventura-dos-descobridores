import { describe, expect, it, vi } from 'vitest';
import { makeRng } from '../../src/core/rng';
import { CHOICES, STORIES, WORDS } from '../../src/missions/content/palavras-data';
import { genChoiceRound, genOrderRound, genSyllableRound, storyIdOf } from '../../src/missions/generatorsWords';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const LEVELS = [1, 2, 3, 4, 5];

describe('banco de palavras', () => {
  it('as sílabas juntam-se na palavra e não há palavras repetidas', () => {
    for (const w of WORDS) {
      expect(w.syllables.join('')).toBe(w.word);
      expect(w.syllables.length).toBeGreaterThanOrEqual(2);
      expect(w.clue.length).toBeGreaterThan(10);
    }
    expect(new Set(WORDS.map((w) => w.word)).size).toBe(WORDS.length);
    for (const n of [2, 3, 4]) expect(WORDS.filter((w) => w.syllables.length === n).length).toBeGreaterThanOrEqual(8);
  });
  it('há histórias suficientes para cada tamanho e frases únicas', () => {
    for (const n of [3, 4, 5]) expect(STORIES.filter((s) => s.lines.length === n).length).toBeGreaterThanOrEqual(5);
    for (const s of STORIES) expect(new Set(s.lines).size).toBe(s.lines.length);
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
  });
  it('perguntas de escolha: resposta certa fora das erradas, opções únicas, 3 por nível pelo menos 7', () => {
    for (const c of CHOICES) {
      expect(c.wrong).toHaveLength(2);
      expect(c.wrong).not.toContain(c.right);
      expect(new Set([c.right, ...c.wrong]).size).toBe(3);
      expect(c.hint.length).toBeGreaterThan(8);
    }
    for (const lv of LEVELS) expect(CHOICES.filter((c) => c.level === lv).length).toBeGreaterThanOrEqual(7);
  });
});

describe('sílabas', () => {
  it('as peças contêm todas as sílabas certas e as falsas não coincidem com elas', () => {
    for (const lv of LEVELS) for (const s of SEEDS) {
      const r = genSyllableRound(lv, makeRng(s));
      expect(r.syllables.join('')).toBe(r.word);
      const need = [...r.syllables].sort();
      const have = [...r.chips];
      for (const syl of need) { const i = have.indexOf(syl); expect(i).toBeGreaterThanOrEqual(0); have.splice(i, 1); }
      for (const extra of have) expect(r.syllables).not.toContain(extra);
    }
  });
  it('o número de sílabas e de peças falsas segue o nível', () => {
    expect(genSyllableRound(1, makeRng(3)).chips).toHaveLength(2);
    expect(genSyllableRound(5, makeRng(3)).syllables).toHaveLength(4);
    expect(genSyllableRound(5, makeRng(3)).chips).toHaveLength(7);
  });
  it('não repete palavras já usadas na missão', () => {
    const used: string[] = [];
    for (let i = 0; i < 4; i++) { const r = genSyllableRound(1, makeRng(9 + i), used); expect(used).not.toContain(r.word); used.push(r.word); }
  });
});

describe('ordenar histórias', () => {
  it('as cartas são as mesmas frases, mas nunca já ordenadas', () => {
    for (const lv of LEVELS) for (const s of SEEDS) {
      const r = genOrderRound(lv, makeRng(s));
      expect([...r.cards].sort()).toEqual([...r.lines].sort());
      expect(r.cards).not.toEqual(r.lines);
      expect(r.lines.length).toBe(lv <= 2 ? 3 : lv <= 4 ? 4 : 5);
    }
  });
  it('não repete histórias na mesma missão', () => {
    const used: string[] = [];
    for (let i = 0; i < 4; i++) { const r = genOrderRound(3, makeRng(40 + i), used); const id = storyIdOf(r.title); expect(used).not.toContain(id); used.push(id); }
  });
});

describe('ortografia e frases', () => {
  it('a opção certa é a indicada e as opções são únicas', () => {
    for (const lv of LEVELS) for (const s of SEEDS) {
      const r = genChoiceRound(lv, makeRng(s));
      expect(r.options).toHaveLength(3);
      expect(new Set(r.options).size).toBe(3);
      const item = CHOICES.find((c) => c.prompt === r.prompt && c.right === r.options[r.answer]);
      expect(item).toBeTruthy();
    }
  });
  it('4 rondas seguidas nunca repetem a pergunta', () => {
    for (const lv of LEVELS) {
      const used: string[] = [];
      for (let i = 0; i < 4; i++) {
        const r = genChoiceRound(lv, makeRng(100 + i * 7), used);
        const k = `${r.prompt}|${r.options[r.answer]}`;
        expect(used).not.toContain(k);
        used.push(k);
      }
    }
  });
});

describe('regiões', () => {
  it('todas as missões têm motor, competência e recompensa e ids únicos', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    const { missionById, REGIONS } = await import('../../src/missions/regions');
    const ids = REGIONS.flatMap((r) => r.missions.map((m) => m.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of REGIONS) {
      expect(r.missions).toHaveLength(r.id === 'jardim' ? 4 : 3);
      for (const m of r.missions) {
        expect(m.region).toBe(r.id);
        expect(Object.keys(r.skills)).toContain(m.skill);
        expect(missionById(m.id)).toBe(m);
      }
    }
  });
});
