import * as THREE from 'three';
import { HAIR_COLORS, OUTFITS, SKINS } from '../art/avatar';
import { AvatarConfig } from '../core/save';
import { hex } from './voxels';

const lam = (c: number | string) => new THREE.MeshLambertMaterial({ color: c });

function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

export interface Avatar3D {
  group: THREE.Group;
  /** anima: speed 0..1 = quanto está a andar */
  animate(t: number, speed: number): void;
}

/** Personagem de blocos, desenhada a partir do avatar escolhido (pele, cabelo, roupa, acessório). */
export function buildAvatar(cfg: AvatarConfig): Avatar3D {
  const skin = lam(SKINS[cfg.skin % SKINS.length]);
  const hair = lam(HAIR_COLORS[cfg.hairColor % HAIR_COLORS.length]);
  const outfit = lam(OUTFITS[cfg.outfit % OUTFITS.length]);
  const pants = lam(0x34476b);
  const dark = lam(0x1b2a41);
  const g = new THREE.Group();

  // pernas e braços pendem de uma «anca/ombro» para poderem balançar
  const mkLimb = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    p.add(box(w, h, d, mat, 0, -h / 2, 0));
    return p;
  };
  const legL = mkLimb(0.24, 0.6, 0.26, pants, -0.13, 0.6);
  const legR = mkLimb(0.24, 0.6, 0.26, pants, 0.13, 0.6);
  const armL = mkLimb(0.2, 0.62, 0.22, skin, -0.36, 1.28);
  const armR = mkLimb(0.2, 0.62, 0.22, skin, 0.36, 1.28);
  armL.add(box(0.2, 0.24, 0.22, outfit, 0, -0.12, 0));
  armR.add(box(0.2, 0.24, 0.22, outfit, 0, -0.12, 0));
  const body = box(0.5, 0.7, 0.28, outfit, 0, 0.95, 0);
  const head = new THREE.Group();
  head.position.set(0, 1.55, 0);
  head.add(box(0.5, 0.5, 0.5, skin, 0, 0, 0));
  // cara: olhos e sorriso
  head.add(box(0.07, 0.09, 0.02, dark, -0.12, 0.04, 0.255));
  head.add(box(0.07, 0.09, 0.02, dark, 0.12, 0.04, 0.255));
  head.add(box(0.16, 0.04, 0.02, lam(0xb5523b), 0, -0.12, 0.255));
  head.add(box(0.08, 0.05, 0.02, lam(0xf08a8a), -0.2, -0.05, 0.255), box(0.08, 0.05, 0.02, lam(0xf08a8a), 0.2, -0.05, 0.255));

  // cabelo
  head.add(box(0.54, 0.12, 0.54, hair, 0, 0.27, 0)); // topo
  head.add(box(0.54, 0.4, 0.1, hair, 0, 0.06, -0.22)); // costas
  switch (cfg.hairStyle) {
    case 1: // birrinhas
      head.add(box(0.2, 0.2, 0.2, hair, -0.26, 0.38, 0), box(0.2, 0.2, 0.2, hair, 0.26, 0.38, 0));
      break;
    case 2: // afro
      head.add(box(0.74, 0.34, 0.74, hair, 0, 0.36, -0.02), box(0.7, 0.44, 0.14, hair, 0, 0.12, -0.3), box(0.1, 0.4, 0.5, hair, -0.32, 0.12, -0.05), box(0.1, 0.4, 0.5, hair, 0.32, 0.12, -0.05));
      break;
    case 3: // tranças
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) head.add(box(0.09, 0.7, 0.09, hair, s * (0.28 + i * 0.0), -0.1 - i * 0.0, 0.08 - i * 0.16));
      break;
    case 4: // espigado
      for (let i = -2; i <= 2; i++) head.add(box(0.1, 0.2 + (i % 2 ? 0.1 : 0), 0.1, hair, i * 0.11, 0.4, 0));
      break;
    default: // curto: franja
      head.add(box(0.54, 0.1, 0.1, hair, 0, 0.2, 0.22));
  }
  // acessório
  switch (cfg.accessory) {
    case 1: // óculos
      for (const s of [-1, 1]) {
        head.add(box(0.19, 0.15, 0.03, dark, s * 0.12, 0.05, 0.27));
        head.add(box(0.13, 0.09, 0.035, lam(0xcdeeff), s * 0.12, 0.05, 0.275));
      }
      head.add(box(0.06, 0.04, 0.03, dark, 0, 0.06, 0.27));
      break;
    case 2: // chapéu de explorador
      head.add(box(0.86, 0.06, 0.86, lam(0xc79a55), 0, 0.31, 0), box(0.54, 0.22, 0.54, lam(0xa8782f), 0, 0.43, 0), box(0.56, 0.06, 0.56, lam(0x2ec4b6), 0, 0.36, 0));
      break;
    case 3: // fita
      head.add(box(0.57, 0.08, 0.57, lam(0xef476f), 0, 0.2, 0), box(0.16, 0.16, 0.1, lam(0xef476f), 0.22, 0.28, 0.22));
      break;
    case 4: { // pena
      const f = box(0.06, 0.4, 0.14, lam(0x2ec4b6), 0.28, 0.5, 0);
      f.rotation.z = -0.35;
      head.add(f);
      break;
    }
  }
  // mochila a tiracolo
  const strap = box(0.08, 0.72, 0.3, lam(0x8a5a2b), 0, 0.95, 0);
  strap.rotation.z = 0.5;
  g.add(legL, legR, body, armL, armR, head, strap, box(0.18, 0.2, 0.1, lam(0xa8702f), 0.22, 0.75, 0.16));

  const SHADOW = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), new THREE.MeshBasicMaterial({ color: 0x1b2a41, transparent: true, opacity: 0.28 }));
  SHADOW.rotation.x = -Math.PI / 2;
  SHADOW.position.y = 0.02;
  g.add(SHADOW);
  g.scale.setScalar(1.0);
  void hex;
  return {
    group: g,
    animate(t, speed) {
      const sw = Math.sin(t * 11) * 0.8 * speed;
      legL.rotation.x = sw;
      legR.rotation.x = -sw;
      armL.rotation.x = -sw * 0.8;
      armR.rotation.x = sw * 0.8;
      body.position.y = 0.95 + Math.abs(Math.sin(t * 11)) * 0.04 * speed + Math.sin(t * 2.2) * 0.008 * (1 - speed);
      head.position.y = 1.55 + Math.abs(Math.sin(t * 11)) * 0.04 * speed + Math.sin(t * 2.2) * 0.008 * (1 - speed);
      head.rotation.y = Math.sin(t * 1.3) * 0.12 * (1 - speed);
    },
  };
}
