import * as THREE from 'three';
import { store } from '../core/store';
import { missionById, regionById, regionDone } from '../missions/regions';
import {
  acacia, baobab, bigTree, building, crystal, drum, fireRing, flowers, hut, Land, mushroom, P2, Rnd, rng, rock, sign, tree,
} from './land';

export interface WorldApi {
  openMission(id: string): void;
  openRegion(id: string): void;
  lockedRegion(id: string): void;
  say(text: string): void;
  /** diálogo falado de uma personagem (com voz quando ativa) */
  talk(giver: string, lines: string[]): Promise<void>;
  /** uma missão jogada no mundo terminou */
  questFinished(def: import('../missions/types').MissionDef, mistakes: number): void;
}

export type SceneKey = 'World' | 'Jardim' | 'Numeros' | 'Palavras' | 'Ciencia' | 'Decisoes';

export interface SpotDef {
  id: string;
  label: string;
  /** célula onde o avatar pára */
  x: number;
  z: number;
  locked?: boolean;
  done?: boolean;
  /** personagem que dá a missão (nome em GIVERS) e onde fica */
  npc?: string;
  npcAt?: P2;
  onEnter: () => void;
}

export interface Built {
  land: Land;
  extras: THREE.Group;
  spots: SpotDef[];
  start: P2;
  sky: number;
  camDist: number;
  tick?: (t: number, dt: number) => void;
}

const lam = (c: number, o: Partial<THREE.MeshLambertMaterialParameters> = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const bx = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

/* ------------------------------ peças animadas ------------------------------ */

/** Nevoeiro: cubos brancos translúcidos que flutuam por cima de uma zona ainda escondida. */
function fogBank(cx: number, cz: number, y: number, radius: number, r: Rnd) {
  const g = new THREE.Group();
  const mat = lam(0xffffff, { transparent: true, opacity: 0.82, emissive: 0xdde8f2, emissiveIntensity: 0.6 });
  const items: { m: THREE.Mesh; y: number; ph: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const s = 2.4 + r() * 3.2;
    const m = bx(s, s * 0.7, s, mat);
    const a = r() * Math.PI * 2;
    const rad = Math.sqrt(r()) * radius;
    m.position.set(cx + Math.cos(a) * rad, y + r() * 3, cz + Math.sin(a) * rad);
    g.add(m);
    items.push({ m, y: m.position.y, ph: r() * 6 });
  }
  return { group: g, tick: (t: number) => items.forEach((it) => (it.m.position.y = it.y + Math.sin(t * 0.7 + it.ph) * 0.35)) };
}

function bookMesh() {
  const g = new THREE.Group();
  g.add(bx(1.3, 0.22, 0.95, lam(0xe0453a)));
  const pages = bx(1.18, 0.16, 0.82, lam(0xfff6e0));
  pages.position.y = 0.04;
  pages.position.z = 0.02;
  g.add(pages);
  const spine = bx(0.14, 0.26, 0.95, lam(0xb8332a));
  spine.position.x = -0.62;
  g.add(spine);
  return g;
}

function lupaMesh() {
  const g = new THREE.Group();
  const rim = lam(0xffc93c, { emissive: 0x6a4a00 });
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const c = bx(0.38, 0.38, 0.26, rim);
    c.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0);
    g.add(c);
  }
  const glass = bx(2.3, 2.3, 0.08, lam(0xcdeeff, { transparent: true, opacity: 0.4 }));
  g.add(glass);
  const handle = bx(0.4, 1.7, 0.3, lam(0x7a5230));
  handle.position.set(-1.35, -1.9, 0);
  handle.rotation.z = -0.7;
  g.add(handle);
  return g;
}

function flame(): { group: THREE.Group; tick: (t: number) => void } {
  const g = new THREE.Group();
  const parts: THREE.Mesh[] = [];
  const cols = [0xff6a1f, 0xff9d2e, 0xffd23f];
  [[0.9, 0], [0.7, 0.55], [0.4, 1.0]].forEach(([s, y], i) => {
    const m = bx(s, 0.8, s, new THREE.MeshBasicMaterial({ color: cols[i] }));
    m.position.y = y + 0.4;
    g.add(m);
    parts.push(m);
  });
  const light = new THREE.PointLight(0xff9d2e, 22, 14, 1.6);
  light.position.y = 1.5;
  g.add(light);
  return {
    group: g,
    tick: (t) => {
      parts.forEach((m, i) => {
        m.scale.set(1 + Math.sin(t * 9 + i * 2) * 0.12, 1 + Math.sin(t * 7 + i) * 0.25, 1 + Math.cos(t * 8 + i) * 0.12);
        m.rotation.y = t * (1 + i);
      });
      light.intensity = 20 + Math.sin(t * 11) * 4;
    },
  };
}

/** Pequenos cubos que sobem devagar (notas, pirilampos…). */
function risers(color: number, cx: number, y: number, cz: number, n: number, spread: number, height: number, r: Rnd, glow = true) {
  const g = new THREE.Group();
  const mat = glow ? new THREE.MeshBasicMaterial({ color }) : lam(color);
  const items = Array.from({ length: n }, () => {
    const m = bx(0.22, 0.22, 0.22, mat);
    g.add(m);
    return { m, ox: (r() - 0.5) * spread, oz: (r() - 0.5) * spread, ph: r() * height, sp: 0.5 + r() * 0.6 };
  });
  return {
    group: g,
    tick: (t: number) =>
      items.forEach((it) => {
        const k = (it.ph + t * it.sp) % height;
        it.m.position.set(cx + it.ox + Math.sin(t + it.ph) * 0.4, y + k, cz + it.oz);
        it.m.scale.setScalar(1 - k / height);
      }),
  };
}

function combine(ticks: (((t: number, dt: number) => void) | undefined)[]) {
  const list = ticks.filter(Boolean) as ((t: number, dt: number) => void)[];
  return (t: number, dt: number) => list.forEach((f) => f(t, dt));
}

/** Pontos de relva onde se podem espalhar flores. */
function flowerCells(L: Land, r: Rnd, n: number, ok: (x: number, z: number) => boolean): P2[] {
  const out: P2[] = [];
  for (let k = 0; k < n * 6 && out.length < n; k++) {
    const x = 2 + Math.floor(r() * (L.w - 4));
    const z = 2 + Math.floor(r() * (L.d - 4));
    if (L.walkable(x, z) && L.top(x, z) >= 4 && ok(x, z)) out.push({ x, z });
  }
  return out;
}

