import { describe, expect, it } from 'vitest';
import { MAX_LEVEL, MIN_LEVEL, newSkill, recordAnswer, starsFor } from '../../src/core/adaptive';
import { emptySave, parseSave, SAVE_KEY, writeSave, loadSave } from '../../src/core/save';

describe('dificuldade adaptativa', () => {
  it('perfil A começa no nível 1, B no 2 e C no 3', () => {
    expect(newSkill('A').level).toBe(1);
    expect(newSkill('B').level).toBe(2);
    expect(newSkill('C').level).toBe(3);
  });
  it('sobe depois de 4 respostas certas seguidas', () => {
    let s = newSkill('A');
    for (let i = 0; i < 3; i++) s = recordAnswer(s, true);
    expect(s.level).toBe(1);
    s = recordAnswer(s, true);
    expect(s.level).toBe(2);
    expect(s.recent).toEqual([]);
  });
  it('desce com falhas repetidas, mas nunca abaixo de 1', () => {
    let s = newSkill('C');
    for (let i = 0; i < 3; i++) s = recordAnswer(s, false);
    expect(s.level).toBe(2);
    let a = newSkill('A');
    for (let i = 0; i < 12; i++) a = recordAnswer(a, false);
    expect(a.level).toBe(MIN_LEVEL);
  });
  it('nunca passa de 5', () => {
    let s = { level: MAX_LEVEL, recent: [] as boolean[] };
    for (let i = 0; i < 8; i++) s = recordAnswer(s, true);
    expect(s.level).toBe(MAX_LEVEL);
  });
  it('um erro isolado não muda o nível', () => {
    let s = newSkill('C');
    s = recordAnswer(s, true);
    s = recordAnswer(s, false);
    s = recordAnswer(s, true);
    s = recordAnswer(s, true);
    expect(s.level).toBe(3);
  });
  it('estrelas', () => {
    expect(starsFor(0)).toBe(3);
    expect(starsFor(1)).toBe(2);
    expect(starsFor(2)).toBe(2);
    expect(starsFor(3)).toBe(1);
    expect(starsFor(50)).toBe(1);
  });
});

describe('gravação do progresso', () => {
  const mem = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
  };
  it('guarda e recarrega', () => {
    const st = mem();
    const d = emptySave();
    d.profile = { name: 'Sol', age: 'B', avatar: { skin: 1, hairStyle: 2, hairColor: 0, outfit: 3, accessory: 1 } };
    d.missions['numeros-ponte'] = { done: true, stars: 3, attempts: 1 };
    d.inventory.push('martelo');
    expect(writeSave(d, st)).toBe(true);
    expect(loadSave(st)).toEqual(d);
  });
  it('dados corrompidos ou de versão desconhecida dão um jogo novo', () => {
    expect(parseSave('{{não é json')).toEqual(emptySave());
    expect(parseSave(JSON.stringify({ v: 99 }))).toEqual(emptySave());
    expect(parseSave(null)).toEqual(emptySave());
    expect(parseSave('null')).toEqual(emptySave());
  });
  it('preenche campos em falta (migração tolerante)', () => {
    const d = parseSave(JSON.stringify({ v: 1, profile: null, settings: { music: false } }));
    expect(d.settings.music).toBe(false);
    expect(d.settings.sfx).toBe(true);
    expect(d.inventory).toEqual([]);
  });
  it('falha de armazenamento não rebenta', () => {
    const bad = { setItem: () => { throw new Error('cheio'); }, getItem: () => { throw new Error('bloqueado'); } };
    expect(writeSave(emptySave(), bad)).toBe(false);
    expect(loadSave(bad)).toEqual(emptySave());
    expect(SAVE_KEY).toContain('aventura');
  });
});
