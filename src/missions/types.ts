export type EngineId = 'bridge' | 'sequence' | 'share';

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
