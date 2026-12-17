import { AgeGroup } from '../core/adaptive';
import { pick, randInt, Rng, shuffle } from '../core/rng';

/**
 * Arena dos Desafios: jogos de ação com níveis. Este ficheiro é lógica pura (sem DOM) para se poder testar.
 * Três modos: zumbis de números, corrida dos números e safari de recolha.
 */
export type ArenaMode = 'zumbis' | 'corrida' | 'bichos' | 'cacador';
export const MAX_LEVEL = 30;

export const MODES: { id: ArenaMode; name: string; blurb: string; icon: string }[] = [
  { id: 'zumbis', name: 'Zumbis de Números', blurb: 'Toca nos zumbis certos antes que cheguem a ti!', icon: '🧟' },
  { id: 'bichos', name: 'Caça aos Bichos', blurb: 'Dispara contra os bichos certos e derrota o Rei dos Bichos!', icon: '🎯' },
  { id: 'corrida', name: 'Corrida dos Números', blurb: 'Corre, muda de pista e desvia-te dos números!', icon: '🏃' },
  { id: 'cacador', name: 'Safari de Descobertas', blurb: 'Encontra todos os animais, planetas e formas!', icon: '📷' },
];

/* ------------------------------ cenários ------------------------------ */
export interface Theme {
  id: string;
  name: string;
  sky: [string, string];
  ground: [string, string];
  deco: string;
  night?: boolean;
}
export const THEMES: Theme[] = [
  { id: 'savana', name: 'Savana', sky: ['#ffd98a', '#ffb36b'], ground: ['#d9b25f', '#c99a45'], deco: '🌳' },
  { id: 'floresta', name: 'Floresta', sky: ['#9be7a0', '#5fcf86'], ground: ['#4f9a4a', '#3f8a3e'], deco: '🌲' },
  { id: 'praia', name: 'Praia', sky: ['#8fd8ff', '#c9f0ff'], ground: ['#f0dba0', '#e5c982'], deco: '🌴' },
  { id: 'deserto', name: 'Deserto', sky: ['#ffe7a8', '#ffc470'], ground: ['#e6c27a', '#d6af62'], deco: '🌵' },
  { id: 'cidade', name: 'Cidade', sky: ['#9ad1ff', '#d9efff'], ground: ['#8a8f99', '#7a7f89'], deco: '🏢' },
  { id: 'gelo', name: 'Montanha de Gelo', sky: ['#cfeeff', '#eaf8ff'], ground: ['#e8f4fa', '#d3e8f2'], deco: '⛄' },
  { id: 'espaco', name: 'Espaço', sky: ['#1b1f4b', '#3a2b7a'], ground: ['#4b4f7a', '#3d4166'], deco: '🪐', night: true },
];
/** O cenário muda a cada 3 níveis. */
export const themeFor = (level: number): Theme => THEMES[Math.floor((level - 1) / 3) % THEMES.length];
export const isSpecial = (level: number) => level % 5 === 0;

/* ------------------------------ regras com números ------------------------------ */
export type NumKind = 'equal' | 'even' | 'odd' | 'gt' | 'mult' | 'sum' | 'prod' | 'prime' | 'square';
export interface NumRule {
  kind: NumKind;
  k: number;
  /** «número 5», «números pares»… (sem artigo) */
  phrase: string;
  art: 'o' | 'os' | 'as';
  /** emblema curto para mostrar grande */
  badge: string;
  test(v: number): boolean;
  make(rng: Rng, wantMatch: boolean): { label: string; value: number };
}

const PRIMES = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]);

/** Escalão de dificuldade: os mais pequenos ficam nos números fáceis, os mais velhos sobem mais depressa. */
export function tierOf(age: AgeGroup, level: number): number {
  const d = level + (age === 'A' ? 0 : age === 'B' ? 3 : age === 'C' ? 6 : 9);
  return Math.min(d, age === 'A' ? 7 : age === 'B' ? 16 : 99);
}

function sampleValue(rng: Rng, lo: number, hi: number, test: (v: number) => boolean, want: boolean): number {
  for (let i = 0; i < 300; i++) {
    const v = randInt(rng, lo, hi);
    if (test(v) === want) return v;
  }
  return want ? lo : hi;
}

function simple(kind: NumKind, k: number, phrase: string, art: NumRule['art'], badge: string, lo: number, hi: number, test: (v: number) => boolean): NumRule {
  return { kind, k, phrase, art, badge, test, make: (rng, want) => { const value = sampleValue(rng, lo, hi, test, want); return { label: String(value), value }; } };
}