const farFrom = (pts: P2[], x: number, z: number, d: number) => pts.every((p) => (p.x - x) ** 2 + (p.z - z) ** 2 > d * d);

/* ------------------------------ REINO DOS NÚMEROS ------------------------------ */

export const NUMEROS_BRIDGE_Z = 30;
export const riverCx = (z: number) => 36 + Math.round(Math.sin(z / 5.5) * 2);

export function buildNumeros(api: WorldApi): Built {
  const W = 64;
  const D = 48;
  const r = rng(11);
  const L = new Land(W, D);
  for (let z = 0; z < D; z++)
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x - riverCx(z));
      if (dx <= 2) L.setWater(x, z);
      else if (dx === 3) L.ground(x, z, 3, 'sand');
      else L.ground(x, z, 4, 'savanna');
    }

  const bz = NUMEROS_BRIDGE_Z;
  const spotPonte = { x: riverCx(bz) - 7, z: bz };
  const spotTambores = { x: 20, z: 22 };
  const spotMercado = { x: 14, z: 12 };
  const start = { x: 12, z: 34 };
  const spots = [spotPonte, spotTambores, spotMercado, start];

  L.trail(start, spotPonte, 'path', 2);
  L.trail(spotTambores, spotPonte, 'path', 2);
  L.trail(spotMercado, spotTambores, 'path', 2);
  L.disc(spotPonte.x, spotPonte.z, 3, 'dirt');
  L.disc(spotTambores.x, spotTambores.z, 4, 'dirt');
  L.disc(spotMercado.x, spotMercado.z, 3, 'dirt');

  // ponte construída (missão A Ponte)
  const bridgeDone = store.isDone('numeros-ponte');
  if (bridgeDone) {
    const c = riverCx(bz);
    for (let z = bz - 2; z <= bz + 2; z++)
      for (let x = c - 3; x <= c + 3; x++) {
        L.vox.set(x, 3, z, (x + z) % 2 ? 0xb07a43 : 0xc28a52);
        L.isWater[L.i(x, z)] = 0;
        L.water.del(x, 2, z);
        L.H[L.i(x, z)] = 4;
        if (z === bz - 2 || z === bz + 2) {
          L.vox.set(x, 4, z, 0x7a5230);
          L.block(x, z);
        }
      }
    for (const px of [c - 3, c + 3]) for (const pz of [bz - 2, bz + 2]) { L.vox.set(px, 5, pz, 0x5a3a18); L.vox.set(px, 6, pz, 0xffc93c); }
  }

  // aldeia
  hut(L, 11, 17);
  hut(L, 27, 18, 0xe3a66a, 0xc9a24a);
  hut(L, 10, 26, 0xd98a52);
  // tambores de madeira à volta do lugar da missão
  for (const [dx, dz] of [[-3, 3], [3, 3], [-4, -2]]) drum(L, spotTambores.x + dx, spotTambores.z + dz);
  // palco do tambor dourado
  const stage = { x: spotTambores.x, z: spotTambores.z - 6 };
  for (let z = stage.z - 2; z <= stage.z + 2; z++) for (let x = stage.x - 2; x <= stage.x + 2; x++) L.vox.set(x, L.top(x, z), z, (x + z) % 2 ? 0x9aa0a8 : 0x8b9199);
  L.blockRect(stage.x - 2, stage.z - 2, stage.x + 2, stage.z + 2);
  const tickers: ((t: number, dt: number) => void)[] = [];
  const extras = new THREE.Group();
  if (store.isDone('numeros-tambores')) {
    // sobe 1 bloco (o palco)
    const gold = new THREE.Group();
    const y = 5;
    const mk = (w: number, h: number, d: number, c: number, py: number) => {
      const m = bx(w, h, d, new THREE.MeshLambertMaterial({ color: c, emissive: 0x6a4a00, emissiveIntensity: 0.55 }));
      m.position.set(0, py, 0);
      gold.add(m);
    };
    mk(3, 1, 3, 0xffc93c, 0.5);
    mk(3, 1, 3, 0xffd966, 1.5);
    mk(2.6, 0.5, 2.6, 0xfff0a8, 2.25);
    gold.position.set(stage.x + 0.5, y, stage.z + 0.5);
    extras.add(gold);
    const notes = risers(0xffd23f, stage.x + 0.5, 8, stage.z + 0.5, 12, 4, 6, r);
    extras.add(notes.group);
    tickers.push(notes.tick, (t) => (gold.rotation.y = Math.sin(t) * 0.15));
  }
  // pomar (missão A Colheita)
  for (const [x, z] of [[8, 8], [20, 8], [7, 15], [19, 16]]) tree(L, x, z, r, { h: 4, leaves: [0x4a9a3a, 0x5aa844], fruit: 0xff9f1c });
  if (store.isDone('numeros-mercado')) {
    const bx0 = spotMercado.x + 4;
    const bz0 = spotMercado.z + 2;
    const y = L.top(bx0, bz0);
    for (let dz = 0; dz < 3; dz++) for (let dx = 0; dx < 3; dx++) {
      L.vox.set(bx0 + dx, y, bz0 + dz, (dx + dz) % 2 ? 0xc89b5a : 0xb88a4a);
      if (dx === 1 && dz === 1) L.vox.set(bx0 + dx, y + 1, bz0 + dz, 0xff9f1c);
      else L.vox.set(bx0 + dx, y + 1, bz0 + dz, (dx + dz) % 3 ? 0xffb02e : 0xff8a1f);
    }
    L.vox.set(bx0 + 1, y + 2, bz0 + 1, 0xffd23f);
    L.blockRect(bx0, bz0, bx0 + 2, bz0 + 2);
  }

  // savana do outro lado do rio
  baobab(L, 47, 14, r);
  baobab(L, 54, 36, r);
  for (let k = 0; k < 26; k++) {
    const x = 3 + Math.floor(r() * (W - 6));
    const z = 3 + Math.floor(r() * (D - 6));
    if (!L.walkable(x, z) || L.top(x, z) !== 4) continue;
    if (!farFrom([...spots, stage, { x: 47, z: 14 }, { x: 54, z: 36 }], x, z, 6)) continue;
    if (L.blocked[L.i(x, z)] || [11, 27, 10].some((hx) => Math.abs(x - hx) < 5 && Math.abs(z - 20) < 10)) continue;
    if (Math.abs(x - riverCx(z)) < 5) continue;
    if (r() > 0.35) acacia(L, x, z, r);
    else rock(L, x, z, r);
  }
  L.blockEdges();
  const fl = flowers(L, flowerCells(L, r, 130, (x, z) => L.top(x, z) === 4 && Math.abs(x - riverCx(z)) > 4), [0xffe14d, 0xff7aa8, 0xffffff, 0xff9d3d], r);
  extras.add(fl);

  const mission = (id: string, label: string, p: P2): SpotDef => ({
    id, label, x: p.x, z: p.z, done: store.isDone(id), npc: missionById(id)?.giver, npcAt: { x: p.x + 2, z: p.z - 2 }, onEnter: () => api.openMission(id),
  });
  return {
    land: L, extras, start, sky: 0x9ad8ff, camDist: 25,
    spots: [mission('numeros-ponte', 'A Ponte', spotPonte), mission('numeros-tambores', 'Os Tambores', spotTambores), mission('numeros-mercado', 'A Colheita', spotMercado)],
    tick: combine(tickers),
  };
}

