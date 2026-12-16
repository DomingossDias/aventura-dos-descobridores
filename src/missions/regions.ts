import { store } from '../core/store';
import { NUMEROS_MISSIONS, REGION_MEDAL as NUMEROS_MEDAL } from './content/numeros';
import { PALAVRAS_MEDAL, PALAVRAS_MISSIONS } from './content/palavras';
import { MissionDef } from './types';

export type RegionId = 'numeros' | 'palavras' | 'ciencia' | 'decisoes';
export type SceneKey = 'Numeros' | 'Palavras';

export interface RegionDef {
  id: RegionId;
  name: string;
  scene: SceneKey;
  missions: MissionDef[];
  medal: { id: string; name: string };
  /** competências avaliadas (id → nome para os pais) */
  skills: Record<string, string>;
  /** a região está aberta? Se não, `hint` explica à criança o que falta. */
  unlock(): { open: boolean; hint: string };
}

const doneIn = (ms: MissionDef[]) => ms.filter((m) => store.isDone(m.id)).length;

export const REGIONS: RegionDef[] = [
  {
    id: 'numeros',
    name: 'Reino dos Números',
    scene: 'Numeros',
    missions: NUMEROS_MISSIONS,
    medal: NUMEROS_MEDAL,
    skills: {
      'numeros.multiplicacao': 'Multiplicação e divisão (A Ponte)',
      'numeros.padroes': 'Padrões e sequências (Os Tambores)',
      'numeros.partilha': 'Partilha em partes iguais (A Colheita)',
    },
    unlock: () => ({ open: true, hint: '' }),
  },
  {
    id: 'palavras',
    name: 'Floresta das Palavras',
    scene: 'Palavras',
    missions: PALAVRAS_MISSIONS,
    medal: PALAVRAS_MEDAL,
    skills: {
      'palavras.silabas': 'Formar palavras com sílabas (As Letras Fugitivas)',
      'palavras.historia': 'Ordenar acontecimentos (A História Desarrumada)',
      'palavras.ortografia': 'Ortografia e frases (A Lupa dos Erros)',
    },
    unlock: () => {
      const need = 2;
      const n = doneIn(NUMEROS_MISSIONS);
      return n >= need
        ? { open: true, hint: '' }
        : { open: false, hint: `A Floresta das Palavras abre quando concluíres ${need} missões do Reino dos Números. Já fizeste ${n}.` };
    },
  },
];

export const regionById = (id: string) => REGIONS.find((r) => r.id === id);
export const allMissions = () => REGIONS.flatMap((r) => r.missions);
export const missionById = (id: string) => allMissions().find((m) => m.id === id);
export const regionOfMission = (m: MissionDef) => REGIONS.find((r) => r.id === m.region)!;
export const regionDone = (r: RegionDef) => r.missions.every((m) => store.isDone(m.id));