function exprRule(kind: 'sum' | 'prod', target: number): NumRule {
  return {
    kind, k: target, phrase: `contas com resultado ${target}`, art: 'as', badge: `= ${target}`,
    test: (v) => v === target,
    make(rng, want) {
      const sym = kind === 'sum' ? '+' : '×';
      const op = (a: number, b: number) => (kind === 'sum' ? a + b : a * b);
      for (let i = 0; i < 300; i++) {
        const a = randInt(rng, kind === 'sum' ? 1 : 2, kind === 'sum' ? 9 : 9);
        const b = randInt(rng, kind === 'sum' ? 1 : 2, kind === 'sum' ? 9 : 9);
        if ((op(a, b) === target) === want) return { label: `${a}${sym}${b}`, value: op(a, b) };
      }
      return { label: `1${sym}1`, value: op(1, 1) };
    },
  };
}

/** Equações simples (13–17 anos): o zumbi traz «3x=18» e a regra pede x = 6. */
function solveRule(k: number): NumRule {
  return {
    kind: 'prod', k, phrase: `equações com x = ${k}`, art: 'as', badge: `x=${k}`,
    test: (v) => v === k,
    make(rng, want) {
      const a = randInt(rng, 2, 6);
      let x = k;
      if (!want) while (x === k) x = Math.max(1, k + randInt(rng, -3, 3));
      const b = rng() < 0.5 ? 0 : randInt(rng, 1, 9);
      return { label: b ? `${a}x+${b}=${a * x + b}` : `${a}x=${a * x}`, value: x };
    },
  };
}

export function numberRule(age: AgeGroup, level: number, rng: Rng): NumRule {
  const d = tierOf(age, level);
  if (age === 'D' && d >= 13 && rng() < 0.5) return solveRule(randInt(rng, 3, 12));
  if (d <= 3) { const k = randInt(rng, 1, d <= 2 ? 5 : 9); return simple('equal', k, `número ${k}`, 'o', String(k), 1, 9, (v) => v === k); }
  if (d <= 5) return rng() < 0.5 ? simple('even', 2, 'números pares', 'os', 'PAR', 1, 20, (v) => v % 2 === 0) : simple('odd', 1, 'números ímpares', 'os', 'ÍMPAR', 1, 20, (v) => v % 2 === 1);
  if (d <= 7) { const k = randInt(rng, 5, 10); return simple('gt', k, `números maiores que ${k}`, 'os', `> ${k}`, 1, 20, (v) => v > k); }
  if (d <= 9) { const k = pick(rng, [5, 10]); return simple('mult', k, `múltiplos de ${k}`, 'os', `×${k}`, 1, 50, (v) => v % k === 0); }
  if (d <= 12) return exprRule('sum', randInt(rng, 6, 14));
  if (d <= 16) { const k = pick(rng, [3, 4]); return simple('mult', k, `múltiplos de ${k}`, 'os', `×${k}`, 1, 60, (v) => v % k === 0); }
  if (d <= 20) return exprRule('prod', pick(rng, [12, 16, 18, 24, 36]));
  return rng() < 0.5
    ? simple('prime', 0, 'números primos', 'os', 'PRIMO', 1, 50, (v) => PRIMES.has(v))
    : simple('square', 0, 'quadrados perfeitos', 'os', 'n²', 1, 50, (v) => [1, 4, 9, 16, 25, 36, 49].includes(v));
}

/* ------------------------------ categorias do safari ------------------------------ */
export type GlyphSpec =
  | { k: 'emoji'; t: string }
  | { k: 'text'; t: string }
  | { k: 'planet'; color: string; ring?: boolean; name: string }
  | { k: 'shape'; shape: 'circle' | 'triangle' | 'square' | 'star'; color: string };

