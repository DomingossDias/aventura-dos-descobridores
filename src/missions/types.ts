export type EngineId = 'bridge' | 'sequence' | 'share' | 'syllables' | 'order' | 'choice' | 'classify' | 'budget' | 'world';

export interface MissionDef {
  id: string;
  region: string;
  title: string;
  blurb: string;
  engine: EngineId;
  skill: string;
  rounds: number;
  giver: string;
  intro: string[];
  outro: string;
  reward: { item: string; name: string };
  /** banco de perguntas (motores «choice» e «order») */
  bank?: 'ortografia' | 'ciencia' | 'conflitos' | 'ciclos' | 'animais' | 'cidadania';
}

export interface BridgeStep {
  ask: string;
  answer: number;
  unit: string;
  hint: string;
}
export interface BridgeRound {
  length: number; // metros a cobrir
  plank: number; // metros por prancha
  planks: number; // pranchas necessárias
  steps: BridgeStep[];
}

export type Shape = 'circle' | 'triangle' | 'square' | 'star';
export type Tile = { kind: 'shape'; shape: Shape; color: string } | { kind: 'num'; n: number };
export interface SequenceRound {
  tiles: Tile[];
  missing: number;
  options: Tile[];
  answer: number; // índice em options
  hint: string;
}

export interface ShareRound {
  items: number;
  baskets: number;
  each: number;
  remainder: number;
  hint: string;
}

/* ---------- Floresta das Palavras ---------- */
export interface SyllableRound {
  word: string;
  syllables: string[];
  clue: string;
  /** sílabas misturadas (inclui falsas, no nível mais alto) */
  chips: string[];
  hint: string;
}
export interface OrderRound {
  title: string;
  /** frases por ordem certa */
  lines: string[];
  /** frases baralhadas (nunca já na ordem certa) */
  cards: string[];
  hint: string;
}
export interface ChoiceRound {
  prompt: string;
  options: string[];
  answer: number;
  hint: string;
}

/* ---------- Vale da Ciência e Cidade das Decisões ---------- */
export interface ClassifyRound {
  id: string;
  title: string;
  prompt: string;
  groups: [string, string];
  /** itens por classificar; `group` é o índice (0/1) do grupo certo */
  items: { text: string; group: 0 | 1 }[];
  hint: string;
}
export interface BudgetItem {
  name: string;
  icon: string;
  cost: number;
  need: boolean;
}
export interface BudgetRound {
  title: string;
  budget: number;
  items: BudgetItem[];
  hint: string;
}

/* ---------- Jardim dos Descobridores: missões jogadas dentro do mundo 3D ---------- */
export type Glyph =
  | { kind: 'emoji'; text: string }
  | { kind: 'letter'; text: string }
  | { kind: 'shape'; shape: Shape; color: string }
  | { kind: 'flower'; color: string };
export interface SayLine {
  text: string;
  lang?: 'pt' | 'en';
}
export interface QuestItemSpec {
  glyph: Glyph;
  right: boolean;
  /** o que se diz em voz alta ao apanhar este objeto */
  name: SayLine;
}
export interface QuestGoal {
  /** o que procurar (mostrado grande no painel, para quem ainda não lê) */
  glyph: Glyph;
  count: number;
  /** texto curto de apoio (para quem já lê) */
  caption: string;
  say: SayLine[];
  items: QuestItemSpec[];
  wrong: SayLine;
  /** palavras ditas a cada objeto certo, por ordem (p. ex. «um», «dois»…) */
  counting?: SayLine[];
}
export interface QuestPlan {
  goals: QuestGoal[];
  finish: SayLine[];
}
