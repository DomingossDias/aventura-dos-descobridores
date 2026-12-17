import * as THREE from 'three';
import { speak } from '../audio/audio';
import { audio } from '../audio/audio';
import { store } from '../core/store';
import { Glyph, MissionDef, QuestGoal, QuestPlan, SayLine } from '../missions/types';
import type { Emotion } from './avatar3d';
import { Land, P2 } from './land';

/* ------------------------------ desenho dos objetos ------------------------------ */

const LETTER_COLORS = ['#e63946', '#3a86ff', '#43b05c', '#7b5cff', '#ff9f1c', '#2ec4b6'];

function starPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath();
}

/** Desenha um objeto da missão (emoji, letra, forma ou flor) num cartão redondo. */
export function glyphCanvas(g: Glyph, size = 128, card = true): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const s = size / 128;
  if (card) {
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath();
    ctx.roundRect(6 * s, 6 * s, 116 * s, 116 * s, 30 * s);
    ctx.fill();
    ctx.lineWidth = 5 * s;
    ctx.strokeStyle = 'rgba(27,42,65,0.25)';
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = 64 * s;
  const cy = 66 * s;
  if (g.kind === 'emoji') {
    ctx.font = `${78 * s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
    ctx.fillText(g.text, cx, cy + 4 * s);
  } else if (g.kind === 'letter') {
    const long = g.text.length > 1;
    ctx.font = `800 ${(long ? 34 : 88) * s}px "Baloo 2","Nunito Variable",sans-serif`;
    ctx.lineWidth = 8 * s;
    ctx.strokeStyle = '#1b2a41';
    ctx.fillStyle = LETTER_COLORS[(g.text.charCodeAt(0) + g.text.length) % LETTER_COLORS.length];
    ctx.strokeText(g.text, cx, cy + 4 * s);
    ctx.fillText(g.text, cx, cy + 4 * s);
  } else if (g.kind === 'shape') {
    ctx.fillStyle = g.color;
    ctx.strokeStyle = 'rgba(27,42,65,0.55)';
    ctx.lineWidth = 5 * s;
    const r = 40 * s;
    if (g.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    } else if (g.shape === 'square') {
      ctx.beginPath();
      ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
    } else if (g.shape === 'triangle') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 1.05, cy + r * 0.8);
      ctx.lineTo(cx - r * 1.05, cy + r * 0.8);
      ctx.closePath();
    } else starPath(ctx, cx, cy + 3 * s, r * 1.1);
    ctx.fill();
    ctx.stroke();
  } else {
    // flor: 6 pétalas à volta de um miolo amarelo
    ctx.fillStyle = g.color;
    ctx.strokeStyle = 'rgba(27,42,65,0.45)';
    ctx.lineWidth = 3 * s;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 24 * s, cy + Math.sin(a) * 24 * s, 19 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(cx, cy, 15 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  return c;
}

/* ------------------------------ a missão em curso ------------------------------ */

export interface QuestHost {
  scene: THREE.Scene;
  land: Land;
  hudRoot: HTMLElement;
  /** célula onde está a personagem que deu a missão */
  npc: P2;
  /** células a evitar ao espalhar objetos (jogador, outras personagens…) */
  avoid(): P2[];
  playerEmote(e: Emotion, secs: number): void;
  playerJump(): void;
  npcEmote(e: Emotion, secs: number): void;
  npcJump(): void;
  burst(x: number, y: number, z: number, color?: number): void;
  finish(mistakes: number): void;
}

interface Item {
  spec: QuestGoal['items'][number];
  cell: P2;
  g: THREE.Group;
  sprite: THREE.Sprite;
  ph: number;
  shake: number;
  cool: number;
}

const say = (l: SayLine) => speak(l.text, l.lang ?? 'pt');

export class QuestRun {
  private goalIdx = 0;
  private got = 0;
  private goalMistakes = 0;
  private mistakes = 0;
  private items: Item[] = [];
  private state: 'collecting' | 'deliver' | 'done' = 'collecting';
  private bar: HTMLElement;
  private imgEl: HTMLImageElement;
  private dotsEl: HTMLElement;
  private capEl: HTMLElement;
  private numEl: HTMLElement;
  private fx = new THREE.Group();

  constructor(private host: QuestHost, readonly def: MissionDef, private plan: QuestPlan) {
    host.scene.add(this.fx);
    this.imgEl = document.createElement('img');
    this.imgEl.className = 'qb-glyph';
    this.imgEl.alt = '';
    this.numEl = document.createElement('div');
    this.numEl.className = 'qb-num';
    this.dotsEl = document.createElement('div');
    this.dotsEl.className = 'qb-dots';
    this.capEl = document.createElement('div');
    this.capEl.className = 'qb-cap';
    const listen = document.createElement('button');
    listen.type = 'button';
    listen.className = 'qb-listen';
    listen.setAttribute('aria-label', 'Ouvir outra vez');
    listen.textContent = '🔊';
    listen.addEventListener('click', () => this.repeat());
    const mid = document.createElement('div');
    mid.className = 'qb-main';
    mid.append(this.dotsEl, this.capEl);
    this.bar = document.createElement('div');
    this.bar.className = 'quest-bar';
    this.bar.setAttribute('role', 'status');
    this.bar.append(this.imgEl, this.numEl, mid, listen);
    host.hudRoot.append(this.bar);
  }

  get goal(): QuestGoal {
    return this.plan.goals[this.goalIdx];
  }
  get ready() {
    return this.state === 'deliver';
  }

  start() {
    this.beginGoal();
  }

  private beginGoal() {
    this.got = 0;
    this.goalMistakes = 0;
    const goal = this.goal;
    this.imgEl.src = glyphCanvas(goal.glyph, 96).toDataURL();
    this.spawn(goal);
    this.paint();
    this.repeat();
  }

  /** Repete o pedido em voz alta (e continua visível no painel). */
  repeat() {
    if (this.state === 'deliver') {
      say({ text: 'Já tens tudo! Volta ao teu amigo para entregar.' });
      return;
    }
    const lines = this.goal.say;
    lines.forEach((l, i) => window.setTimeout(() => say(l), i * 2600));
  }

  private paint() {
    const g = this.goal;
    const deliver = this.state === 'deliver';
    this.bar.classList.toggle('deliver', deliver);
    this.numEl.textContent = deliver ? '✔' : `${this.got}/${g.count}`;
    this.capEl.textContent = deliver ? 'Volta ao teu amigo!' : g.caption;
    this.dotsEl.replaceChildren(
      ...Array.from({ length: g.count }, (_, i) => {
        const d = document.createElement('span');
        d.className = `qb-dot${i < this.got || deliver ? ' on' : ''}`;
        return d;
      }),
    );
  }

  private spawn(goal: QuestGoal) {
    this.clearItems();
    const L = this.host.land;
    const taken: P2[] = [...this.host.avoid(), this.host.npc];
    const r = Math.random;
    const specs = goal.items.map((s) => s).sort(() => r() - 0.5);
    for (const spec of specs) {
      let cell: P2 | null = null;
      for (let k = 0; k < 500 && !cell; k++) {
        const ang = r() * Math.PI * 2;
        const dist = 4 + r() * 11;
        const x = Math.floor(this.host.npc.x + Math.cos(ang) * dist);
        const z = Math.floor(this.host.npc.z + Math.sin(ang) * dist);
        if (x < 3 || z < 3 || x > L.w - 4 || z > L.d - 4) continue;
        if (!L.walkable(x, z)) continue;
        const top = L.top(x, z);
        if (L.vox.has(x, top, z) || Math.abs(top - L.top(this.host.npc.x, this.host.npc.z)) > 1) continue;
        if (taken.some((t) => Math.hypot(t.x - x, t.z - z) < (t === this.host.npc ? 4 : 2.6))) continue;
        cell = { x, z };
      }
      if (!cell) continue;
      taken.push(cell);
      this.items.push(this.makeItem(spec, cell));
    }
  }

  private makeItem(spec: QuestGoal['items'][number], cell: P2): Item {
    const L = this.host.land;
    const tex = new THREE.CanvasTexture(glyphCanvas(spec.glyph, 160));
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, fog: false }));
    sprite.scale.set(1.9, 1.9, 1);
    sprite.position.y = 1.6;
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    const g = new THREE.Group();
    g.add(ring, sprite);
    g.position.set(cell.x + 0.5, L.top(cell.x, cell.z), cell.z + 0.5);
    this.fx.add(g);
    return { spec, cell, g, sprite, ph: Math.random() * 6, shake: 0, cool: 0 };
  }

  private clearItems() {
    for (const it of this.items) {
      this.fx.remove(it.g);
      it.g.traverse((o) => {
        const m = o as THREE.Mesh | THREE.Sprite;
        (m as THREE.Mesh).geometry?.dispose?.();
        const mat = (m as THREE.Mesh).material as THREE.Material & { map?: THREE.Texture };
        mat?.map?.dispose?.();
        mat?.dispose?.();
      });
    }
    this.items = [];
  }

  /** Chamado em cada frame com a posição do jogador. */
  tick(t: number, dt: number, px: number, pz: number) {
    for (const it of this.items) {
      it.sprite.position.y = 1.6 + Math.sin(t * 2.4 + it.ph) * 0.18;
      it.shake = Math.max(0, it.shake - dt);
      it.cool = Math.max(0, it.cool - dt);
      it.sprite.material.rotation = it.shake > 0 ? Math.sin(t * 40) * 0.25 : 0;
      if (this.state !== 'collecting' || it.cool > 0) continue;
      if (Math.hypot(px - (it.cell.x + 0.5), pz - (it.cell.z + 0.5)) < 1.25) this.pick(it);
    }
  }

  private pick(it: Item) {
    const goal = this.goal;
    if (it.spec.right) {
      const word = goal.counting?.[this.got] ?? it.spec.name;
      this.got++;
      audio.play('ok');
      say(word);
      this.host.burst(it.g.position.x, it.g.position.y + 1.4, it.g.position.z, 0xffd23f);
      this.host.playerEmote('joy', 1.1);
      this.host.playerJump();
      this.fx.remove(it.g);
      this.items = this.items.filter((x) => x !== it);
      if (this.got >= goal.count) {
        window.setTimeout(() => this.goalDone(), 900);
        this.state = 'done'; // pausa breve: nada a apanhar enquanto se celebra
      }
      this.paint();
    } else {
      it.cool = 2.8;
      it.shake = 0.7;
      this.mistakes++;
      this.goalMistakes++;
      audio.play('soft');
      this.host.playerEmote('curious', 1.8);
      this.host.npcEmote('sad', 1.6);
      window.setTimeout(() => say(goal.wrong), 350);
      this.capEl.textContent = goal.wrong.text;
      window.setTimeout(() => this.state === 'collecting' && (this.capEl.textContent = goal.caption), 4200);
    }
  }

  private goalDone() {
    store.answer(this.def.skill, this.goalMistakes === 0);
    this.clearItems();
    if (this.goalIdx < this.plan.goals.length - 1) {
      this.goalIdx++;
      this.state = 'collecting';
      this.host.npcEmote('happy', 1.5);
      this.host.npcJump();
      this.beginGoal();
      return;
    }
    this.state = 'deliver';
    audio.play('star');
    this.host.playerEmote('celebrate', 1.6);
    this.host.npcEmote('surprise', 1.5);
    this.paint();
    say({ text: 'Já tens tudo! Volta ao teu amigo para entregar.' });
  }

  /** A criança chegou junto da personagem da missão. */
  interact() {
    if (this.state === 'deliver') {
      this.state = 'done';
      this.host.npcEmote('celebrate', 3.2);
      this.host.playerEmote('celebrate', 3.2);
      this.host.npcJump();
      const L = this.host.land;
      for (let i = 0; i < 3; i++) this.host.burst(this.host.npc.x + 0.5, L.top(this.host.npc.x, this.host.npc.z) + 2.4, this.host.npc.z + 0.5, [0xffd23f, 0xff7aa8, 0x7de8f2][i]);
      this.plan.finish.forEach((l, i) => window.setTimeout(() => say(l), i * 1800));
      window.setTimeout(() => this.host.finish(this.mistakes), 2600);
    } else if (this.state === 'collecting') {
      this.host.npcEmote('happy', 1.4);
      this.repeat();
    }
  }

  dispose() {
    this.clearItems();
    this.host.scene.remove(this.fx);
    this.bar.remove();
  }
}
