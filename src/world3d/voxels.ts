import * as THREE from 'three';

/** Conjunto de blocos (cubos de 1×1×1) numa grelha. Só as faces visíveis viram geometria. */
const FACES: { n: [number, number, number]; v: number[][] }[] = [
  { n: [1, 0, 0], v: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
  { n: [-1, 0, 0], v: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { n: [0, 1, 0], v: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { n: [0, -1, 0], v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { n: [0, 0, 1], v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { n: [0, 0, -1], v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
];

function hash3(x: number, y: number, z: number): number {
  let h = (x * 73856093) ^ (y * 19349663) ^ (z * 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export class Voxels {
  private m = new Map<number, number>();
  constructor(readonly w: number, readonly h: number, readonly d: number) {}
  private k(x: number, y: number, z: number) {
    return x + this.w * (z + this.d * y);
  }
  inb(x: number, y: number, z: number) {
    return x >= 0 && y >= 0 && z >= 0 && x < this.w && y < this.h && z < this.d;
  }
  set(x: number, y: number, z: number, color: number) {
    if (this.inb(x, y, z)) this.m.set(this.k(x, y, z), color);
  }
  has(x: number, y: number, z: number) {
    return this.inb(x, y, z) && this.m.has(this.k(x, y, z));
  }
  del(x: number, y: number, z: number) {
    if (this.inb(x, y, z)) this.m.delete(this.k(x, y, z));
  }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, color: number) {
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, y, z, color);
  }
  get size() {
    return this.m.size;
  }

  build(): THREE.Mesh {
    const pos: number[] = [];
    const nor: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const c = new THREE.Color();
    for (const [key, hex] of this.m) {
      const x = key % this.w;
      const z = Math.floor(key / this.w) % this.d;
      const y = Math.floor(key / (this.w * this.d));
      // variação suave por bloco: dá a textura «de cubos» sem precisar de imagens
      const j = 0.9 + hash3(x, y, z) * 0.2;
      c.setHex(hex);
      for (const f of FACES) {
        if (this.has(x + f.n[0], y + f.n[1], z + f.n[2])) continue;
        const base = pos.length / 3;
        for (const v of f.v) {
          pos.push(x + v[0], y + v[1], z + v[2]);
          nor.push(f.n[0], f.n[1], f.n[2]);
          col.push(c.r * j, c.g * j, c.b * j);
        }
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
  }
}

export const hex = (s: string) => parseInt(s.replace('#', ''), 16);
