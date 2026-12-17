import { store } from '../core/store';
import { NUMEROS_MISSIONS, REGION_MEDAL as NUMEROS_MEDAL } from './content/numeros';
import { PALAVRAS_MEDAL, PALAVRAS_MISSIONS } from './content/palavras';
import { JARDIM_MEDAL, JARDIM_MISSIONS } from './content/jardim';
import { CIENCIA_MEDAL, CIENCIA_MISSIONS } from './content/ciencia';
import { DECISOES_MEDAL, DECISOES_MISSIONS } from './content/decisoes';
import { MissionDef } from './types';

export type RegionId = 'jardim' | 'numeros' | 'palavras' | 'ciencia' | 'decisoes';
export type SceneKey = 'Jardim' | 'Numeros' | 'Palavras' | 'Ciencia' | 'Decisoes';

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
    id: 'jardim',
    name: 'Jardim dos Descobridores',
    scene: 'Jardim',
    missions: JARDIM_MISSIONS,
    medal: JARDIM_MEDAL,
    skills: {
      'jardim.contagem': 'Contar e associar número e quantidade (As Cenouras do Tito)',
      'jardim.letras': 'Reconhecer letras e sons (As Letras Perdidas)',
      'jardim.cores': 'Cores e formas (As Flores da Abelha)',
      'jardim.ingles': 'Vocabulário de inglês com imagem e voz (O Amigo Sam)',
    },
    unlock: () => ({ open: true, hint: '' }),
  },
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
  {
    id: 'ciencia',
    name: 'Vale da Ciência',
    scene: 'Ciencia',
    missions: CIENCIA_MISSIONS,
    medal: CIENCIA_MEDAL,
    skills: {
      'ciencia.natureza': 'Plantas, corpo humano e método científico (O Laboratório Verde)',
      'ciencia.animais': 'Classificar seres vivos (Os Animais do Vale)',
      'ciencia.ciclos': 'Ciclos da natureza e etapas de uma experiência (Os Ciclos da Natureza)',
    },
    unlock: () => {
      const need = 2;
      const n = doneIn(PALAVRAS_MISSIONS);
      return n >= need
        ? { open: true, hint: '' }
        : { open: false, hint: `O Vale da Ciência abre quando concluíres ${need} missões da Floresta das Palavras. Já fizeste ${n}.` };
    },
  },
  {
    id: 'decisoes',
    name: 'Cidade das Decisões',
    scene: 'Decisoes',
    missions: DECISOES_MISSIONS,
    medal: DECISOES_MEDAL,
    skills: {
      'decisoes.orcamento': 'Gerir um orçamento e dar prioridade ao essencial (O Orçamento da Aldeia)',
      'decisoes.necessidades': 'Necessidades e desejos, cidadania e cooperação (Preciso ou Quero?)',
      'decisoes.conviver': 'Resolver conflitos e tomar decisões (O Tribunal dos Amigos)',
    },
    unlock: () => {
      const need = 2;
      const n = doneIn(CIENCIA_MISSIONS);
      return n >= need
        ? { open: true, hint: '' }
        : { open: false, hint: `A Cidade das Decisões abre quando concluíres ${need} missões do Vale da Ciência. Já fizeste ${n}.` };
    },
  },
];

/** O perfil dos 4–5 anos explora o Jardim (sem leitura); as outras regiões abrem quando um adulto passar o perfil para 6+. */
const AGE_HINT = 'Esta aventura é para quando fores um pouco maior! Um adulto pode mudar a idade no escudo.';
for (const r of REGIONS) {
  if (r.id === 'jardim') continue;
  const base = r.unlock;
  r.unlock = () => (store.data.profile?.age === 'A' ? { open: false, hint: AGE_HINT } : base());
}

export const regionById = (id: string) => REGIONS.find((r) => r.id === id);
export const allMissions = () => REGIONS.flatMap((r) => r.missions);
export const missionById = (id: string) => allMissions().find((m) => m.id === id);
export const regionOfMission = (m: MissionDef) => REGIONS.find((r) => r.id === m.region)!;
export const regionDone = (r: RegionDef) => r.missions.every((m) => store.isDone(m.id));
