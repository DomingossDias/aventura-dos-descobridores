import * as THREE from 'three';
import { HAIR_COLORS, OUTFITS, SKINS } from '../art/avatar';
import { AvatarConfig } from '../core/save';

const lam = (c: number | string) => new THREE.MeshLambertMaterial({ color: c });

export function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

/** Emoções que a personagem sabe mostrar (rosto + postura). */
export type Emotion = 'neutral' | 'happy' | 'joy' | 'surprise' | 'sad' | 'curious' | 'celebrate';

export interface Avatar3D {
  group: THREE.Group;
  /** t = tempo total (s); speed 0 = parado, 1 = a andar, ~1.5 = a correr */
  animate(t: number, speed: number): void;
  /** mostra uma emoção durante `secs` segundos e depois volta ao normal */
  setEmotion(e: Emotion, secs?: number): void;
  jump(): void;
  wave(secs?: number): void;
}

const smooth = (a: number, b: number, k: number) => a + (b - a) * k;

/** Estado partilhado de animação (emoção, salto, aceno, piscar). */
class Mood {
  emotion: Emotion = 'neutral';
  until = 0;
  jumpAt = -10;
  waveUntil = 0;
  now = 0;
  set(e: Emotion, secs: number) {
    this.emotion = e;
    this.until = secs > 0 ? this.now + secs : Infinity;
  }
  tick(now: number) {
    this.now = now;
    if (now > this.until) this.emotion = 'neutral';
  }
  get jumpK() {
    const k = (this.now - this.jumpAt) / 0.62;
    return k >= 0 && k <= 1 ? Math.sin(k * Math.PI) : 0;
  }
  get waving() {
    return this.now < this.waveUntil;
  }
}

