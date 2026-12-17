import { audio } from '../audio/audio';
import { HAIR_COLORS, OUTFITS, SKINS } from '../art/avatar';
import { AvatarConfig } from '../core/save';
import { pick, randInt, Rng } from '../core/rng';
import { GlyphSpec, LevelSpec, PEST_EMOJI, Question, questionFor, safariItems } from './levels';

/** Motor de jogo (canvas 2D) da Arena. Coordenadas lógicas 800×450, ajustadas ao ecrã. */
export const W = 800;
export const H = 450;
const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
const SHIRTS = ['#8e6bd8', '#d06b6b', '#d0a14b', '#4aa3a3', '#6b86d0'];

export interface ArenaUi {
  onProgress(n: number, goal: number): void;
  onLives(n: number, max: number): void;
  onSay(text: string, kind: 'good' | 'soft' | 'info'): void;
  onEnd(r: { won: boolean; livesLost: number }): void;
}
export interface ArenaHandle {
  destroy(): void;
  /** estado para testes e depuração; as posições vêm em pixéis do ecrã */
  state(): { mode: string; progress: number; goal: number; lives: number; over: boolean; hero: { cx: number; cy: number }; boss: null | { hp: number; options: { cx: number; cy: number; correct: boolean }[] }; ents: { cx: number; cy: number; good: boolean; hazard: boolean; id: number }[] };
}

interface Ent {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  label: string;
  /** é «certo»? (zombi a tocar / número a apanhar / objeto a descobrir) */
  good: boolean;
  /** (corrida) o que acontece ao embater: perigo ou prémio */
  hazard?: boolean;
  glyph?: GlyphSpec;
  lane: number;
  born: number;
  shirt: string;
  wave?: number;
  /** já embateu no herói */
  touched?: boolean;
  /** já passou pelo herói (conta para a vaga) */
  done?: boolean;
}
interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; text: string; size: number; color: string }

const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
};