/* ------------------------------ FLORESTA DAS PALAVRAS ------------------------------ */

export function buildPalavras(api: WorldApi): Built {
  const W = 64;
  const D = 48;
  const r = rng(23);
  const L = new Land(W, D);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) L.ground(x, z, 4, 'forest');
  const spotSilabas = { x: 18, z: 30 };
  const spotHistoria = { x: 38, z: 34 };
  const spotErros = { x: 56, z: 28 };
  const start = { x: 36, z: 36 };
  const pts = [spotSilabas, spotHistoria, spotErros, start];
  L.trail(start, spotSilabas, 'path', 2);
  L.trail(start, spotErros, 'path', 2);
  L.disc(spotSilabas.x, spotSilabas.z, 3, 'dirt');
  L.disc(spotHistoria.x, spotHistoria.z, 4, 'dirt');
  L.disc(spotErros.x, spotErros.z, 3, 'dirt');

  bigTree(L, 13, 25, r);
  const fire = { x: 41, z: 32 };
  fireRing(L, fire.x, fire.z);
  for (const [dx, dz, c] of [[-3, -3, 0xe3b36a], [0, -4, 0xd9a45a], [3, -3, 0xe3b36a]] as [number, number, number][]) sign(L, spotErros.x + dx - 1, spotErros.z + dz - 2, c);

  // floresta densa à volta, clareira no meio
  for (let k = 0; k < 260; k++) {
    const x = 2 + Math.floor(r() * (W - 4));
    const z = 2 + Math.floor(r() * (D - 4));
    if (!L.walkable(x, z) || L.blocked[L.i(x, z)]) continue;
    const dClearing = Math.hypot((x - 36) / 24, (z - 30) / 11);
    const border = Math.min(x, z, W - 1 - x, D - 1 - z) < 7;
    if (dClearing < 1 && !border && r() > 0.1) continue;
    if (!farFrom([...pts, fire, { x: 13, z: 25 }], x, z, 4.5)) continue;
    if (Math.abs(x - 13) < 5 && Math.abs(z - 25) < 5) continue;
    if (L.top(x, z) !== 4 || L.vox.has(x, 4, z)) continue;
    if (r() < 0.12) mushroom(L, x, z, r() > 0.5);
    else tree(L, x, z, r, { h: 4 + Math.floor(r() * 3), leaves: r() > 0.5 ? [0x3f9b3a, 0x48a842, 0x36893a] : [0x2f8a4a, 0x3a9a52, 0x2a7a42] });
  }
  L.blockEdges();

  const extras = new THREE.Group();
  const tickers: ((t: number, dt: number) => void)[] = [];
  extras.add(flowers(L, flowerCells(L, r, 140, () => true), [0xffffff, 0xffd23f, 0xff7aa8, 0xb8a0ff], r));
  // pirilampos: dispersos por toda a clareira
  const fireflies = Array.from({ length: 22 }, (_, i) => {
    const m = bx(0.2, 0.2, 0.2, new THREE.MeshBasicMaterial({ color: 0xfff3b0 }));
    extras.add(m);
    return { m, cx: 10 + r() * 44, cz: 12 + r() * 28, ph: i * 1.7 };
  });
  tickers.push((t) => fireflies.forEach((f) => f.m.position.set(f.cx + Math.sin(t * 0.6 + f.ph) * 2.2, 5.2 + Math.sin(t * 1.3 + f.ph) * 0.8, f.cz + Math.cos(t * 0.5 + f.ph) * 2.2)));

  if (store.isDone('palavras-silabas')) {
    const b = bookMesh();
    b.scale.setScalar(1.5);
    extras.add(b);
    tickers.push((t) => {
      b.position.set(spotSilabas.x + 0.5, 7 + Math.sin(t * 1.4) * 0.5, spotSilabas.z - 2);
      b.rotation.y = t * 0.8;
      b.rotation.z = Math.sin(t * 1.1) * 0.12;
    });
  }
  if (store.isDone('palavras-historia')) {
    const f = flame();
    f.group.position.set(fire.x + 0.5, 4.6, fire.z + 0.5);
    f.group.scale.setScalar(1.3);
    extras.add(f.group);
    tickers.push(f.tick);
    const sp = risers(0xffa63d, fire.x + 0.5, 6, fire.z + 0.5, 12, 2, 5, r);
    extras.add(sp.group);
    tickers.push(sp.tick);
  }
  if (store.isDone('palavras-erros')) {
    const l = lupaMesh();
    l.scale.setScalar(1.3);
    extras.add(l);
    tickers.push((t) => {
      l.position.set(spotErros.x + 5, 8 + Math.sin(t * 1.2) * 0.4, spotErros.z + 3);
      l.rotation.y = t * 0.7;
    });
  }

  const mission = (id: string, label: string, p: P2, npc: P2): SpotDef => ({
    id, label, x: p.x, z: p.z, done: store.isDone(id), npc: missionById(id)?.giver, npcAt: npc, onEnter: () => api.openMission(id),
  });
  return {
    land: L, extras, start, sky: 0x8bd3c8, camDist: 24,
    spots: [
      mission('palavras-silabas', 'A Árvore das Sílabas', spotSilabas, { x: spotSilabas.x + 2, z: spotSilabas.z - 3 }),
      mission('palavras-historia', 'A Fogueira', spotHistoria, { x: spotHistoria.x - 3, z: spotHistoria.z - 2 }),
      mission('palavras-erros', 'As Placas', spotErros, { x: spotErros.x + 3, z: spotErros.z + 2 }),
    ],
    tick: combine(tickers),
  };
}

