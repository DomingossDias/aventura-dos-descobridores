import * as THREE from 'three';
import { Avatar3D, box, Emotion } from './avatar3d';

const lam = (c: number) => new THREE.MeshLambertMaterial({ color: c });

/** Mini-estado de emoção para os animais (mesma API das personagens). */
function mood() {
  let e: Emotion = 'neutral';
  let until = 0;
  let jumpAt = -10;
  let waveUntil = 0;
  let now = 0;
  return {
    tick(t: number) {
      now = t;
      if (now > until) e = 'neutral';
    },
    set(x: Emotion, s: number) {
      e = x;
      until = now + s;
    },
    jump: () => (jumpAt = now),
    wave: (s: number) => (waveUntil = now + s),
    get e() {
      return e;
    },
    get hop() {
      const k = (now - jumpAt) / 0.6;
      return k >= 0 && k <= 1 ? Math.sin(k * Math.PI) : 0;
    },
    get waving() {
      return now < waveUntil;
    },
  };
}

const shadow = () => {
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0x1b2a41, transparent: true, opacity: 0.28 }));
  s.rotation.x = -Math.PI / 2;
  s.position.y = 0.02;
  return s;
};

/** Coelho de blocos: orelhas expressivas e saltinhos de alegria. */
export function buildRabbit(): Avatar3D {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.scale.setScalar(1.35);
  g.add(root, shadow());
  const fur = lam(0xf2ece4);
  const pink = lam(0xf5a3b5);
  const dark = lam(0x1b2a41);
  const body = box(0.7, 0.62, 0.9, fur, 0, 0.55, 0);
  const tail = box(0.28, 0.28, 0.28, lam(0xffffff), 0, 0.62, -0.55);
  const head = new THREE.Group();
  head.position.set(0, 1.05, 0.28);
  head.add(box(0.62, 0.55, 0.55, fur));
  const eyes = [-1, 1].map((s) => {
    const eye = box(0.11, 0.14, 0.03, dark, s * 0.15, 0.06, 0.285);
    head.add(eye, box(0.035, 0.035, 0.03, lam(0xffffff), s * 0.15 + 0.02, 0.1, 0.3));
    return eye;
  });
  head.add(box(0.12, 0.09, 0.05, pink, 0, -0.05, 0.29), box(0.2, 0.05, 0.03, lam(0x8a2f2f), 0, -0.16, 0.285), box(0.1, 0.07, 0.03, lam(0xffffff), 0, -0.2, 0.285), box(0.11, 0.07, 0.03, lam(0xf29a9a), -0.2, -0.08, 0.285), box(0.11, 0.07, 0.03, lam(0xf29a9a), 0.2, -0.08, 0.285));
  const ears = [-1, 1].map((s) => {
    const ear = new THREE.Group();
    ear.position.set(s * 0.16, 0.28, 0);
    ear.add(box(0.15, 0.62, 0.1, fur, 0, 0.31, 0), box(0.08, 0.5, 0.04, pink, 0, 0.3, 0.04));
    head.add(ear);
    return ear;
  });
  const legs = [[-0.2, 0.35], [0.2, 0.35], [-0.2, -0.3], [0.2, -0.3]].map(([x, z]) => {
    const l = box(0.2, 0.3, 0.24, fur, x, 0.15, z);
    root.add(l);
    return l;
  });
  root.add(body, tail, head);
  const m = mood();
  return {
    group: g,
    setEmotion: (e, s = 1.6) => m.set(e, s),
    jump: () => m.jump(),
    wave: (s = 1.6) => m.wave(s),
    animate(t, speed) {
      m.tick(t);
      const e = m.e;
      const joy = e === 'joy' || e === 'celebrate' || e === 'happy';
      const hop = Math.abs(Math.sin(t * (joy ? 8 : 10))) * (joy ? 0.35 : 0.2) * (e === 'celebrate' || speed > 0.1 ? 1 : 0);
      root.position.y = hop + m.hop * 0.9;
      head.rotation.z = e === 'curious' ? 0.25 : Math.sin(t * 1.4) * 0.04;
      head.rotation.x = e === 'sad' ? 0.3 : 0;
      ears.forEach((ear, i) => {
        const s = i === 0 ? -1 : 1;
        ear.rotation.z = e === 'sad' ? s * 0.9 : e === 'surprise' ? 0 : s * (0.12 + Math.sin(t * 2.2 + i) * 0.05) + (m.waving ? Math.sin(t * 14 + i) * 0.35 : 0);
        ear.rotation.x = e === 'sad' ? 0.5 : 0;
      });
      const closed = Math.sin(t * 0.9) > 0.985 || e === 'joy' || e === 'celebrate';
      eyes.forEach((eye) => (eye.scale.y = closed ? 0.2 : e === 'surprise' ? 1.3 : 1));
      legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 10 + (i % 2) * Math.PI) * 0.4 * Math.min(1, speed)));
    },
  };
}