export interface Category {
  id: string;
  /** «animais selvagens» (sem artigo) */
  phrase: string;
  art: 'o' | 'os' | 'as';
  badge: GlyphSpec;
  targets: GlyphSpec[];
  others: GlyphSpec[];
}
const E = (t: string): GlyphSpec => ({ k: 'emoji', t });
const SHAPE_COLORS = ['#ef476f', '#3a86ff', '#2ec4b6', '#ffbf1f', '#7b5cff'];
const SHAPES: ('circle' | 'triangle' | 'square' | 'star')[] = ['circle', 'triangle', 'square', 'star'];
const SHAPE_PT: Record<string, string> = { circle: 'círculos', triangle: 'triângulos', square: 'quadrados', star: 'estrelas' };
const PLANETS: GlyphSpec[] = [
  { k: 'planet', color: '#b5b5b5', name: 'Mercúrio' }, { k: 'planet', color: '#e8b86a', name: 'Vénus' },
  { k: 'planet', color: '#3a86ff', name: 'Terra' }, { k: 'planet', color: '#ef6a45', name: 'Marte' },
  { k: 'planet', color: '#e0a060', name: 'Júpiter' }, { k: 'planet', color: '#e8d08a', ring: true, name: 'Saturno' },
  { k: 'planet', color: '#7fe0e0', name: 'Úrano' }, { k: 'planet', color: '#4a62e0', name: 'Neptuno' },
];

export function categoryFor(age: AgeGroup, level: number, rng: Rng): Category {
  const order = age === 'A' ? ['selvagens', 'formas', 'quinta', 'planetas'] : ['selvagens', 'planetas', 'formas', 'vogais', 'quinta'];
  const id = order[(level - 1) % order.length];
  switch (id) {
    case 'selvagens':
      return { id, phrase: 'animais selvagens', art: 'os', badge: E('🦁'), targets: ['🦁', '🐘', '🦒', '🦓', '🐆', '🦏', '🦍', '🐊', '🦛'].map(E), others: ['🐄', '🐖', '🐔', '🐑', '🐴', '🐕', '🐈', '🐇'].map(E) };
    case 'quinta':
      return { id, phrase: 'animais da quinta', art: 'os', badge: E('🐄'), targets: ['🐄', '🐖', '🐔', '🐑', '🐴', '🐐'].map(E), others: ['🦁', '🐘', '🦒', '🦓', '🐆', '🦏', '🦍', '🐊'].map(E) };
    case 'planetas':
      return { id, phrase: 'planetas', art: 'os', badge: { k: 'planet', color: '#e8d08a', ring: true, name: '' }, targets: PLANETS, others: ['☀️', '🌙', '☄️', '🚀', '⭐', '🛸'].map(E) };
    case 'vogais':
      return { id, phrase: 'vogais', art: 'as', badge: { k: 'text', t: 'A E I O U' }, targets: ['A', 'E', 'I', 'O', 'U'].map((t) => ({ k: 'text', t })), others: ['B', 'C', 'D', 'F', 'G', 'L', 'M', 'N', 'P', 'R', 'S', 'T'].map((t) => ({ k: 'text', t })) };
    default: {
      const shape = pick(rng, SHAPES);
      const others = SHAPES.filter((s) => s !== shape);
      const mk = (s: (typeof SHAPES)[number]): GlyphSpec => ({ k: 'shape', shape: s, color: pick(rng, SHAPE_COLORS) });
      return {
        id: 'formas', phrase: SHAPE_PT[shape], art: 'os', badge: { k: 'shape', shape, color: '#ffbf1f' },
        targets: Array.from({ length: 6 }, () => mk(shape)), others: Array.from({ length: 8 }, () => mk(pick(rng, others))),
      };
    }
  }
}

/* ------------------------------ especificação de um nível ------------------------------ */
export interface LevelSpec {
  mode: ArenaMode;
  level: number;
  age: AgeGroup;
  theme: Theme;
  special: boolean;
  lives: number;
  /** quantos acertos para vencer o nível */
  goal: number;
  /** velocidade de base (unidades lógicas por segundo) */
  speed: number;
  /** segundos entre aparições (zumbis) */
  spawnEvery: number;
  rows: number;
  polarity: 'avoid' | 'collect';
  numRule?: NumRule;
  category?: Category;
  /** número de distrações (safari) */
  distractors: number;
  title: string;
  /** a instrução, dita e escrita */
  instruction: string;
  /** chefe final (caça aos bichos, níveis especiais) */
  boss?: { hp: number; emoji: string; name: string };
  /** escudo que aguenta o primeiro erro (recompensa de patente) */
  shield: boolean;
  /** (caça aos bichos) os bichos trazem números, ou são animais/objetos de uma categoria */
  bugKind?: 'numbers' | 'category';
}

export interface Perks { lives: number; shield: boolean }

const youngFactor = (age: AgeGroup) => (age === 'A' ? 0.7 : 1);

