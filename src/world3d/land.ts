import * as THREE from 'three';
import { Voxels } from './voxels';

/** Gerador pseudo-aleatório determinístico: o cenário é sempre igual para a mesma região. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export type Rnd = () => number;
const pick = <T,>(r: Rnd, a: T[]): T => a[Math.floor(r() * a.length)];

export type Ground = 'grass' | 'forest' | 'savanna' | 'science' | 'city' | 'dirt' | 'path' | 'sand' | 'stone' | 'snow';
const TOP: Record<Ground, [number, number]> = {
  grass: [0x6cc24a, 0x62b843],
  forest: [0x4aa64a, 0x419a43],
  savanna: [0xa8c04b, 0x9cb644],
  science: [0x58c4a8, 0x4fb89c],
  city: [0xb7b3ab, 0xaaa69e],
  dirt: [0xb98a56, 0xad7f4d],
  path: [0xcaa36a, 0xbf9860],
  sand: [0xeadba0, 0xe2d196],
  stone: [0x9aa0a8, 0x8e949c],
  snow: [0xf4f8ff, 0xe8eef8],
};
const SIDE: Record<Ground, number> = {
  grass: 0x8a5a36, forest: 0x7b4f30, savanna: 0x9a6a3a, science: 0x6f6a58, city: 0x8b8780, dirt: 0x8a5a36, path: 0x8a5a36, sand: 0xd4c283, stone: 0x80868f, snow: 0xb8c4d8,
};
const STONE = 0x7d838c;
const WATER = 0x3aa0e0;

export interface P2 {
  x: number;
  z: number;
}

/** Terreno em blocos + mapa de onde se pode andar. */
export class Land {
  readonly vox: Voxels;
  readonly water: Voxels;
  readonly H: Int16Array;
  readonly blocked: Uint8Array;
  readonly isWater: Uint8Array;
  constructor(readonly w: number, readonly d: number, readonly maxY = 26) {
    this.vox = new Voxels(w, maxY, d);
    this.water = new Voxels(w, maxY, d);
    this.H = new Int16Array(w * d);
    this.blocked = new Uint8Array(w * d);
    this.isWater = new Uint8Array(w * d);
  }
  i(x: number, z: number) {
    return x + z * this.w;
  }
  inb(x: number, z: number) {
    return x >= 0 && z >= 0 && x < this.w && z < this.d;
  }
  top(x: number, z: number) {
    return this.inb(x, z) ? this.H[this.i(x, z)] : 0;
  }
  /** Coloca a coluna de terra até à altura h (a superfície fica em y = h). */
  ground(x: number, z: number, h: number, kind: Ground) {
    if (!this.inb(x, z)) return;
    const prev = this.H[this.i(x, z)];
    for (let y = h; y < prev; y++) this.vox.del(x, y, z);
    this.H[this.i(x, z)] = h;
    const j = ((x * 7 + z * 13) ^ (x * z)) & 1;
    for (let y = 0; y < h; y++) this.vox.set(x, y, z, y === h - 1 ? TOP[kind][j] : y >= h - 3 ? SIDE[kind] : STONE);
  }
  setWater(x: number, z: number, bed = 2) {
    this.ground(x, z, bed, 'sand');
    this.isWater[this.i(x, z)] = 1;
    this.water.set(x, bed, z, WATER);
  }
  block(x: number, z: number) {
    if (this.inb(x, z)) this.blocked[this.i(x, z)] = 1;
  }
  blockRect(x0: number, z0: number, x1: number, z1: number) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.block(x, z);
  }
  blockEdges() {
    for (let x = 0; x < this.w; x++) for (let z = 0; z < this.d; z++) if (x < 1 || z < 1 || x >= this.w - 1 || z >= this.d - 1) this.block(x, z);
  }
  walkable(x: number, z: number) {
    return this.inb(x, z) && !this.blocked[this.i(x, z)] && !this.isWater[this.i(x, z)];
  }
  /** Cabe aqui (com folga r)? Todos os cantos têm de ser chão andável sem degraus altos. */
  stand(x: number, z: number, fromH: number, r = 0.3) {
    for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
      const cx = Math.floor(x + ox);
      const cz = Math.floor(z + oz);
      if (!this.walkable(cx, cz) || Math.abs(this.H[this.i(cx, cz)] - fromH) > 1) return false;
    }
    return true;
  }
  disc(cx: number, cz: number, r: number, kind: Ground, only?: (x: number, z: number) => boolean) {
    for (let z = cz - r; z <= cz + r; z++)
      for (let x = cx - r; x <= cx + r; x++)
        if ((x - cx) ** 2 + (z - cz) ** 2 <= r * r + 1 && this.walkable(x, z) && (!only || only(x, z))) this.ground(x, z, this.top(x, z), kind);
  }
  /** Caminho de terra entre dois pontos. */
  trail(a: P2, b: P2, kind: Ground = 'path', half = 1) {
    const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.z - a.z));
    for (let s = 0; s <= n; s++) {
      const x = Math.round(a.x + ((b.x - a.x) * s) / n);
      const z = Math.round(a.z + ((b.z - a.z) * s) / n);
      for (let dz = -half + 1; dz <= half; dz++) for (let dx = -half + 1; dx <= half; dx++) {
        if (this.walkable(x + dx, z + dz) && this.top(x + dx, z + dz) >= 4) this.ground(x + dx, z + dz, this.top(x + dx, z + dz), kind);
      }
    }
  }
}