/** Abelha de blocos: paira no ar com asas a bater. */
export function buildBee(): Avatar3D {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.scale.setScalar(1.5);
  g.add(root, shadow());
  const yellow = lam(0xffd23f);
  const black = lam(0x2b2b2b);
  const body = new THREE.Group();
  body.position.y = 1.3;
  body.add(box(0.7, 0.6, 0.62, yellow, 0, 0, 0), box(0.72, 0.62, 0.14, black, 0, 0, -0.1), box(0.72, 0.62, 0.14, black, 0, 0, 0.12), box(0.3, 0.3, 0.1, black, 0, 0.02, -0.38));
  const face = new THREE.Group();
  face.position.set(0, 0.04, 0.32);
  const eyes = [-1, 1].map((s) => {
    const eye = box(0.13, 0.16, 0.03, lam(0xffffff), s * 0.15, 0.04, 0.0);
    eye.add(box(0.07, 0.1, 0.03, black, 0, 0, 0.012));
    face.add(eye);
    return eye;
  });
  const smile = box(0.2, 0.04, 0.03, lam(0x8a2f2f), 0, -0.14, 0);
  face.add(smile, box(0.1, 0.06, 0.03, lam(0xf29a9a), -0.24, -0.1, 0), box(0.1, 0.06, 0.03, lam(0xf29a9a), 0.24, -0.1, 0));
  body.add(face);
  const wing = lam(0xcdeeff);
  const wings = [-1, 1].map((s) => {
    const w = box(0.5, 0.06, 0.34, new THREE.MeshLambertMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.8 }), s * 0.45, 0.4, -0.05);
    body.add(w);
    return w;
  });
  void wing;
  root.add(body);
  const m = mood();
  return {
    group: g,
    setEmotion: (e, s = 1.6) => m.set(e, s),
    jump: () => m.jump(),
    wave: (s = 1.6) => m.wave(s),
    animate(t) {
      m.tick(t);
      const e = m.e;
      const fast = e === 'celebrate' || e === 'joy';
      body.position.y = 1.3 + Math.sin(t * (fast ? 4 : 2)) * (fast ? 0.35 : 0.14) + m.hop * 0.8;
      body.rotation.z = Math.sin(t * 1.5) * 0.08 + (fast ? Math.sin(t * 6) * 0.15 : 0);
      body.rotation.x = e === 'sad' ? 0.25 : 0;
      wings.forEach((w, i) => (w.rotation.z = (i === 0 ? 1 : -1) * Math.sin(t * 40) * 0.6));
      eyes.forEach((x) => (x.scale.y = e === 'surprise' ? 1.3 : fast ? 0.3 : 1));
      smile.scale.x = e === 'sad' ? 0.5 : fast ? 1.4 : 1;
      smile.position.y = e === 'sad' ? -0.18 : -0.14;
    },
  };
}