/* ------------------------------ peças das novas regiões ------------------------------ */

function sproutMesh() {
  const g = new THREE.Group();
  const stem = bx(0.35, 2.4, 0.35, lam(0x4fa056));
  stem.position.y = 1.2;
  g.add(stem);
  for (const s of [-1, 1]) {
    const leaf = bx(1.6, 0.18, 0.9, lam(0x6fcf6b, { emissive: 0x1f5a2a, emissiveIntensity: 0.4 }));
    leaf.position.set(s * 0.95, 2.1 + (s > 0 ? 0.3 : 0), 0);
    leaf.rotation.z = s * 0.45;
    g.add(leaf);
  }
  const pot = bx(1.5, 0.9, 1.5, lam(0xc9783a));
  pot.position.y = 0.2;
  g.add(pot);
  return g;
}

function scopeMesh() {
  const g = new THREE.Group();
  const body = bx(0.9, 0.9, 3.4, lam(0x7b5cff, { emissive: 0x2a1a6a, emissiveIntensity: 0.4 }));
  body.rotation.x = -0.5;
  body.position.y = 2.6;
  g.add(body);
  const lens = bx(1.1, 1.1, 0.25, lam(0xcdeeff, { transparent: true, opacity: 0.7 }));
  lens.position.set(0, 3.55, -1.45);
  lens.rotation.x = -0.5;
  g.add(lens);
  for (const [dx, dz] of [[-0.8, 0.5], [0.8, 0.5], [0, -0.9]]) {
    const leg = bx(0.22, 2.4, 0.22, lam(0x3a4a63));
    leg.position.set(dx, 1.2, dz);
    g.add(leg);
  }
  return g;
}

function rainbowMesh(cx: number, y: number, cz: number, radius: number) {
  const g = new THREE.Group();
  const cols = [0xef476f, 0xff9f1c, 0xffd23f, 0x6fcf6b, 0x3a86ff, 0x7b5cff];
  cols.forEach((c, k) => {
    const rad = radius - k * 0.9;
    const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 });
    for (let a = 0; a <= 18; a++) {
      const t = (a / 18) * Math.PI;
      const cube = bx(1, 1, 1, m);
      cube.position.set(cx + Math.cos(t) * rad, y + Math.sin(t) * rad, cz);
      g.add(cube);
    }
  });
  return g;
}

function coinMesh() {
  const g = new THREE.Group();
  const mat = lam(0xffc93c, { emissive: 0x7a5200, emissiveIntensity: 0.6 });
  const rim = bx(2.2, 2.2, 0.35, mat);
  const face = bx(1.6, 1.6, 0.45, lam(0xffe27a, { emissive: 0x7a5200, emissiveIntensity: 0.5 }));
  const mark = bx(0.35, 1.0, 0.5, mat);
  g.add(rim, face, mark);
  return g;
}

function heartMesh() {
  const g = new THREE.Group();
  const m = lam(0xef476f, { emissive: 0x7a1030, emissiveIntensity: 0.5 });
  const rows = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  rows.forEach((row, ry) => [...row].forEach((ch, rx) => {
    if (ch !== 'X') return;
    const c = bx(0.45, 0.45, 0.6, m);
    c.position.set((rx - 3) * 0.45, (rows.length - ry) * 0.45, 0);
    g.add(c);
  }));
  return g;
}

function piggyMesh() {
  const g = new THREE.Group();
  const pink = lam(0xff8fab, { emissive: 0x6a2038, emissiveIntensity: 0.3 });
  const body = bx(2.4, 1.7, 1.6, pink);
  body.position.y = 1.3;
  const head = bx(1.1, 1.1, 1.2, pink);
  head.position.set(1.5, 1.5, 0);
  const snout = bx(0.4, 0.55, 0.7, lam(0xff5c85));
  snout.position.set(2.2, 1.4, 0);
  g.add(body, head, snout);
  for (const [dx, dz] of [[-0.8, -0.55], [0.8, -0.55], [-0.8, 0.55], [0.8, 0.55]]) {
    const leg = bx(0.4, 0.6, 0.4, pink);
    leg.position.set(dx, 0.3, dz);
    g.add(leg);
  }
  return g;
}

/* ------------------------------ VALE DA CIÊNCIA ------------------------------ */