/** Caminho mais curto (8 direções) entre duas células; null se não houver. */
export function findPath(L: Land, from: P2, to: P2): P2[] | null {
  if (!L.walkable(to.x, to.z) || !L.walkable(from.x, from.z)) return null;
  const n = L.w * L.d;
  const prev = new Int32Array(n).fill(-2);
  const q = new Int32Array(n);
  let head = 0;
  let tail = 0;
  const s = L.i(from.x, from.z);
  const t = L.i(to.x, to.z);
  prev[s] = -1;
  q[tail++] = s;
  const ok = (ax: number, az: number, bx: number, bz: number) => L.walkable(bx, bz) && Math.abs(L.top(bx, bz) - L.top(ax, az)) <= 1;
  while (head < tail && prev[t] === -2) {
    const c = q[head++];
    const cx = c % L.w;
    const cz = (c - cx) / L.w;
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = cx + dx;
        const nz = cz + dz;
        if (!ok(cx, cz, nx, nz)) continue;
        if (dx && dz && !(ok(cx, cz, cx + dx, cz) && ok(cx, cz, cx, cz + dz))) continue;
        const ni = L.i(nx, nz);
        if (prev[ni] !== -2) continue;
        prev[ni] = c;
        q[tail++] = ni;
      }
  }
  if (prev[t] === -2) return null;
  const out: P2[] = [];
  for (let c = t; c !== -1; c = prev[c]) out.push({ x: (c % L.w) + 0.5, z: Math.floor(c / L.w) + 0.5 });
  return out.reverse();
}

/** Célula andável mais próxima de (x,z). */
export function nearestWalkable(L: Land, x: number, z: number, maxR = 8): P2 | null {
  for (let r = 0; r <= maxR; r++)
    for (let dz = -r; dz <= r; dz++)
      for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dz)) === r && L.walkable(x + dx, z + dz)) return { x: x + dx, z: z + dz };
  return null;
}

/* ----------------------------- adereços de blocos ----------------------------- */

const BARK = 0x7a5230;
const BARK2 = 0x6b4526;

