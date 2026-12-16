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
  v: 1;
  profile: { name: string; age: AgeGroup; avatar: AvatarConfig } | null;
  missions: Record<string, MissionRecord>;
  inventory: string[];
  medals: string[];
  skills: Record<string, SkillState>;
  stats: Record<string, SkillStats>;
  visited: string[];
  settings: { music: boolean; sfx: boolean; narration: boolean; bigText: boolean; pin: string | null };
}

export const SAVE_KEY = 'aventura-descobridores:save';

export function emptySave(): SaveData {
  return {
    v: 1,
    profile: null,
    missions: {},
    inventory: [],
    medals: [],
    skills: {},
    stats: {},
    visited: [],
    settings: { music: true, sfx: true, narration: false, bigText: false, pin: null },
  };
}

/** Valida e migra dados lidos do disco; qualquer coisa inválida devolve save vazio. */
export function parseSave(raw: string | null): SaveData {
  if (!raw) return emptySave();
  try {
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || d.v !== 1) return emptySave();
    const base = emptySave();
    return {
      ...base,
      ...d,
      settings: { ...base.settings, ...(d.settings ?? {}) },
      missions: d.missions ?? {},
      inventory: Array.isArray(d.inventory) ? d.inventory : [],
      medals: Array.isArray(d.medals) ? d.medals : [],
      skills: d.skills ?? {},
      stats: d.stats ?? {},
      visited: Array.isArray(d.visited) ? d.visited : [],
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
