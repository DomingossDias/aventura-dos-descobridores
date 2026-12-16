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
}

export type SceneKey = 'World' | 'Numeros' | 'Palavras';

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

/* ------------------------------ MAPA-MUNDO ------------------------------ */

export const WORLD_POS = {
  centro: { x: 40, z: 27 },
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
  const ends = [P.numeros, P.palavras, P.ciencia, P.decisoes];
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
  fogRegion(P.ciencia.x, 13, 11);
  fogRegion(P.decisoes.x + 3, 38, 12);
  if (lockedPal) fogRegion(P.palavras.x, P.palavras.z, 11);
  extras.add(flowers(L, flowerCells(L, r, 150, (x, z) => L.top(x, z) === 4), [0xffe14d, 0xff7aa8, 0xffffff], r));

  const last = [...store.data.visited].reverse().find((id) => id === 'palavras' || id === 'numeros') as 'palavras' | 'numeros' | undefined;
  const start = last ? { x: P[last].x + 3, z: P[last].z + 3 } : { x: P.centro.x, z: P.centro.z + 3 };

  const region = (id: 'numeros' | 'palavras' | 'ciencia' | 'decisoes', label: string): SpotDef => {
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
    spots: [region('numeros', 'Reino dos Números'), region('palavras', 'Floresta das Palavras'), region('ciencia', 'Vale da Ciência'), region('decisoes', 'Cidade das Decisões')],
    tick: combine(tickers),
  };
}

export const BUILDERS: Record<SceneKey, (api: WorldApi) => Built> = { World: buildWorld, Numeros: buildNumeros, Palavras: buildPalavras };