export function buildCiencia(api: WorldApi): Built {
  const W = 64;
  const D = 48;
  const r = rng(31);
  const L = new Land(W, D);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) L.ground(x, z, 4, 'science');
  const spotPlantas = { x: 16, z: 30 };
  const spotAnimais = { x: 34, z: 15 };
  const spotCiclos = { x: 52, z: 30 };
  const start = { x: 33, z: 38 };
  const pts = [spotPlantas, spotAnimais, spotCiclos, start];
  L.trail(start, spotPlantas, 'path', 2);
  L.trail(start, spotCiclos, 'path', 2);
  L.trail(start, spotAnimais, 'path', 2);
  for (const p of [spotPlantas, spotAnimais, spotCiclos]) L.disc(p.x, p.z, 3, 'dirt');

  // estufa (Laboratório Verde): paredes de vidro à volta de canteiros
  const gh = { x: 9, z: 22 };
  building(L, gh.x, gh.z, 6, 5, 4, 0xcdeeff, 0x9fd8c8, r);
  for (let k = 0; k < 5; k++) tree(L, 20 + (k % 3) * 3, 34 + Math.floor(k / 3) * 3, r, { h: 3, leaves: [0x6fcf6b, 0x4fb56a] });
  // curral (Animais): cerca de troncos
  const pen = { x: 40, z: 10 };
  for (let k = 0; k <= 8; k++) for (const [x, z] of [[pen.x + k, pen.z], [pen.x + k, pen.z + 6], [pen.x, pen.z + Math.min(k, 6)], [pen.x + 8, pen.z + Math.min(k, 6)]]) {
    if (L.walkable(x, z)) { L.vox.set(x, L.top(x, z), z, 0x7a5230); L.vox.set(x, L.top(x, z) + 1, z, 0x8a6238); L.block(x, z); }
  }
  // lago (ciclo da água)
  const lake = { x: 58, z: 38 };
  for (let z = lake.z - 4; z <= lake.z + 4; z++) for (let x = lake.x - 4; x <= lake.x + 4; x++) {
    if ((x - lake.x) ** 2 + (z - lake.z) ** 2 <= 14 && x < W - 2 && z < D - 2) L.setWater(x, z, 3);
  }

  // cristais e cogumelos pelo vale
  for (let k = 0; k < 150; k++) {
    const x = 2 + Math.floor(r() * (W - 4));
    const z = 2 + Math.floor(r() * (D - 4));
    if (!L.walkable(x, z) || L.blocked[L.i(x, z)] || L.top(x, z) !== 4 || L.vox.has(x, 4, z)) continue;
    if (!farFrom([...pts, gh, { x: gh.x + 3, z: gh.z + 2 }, lake, { x: pen.x + 4, z: pen.z + 3 }], x, z, 5)) continue;
    if (Math.abs(x - 33) < 3 && z > 14) continue;
    const q = r();
    if (q < 0.16) mushroom(L, x, z, r() > 0.8);
    else if (q < 0.5) crystal(L, x, z, 2 + Math.floor(r() * 3), r() > 0.5 ? 0x7de8f2 : 0xc9a8ff);
    else if (q < 0.72) rock(L, x, z, r);
    else tree(L, x, z, r, { h: 4, leaves: [0x6fcf6b, 0x4fb56a, 0x3f9b9a] });
  }
  L.blockEdges();

  const extras = new THREE.Group();
  const tickers: ((t: number, dt: number) => void)[] = [];
  extras.add(flowers(L, flowerCells(L, r, 130, () => true), [0xffffff, 0xc9a8ff, 0x7de8f2, 0xffd23f], r));
  const sparks = risers(0x9fe9ff, 33, 5, 24, 26, 40, 6, r);
  extras.add(sparks.group);
  tickers.push(sparks.tick);

  if (store.isDone('ciencia-plantas')) {
    const s = sproutMesh();
    s.scale.setScalar(1.6);
    extras.add(s);
    tickers.push((t) => {
      s.position.set(spotPlantas.x + 0.5, 6.4 + Math.sin(t * 1.4) * 0.4, spotPlantas.z - 2);
      s.rotation.y = t * 0.7;
    });
  }
  if (store.isDone('ciencia-animais')) {
    const sc = scopeMesh();
    sc.scale.setScalar(1.3);
    sc.position.set(spotAnimais.x + 4, L.top(spotAnimais.x + 4, spotAnimais.z + 3), spotAnimais.z + 3);
    sc.rotation.y = 0.6;
    extras.add(sc);
  }
  if (store.isDone('ciencia-ciclos')) {
    extras.add(rainbowMesh(lake.x - 6, 5, lake.z - 2, 11));
    const rain = risers(0x7ec8ff, lake.x - 6, 12, lake.z - 2, 16, 8, 8, r);
    extras.add(rain.group);
    tickers.push(rain.tick);
  }

  const mission = (id: string, label: string, p: P2, npc: P2): SpotDef => ({
    id, label, x: p.x, z: p.z, done: store.isDone(id), npc: missionById(id)?.giver, npcAt: npc, onEnter: () => api.openMission(id),
  });
  return {
    land: L, extras, start, sky: 0xb9d8ff, camDist: 24,
    spots: [
      mission('ciencia-plantas', 'A Estufa', spotPlantas, { x: spotPlantas.x + 3, z: spotPlantas.z - 2 }),
      mission('ciencia-animais', 'O Curral', spotAnimais, { x: spotAnimais.x - 3, z: spotAnimais.z + 2 }),
      mission('ciencia-ciclos', 'O Lago', spotCiclos, { x: spotCiclos.x - 3, z: spotCiclos.z - 2 }),
    ],
    tick: combine(tickers),
  };
}

/* ------------------------------ CIDADE DAS DECISÕES ------------------------------ */