export function tree(L: Land, x: number, z: number, r: Rnd, o: { h?: number; leaves?: number[]; fruit?: number } = {}) {
  const y0 = L.top(x, z);
  const h = o.h ?? 4 + Math.floor(r() * 2);
  const leaves = o.leaves ?? [0x3f9b3a, 0x48a842, 0x36893a];
  for (let y = 0; y < h; y++) L.vox.set(x, y0 + y, z, r() > 0.5 ? BARK : BARK2);
  const top = y0 + h;
  for (let dy = -2; dy <= 1; dy++) {
    const rad = dy === 1 ? 1 : 2;
    for (let dz = -rad; dz <= rad; dz++)
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx === 0 && dz === 0 && dy < 0) continue;
        if (Math.abs(dx) === rad && Math.abs(dz) === rad && (dy !== 0 || r() > 0.5)) continue;
        if (r() < 0.08) continue;
        L.vox.set(x + dx, top + dy, z + dz, o.fruit && r() < 0.1 ? o.fruit : pick(r, leaves));
      }
  }
  L.block(x, z);
}

export function acacia(L: Land, x: number, z: number, r: Rnd) {
  const y0 = L.top(x, z);
  const lean = r() > 0.5 ? 1 : -1;
  for (let y = 0; y < 3; y++) L.vox.set(x, y0 + y, z, BARK);
  for (let y = 3; y < 6; y++) L.vox.set(x + lean, y0 + y, z, BARK2);
  const cx = x + lean;
  const leaf = [0x86b13f, 0x769f37, 0x8fba44];
  for (let dz = -3; dz <= 3; dz++)
    for (let dx = -3; dx <= 3; dx++) {
      const d2 = dx * dx + dz * dz;
      if (d2 <= 10 && r() > 0.07) L.vox.set(cx + dx, y0 + 6, z + dz, pick(r, leaf));
      if (d2 <= 4 && r() > 0.1) L.vox.set(cx + dx, y0 + 7, z + dz, pick(r, leaf));
    }
  L.block(x, z);
  L.block(cx, z);
}

export function baobab(L: Land, x: number, z: number, r: Rnd) {
  const y0 = L.top(x, z);
  for (let dz = -2; dz <= 2; dz++)
    for (let dx = -2; dx <= 2; dx++) {
      const corner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
      if (!corner) for (let y = 0; y < 2; y++) L.vox.set(x + dx, y0 + y, z + dz, r() > 0.5 ? 0x8d6a4a : 0x7d5c3f);
    }
  for (let y = 2; y < 8; y++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) L.vox.set(x + dx, y0 + y, z + dz, r() > 0.5 ? 0x8d6a4a : 0x7d5c3f);
  // ramos e copa achatada
  for (const [bx, bz] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, 2]]) {
    L.vox.set(x + Math.sign(bx) * 2, y0 + 8, z + Math.sign(bz) * 2, 0x7d5c3f);
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dz) > 3 || r() < 0.12) continue;
      L.vox.set(x + bx + dx, y0 + 9 + (r() > 0.8 ? 1 : 0), z + bz + dz, pick(r, [0x5ea03d, 0x6bb047, 0x55953a]));
    }
  }
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (r() > 0.2) L.vox.set(x + dx, y0 + 10, z + dz, 0x5ea03d);
  L.blockRect(x - 2, z - 2, x + 2, z + 2);
}

export function hut(L: Land, cx: number, cz: number, wall = 0xdb9559, roof = 0xd2b04c) {
  const y0 = L.top(cx, cz);
  for (let dz = -2; dz <= 2; dz++)
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) !== 2 && Math.abs(dz) !== 2) continue;
      for (let y = 0; y < 3; y++) {
        if (dx === 0 && dz === 2 && y < 2) continue; // porta
        const window = y === 1 && ((Math.abs(dx) === 2 && dz === 0) || (dz === -2 && dx === 0));
        L.vox.set(cx + dx, y0 + y, cz + dz, window ? 0x2b3a55 : y === 0 ? 0xc27a45 : wall);
      }
    }
  for (let k = 0; k < 4; k++) {
    const half = 3 - k;
    for (let dz = -half; dz <= half; dz++) for (let dx = -half; dx <= half; dx++) L.vox.set(cx + dx, y0 + 3 + k, cz + dz, (dx + dz + k) % 2 === 0 ? roof : 0xc4a040);
  }
  L.blockRect(cx - 2, cz - 2, cx + 2, cz + 2);
}