export function buildLevel(mode: ArenaMode, level: number, age: AgeGroup, rng: Rng, perks: Perks = { lives: 0, shield: false }): LevelSpec {
  const theme = themeFor(level);
  const special = isSpecial(level);
  const bonus = special ? 1.5 : 1;
  const lives = (age === 'A' ? 5 : level >= 15 ? 3 : 4) + perks.lives;
  const yf = youngFactor(age);
  const base = { mode, level, age, theme, special, lives, polarity: 'collect' as const, distractors: 0, shield: perks.shield };
  const title = `Nível ${level}${special ? ' · Desafio especial' : ''}`;

  if (mode === 'zumbis') {
    const numRule = numberRule(age, level, rng);
    const goal = Math.round((age === 'A' ? 4 + Math.ceil(level / 2) : 7 + level) * bonus);
    return {
      ...base, title, numRule, goal, speed: (36 + level * 3.5) * yf, spawnEvery: Math.max(0.75, 2.3 - level * 0.05) / yf,
      rows: age === 'A' ? 3 : 4, instruction: `Toca só nos zumbis com ${numRule.phrase}!`,
    };
  }
  if (mode === 'corrida') {
    const numRule = numberRule(age, level + 1, rng);
    const polarity = age === 'A' && level <= 4 ? 'avoid' : level % 3 === 0 ? 'collect' : 'avoid';
    const goal = Math.round((age === 'A' ? 6 + level : 10 + level) * bonus);
    return {
      ...base, title, numRule, polarity, goal, speed: (130 + level * 8) * yf, spawnEvery: 1, rows: 3,
      instruction: polarity === 'avoid' ? `Corre e evita ${numRule.art} ${numRule.phrase}!` : `Corre e apanha só ${numRule.art} ${numRule.phrase}!`,
    };
  }
  if (mode === 'bichos') {
    const byNumbers = level % 2 === 1;
    const numRule = byNumbers ? numberRule(age, level + 1, rng) : undefined;
    const category = byNumbers ? undefined : categoryFor(age, level, rng);
    const goal = Math.round((age === 'A' ? 4 + Math.ceil(level / 2) : 6 + level) * (special ? 1.2 : 1));
    const instruction = numRule ? `Elimina só os bichos com ${numRule.phrase}!` : category!.id === 'selvagens' || category!.id === 'quinta' ? `Adormece com dardos só os ${category!.phrase}!` : `Acerta só ${category!.art} ${category!.phrase}!`;
    return {
      ...base, title, numRule, category, bugKind: byNumbers ? 'numbers' : 'category', goal, speed: (42 + level * 3) * yf, spawnEvery: Math.max(0.8, 2.1 - level * 0.04) / yf, rows: 0, instruction,
      boss: special ? { hp: 3 + Math.floor(level / 5), emoji: BOSS_EMOJI[theme.id] ?? '👾', name: 'Rei dos Bichos' } : undefined,
    };
  }
  const category = categoryFor(age, level, rng);
  const goal = Math.min(8, (age === 'A' ? 3 + Math.floor(level / 3) : 4 + Math.floor(level / 2)) + (special ? 1 : 0));
  return {
    ...base, title, category, goal, speed: (26 + level * 3) * yf, spawnEvery: 0, rows: 0,
    distractors: (age === 'A' ? 2 : 3) + Math.floor(level / 2),
    instruction: `Descobre todos ${category.art === 'as' ? 'as' : 'os'} ${category.phrase}!`.replace('todos as', 'todas as'),
  };
}

/** Escolhe, para o safari, os objetos do nível: `goal` alvos certos + distrações, misturados. */
export function safariItems(spec: LevelSpec, rng: Rng): { glyph: GlyphSpec; target: boolean }[] {
  const c = spec.category!;
  const take = (pool: GlyphSpec[], n: number) => {
    const s = shuffle(rng, pool);
    return Array.from({ length: n }, (_, i) => s[i % s.length]);
  };
  return shuffle(rng, [
    ...take(c.targets, spec.goal).map((glyph) => ({ glyph, target: true })),
    ...take(c.others, spec.distractors).map((glyph) => ({ glyph, target: false })),
  ]);
}

export const starsForLives = (lost: number) => (lost === 0 ? 3 : lost === 1 ? 2 : 1);
/** O nível n só abre depois de vencer o n-1. */
export const unlockedLevel = (best: number) => Math.min(MAX_LEVEL, best + 1);

const BOSS_EMOJI: Record<string, string> = { savana: '🦂', floresta: '🕷️', praia: '🦀', deserto: '🐍', cidade: '🤖', gelo: '🦣', espaco: '👾' };
export const PEST_EMOJI = ['🐛', '🦟', '🕷️', '🪲', '🐜', '🦂', '🐝', '🐌'];