export function buildDecisoes(api: WorldApi): Built {
  const W = 64;
  const D = 48;
  const r = rng(41);
  const L = new Land(W, D);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) L.ground(x, z, 4, 'city');
  const spotOrc = { x: 16, z: 30 };
  const spotNec = { x: 34, z: 15 };
  const spotConf = { x: 52, z: 30 };
  const start = { x: 33, z: 38 };
  const pts = [spotOrc, spotNec, spotConf, start];
  // avenidas de pedra e praças
  L.trail(start, spotOrc, 'stone', 2);
  L.trail(start, spotConf, 'stone', 2);
  L.trail(start, spotNec, 'stone', 2);
  for (const p of [spotOrc, spotNec, spotConf]) L.disc(p.x, p.z, 4, 'stone');

  // tribunal (conflitos): edifício com colunas
  building(L, 56, 20, 6, 5, 6, 0xf0e8d8, 0x7b5cff, r);
  // lojas à volta do mercado
  building(L, 22, 12, 5, 4, 4, 0xe8d8b8, 0xffbf1f, r);
  building(L, 28, 6, 5, 4, 5, 0xc8d4e0, 0x3a86ff, r);
  building(L, 44, 8, 5, 5, 4, 0xd8cfc4, 0xe0453a, r);
  building(L, 6, 14, 6, 5, 6, 0xd0c8d8, 0x7b5cff, r);
  // barraca do orçamento
  for (const [dx, dz, c] of [[-3, -3, 0xe0453a], [0, -4, 0xffbf1f], [3, -3, 0xe0453a]] as [number, number, number][]) sign(L, spotOrc.x + dx, spotOrc.z + dz - 1, c);
  // mais edifícios ao longo das avenidas
  building(L, 24, 21, 5, 4, 5, 0xf0d8c0, 0xef476f, r);
  building(L, 41, 22, 5, 4, 7, 0xc8d4e0, 0x2ec4b6, r);
  building(L, 5, 34, 5, 5, 4, 0xe8d8b8, 0xff9f1c, r);
  building(L, 57, 38, 6, 5, 6, 0xd8cfc4, 0x3a86ff, r);
  building(L, 25, 41, 5, 4, 5, 0xd0c8d8, 0xe0453a, r);
  // árvores nas ruas
  for (let k = 0; k < 45; k++) {
    const x = 2 + Math.floor(r() * (W - 4));
    const z = 2 + Math.floor(r() * (D - 4));
    if (!L.walkable(x, z) || L.blocked[L.i(x, z)] || L.top(x, z) !== 4 || L.vox.has(x, 4, z)) continue;
    if (!farFrom(pts, x, z, 6) || !L.walkable(x, z)) continue;
    if (L.vox.has(x, 5, z) || L.vox.has(x, 4, z)) continue;
    tree(L, x, z, r, { h: 3, leaves: [0x4a9a3a, 0x5aa844] });
  }
  L.blockEdges();

  const extras = new THREE.Group();
  const tickers: ((t: number, dt: number) => void)[] = [];
  extras.add(flowers(L, flowerCells(L, r, 110, (x, z) => L.top(x, z) === 4), [0xffe14d, 0xff7aa8, 0xffffff], r));

  if (store.isDone('decisoes-orcamento')) {
    const c = coinMesh();
    c.scale.setScalar(1.5);
    extras.add(c);
    tickers.push((t) => {
      c.position.set(spotOrc.x + 0.5, 7 + Math.sin(t * 1.5) * 0.5, spotOrc.z - 2);
      c.rotation.y = t * 1.6;
    });
  }
  if (store.isDone('decisoes-necessidades')) {
    const p = piggyMesh();
    p.scale.setScalar(1.3);
    p.position.set(spotNec.x + 4, L.top(spotNec.x + 4, spotNec.z + 3), spotNec.z + 3);
    extras.add(p);
    const coins = risers(0xffd23f, spotNec.x + 4, 5, spotNec.z + 3, 8, 2, 4, r);
    extras.add(coins.group);
    tickers.push(coins.tick);
  }
  if (store.isDone('decisoes-conflitos')) {
    const hrt = heartMesh();
    hrt.scale.setScalar(1.6);
    extras.add(hrt);
    tickers.push((t) => {
      hrt.position.set(spotConf.x + 1, 8 + Math.sin(t * 1.3) * 0.5, spotConf.z - 2);
      hrt.rotation.y = Math.sin(t * 0.8) * 0.6;
      hrt.scale.setScalar(1.6 + Math.sin(t * 4) * 0.08);
    });
  }

  const mission = (id: string, label: string, p: P2, npc: P2): SpotDef => ({
    id, label, x: p.x, z: p.z, done: store.isDone(id), npc: missionById(id)?.giver, npcAt: npc, onEnter: () => api.openMission(id),
  });
  return {
    land: L, extras, start, sky: 0xffe0a8, camDist: 24,
    spots: [
      mission('decisoes-orcamento', 'A Barraca do Orçamento', spotOrc, { x: spotOrc.x + 3, z: spotOrc.z - 2 }),
      mission('decisoes-necessidades', 'O Mercado', spotNec, { x: spotNec.x - 3, z: spotNec.z + 2 }),
      mission('decisoes-conflitos', 'O Tribunal', spotConf, { x: spotConf.x - 3, z: spotConf.z - 2 }),
    ],
    tick: combine(tickers),
  };
}

/* ------------------------------ JARDIM DOS DESCOBRIDORES ------------------------------ */