export function drum(L: Land, cx: number, cz: number, gold = false) {
  const y0 = L.top(cx, cz);
  const body = gold ? 0xffc93c : 0x8a4b22;
  const band = gold ? 0xfff0a8 : 0xe0b04a;
  const skin = gold ? 0xfff6c8 : 0xf0dcae;
  for (let dz = -1; dz <= 1; dz++)
    for (let dx = -1; dx <= 1; dx++) {
      const corner = Math.abs(dx) === 1 && Math.abs(dz) === 1;
      if (!corner) {
        L.vox.set(cx + dx, y0, cz + dz, band);
        L.vox.set(cx + dx, y0 + 1, cz + dz, body);
        L.vox.set(cx + dx, y0 + 2, cz + dz, skin);
      }
    }
  L.blockRect(cx - 1, cz - 1, cx + 1, cz + 1);
}

export function rock(L: Land, x: number, z: number, r: Rnd) {
  const y0 = L.top(x, z);
  const n = 1 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) L.vox.set(x, y0 + i, z, r() > 0.5 ? 0x9aa0a8 : 0x8b9199);
  if (r() > 0.4) L.vox.set(x + 1, y0, z, 0x8b9199);
  L.block(x, z);
  if (L.walkable(x + 1, z)) L.block(x + 1, z);
}

export function sign(L: Land, x: number, z: number, board = 0xe3b36a) {
  const y0 = L.top(x, z);
  for (let y = 0; y < 3; y++) L.vox.set(x, y0 + y, z, 0x6b4a2a);
  for (let dx = -2; dx <= 2; dx++) for (let y = 0; y < 2; y++) {
    const mark = y === 1 ? dx % 2 !== 0 : dx === -1 || dx === 1 || dx === 0;
    L.vox.set(x + dx, y0 + 2 + y, z, mark ? 0x5a3a18 : board);
  }
  L.vox.set(x - 2, y0 + 1, z, 0x6b4a2a);
  L.vox.set(x + 2, y0 + 1, z, 0x6b4a2a);
  L.block(x, z);
}

export function mushroom(L: Land, x: number, z: number, big = false) {
  const y0 = L.top(x, z);
  const h = big ? 3 : 2;
  const rad = big ? 2 : 1;
  for (let y = 0; y < h; y++) L.vox.set(x, y0 + y, z, 0xf2e6cf);
  for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
    if (Math.abs(dx) === rad && Math.abs(dz) === rad && rad > 1) continue;
    L.vox.set(x + dx, y0 + h, z + dz, (dx * 3 + dz * 5) % 4 === 0 ? 0xffffff : 0xe0453a);
  }
  L.vox.set(x, y0 + h + 1, z, 0xe0453a);
  L.block(x, z);
}

export function crystal(L: Land, x: number, z: number, h: number, c = 0x7de8f2) {
  const y0 = L.top(x, z);
  for (let y = 0; y < h; y++) L.vox.set(x, y0 + y, z, y === h - 1 ? 0xd9fbff : c);
  L.block(x, z);
}

export function fireRing(L: Land, cx: number, cz: number) {
  const y0 = L.top(cx, cz);
  for (let dz = -2; dz <= 2; dz++)
    for (let dx = -2; dx <= 2; dx++) {
      const d2 = dx * dx + dz * dz;
      if (d2 >= 3 && d2 <= 5) L.vox.set(cx + dx, y0, cz + dz, (dx + dz) % 2 ? 0x9aa0a8 : 0x858b93);
    }
  L.vox.set(cx, y0, cz, 0x2b2420);
  L.blockRect(cx - 1, cz - 1, cx + 1, cz + 1);
  // troncos para sentar
  for (const [dx, dz] of [[-4, 0], [4, 0], [0, 4]]) {
    const horiz = dz === 0;
    for (let k = -1; k <= 1; k++) {
      const x = cx + dx + (horiz ? 0 : k);
      const z = cz + dz + (horiz ? k : 0);
      L.vox.set(x, L.top(x, z), z, 0x7a5230);
      L.block(x, z);
    }
  }
}