/* ------------------------------ perguntas do chefe ------------------------------ */
export interface Question { text: string; options: string[]; answer: number }
function withOptions(rng: Rng, text: string, answer: number, near: number[]): Question {
  const wrong = [...new Set(near.filter((n) => n !== answer && n >= 0))].slice(0, 2);
  for (let k = 1; wrong.length < 2; k++) if (answer + k !== answer && !wrong.includes(answer + k)) wrong.push(answer + k);
  const opts = shuffle(rng, [answer, ...wrong]);
  return { text, options: opts.map(String), answer: opts.indexOf(answer) };
}
export function questionFor(age: AgeGroup, level: number, rng: Rng): Question {
  if (age === 'A') {
    const n = randInt(rng, 1, Math.min(9, 4 + Math.floor(level / 3)));
    return withOptions(rng, `${'⭐'.repeat(n)}  =  ?`, n, [n - 1, n + 1, n + 2]);
  }
  if (age === 'B') {
    const a = randInt(rng, 2, 8 + Math.floor(level / 2));
    const b = randInt(rng, 1, 8 + Math.floor(level / 2));
    if (rng() < 0.5) return withOptions(rng, `${a} + ${b} = ?`, a + b, [a + b - 1, a + b + 1, a + b + 10]);
    const hi = Math.max(a, b), lo = Math.min(a, b);
    return withOptions(rng, `${hi} − ${lo} = ?`, hi - lo, [hi - lo - 1, hi - lo + 1, hi - lo + 2]);
  }
  if (age === 'C') {
    const a = randInt(rng, 2, 9), b = randInt(rng, 2, 9 + Math.floor(level / 5));
    if (rng() < 0.7) return withOptions(rng, `${a} × ${b} = ?`, a * b, [a * b - a, a * b + b, a * b + 1]);
    return withOptions(rng, `${a * b} ÷ ${a} = ?`, b, [b - 1, b + 1, b + 2]);
  }
  const kind = randInt(rng, 0, 3);
  if (kind === 0) { const a = randInt(rng, 2, 6), x = randInt(rng, 2, 12), b = randInt(rng, 1, 9); return withOptions(rng, `${a}x + ${b} = ${a * x + b}   →   x = ?`, x, [x - 1, x + 1, x + 2]); }
  if (kind === 1) { const p = pick(rng, [10, 20, 25, 50]), n = pick(rng, [40, 80, 120, 200]); const r = (p * n) / 100; return withOptions(rng, `${p}% de ${n} = ?`, r, [r + 5, r - 5, r * 2]); }
  if (kind === 2) { const n = randInt(rng, 6, 15); return withOptions(rng, `${n}² = ?`, n * n, [n * n - n, n * n + n, n * 2]); }
  const a = randInt(rng, 3, 9), b = randInt(rng, 2, 6); return withOptions(rng, `${a}² − ${b}² = ?`, a * a - b * b, [a * a - b, a * a + b * b, (a - b) * (a - b)]);
}

/* ------------------------------ evolução do herói ------------------------------ */
export const RANKS = [
  { name: 'Aprendiz', xp: 0, emoji: '🌱' }, { name: 'Explorador', xp: 25, emoji: '🧭' }, { name: 'Caçador', xp: 70, emoji: '🏹' },
  { name: 'Guerreiro', xp: 140, emoji: '⚔️' }, { name: 'Campeão', xp: 240, emoji: '🏅' }, { name: 'Herói', xp: 380, emoji: '🦸' },
  { name: 'Lenda', xp: 560, emoji: '👑' }, { name: 'Mestre dos Descobridores', xp: 800, emoji: '🌟' },
];
export const rankOf = (xp: number) => RANKS.reduce((r, k, i) => (xp >= k.xp ? i : r), 0);
export const perksFor = (rank: number): Perks => ({ lives: (rank >= 2 ? 1 : 0) + (rank >= 4 ? 1 : 0), shield: rank >= 5 });
export const PERK_TEXT: Record<number, string> = { 2: '+1 vida em todos os jogos', 4: 'mais +1 vida', 5: 'escudo que aguenta o primeiro erro' };
/** XP ganho ao vencer um nível: um pouco sempre, mais por cada estrela nova e pelo primeiro triunfo. */
export const xpForWin = (level: number, newStars: number, first: boolean) => 5 + 10 * newStars + (first ? 5 * level : 0);