/** Personagem de blocos «chibi» (cabeça grande, olhos expressivos), desenhada a partir do avatar escolhido. */
export function buildAvatar(cfg: AvatarConfig): Avatar3D {
  const skinC = SKINS[cfg.skin % SKINS.length];
  const skin = lam(skinC);
  const hair = lam(HAIR_COLORS[cfg.hairColor % HAIR_COLORS.length]);
  const outfit = lam(OUTFITS[cfg.outfit % OUTFITS.length]);
  const pants = lam(0x34476b);
  const dark = lam(0x1b2a41);
  const white = lam(0xffffff);
  const g = new THREE.Group();
  const root = new THREE.Group(); // tudo o que salta/balança fica aqui; `g` só é movido pelo mundo
  root.scale.setScalar(1.25);
  g.add(root);

  const mkLimb = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    p.add(box(w, h, d, mat, 0, -h / 2, 0));
    return p;
  };
  const HIP = 0.42;
  const legL = mkLimb(0.2, 0.42, 0.24, pants, -0.12, HIP);
  const legR = mkLimb(0.2, 0.42, 0.24, pants, 0.12, HIP);
  legL.add(box(0.21, 0.1, 0.3, dark, 0, -0.38, 0.03));
  legR.add(box(0.21, 0.1, 0.3, dark, 0, -0.38, 0.03));
  const armL = mkLimb(0.17, 0.46, 0.2, skin, -0.32, 0.86);
  const armR = mkLimb(0.17, 0.46, 0.2, skin, 0.32, 0.86);
  armL.add(box(0.18, 0.2, 0.21, outfit, 0, -0.1, 0));
  armR.add(box(0.18, 0.2, 0.21, outfit, 0, -0.1, 0));
  const body = box(0.46, 0.5, 0.3, outfit, 0, 0.67, 0);

  const head = new THREE.Group();
  head.position.set(0, 1.22, 0);
  head.scale.setScalar(1.3);
  head.add(box(0.5, 0.5, 0.5, skin));

  /* ---- rosto ---- */
  const FZ = 0.256;
  const eyes: { lid: THREE.Group; pupil: THREE.Mesh; shine: THREE.Mesh; brow: THREE.Mesh; wrap: THREE.Group; sx: number }[] = [];
  for (const sx of [-1, 1]) {
    const wrap = new THREE.Group();
    wrap.position.set(sx * 0.125, 0.03, 0);
    wrap.add(box(0.15, 0.17, 0.02, white, 0, 0, FZ));
    const pupil = box(0.09, 0.12, 0.02, dark, 0, -0.005, FZ + 0.012);
    const shine = box(0.034, 0.034, 0.02, white, 0.02, 0.03, FZ + 0.026);
    const lid = new THREE.Group();
    lid.position.set(0, 0.0875, 0);
    lid.add(box(0.16, 0.175, 0.03, skin, 0, -0.0875, FZ + 0.03));
    lid.scale.y = 0.001;
    const brow = box(0.15, 0.035, 0.02, hair, 0, 0.145, FZ + 0.012);
    wrap.add(pupil, shine, lid, brow);
    head.add(wrap);
    eyes.push({ lid, pupil, shine, brow, wrap, sx });
  }
  const mouthMat = lam(0x8a2f2f);
  const mk = (...parts: THREE.Mesh[]) => {
    const m = new THREE.Group();
    m.position.set(0, -0.125, FZ);
    parts.forEach((p) => m.add(p));
    m.visible = false;
    head.add(m);
    return m;
  };
  const mouths = {
    smile: mk(box(0.13, 0.03, 0.02, mouthMat), box(0.03, 0.03, 0.02, mouthMat, -0.08, 0.03, 0), box(0.03, 0.03, 0.02, mouthMat, 0.08, 0.03, 0)),
    open: mk(box(0.19, 0.12, 0.02, lam(0x5c1f2a), 0, -0.01, 0), box(0.1, 0.04, 0.022, lam(0xf08a8a), 0, -0.05, 0.002), box(0.2, 0.03, 0.02, white, 0, 0.04, 0.003)),
    sad: mk(box(0.1, 0.03, 0.02, mouthMat, 0, -0.01, 0), box(0.03, 0.03, 0.02, mouthMat, -0.065, -0.035, 0), box(0.03, 0.03, 0.02, mouthMat, 0.065, -0.035, 0)),
    o: mk(box(0.08, 0.1, 0.02, lam(0x5c1f2a), 0, -0.01, 0)),
    flat: mk(box(0.1, 0.025, 0.02, mouthMat)),
  };
  const blush = lam(0xf29a9a);
  const cheekL = box(0.08, 0.05, 0.02, blush, -0.2, -0.06, FZ);
  const cheekR = box(0.08, 0.05, 0.02, blush, 0.2, -0.06, FZ);
  head.add(cheekL, cheekR);

  /* ---- cabelo ---- */
  head.add(box(0.54, 0.12, 0.54, hair, 0, 0.27, 0));
  head.add(box(0.54, 0.4, 0.1, hair, 0, 0.06, -0.22));
  switch (cfg.hairStyle) {
    case 1:
      head.add(box(0.2, 0.2, 0.2, hair, -0.26, 0.38, 0), box(0.2, 0.2, 0.2, hair, 0.26, 0.38, 0));
      break;
    case 2:
      head.add(box(0.74, 0.34, 0.74, hair, 0, 0.36, -0.02), box(0.7, 0.44, 0.14, hair, 0, 0.12, -0.3), box(0.1, 0.4, 0.5, hair, -0.32, 0.12, -0.05), box(0.1, 0.4, 0.5, hair, 0.32, 0.12, -0.05));
      break;
    case 3:
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) head.add(box(0.09, 0.7, 0.09, hair, s * 0.28, -0.1, 0.08 - i * 0.16));
      break;
    case 4:
      for (let i = -2; i <= 2; i++) head.add(box(0.1, 0.2 + (i % 2 ? 0.1 : 0), 0.1, hair, i * 0.11, 0.4, 0));
      break;
    default:
      head.add(box(0.54, 0.1, 0.1, hair, 0, 0.2, 0.22));
  }
  /* ---- acessório ---- */
  switch (cfg.accessory) {
    case 1: // óculos: só a armação (os olhos continuam visíveis)
      for (const s of [-1, 1]) {
        const x = s * 0.125;
        head.add(box(0.2, 0.025, 0.02, dark, x, 0.125, FZ + 0.045), box(0.2, 0.025, 0.02, dark, x, -0.065, FZ + 0.045), box(0.025, 0.19, 0.02, dark, x - 0.0875, 0.03, FZ + 0.045), box(0.025, 0.19, 0.02, dark, x + 0.0875, 0.03, FZ + 0.045));
      }
      head.add(box(0.06, 0.025, 0.02, dark, 0, 0.06, FZ + 0.045));
      break;
    case 2:
      head.add(box(0.86, 0.06, 0.86, lam(0xc79a55), 0, 0.31, 0), box(0.54, 0.22, 0.54, lam(0xa8782f), 0, 0.43, 0), box(0.56, 0.06, 0.56, lam(0x2ec4b6), 0, 0.36, 0));
      break;
    case 3:
      head.add(box(0.57, 0.08, 0.57, lam(0xef476f), 0, 0.2, 0), box(0.16, 0.16, 0.1, lam(0xef476f), 0.22, 0.28, 0.22));
      break;
    case 4: {
      const f = box(0.06, 0.4, 0.14, lam(0x2ec4b6), 0.28, 0.5, 0);
      f.rotation.z = -0.35;
      head.add(f);
      break;
    }
  }
  const strap = box(0.08, 0.55, 0.32, lam(0x8a5a2b), 0, 0.67, 0);
  strap.rotation.z = 0.5;
  const pack = box(0.18, 0.2, 0.1, lam(0xa8702f), 0.2, 0.52, 0.16);
  root.add(legL, legR, body, armL, armR, head, strap, pack);

  const SHADOW = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), new THREE.MeshBasicMaterial({ color: 0x1b2a41, transparent: true, opacity: 0.28 }));
  SHADOW.rotation.x = -Math.PI / 2;
  SHADOW.position.y = 0.02;
  g.add(SHADOW);

  const mood = new Mood();
  let blinkAt = 2;
  let lastBlink = 0;
  let lidK = 0.001;

  const showMouth = (k: keyof typeof mouths) => (Object.keys(mouths) as (keyof typeof mouths)[]).forEach((n) => (mouths[n].visible = n === k));

  function face(e: Emotion, t: number) {
    const joyful = e === 'joy' || e === 'celebrate';
    showMouth(joyful ? 'open' : e === 'happy' || e === 'neutral' ? 'smile' : e === 'surprise' ? 'o' : e === 'sad' ? 'sad' : 'flat');
    if (e === 'curious') showMouth('smile');
    // piscar
    if (t > blinkAt) {
      lastBlink = t;
      blinkAt = t + 2.2 + ((t * 7.3) % 2.4);
    }
    const blink = t - lastBlink < 0.14 ? 1 : 0;
    const lidTarget = Math.max(blink, joyful ? 0.5 : e === 'sad' ? 0.28 : 0);
    lidK = smooth(lidK, lidTarget || 0.001, 0.4);
    const big = e === 'surprise' ? 1.2 : 1;
    for (const eye of eyes) {
      eye.lid.scale.y = Math.max(0.001, lidK);
      eye.wrap.scale.set(big, big, 1);
      eye.pupil.position.x = (e === 'curious' ? 0.025 : 0) + Math.sin(t * 0.7) * 0.004;
      eye.shine.visible = e !== 'sad';
      // sobrancelhas: tristeza = pontas interiores em cima; surpresa = altas; curiosidade = uma mais alta
      let ry = 0;
      let rz = 0;
      if (e === 'sad') rz = -eye.sx * 0.4;
      if (e === 'surprise') ry = 0.045;
      if (e === 'curious') ry = eye.sx > 0 ? 0.06 : -0.005;
      if (joyful) ry = 0.02;
      eye.brow.position.y = 0.145 + ry;
      eye.brow.rotation.z = rz;
    }
    const cheeks = joyful || e === 'happy';
    cheekL.visible = cheekR.visible = cheeks || e === 'neutral';
  }

  return {
    group: g,
    setEmotion: (e, secs = 1.6) => mood.set(e, secs),
    jump: () => (mood.jumpAt = mood.now),
    wave: (secs = 1.6) => (mood.waveUntil = mood.now + secs),
    animate(t, speed) {
      mood.tick(t);
      const e = mood.emotion;
      const run = Math.max(0, speed - 1);
      const w = Math.min(1, speed);
      const freq = 11 + run * 6;
      const sw = Math.sin(t * freq) * (0.8 + run * 0.35) * w;
      const jump = mood.jumpK;
      const air = jump > 0;
      legL.rotation.x = air ? 0.5 * jump : sw;
      legR.rotation.x = air ? -0.3 * jump : -sw;
      armL.rotation.x = -sw * 0.8;
      armR.rotation.x = sw * 0.8;
      armL.rotation.z = 0.04;
      armR.rotation.z = -0.04;
      const celebrating = e === 'celebrate';
      if (celebrating || air) {
        armL.rotation.x = -2.5 - Math.sin(t * 14) * 0.3 * (celebrating ? 1 : 0);
        armR.rotation.x = -2.5 + Math.sin(t * 14) * 0.3 * (celebrating ? 1 : 0);
        armL.rotation.z = -0.3;
        armR.rotation.z = 0.3;
      }
      if (mood.waving && !celebrating) {
        armR.rotation.x = -2.6;
        armR.rotation.z = -0.5 + Math.sin(t * 12) * 0.4;
      }
      if (e === 'sad') {
        armL.rotation.x *= 0.3;
        armR.rotation.x *= 0.3;
      }
      const bob = Math.abs(Math.sin(t * freq)) * (0.05 + run * 0.03) * w + Math.sin(t * 2.2) * 0.012 * (1 - w);
      const bounce = celebrating ? Math.abs(Math.sin(t * 7)) * 0.22 : 0;
      root.position.y = bob + jump * 1.1 + bounce;
      root.rotation.x = run > 0 ? 0.14 * Math.min(1, run * 2) : 0;
      head.position.y = 1.22 + (e === 'sad' ? -0.04 : 0);
      head.rotation.y = Math.sin(t * 1.3) * 0.12 * (1 - w);
      head.rotation.z = smooth(head.rotation.z, e === 'curious' ? 0.2 : e === 'sad' ? 0.06 : 0, 0.2);
      head.rotation.x = smooth(head.rotation.x, e === 'sad' ? 0.18 : e === 'surprise' ? -0.1 : 0, 0.2);
      face(e, t);
    },
  };
}
