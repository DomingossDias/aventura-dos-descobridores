import { AgeGroup, SkillState } from './adaptive';

export interface AvatarConfig {
  skin: number;
  hairStyle: number;
  hairColor: number;
  outfit: number;
  accessory: number;
}

export interface MissionRecord {
  done: boolean;
  stars: number; // melhor resultado
  attempts: number;
}

export interface SkillStats {
  correct: number; // certas à primeira
  wrong: number; // tentativas erradas
}

export interface SaveData {
  v: 2;
  profile: { name: string; age: AgeGroup; avatar: AvatarConfig } | null;
  missions: Record<string, MissionRecord>;
  inventory: string[];
  medals: string[];
  skills: Record<string, SkillState>;
  stats: Record<string, SkillStats>;
  visited: string[];
  /** Arena dos Desafios: nível mais alto vencido e estrelas por nível, por modo */
  arcade: Record<string, { best: number; stars: Record<string, number> }>;
  /** experiência do herói na Arena (define a patente e as recompensas) */
  heroXp: number;
  settings: { music: boolean; sfx: boolean; narration: boolean; bigText: boolean; pin: string | null };
}

export const SAVE_KEY = 'aventura-descobridores:save';

export function emptySave(): SaveData {
  return {
    v: 2,
    profile: null,
    missions: {},
    inventory: [],
    medals: [],
    skills: {},
    stats: {},
    visited: [],
    arcade: {},
    heroXp: 0,
    settings: { music: true, sfx: true, narration: false, bigText: false, pin: null },
  };
}

/** Valida e migra dados lidos do disco; qualquer coisa inválida devolve save vazio. */
export function parseSave(raw: string | null): SaveData {
  if (!raw) return emptySave();
  try {
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || (d.v !== 1 && d.v !== 2)) return emptySave();
    const base = emptySave();
    // v1 tinha só dois perfis (A = 6–8, B = 9–12): passam a B e C; o novo A é o dos 4–5 anos
    const profile = d.profile && d.v === 1 ? { ...d.profile, age: d.profile.age === 'B' ? 'C' : 'B' } : d.profile ?? null;
    return {
      ...base,
      ...d,
      v: 2,
      profile,
      settings: { ...base.settings, ...(d.settings ?? {}) },
      missions: d.missions ?? {},
      inventory: Array.isArray(d.inventory) ? d.inventory : [],
      medals: Array.isArray(d.medals) ? d.medals : [],
      skills: d.skills ?? {},
      stats: d.stats ?? {},
      visited: Array.isArray(d.visited) ? d.visited : [],
      arcade: d.arcade && typeof d.arcade === 'object' ? d.arcade : {},
      heroXp: Number.isFinite(d.heroXp) && d.heroXp > 0 ? Math.floor(d.heroXp) : 0,
    };
  } catch {
    return emptySave();
  }
}

export function loadSave(storage: Pick<Storage, 'getItem'> = localStorage): SaveData {
  try {
    return parseSave(storage.getItem(SAVE_KEY));
  } catch {
    return emptySave();
  }
}

export function writeSave(d: SaveData, storage: Pick<Storage, 'setItem'> = localStorage): boolean {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(d));
    return true;
  } catch {
    return false; // armazenamento cheio ou bloqueado: o jogo continua, só não grava
  }
}