export function buildJardim(api: WorldApi): Built {
  const W = 64;
  const D = 48;
  const r = rng(53);
  const L = new Land(W, D);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) L.ground(x, z, 4, 'grass');
  const spotCenoura = { x: 14, z: 32 };
  const spotLetras = { x: 50, z: 32 };
  const spotCores = { x: 22, z: 14 };
  const spotIngles = { x: 44, z: 14 };
  const start = { x: 32, z: 26 };
  const spots = [spotCenoura, spotLetras, spotCores, spotIngles, start];
  for (const p of [spotCenoura, spotLetras, spotCores, spotIngles]) {
    L.trail(start, p, 'path', 2);
    L.disc(p.x, p.z, 3, 'dirt');
  }
  L.disc(start.x, start.z, 4, 'path');
  // lagoa pequena para os patos
  const pond = { x: 32, z: 40 };
  for (let z = pond.z - 3; z <= pond.z + 3; z++) for (let x = pond.x - 5; x <= pond.x + 5; x++) if (((x - pond.x) / 5) ** 2 + ((z - pond.z) / 3) ** 2 <= 1) L.setWater(x, z, 3);

  const done = {
    cenoura: store.isDone('jardim-cenouras'), letras: store.isDone('jardim-letras'),
    cores: store.isDone('jardim-cores'), ingles: store.isDone('jardim-ingles'),
  };
  // horta do Tito: canteiros que ficam cheios depois da missão
  for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
    const x = spotCenoura.x - 8 + col;
    const z = spotCenoura.z + 3 + row * 2;
    if (!L.walkable(x, z)) continue;
    L.ground(x, z, 4, 'dirt');
    if (done.cenoura) {
      L.vox.set(x, 4, z, 0x4fb56a);
      L.vox.set(x, 5, z, 0x6fcf6b);
      L.vox.set(x, 4, z + 1, 0xff8a1f);
    }
  }
  // arco das letras (aparece quando a missão está feita)
  if (done.letras) {
    const base = L.top(spotLetras.x, spotLetras.z - 4);
    const cols = [0xe63946, 0x3a86ff, 0xffd23f, 0x43b05c, 0x7b5cff];
    for (let i = 0; i < 5; i++) {
      for (const dx of [-3, 3]) L.vox.set(spotLetras.x + dx, base + i, spotLetras.z - 4, cols[i]);
    }
    for (let dx = -3; dx <= 3; dx++) L.vox.set(spotLetras.x + dx, base + 5, spotLetras.z - 4, cols[(dx + 3) % 5]);
    L.block(spotLetras.x - 3, spotLetras.z - 4);
    L.block(spotLetras.x + 3, spotLetras.z - 4);
  }
  // colmeia e círculo de flores (cores)
  const hive = { x: spotCores.x - 6, z: spotCores.z - 3 };
  for (let y = 0; y < 3; y++) for (let dz = 0; dz < 2; dz++) for (let dx = 0; dx < 2; dx++) L.vox.set(hive.x + dx, 4 + y, hive.z + dz, y % 2 ? 0x2b2b2b : 0xffd23f);
  L.blockRect(hive.x, hive.z, hive.x + 1, hive.z + 1);
  if (done.cores) {
    const cols = [0xe63946, 0xffd23f, 0x3a86ff, 0x43b05c, 0xff9f1c, 0x7b5cff];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const x = Math.round(spotCores.x + 4 + Math.cos(a) * 3);
      const z = Math.round(spotCores.z + 5 + Math.sin(a) * 3);
      if (L.walkable(x, z) && !L.blocked[L.i(x, z)]) { L.vox.set(x, 4, z, 0x43b05c); L.vox.set(x, 5, z, cols[i % 6]); }
    }
  }
  // barraca do Sam (fica completa com a missão)
  const stall = { x: spotIngles.x + 5, z: spotIngles.z - 2 };
  for (let dx = 0; dx < 5; dx++) {
    L.vox.set(stall.x + dx, 4, stall.z, 0x9a6a3a);
    L.vox.set(stall.x + dx, 5, stall.z, done.ingles ? [0xe63946, 0xffffff][dx % 2] : 0x9a6a3a);
    if (done.ingles) L.vox.set(stall.x + dx, 6, stall.z, [0xe63946, 0xffffff][dx % 2]);
  }
  if (done.ingles) {
    [[0, 0xe63946], [1, 0xffd23f], [2, 0xff9f1c], [3, 0x43b05c]].forEach(([i, c]) => L.vox.set(stall.x + (i as number), 5, stall.z - 1, c as number));
    for (let y = 0; y < 5; y++) L.vox.set(stall.x + 5, 4 + y, stall.z, 0x6b4a2a);
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 3; dx++) L.vox.set(stall.x + 6 + dx, 7 + dy, stall.z, dx === 1 ? 0xffffff : dy ? 0x3a86ff : 0xe63946);
  }
  L.blockRect(stall.x, stall.z, stall.x + 4, stall.z);

  // árvores só à volta do jardim: o centro fica livre para correr e apanhar coisas
  for (let k = 0; k < 220; k++) {
    const x = 2 + Math.floor(r() * (W - 4));
    const z = 2 + Math.floor(r() * (D - 4));
    if (!L.walkable(x, z) || L.blocked[L.i(x, z)] || L.vox.has(x, 4, z) || L.top(x, z) !== 4) continue;
    const border = Math.min(x, z, W - 1 - x, D - 1 - z);
    if (border > 6) continue;
    if (!farFrom([...spots, hive], x, z, 5)) continue;
    if (r() < 0.2) mushroom(L, x, z, false);
    else tree(L, x, z, r, { h: 4 + Math.floor(r() * 2), leaves: r() > 0.5 ? [0x4aa83a, 0x5cb84a, 0x3f9b3a] : [0x3a9a52, 0x2f8a4a, 0x4aa83a], fruit: r() > 0.7 ? 0xff5a4a : undefined });
  }
  L.blockEdges();

  const extras = new THREE.Group();
  const tickers: ((t: number, dt: number) => void)[] = [];
  extras.add(flowers(L, flowerCells(L, r, 260, (x, z) => L.top(x, z) === 4), [0xffffff, 0xffd23f, 0xff7aa8, 0xb8a0ff, 0xff9f1c], r));
  const flies = risers(0xfff3b0, 32, 5, 24, 18, 44, 4, r);
  extras.add(flies.group);
  tickers.push(flies.tick);
  if (done.cenoura && done.letras && done.cores && done.ingles) {
    const sp = risers(0xffd23f, start.x + 0.5, 4.5, start.z + 0.5, 24, 5, 9, r);
    extras.add(sp.group);
    tickers.push(sp.tick);
  }

  const mission = (id: string, label: string, p: P2, npc: P2): SpotDef => ({
    id, label, x: p.x, z: p.z, done: store.isDone(id), npc: missionById(id)?.giver, npcAt: npc, onEnter: () => api.openMission(id),
  });
  return {
    land: L, extras, start, sky: 0x9fd8ff, camDist: 24,
    spots: [
      mission('jardim-cenouras', 'O Coelho Tito', spotCenoura, { x: spotCenoura.x + 3, z: spotCenoura.z - 2 }),
      mission('jardim-letras', 'A Avó Nzinga', spotLetras, { x: spotLetras.x - 3, z: spotLetras.z - 2 }),
      mission('jardim-cores', 'A Abelha Zumbi', spotCores, { x: spotCores.x + 3, z: spotCores.z + 2 }),
      mission('jardim-ingles', 'O Amigo Sam', spotIngles, { x: spotIngles.x - 3, z: spotIngles.z + 2 }),
    ],
    tick: combine(tickers),
  };
}

/* ------------------------------ MAPA-MUNDO ------------------------------ */

export const WORLD_POS = {
  centro: { x: 40, z: 27 },
  jardim: { x: 40, z: 44 },
  numeros: { x: 21, z: 38 },
  palavras: { x: 21, z: 17 },
  ciencia: { x: 59, z: 17 },
  decisoes: { x: 59, z: 38 },
} as const;