export function bigTree(L: Land, x: number, z: number, r: Rnd) {
  const y0 = L.top(x, z);
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
    L.vox.set(x + dx, y0, z + dz, BARK2);
  }
  for (let y = 0; y < 9; y++) for (let dz = 0; dz <= 1; dz++) for (let dx = 0; dx <= 1; dx++) L.vox.set(x + dx, y0 + y, z + dz, r() > 0.5 ? BARK : BARK2);
  const cy = y0 + 10;
  const letters = [0xffd23f, 0xff7a45, 0xef476f, 0x7b5cff, 0x2ec4b6];
  for (let dy = -3; dy <= 3; dy++)
    for (let dz = -5; dz <= 5; dz++)
      for (let dx = -5; dx <= 5; dx++) {
        const e = (dx * dx) / 30 + (dz * dz) / 30 + (dy * dy) / 11;
        if (e > 1 || r() < 0.07) continue;
        L.vox.set(x + dx, cy + dy, z + dz, r() < 0.1 ? pick(r, letters) : pick(r, [0x3f9b3a, 0x48a842, 0x36893a, 0x52b04a]));
      }
  L.blockRect(x - 2, z - 2, x + 2, z + 2);
}

export function building(L: Land, x0: number, z0: number, w: number, d: number, h: number, wall: number, roof: number, r: Rnd) {
  const y0 = L.top(x0, z0);
  for (let dz = 0; dz < d; dz++)
    for (let dx = 0; dx < w; dx++)
      for (let y = 0; y < h; y++) {
        const edge = dx === 0 || dz === 0 || dx === w - 1 || dz === d - 1;
        const win = y % 2 === 1 && y < h - 1 && ((dx % 2 === 1 && (dz === 0 || dz === d - 1)) || (dz % 2 === 1 && (dx === 0 || dx === w - 1)));
        L.vox.set(x0 + dx, y0 + y, z0 + dz, win ? 0x9fd8ff : edge || y === 0 ? wall : wall);
      }
  for (let dz = -1; dz <= d; dz++) for (let dx = -1; dx <= w; dx++) L.vox.set(x0 + dx, y0 + h, z0 + dz, roof);
  for (let dz = 1; dz < d - 1; dz++) for (let dx = 1; dx < w - 1; dx++) L.vox.set(x0 + dx, y0 + h + 1, z0 + dz, r() > 0.5 ? roof : 0x6d4c8c);
  L.blockRect(x0, z0, x0 + w - 1, z0 + d - 1);
}

/** Flores e ervas (decorativas, não bloqueiam): malhas instanciadas, baratas de desenhar. */
export function flowers(L: Land, cells: P2[], palette: number[], r: Rnd): THREE.Group {
  const g = new THREE.Group();
  if (!cells.length) return g;
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const stems = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0x3e8e3a }), cells.length);
  const heads = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), cells.length);
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  cells.forEach((p, i) => {
    const x = p.x + 0.2 + r() * 0.6;
    const z = p.z + 0.2 + r() * 0.6;
    const y = L.top(p.x, p.z);
    m.compose(new THREE.Vector3(x, y + 0.18, z), new THREE.Quaternion(), new THREE.Vector3(0.08, 0.36, 0.08));
    stems.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, y + 0.42, z), new THREE.Quaternion(), new THREE.Vector3(0.24, 0.2, 0.24));
    heads.setMatrixAt(i, m);
    heads.setColorAt(i, c.setHex(pick(r, palette)));
  });
  g.add(stems, heads);
  return g;
}