export function mountArena(host: HTMLElement, spec: LevelSpec, rng: Rng, ui: ArenaUi, avatar: AvatarConfig, opts: { reducedMotion?: boolean; rank?: number } = {}): ArenaHandle {
  const canvas = document.createElement('canvas');
  canvas.className = 'arena-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', spec.instruction);
  host.append(canvas);
  const ctx = canvas.getContext('2d')!;

  let scale = 1;
  let offX = 0;
  let offY = 0;
  const resize = () => {
    const r = host.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    scale = Math.min(r.width / W, r.height / H);
    canvas.width = Math.max(1, Math.round(W * scale * dpr));
    canvas.height = Math.max(1, Math.round(H * scale * dpr));
    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
    offX = (r.width - W * scale) / 2;
    offY = (r.height - H * scale) / 2;
    canvas.style.left = `${offX}px`;
    canvas.style.top = `${offY}px`;
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  /* ------------------------------ estado ------------------------------ */
  let t = 0;
  let nextId = 1;
  let progress = 0;
  let lives = spec.lives;
  let over = false;
  let endAt = -1;
  let won = false;
  let shake = 0;
  let flash = 0;
  let combo = 0;
  let lastGood = 0;
  let spawnTimer = 0.6;
  let waveTimer = 0.8;
  let waveNo = 0;
  let scroll = 0;
  let invul = 0;
  let wrongCooldown = 0;
  let heroLane = 1;
  let heroY = 0;
  let shield = spec.shield;
  const rank = opts.rank ?? 0;
  const HERO_B = { x: 400, y: 360 }; // alvo dos bichos
  const shots: { x1: number; y1: number; x2: number; y2: number; life: number }[] = [];
  let boss: null | { hp: number; max: number; q: Question; qT: number; flash: number } = null;
  const BOSS_OPT = [{ x: 180, y: 300 }, { x: 400, y: 300 }, { x: 620, y: 300 }];
  const ents: Ent[] = [];
  const parts: Particle[] = [];
  const waves = new Map<number, { total: number; passed: number; hit: boolean; counted: boolean }>();

  const zRows = spec.rows === 3 ? [300, 360, 420] : [285, 335, 385, 435];
  const runLanes = [300, 360, 420];
  heroY = runLanes[1];

  ui.onProgress(0, spec.goal);
  ui.onLives(lives, spec.lives);

  if (spec.mode === 'cacador') {
    safariItems(spec, rng).forEach((it, i) => {
      const a = rng() * Math.PI * 2;
      const sp = spec.speed * (0.6 + rng() * 0.6);
      ents.push({ id: nextId++, x: 90 + ((i * 137) % 620) + rng() * 40, y: 215 + ((i * 71) % 190), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, label: '', good: it.target, glyph: it.glyph, lane: 0, born: -i * 0.12, shirt: '' });
    });
  }

  /* ------------------------------ ações ------------------------------ */
  const burst = (x: number, y: number, text: string, n: number, color = '#ffbf1f') => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rng();
      const s = 70 + rng() * 130;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.7 + rng() * 0.4, max: 1.1, text, size: 16 + rng() * 12, color });
    }
  };
  const floatText = (x: number, y: number, text: string, color: string) => parts.push({ x, y, vx: 0, vy: -50, life: 0.9, max: 0.9, text, size: 26, color });

  const win = () => {
    if (over) return;
    won = true;
    over = true;
    endAt = t + 1.3;
    audio.play('win');
    ents.length = 0;
    for (let i = 0; i < 40; i++) burst(120 + rng() * 560, 120 + rng() * 200, pick(rng, ['⭐', '✨', '🎉']), 1);
  };
  const lose = (x: number, y: number) => {
    if (over || invul > 0) return;
    if (shield) {
      shield = false;
      invul = 1;
      audio.play('pop');
      burst(x, y, '🛡️', 3);
      ui.onSay('O escudo protegeu-te! Já não tens escudo.', 'good');
      return;
    }
    lives--;
    invul = 1.3;
    shake = opts.reducedMotion ? 0 : 0.35;
    flash = 0.35;
    combo = 0;
    audio.play('soft');
    burst(x, y, '💥', 4);
    ui.onLives(lives, spec.lives);
    if (lives <= 0) {
      over = true;
      won = false;
      endAt = t + 1;
    }
  };
  const good = (x: number, y: number) => {
    progress++;
    combo = t - lastGood < 2.2 ? combo + 1 : 1;
    lastGood = t;
    audio.play(combo >= 3 ? 'star' : 'pop');
    burst(x, y, '⭐', 8);
    floatText(x, y - 30, combo >= 3 ? `x${combo}!` : '+1', combo >= 3 ? '#ff7a45' : '#ffffff');
    ui.onProgress(progress, spec.goal);
    if (progress >= spec.goal) {
      if (spec.mode === 'bichos' && spec.boss && !boss) startBoss();
      else win();
    }
  };
  const startBoss = () => {
    ents.length = 0;
    boss = { hp: spec.boss!.hp, max: spec.boss!.hp, q: questionFor(spec.age, spec.level, rng), qT: 11, flash: 0 };
    ui.onProgress(0, boss.max);
    ui.onSay(`${spec.boss!.name}! Responde certo para o atingir!`, 'info');
    audio.play('star');
    shake = opts.reducedMotion ? 0 : 0.4;
  };
  const nextQuestion = () => {
    if (boss) {
      boss.q = questionFor(spec.age, spec.level, rng);
      boss.qT = 11;
    }
  };
  const bossAnswer = (i: number) => {
    if (!boss || over) return;
    const o = BOSS_OPT[i];
    if (i === boss.q.answer) {
      boss.hp--;
      boss.flash = 0.35;
      audio.play('pop');
      burst(400, 110, '💥', 6);
      burst(o.x, o.y, '⭐', 6);
      shots.push({ x1: HERO_B.x, y1: HERO_B.y, x2: 400, y2: 120, life: 0.18 });
      ui.onProgress(boss.max - boss.hp, boss.max);
      if (boss.hp <= 0) {
        burst(400, 110, '🎉', 12);
        win();
      } else nextQuestion();
    } else {
      ui.onSay('Esse não! Pensa melhor na conta.', 'soft');
      lose(o.x, o.y);
      nextQuestion();
    }
  };

  /* ------------------------------ entrada ------------------------------ */
  const toLogical = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    return { x: (e.clientX - r.left - offX) / scale, y: (e.clientY - r.top - offY) / scale };
  };
  // compara com o centro visual da pista (o corpo do herói e os números), não com os pés
  const nearestLane = (y: number) => runLanes.reduce((best, ly, i) => (Math.abs(ly - 34 - y) < Math.abs(runLanes[best] - 34 - y) ? i : best), 0);
  const onDown = (e: PointerEvent) => {
    audio.unlock();
    if (over) return;
    const p = toLogical(e);
    if (spec.mode === 'corrida') {
      heroLane = nearestLane(p.y);
      return;
    }
    if (boss) {
      BOSS_OPT.forEach((o, i) => { if (Math.hypot(p.x - o.x, p.y - o.y) < 54) bossAnswer(i); });
      return;
    }
    // zumbis: a caixa do zombi (corpo + cartaz); safari: círculo à volta do objeto. Ganha o que está mais à frente.
    let hit: Ent | null = null;
    for (const en of ents) {
      if (en.born > t) continue;
      const inside = spec.mode === 'zumbis' ? Math.abs(p.x - en.x) < 42 && p.y > en.y - 125 && p.y < en.y + 8 : Math.hypot(p.x - en.x, p.y - en.y) < (spec.mode === 'bichos' ? 50 : 44);
      if (inside && (!hit || en.y > hit.y)) hit = en;
    }
    if (!hit) return;
    if (spec.mode === 'cacador' && wrongCooldown > 0 && !hit.good) return;
    const cy = spec.mode === 'zumbis' ? hit.y - 50 : hit.y;
    if (spec.mode === 'bichos') shots.push({ x1: HERO_B.x, y1: HERO_B.y, x2: hit.x, y2: hit.y, life: 0.15 });
    if (hit.good) {
      ents.splice(ents.indexOf(hit), 1);
      good(hit.x, cy);
      if (spec.mode === 'bichos' && spec.category && (spec.category.id === 'selvagens' || spec.category.id === 'quinta')) burst(hit.x, cy, '💤', 3);
      if (spec.mode === 'cacador') flash = 0; // «clique» da câmara
    } else {
      ents.splice(ents.indexOf(hit), 1);
      wrongCooldown = 0.7;
      burst(hit.x, cy, '💨', 4);
      ui.onSay(spec.mode === 'zumbis' ? 'Esse é um zumbi amigo! Procura outro.' : spec.mode === 'bichos' ? 'Esse era amigo! Lê bem o pedido.' : 'Esse não! Olha bem para o pedido.', 'soft');
      lose(hit.x, cy);
      if (spec.mode === 'cacador' && !over) {
        const g = safariItems({ ...spec, goal: 0, distractors: 1 }, rng)[0];
        ents.push({ id: nextId++, x: 100 + rng() * 600, y: 230 + rng() * 170, vx: (rng() - 0.5) * spec.speed * 2, vy: (rng() - 0.5) * spec.speed, label: '', good: false, glyph: g.glyph, lane: 0, born: t, shirt: '' });
      }
    }
  };
  const onMove = (e: PointerEvent) => {
    if (spec.mode === 'corrida' && e.buttons) heroLane = nearestLane(toLogical(e).y);
  };
  const onKey = (e: KeyboardEvent) => {
    if (spec.mode !== 'corrida') return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') heroLane = Math.max(0, heroLane - 1);
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') heroLane = Math.min(2, heroLane + 1);
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('keydown', onKey);

  /* ------------------------------ lógica ------------------------------ */
  const spawnZombie = () => {
    const free = zRows.map((_, i) => i).filter((i) => !ents.some((e) => e.lane === i && e.x > W - 150));
    if (!free.length) return;
    const lane = pick(rng, free);
    const v = spec.numRule!.make(rng, rng() < 0.6);
    ents.push({ id: nextId++, x: W + 50, y: zRows[lane], vx: -spec.speed * (0.85 + rng() * 0.3), vy: 0, label: v.label, good: spec.numRule!.test(v.value), lane, born: t, shirt: pick(rng, SHIRTS) });
  };

  const spawnWave = () => {
    const rule = spec.numRule!;
    const avoid = spec.polarity === 'avoid';
    // «especial» = o que o jogador quer apanhar (collect) ou de que se deve desviar (avoid)
    const nSpecial = avoid ? (spec.level >= 10 && spec.age !== 'A' && rng() < 0.5 ? 2 : 1) : spec.age === 'A' && rng() < 0.4 ? 2 : 1;
    const lanes = [0, 1, 2].sort(() => rng() - 0.5);
    const id = ++waveNo;
    waves.set(id, { total: 3, passed: 0, hit: false, counted: false });
    lanes.forEach((lane, i) => {
      const matching = i < nSpecial;
      const v = rule.make(rng, matching);
      ents.push({ id: nextId++, x: W + 60, y: runLanes[lane], vx: -spec.speed, vy: 0, label: v.label, good: matching && !avoid, hazard: avoid ? matching : !matching, lane, born: t, shirt: '', wave: id });
    });
  };

  const spawnBug = () => {
    const wantGood = rng() < 0.55;
    let label = '';
    let isGood = wantGood;
    let glyph: GlyphSpec;
    if (spec.bugKind === 'numbers') {
      const v = spec.numRule!.make(rng, wantGood);
      label = v.label;
      isGood = spec.numRule!.test(v.value);
      glyph = { k: 'emoji', t: pick(rng, PEST_EMOJI) };
    } else {
      const c = spec.category!;
      glyph = pick(rng, wantGood ? c.targets : c.others);
    }
    const side = randInt(rng, 0, 2);
    const x = side === 0 ? -30 : side === 1 ? W + 30 : 80 + rng() * 640;
    const y = side === 2 ? 120 : 200 + rng() * 190;
    const d = Math.hypot(HERO_B.x - x, HERO_B.y - y) || 1;
    const sp = spec.speed * (0.85 + rng() * 0.3);
    ents.push({ id: nextId++, x, y, vx: ((HERO_B.x - x) / d) * sp, vy: ((HERO_B.y - y) / d) * sp, label, good: isGood, glyph, lane: 0, born: t, shirt: '' });
  };

  const update = (dt: number) => {
    t += dt;
    scroll += dt * (spec.mode === 'cacador' ? 8 : spec.mode === 'corrida' ? spec.speed : spec.mode === 'bichos' ? 12 : 28);
    shake = Math.max(0, shake - dt);
    flash = Math.max(0, flash - dt);
    invul = Math.max(0, invul - dt);
    wrongCooldown = Math.max(0, wrongCooldown - dt);
    for (const sh of shots) sh.life -= dt;
    for (let i = shots.length - 1; i >= 0; i--) if (shots[i].life <= 0) shots.splice(i, 1);
    for (const p of parts) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
    if (over) {
      if (t >= endAt && endAt > 0) {
        endAt = -1;
        ui.onEnd({ won, livesLost: spec.lives - lives });
      }
      return;
    }

    if (spec.mode === 'bichos') {
      if (boss) {
        boss.flash = Math.max(0, boss.flash - dt);
        boss.qT -= dt;
        if (boss.qT <= 0) {
          ui.onSay('Demoraste demais! O chefe atacou.', 'soft');
          lose(400, 300);
          nextQuestion();
        }
      } else {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnBug();
          spawnTimer = spec.spawnEvery * (0.8 + rng() * 0.4);
        }
        for (let i = ents.length - 1; i >= 0; i--) {
          const e = ents[i];
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          if (Math.hypot(e.x - HERO_B.x, e.y - HERO_B.y) < 46) {
            ents.splice(i, 1);
            burst(e.x, e.y, e.good ? '💥' : '💨', 3);
            if (e.good) {
              ui.onSay('Um bicho chegou até ti! Dispara mais depressa.', 'soft');
              lose(HERO_B.x, HERO_B.y - 30);
            }
          }
        }
      }
    } else if (spec.mode === 'zumbis') {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnZombie();
        spawnTimer = spec.spawnEvery * (0.8 + rng() * 0.4);
      }
      for (let i = ents.length - 1; i >= 0; i--) {
        const e = ents[i];
        e.x += e.vx * dt;
        if (e.x < 118) {
          ents.splice(i, 1);
          if (e.good) {
            ui.onSay('Um zumbi chegou até ti! Toca mais depressa.', 'soft');
            lose(120, e.y - 40);
          }
        }
      }
    } else if (spec.mode === 'corrida') {
      heroY += (runLanes[heroLane] - heroY) * Math.min(1, dt * 14);
      waveTimer -= dt;
      if (waveTimer <= 0) {
        spawnWave();
        waveTimer = Math.max(0.8, 280 / spec.speed);
      }
      const heroX = 120;
      for (let i = ents.length - 1; i >= 0; i--) {
        const e = ents[i];
        e.x += e.vx * dt;
        const w = waves.get(e.wave ?? 0);
        if (!e.touched && Math.abs(e.x - heroX) < 38 && e.lane === heroLane) {
          e.touched = true;
          if (e.hazard) {
            if (w) w.hit = true;
            ents.splice(i, 1);
            ui.onSay(spec.polarity === 'avoid' ? 'Ai! Esse número era para evitar.' : 'Ups! Não era esse. Apanha só o pedido.', 'soft');
            lose(heroX, heroY - 30);
            continue;
          }
          if (e.good) {
            ents.splice(i, 1);
            good(heroX + 20, heroY - 40);
            continue;
          }
        }
        if (e.x < heroX - 60 && !e.done) {
          e.done = true;
          if (w) {
            w.passed++;
            if (spec.polarity === 'avoid' && w.passed >= w.total && !w.hit && !w.counted && !over) {
              w.counted = true;
              good(heroX + 30, heroY - 50);
            }
          }
        }
        if (e.x < -80) ents.splice(i, 1);
      }
    } else {
      for (const e of ents) {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < 50 || e.x > W - 50) e.vx = -e.vx;
        if (e.y < 205 || e.y > H - 40) e.vy = -e.vy;
        e.x = Math.max(45, Math.min(W - 45, e.x));
        e.y = Math.max(200, Math.min(H - 35, e.y));
      }
    }
  };

  /* ------------------------------ desenho ------------------------------ */
  const th = spec.theme;
  const drawBackground = () => {
    const g = ctx.createLinearGradient(0, 0, 0, 250);
    g.addColorStop(0, th.sky[0]);
    g.addColorStop(1, th.sky[1]);
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, W + 40, 280);
    if (th.night) {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % W, (i * 53) % 220, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2);
    }
    ctx.font = `64px ${EMOJI_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(th.night ? '🌙' : '☀️', 690, 80);
    // camada de fundo em movimento lento
    ctx.font = `62px ${EMOJI_FONT}`;
    for (let i = -1; i < 7; i++) {
      const x = ((i * 190 - scroll * 0.4) % (7 * 190) + 7 * 190) % (7 * 190) - 100;
      ctx.fillText(th.deco, x, 252);
    }
    const gg = ctx.createLinearGradient(0, 250, 0, H);
    gg.addColorStop(0, th.ground[0]);
    gg.addColorStop(1, th.ground[1]);
    ctx.fillStyle = gg;
    ctx.fillRect(-20, 250, W + 40, H - 230);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    if (spec.mode === 'corrida') {
      for (let i = 0; i < 3; i++) for (let k = -1; k < 9; k++) {
        const x = ((k * 120 - scroll) % 1080 + 1080) % 1080 - 80;
        ctx.fillRect(x, runLanes[i] + 8, 60, 5);
      }
    } else if (spec.mode === 'zumbis') {
      zRows.forEach((y) => ctx.fillRect(0, y + 6, W, 3));
    }
  };

  const drawHero = (x: number, y: number, run: boolean, cheer: boolean) => {
    const skin = SKINS[avatar.skin] ?? SKINS[0];
    const hair = HAIR_COLORS[avatar.hairColor] ?? HAIR_COLORS[0];
    const out = OUTFITS[avatar.outfit] ?? OUTFITS[0];
    const k = run ? Math.sin(t * 16) : Math.sin(t * 3) * 0.3;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 26, 8, 0, 0, 7);
    ctx.fill();
    if (rank >= 7) {
      const g = ctx.createRadialGradient(0, -50, 10, 0, -50, 80);
      g.addColorStop(0, 'rgba(255,223,100,0.7)');
      g.addColorStop(1, 'rgba(255,223,100,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-90, -140, 180, 180);
    }
    if (rank >= 2) {
      // capa que ondula
      const sway = Math.sin(t * (run ? 9 : 2.5)) * (run ? 9 : 3);
      ctx.fillStyle = '#ef476f';
      ctx.beginPath();
      ctx.moveTo(-14, -62);
      ctx.lineTo(14, -62);
      ctx.lineTo(24 + sway, -6);
      ctx.lineTo(-24 + sway, -4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#2b3a67';
    ctx.fillRect(-11, -26, 10, 26 + k * 4);
    ctx.fillRect(2, -26, 10, 26 - k * 4);
    ctx.fillStyle = out;
    rr(ctx, -17, -64, 34, 40, 6);
    ctx.fill();
    ctx.fillStyle = skin;
    const armUp = cheer ? -18 : 0;
    ctx.fillRect(14, -60 + armUp + k * 3, 9, 26);
    ctx.fillRect(-23, -60 + armUp - k * 3, 9, 26);
    rr(ctx, -16, -96, 32, 32, 7);
    ctx.fill();
    ctx.fillStyle = hair;
    rr(ctx, -17, -100, 34, 13, 5);
    ctx.fill();
    ctx.fillStyle = '#1b2a41';
    ctx.fillRect(-8, -82, 5, 6);
    ctx.fillRect(4, -82, 5, 6);
    ctx.fillRect(-5, -72, 10, 2);
    if (rank >= 1) {
      ctx.fillStyle = '#ef476f';
      ctx.fillRect(-17, -90, 34, 5);
    }
    if (rank >= 4) {
      ctx.fillStyle = '#ffbf1f';
      ctx.fillRect(-21, -66, 10, 8);
      ctx.fillRect(11, -66, 10, 8);
      ctx.fillRect(-17, -36, 34, 5);
    }
    if (rank >= 6) {
      ctx.fillStyle = '#ffd24d';
      ctx.beginPath();
      ctx.moveTo(-16, -100);
      ctx.lineTo(-16, -116);
      ctx.lineTo(-8, -106);
      ctx.lineTo(0, -120);
      ctx.lineTo(8, -106);
      ctx.lineTo(16, -116);
      ctx.lineTo(16, -100);
      ctx.closePath();
      ctx.fill();
    }
    if (shield) {
      ctx.strokeStyle = 'rgba(120,200,255,0.9)';
      ctx.fillStyle = 'rgba(120,200,255,0.18)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -52, 62 + Math.sin(t * 4) * 2, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawZombie = (e: Ent) => {
    const age = t - e.born;
    const bob = Math.sin(t * 6 + e.id) * 2;
    const k = Math.sin(t * 7 + e.id);
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 26, 8, 0, 0, 7);
    ctx.fill();
    ctx.translate(0, bob);
    ctx.fillStyle = '#3d4f7a';
    ctx.fillRect(-11, -24, 10, 24 + k * 4);
    ctx.fillRect(2, -24, 10, 24 - k * 4);
    ctx.fillStyle = e.shirt;
    rr(ctx, -17, -54, 34, 32, 5);
    ctx.fill();
    ctx.fillStyle = '#8fd68a';
    ctx.fillRect(-46, -50, 32, 9); // braços esticados para a frente
    ctx.fillRect(-46, -38, 28, 9);
    rr(ctx, -16, -82, 32, 30, 7);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-6, -70, 6, 0, 7);
    ctx.arc(7, -70, 6, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#1b2a41';
    ctx.beginPath();
    ctx.arc(-7 + Math.sin(t * 5) * 1.5, -70, 2.6, 0, 7);
    ctx.arc(6 + Math.sin(t * 5) * 1.5, -70, 2.6, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#1b2a41';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -59);
    ctx.lineTo(-3, -56);
    ctx.lineTo(1, -59);
    ctx.lineTo(5, -56);
    ctx.lineTo(8, -59);
    ctx.stroke();
    // cartaz com o número
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.lineTo(0, -92);
    ctx.stroke();
    const sw = Math.max(64, e.label.length * 17 + 24);
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = '#1b2a41';
    ctx.lineWidth = 3;
    const pop = Math.min(1, age * 5);
    ctx.scale(pop, pop);
    rr(ctx, -sw / 2, -130, sw, 40, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1b2a41';
    ctx.font = `800 26px "Baloo 2", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(e.label, 0, -109);
    ctx.restore();
  };

  const drawGlyph = (g: GlyphSpec, x: number, y: number, size: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (g.k === 'emoji') {
      ctx.font = `${size}px ${EMOJI_FONT}`;
      ctx.fillText(g.t, 0, 2);
    } else if (g.k === 'text') {
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#1b2a41';
      ctx.lineWidth = 3;
      rr(ctx, -size / 2, -size / 2, size, size, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b2a41';
      ctx.font = `800 ${size * (g.t.length > 1 ? 0.32 : 0.62)}px "Baloo 2", system-ui, sans-serif`;
      ctx.fillText(g.t, 0, 2);
    } else if (g.k === 'planet') {
      const r = size * 0.36;
      const gr = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.2, 0, 0, r);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.25, g.color);
      gr.addColorStop(1, g.color);
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, 7);
      ctx.fill();
      if (g.ring) {
        ctx.strokeStyle = '#c9a85a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.6, r * 0.45, -0.3, 0, 7);
        ctx.stroke();
      }
      if (g.name) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = 4;
        ctx.font = `800 14px "Baloo 2", system-ui, sans-serif`;
        ctx.strokeText(g.name, 0, r + 16);
        ctx.fillText(g.name, 0, r + 16);
      }
    } else {
      const r = size * 0.4;
      ctx.fillStyle = g.color;
      ctx.strokeStyle = '#1b2a41';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (g.shape === 'circle') ctx.arc(0, 0, r, 0, 7);
      else if (g.shape === 'square') ctx.rect(-r, -r, r * 2, r * 2);
      else if (g.shape === 'triangle') { ctx.moveTo(0, -r * 1.1); ctx.lineTo(r * 1.15, r * 0.9); ctx.lineTo(-r * 1.15, r * 0.9); ctx.closePath(); }
      else for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rad = i % 2 ? r * 0.5 : r * 1.15; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawBoss = () => {
    const b = boss!;
    const bob = Math.sin(t * 3) * 6;
    // barra de vida
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    rr(ctx, 250, 12, 300, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#ef476f';
    rr(ctx, 252, 14, Math.max(0, (296 * b.hp) / b.max), 12, 6);
    ctx.fill();
    ctx.font = `${(b.flash > 0 ? 130 : 112) + Math.sin(t * 8) * 2}px ${EMOJI_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = b.flash > 0 && Math.floor(t * 20) % 2 === 0 ? 0.5 : 1;
    ctx.fillText(spec.boss!.emoji, 400, 100 + bob);
    ctx.globalAlpha = 1;
    // pergunta
    ctx.font = `800 30px "Baloo 2", system-ui, sans-serif`;
    const tw = Math.max(260, ctx.measureText(b.q.text).width + 50);
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = '#1b2a41';
    ctx.lineWidth = 4;
    rr(ctx, 400 - tw / 2, 176, tw, 54, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1b2a41';
    ctx.fillText(b.q.text, 400, 204);
    // tempo para responder
    ctx.fillStyle = b.qT < 3.5 ? '#ef476f' : '#ffbf1f';
    ctx.fillRect(400 - tw / 2, 236, (tw * Math.max(0, b.qT)) / 11, 5);
    BOSS_OPT.forEach((o, i) => {
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#1b2a41';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(o.x, o.y + Math.sin(t * 4 + i) * 3, 46, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b2a41';
      ctx.font = `800 ${b.q.options[i].length > 3 ? 28 : 36}px "Baloo 2", system-ui, sans-serif`;
      ctx.fillText(b.q.options[i], o.x, o.y + 2 + Math.sin(t * 4 + i) * 3);
    });
  };

  const draw = () => {
    ctx.save();
    if (shake > 0) ctx.translate((rng() - 0.5) * 10 * shake * 3, (rng() - 0.5) * 8 * shake * 3);
    drawBackground();
    if (spec.mode === 'bichos') {
      if (boss) drawBoss();
      else {
        const sorted = [...ents].sort((a, b) => a.y - b.y);
        for (const e of sorted) {
          const bob = Math.sin(t * 7 + e.id) * 3;
          const grow = Math.min(1, (t - e.born) * 5 + 0.4);
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.beginPath();
          ctx.ellipse(e.x, e.y + 32, 24, 7, 0, 0, 7);
          ctx.fill();
          drawGlyph(e.glyph!, e.x, e.y + bob, 60 * grow);
          if (e.label) {
            ctx.font = `800 22px "Baloo 2", system-ui, sans-serif`;
            const w = Math.max(48, ctx.measureText(e.label).width + 20);
            ctx.fillStyle = '#fffaf0';
            ctx.strokeStyle = '#1b2a41';
            ctx.lineWidth = 3;
            rr(ctx, e.x - w / 2, e.y + 22 + bob, w, 30, 9);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#1b2a41';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(e.label, e.x, e.y + 38 + bob);
          }
        }
      }
      for (const sh of shots) {
        ctx.strokeStyle = `rgba(255,241,118,${Math.min(1, sh.life * 8)})`;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sh.x1, sh.y1);
        ctx.lineTo(sh.x2, sh.y2);
        ctx.stroke();
      }
      drawHero(HERO_B.x, 440, false, over && won);
    } else if (spec.mode === 'zumbis') {
      drawHero(70, 380, false, over && won);
      const sorted = [...ents].sort((a, b) => a.y - b.y);
      for (const e of sorted) drawZombie(e);
    } else if (spec.mode === 'corrida') {
      const blink = invul > 0 && Math.floor(t * 12) % 2 === 0;
      for (const e of ents) {
        const cy = e.y - 34;
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + 2, 28, 8, 0, 0, 7);
        ctx.fill();
        const g = ctx.createRadialGradient(e.x - 8, cy - 10, 4, e.x, cy, 34);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(1, '#cfe3ff');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#1b2a41';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(e.x, cy, 32, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1b2a41';
        ctx.font = `800 ${e.label.length > 3 ? 22 : 30}px "Baloo 2", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.label, e.x, cy + 2);
      }
      if (!blink) drawHero(120, heroY, true, over && won);
    } else {
      // pista suave: uma tira brilhante para mostrar que o objeto está «vivo»
      const live = ents.filter((e) => e.born <= t);
      const idle = t - lastGood > 11 && !over;
      live.sort((a, b) => a.y - b.y);
      for (const e of live) {
        const grow = Math.min(1, (t - e.born) * 4);
        const bob = Math.sin(t * 3 + e.id) * 3;
        if (idle && e.good && Math.floor(t * 2) % 2 === 0) {
          ctx.strokeStyle = 'rgba(255,255,255,0.9)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(e.x, e.y + bob, 46, 0, 7);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + 36, 26 * grow, 7 * grow, 0, 0, 7);
        ctx.fill();
        drawGlyph(e.glyph!, e.x, e.y + bob, 62 * grow);
      }
    }
    for (const p of parts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max));
      ctx.font = `${p.size}px ${EMOJI_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (p.text.length <= 3 && !/^[+x]/.test(p.text)) ctx.fillText(p.text, p.x, p.y);
      else {
        ctx.font = `800 ${p.size}px "Baloo 2", system-ui, sans-serif`;
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#1b2a41';
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.globalAlpha = 1;
    }
    if (flash > 0) {
      ctx.fillStyle = `rgba(239,71,111,${flash})`;
      ctx.fillRect(-20, -20, W + 40, H + 40);
    }
    ctx.restore();
  };

  /* ------------------------------ ciclo ------------------------------ */
  let raf = 0;
  let last = performance.now();
  let dead = false;
  const loop = (now: number) => {
    if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', onKey);
      canvas.remove();
    },
    state() {
      const r = host.getBoundingClientRect();
      return {
        mode: spec.mode, progress, goal: spec.goal, lives, over,
        hero: { cx: r.left + offX + 120 * scale, cy: r.top + offY + heroY * scale },
        boss: boss ? { hp: boss.hp, options: BOSS_OPT.map((o, i) => ({ cx: r.left + offX + o.x * scale, cy: r.top + offY + o.y * scale, correct: i === boss!.q.answer })) } : null,
        ents: ents.filter((e) => e.born <= t && e.x > 20 && e.x < W - 20).map((e) => ({
          id: e.id, good: e.good, hazard: !!e.hazard,
          cx: r.left + offX + e.x * scale, cy: r.top + offY + (spec.mode === 'zumbis' ? e.y - 50 : spec.mode === 'corrida' ? e.y - 34 : e.y) * scale,
        })),
      };
    },
  };
}