export function buildWorld(api: WorldApi): Built {
  const W = 80;
  const D = 54;
  const r = rng(5);
  const L = new Land(W, D);
  const inside = (x: number, z: number, k = 1) => {
    const wob = 1 + 0.06 * Math.sin(x / 5) + 0.05 * Math.sin(z / 4 + 1);
    return ((x - 40) / (37 * wob * k)) ** 2 + ((z - 27) / (23 * wob * k)) ** 2 < 1;
  };
  for (let z = 0; z < D; z++)
    for (let x = 0; x < W; x++) {
      if (!inside(x, z)) L.setWater(x, z);
      else if (!inside(x, z, 0.93)) L.ground(x, z, 3, 'sand');
      else L.ground(x, z, 4, x < 40 ? (z < 27 ? 'forest' : 'savanna') : z < 27 ? 'science' : 'city');
    }
  const P = WORLD_POS;
  // colina da ciência (degraus de 1 bloco)
  for (let z = 6; z < 26; z++) for (let x = 48; x < 72; x++) {
    const d = Math.hypot(x - 61, z - 12);
    if (d < 8 && L.walkable(x, z)) L.ground(x, z, 4 + Math.max(0, Math.floor(3.2 * (1 - d / 8))), 'science');
  }
  // praça central e caminhos
  L.disc(P.centro.x, P.centro.z, 4, 'dirt');
  const ends = [P.numeros, P.palavras, P.ciencia, P.decisoes, P.jardim];
  for (const e of ends) L.trail(P.centro, e, 'path', 2);
  for (const e of ends) L.disc(e.x, e.z, 3, 'dirt', (x, z) => L.top(x, z) <= 4);

  const unlockedPal = regionById('palavras')!.unlock().open;
  const lockedPal = !unlockedPal;

  // Reino dos Números: aldeia e baobá
  hut(L, 12, 40);
  hut(L, 27, 43, 0xe3a66a, 0xc9a24a);
  baobab(L, 10, 33, r);
  for (const [dx, dz] of [[-3, 2], [3, 2]]) drum(L, P.numeros.x + dx, P.numeros.z + dz, regionDone(regionById('numeros')!));
  // Floresta das Palavras
  bigTree(L, 12, 14, r);
  for (let k = 0; k < 60; k++) {
    const x = 4 + Math.floor(r() * 30);
    const z = 4 + Math.floor(r() * 20);
    if (!L.walkable(x, z) || L.top(x, z) !== 4 || L.vox.has(x, 4, z) || !farFrom([P.palavras, P.centro, { x: 12, z: 14 }], x, z, 5) || Math.abs(x - 12) < 4) continue;
    tree(L, x, z, r, { h: 4 + Math.floor(r() * 2), leaves: [0x3f9b3a, 0x48a842, 0x2f8a4a] });
  }
  // Vale da Ciência
  for (let k = 0; k < 14; k++) {
    const x = 50 + Math.floor(r() * 22);
    const z = 5 + Math.floor(r() * 20);
    if (!L.walkable(x, z) || L.blocked[L.i(x, z)] || !farFrom([P.ciencia, P.centro], x, z, 4)) continue;
    if (r() > 0.5) mushroom(L, x, z, r() > 0.6);
    else crystal(L, x, z, 2 + Math.floor(r() * 3));
  }
  // Cidade das Decisões
  building(L, 64, 33, 5, 5, 5, 0xd8cfc4, 0xe0453a, r);
  building(L, 70, 37, 4, 5, 7, 0xc8d4e0, 0x3a86ff, r);
  building(L, 53, 41, 5, 4, 4, 0xe8d8b8, 0xffbf1f, r);
  building(L, 65, 43, 6, 4, 6, 0xd0c8d8, 0x7b5cff, r);
  // acácias pelo litoral sul/oeste
  for (let k = 0; k < 20; k++) {
    const x = 4 + Math.floor(r() * 70);
    const z = 30 + Math.floor(r() * 20);
    if (!L.walkable(x, z) || L.top(x, z) !== 4 || L.vox.has(x, 4, z) || x > 40 || !farFrom([P.numeros, P.centro, { x: 12, z: 40 }, { x: 27, z: 43 }, { x: 10, z: 33 }], x, z, 7)) continue;
    acacia(L, x, z, r);
  }
  // jardim: canteiro de flores à entrada
  for (let k = 0; k < 30; k++) {
    const x = P.jardim.x + Math.round((r() - 0.5) * 12);
    const z = P.jardim.z + Math.round((r() - 0.5) * 6);
    if (L.walkable(x, z) && L.top(x, z) === 4 && !L.vox.has(x, 4, z) && farFrom([P.jardim], x, z, 3.5)) tree(L, x, z, r, { h: 3, leaves: [0xff7aa8, 0xffd23f, 0xb8a0ff], fruit: undefined });
  }
  // placa no centro
  sign(L, P.centro.x + 2, P.centro.z - 2);
  L.blockEdges();

  const extras = new THREE.Group();
  const tickers: ((t: number, dt: number) => void)[] = [];
  const fogRegion = (cx: number, cz: number, rad: number) => {
    const f = fogBank(cx, cz, 5.2, rad, r);
    extras.add(f.group);
    tickers.push(f.tick);
  };
  if (!regionById('numeros')!.unlock().open) fogRegion(P.numeros.x, P.numeros.z, 11);
  if (!regionById('ciencia')!.unlock().open) fogRegion(P.ciencia.x, 13, 11);
  if (!regionById('decisoes')!.unlock().open) fogRegion(P.decisoes.x + 3, 38, 12);
  if (lockedPal) fogRegion(P.palavras.x, P.palavras.z, 11);
  extras.add(flowers(L, flowerCells(L, r, 150, (x, z) => L.top(x, z) === 4), [0xffe14d, 0xff7aa8, 0xffffff], r));

  type RId = 'jardim' | 'numeros' | 'palavras' | 'ciencia' | 'decisoes';
  const last = [...store.data.visited].reverse().find((id) => id === 'jardim' || id === 'palavras' || id === 'numeros' || id === 'ciencia' || id === 'decisoes') as RId | undefined;
  const start = last ? { x: P[last].x + 3, z: P[last].z + 3 } : { x: P.centro.x, z: P.centro.z + 3 };

  const region = (id: RId, label: string): SpotDef => {
    const reg = regionById(id);
    return {
      id, label, x: P[id].x, z: P[id].z,
      locked: !reg || !reg.unlock().open, done: !!reg && regionDone(reg),
      onEnter: () => api.openRegion(id),
    };
  };
  // a posição do ponto de paragem nas regiões escondidas fica à beira do nevoeiro
  return {
    land: L, extras, start, sky: 0x8fd6ff, camDist: 30,
    spots: [region('jardim', 'Jardim dos Descobridores'), region('numeros', 'Reino dos Números'), region('palavras', 'Floresta das Palavras'), region('ciencia', 'Vale da Ciência'), region('decisoes', 'Cidade das Decisões')],
    tick: combine(tickers),
  };
}

export const BUILDERS: Record<SceneKey, (api: WorldApi) => Built> = { World: buildWorld, Numeros: buildNumeros, Palavras: buildPalavras, Ciencia: buildCiencia, Decisoes: buildDecisoes, Jardim: buildJardim };
