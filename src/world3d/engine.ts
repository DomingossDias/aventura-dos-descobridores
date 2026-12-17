import * as THREE from 'three';
import { GIVERS } from '../art/npcs';
import { audio } from '../audio/audio';
import { store } from '../core/store';
import { worldHasFocus } from '../ui/dom';
import { Avatar3D, buildAvatar } from './avatar3d';
import { findPath, nearestWalkable, P2 } from './land';
import { Built, BUILDERS, SceneKey, SpotDef, WorldApi } from './maps';

const WALK_SPEED = 8; // blocos por segundo
const NEAR = 3.4;

const isTouch = () => window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

/** Mundo 3D de blocos: terreno, câmara que segue o avatar, toque/rato/teclado, etiquetas e dicas. */
export class World3D {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.5, 400);
  private sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
  private hemi = new THREE.HemisphereLight(0xcfeaff, 0x8a8f5a, 1.5);
  private ui: HTMLElement;
  private hint: HTMLButtonElement;
  private labelBox: HTMLElement;
  private labels = new Map<string, HTMLButtonElement>();
  private built: Built | null = null;
  private terrain: THREE.Mesh | null = null;
  private dynamic: THREE.Object3D[] = [];
  private npcs: { av: Avatar3D; p: P2 }[] = [];
  private beacons: { g: THREE.Group; ph: number; spot: SpotDef }[] = [];
  private clouds: THREE.Group[] = [];
  private bursts: { m: THREE.Mesh; v: THREE.Vector3; life: number }[] = [];
  private water: THREE.MeshLambertMaterial | null = null;
  private player: Avatar3D | null = null;
  private p = { x: 0, y: 0, z: 0, h: 4, face: 0, speed: 0 };
  private path: P2[] = [];
  private pending: SpotDef | null = null;
  private yaw = 0.7;
  private pitch = 0.86;
  private zoom = 1;
  private cam = new THREE.Vector3();
  private keys = new Set<string>();
  private running = false;
  private raf = 0;
  private last = 0;
  private t = 0;
  private near: SpotDef | null = null;
  private ray = new THREE.Raycaster();
  private ptr: { id: number; x: number; y: number; moved: boolean } | null = null;
  private bound = false;

  constructor(public api: WorldApi, private host: HTMLElement) {
    if (location.search.includes('debug3d')) (window as unknown as Record<string, unknown>).__w3d = this; // só para capturas de verificação
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.setAttribute('aria-label', 'Mundo da aventura em 3D. Toca no chão para andar.');
    this.renderer.domElement.setAttribute('role', 'img');
    host.append(this.renderer.domElement);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(isTouch() ? 1024 : 2048, isTouch() ? 1024 : 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 120;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.06;
    this.scene.add(this.hemi, this.sun, this.sun.target);

    this.ui = document.createElement('div');
    this.ui.className = 'world-ui';
    this.labelBox = document.createElement('div');
    this.labelBox.className = 'world-labels';
    this.hint = document.createElement('button');
    this.hint.type = 'button';
    this.hint.className = 'world-hint';
    this.hint.hidden = true;
    this.hint.addEventListener('click', () => {
      audio.unlock();
      this.activateNearest();
    });
    const rot = (dir: number, label: string, txt: string) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'world-rot';
      b.setAttribute('aria-label', label);
      b.textContent = txt;
      b.addEventListener('click', () => (this.yaw += dir * 0.5));
      return b;
    };
    const rotBox = document.createElement('div');
    rotBox.className = 'world-rotbox';
    rotBox.append(rot(-1, 'Rodar a câmara para a esquerda', '⟲'), rot(1, 'Rodar a câmara para a direita', '⟳'));
    this.ui.append(this.labelBox, this.hint, rotBox);
    host.append(this.ui);

    new ResizeObserver(() => this.resize()).observe(host);
    this.bind();
  }

  /* ------------------------------ ciclo de vida ------------------------------ */

  show(key: SceneKey) {
    this.clear();
    this.host.dataset.scene = key;
    const b = BUILDERS[key](this.api);
    this.built = b;
    this.scene.background = new THREE.Color(b.sky);
    this.scene.fog = new THREE.Fog(b.sky, 55, 140);
    const L = b.land;

    this.terrain = L.vox.build();
    this.terrain.castShadow = true;
    this.terrain.receiveShadow = true;
    this.scene.add(this.terrain);
    this.dynamic.push(this.terrain);
    const water = L.water.build();
    this.water = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false });
    water.material = this.water;
    water.receiveShadow = true;
    this.scene.add(water);
    this.dynamic.push(water);
    this.scene.add(b.extras);
    this.dynamic.push(b.extras);
    b.extras.traverse((o) => ((o as THREE.Mesh).isMesh ? ((o as THREE.Mesh).castShadow = true) : 0));

    // personagens que dão as missões
    for (const s of b.spots) {
      if (!s.npc || !GIVERS[s.npc] || !s.npcAt) continue;
      const av = buildAvatar(GIVERS[s.npc]);
      av.group.position.set(s.npcAt.x + 0.5, L.top(Math.floor(s.npcAt.x), Math.floor(s.npcAt.z)), s.npcAt.z + 0.5);
      av.group.rotation.y = Math.atan2(s.x - s.npcAt.x, s.z - s.npcAt.z);
      this.shadows(av.group);
      L.block(Math.floor(s.npcAt.x), Math.floor(s.npcAt.z));
      this.scene.add(av.group);
      this.dynamic.push(av.group);
      this.npcs.push({ av, p: s.npcAt });
    }

    // marcadores das missões (diamante + feixe + chão dourado)
    for (const s of b.spots) {
      if (s.locked) continue;
      const g = new THREE.Group();
      const col = s.done ? 0x4ade80 : 0xffc93c;
      const gem = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.55 }));
      gem.rotation.set(Math.PI / 4, 0, Math.PI / 4);
      gem.position.y = 2.7;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6, 0.28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.28, depthWrite: false }));
      beam.position.y = 3;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 3), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, depthWrite: false }));
      pad.position.y = 0.06;
      g.add(gem, beam, pad);
      g.position.set(s.x + 0.5, L.top(s.x, s.z), s.z + 0.5);
      this.scene.add(g);
      this.dynamic.push(g);
      this.beacons.push({ g, ph: Math.random() * 6, spot: s });
    }

    // nuvens
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      const m = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xaec8e0, emissiveIntensity: 0.55 });
      const n = 4 + Math.floor(Math.random() * 4);
      for (let k = 0; k < n; k++) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(3 + Math.random() * 3, 1.4, 2.5 + Math.random() * 2), m);
        c.position.set(k * 2.6 - n * 1.3, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 2);
        g.add(c);
      }
      g.position.set(Math.random() * (L.w + 40) - 20, 26 + Math.random() * 8, Math.random() * (L.d + 20) - 10);
      this.scene.add(g);
      this.dynamic.push(g);
      this.clouds.push(g);
    }

    // avatar do jogador
    const cfg = store.data.profile?.avatar;
    if (cfg) {
      this.player = buildAvatar(cfg);
      this.shadows(this.player.group);
      this.scene.add(this.player.group);
      this.dynamic.push(this.player.group);
    }
    const st = nearestWalkable(L, Math.floor(b.start.x), Math.floor(b.start.z)) ?? b.start;
    this.p = { x: st.x + 0.5, z: st.z + 0.5, y: L.top(Math.floor(st.x), Math.floor(st.z)), h: L.top(Math.floor(st.x), Math.floor(st.z)), face: Math.PI * 0.15, speed: 0 };
    if (this.player) this.player.group.position.set(this.p.x, this.p.y, this.p.z);
    this.cam.set(this.p.x, this.p.y + 1.2, this.p.z);
    this.path = [];
    this.pending = null;
    this.buildLabels();
    this.resize();
    this.frame(true);
  }

  private shadows(o: THREE.Object3D) {
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (m.isMesh && !(m.material as THREE.Material).transparent) m.castShadow = true;
    });
  }

  private clear() {
    for (const o of this.dynamic) {
      this.scene.remove(o);
      o.traverse((c) => {
        const m = c as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
    }
    this.dynamic = [];
    this.npcs = [];
    this.beacons = [];
    this.clouds = [];
    this.bursts = [];
    this.terrain = null;
    this.player = null;
    this.labels.forEach((l) => l.remove());
    this.labels.clear();
    this.near = null;
    this.hint.hidden = true;
  }

  private buildLabels() {
    for (const s of this.built!.spots) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'world-label' + (s.locked ? ' locked' : '') + (s.done ? ' done' : '');
      b.textContent = (s.done ? '✓ ' : '') + s.label;
      b.setAttribute('aria-label', s.locked ? `${s.label} (escondido no nevoeiro)` : s.label);
      b.addEventListener('click', () => {
        audio.unlock();
        audio.play('tap');
        this.goTo(s.id);
      });
      this.labelBox.append(b);
      this.labels.set(s.id, b);
    }
  }

  setRunning(on: boolean) {
    if (on === this.running) return;
    this.running = on;
    if (on) {
      this.resize();
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.loop);
    } else cancelAnimationFrame(this.raf);
  }

  private resize() {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private loop = (now: number) => {
    if (!this.running) return;
    const dt = Math.min(0.25, (now - this.last) / 1000);
    this.last = now;
    this.update(dt);
    this.frame();
    this.raf = requestAnimationFrame(this.loop);
  };

  /* ------------------------------ entradas ------------------------------ */

  private bind() {
    if (this.bound) return;
    this.bound = true;
    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => {
      if (this.ptr) return;
      audio.unlock();
      (document.activeElement as HTMLElement | null)?.blur?.();
      this.ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      const p = this.ptr;
      if (!p || p.id !== e.pointerId) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (!p.moved && Math.hypot(dx, dy) < 8) return;
      p.moved = true;
      this.yaw -= dx * 0.006;
      this.pitch = Math.min(1.18, Math.max(0.55, this.pitch + dy * 0.003));
      p.x = e.clientX;
      p.y = e.clientY;
    });
    const up = (e: PointerEvent) => {
      const p = this.ptr;
      if (!p || p.id !== e.pointerId) return;
      this.ptr = null;
      if (!p.moved && e.type === 'pointerup') this.groundClick(e.clientX, e.clientY);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoom = Math.min(1.5, Math.max(0.65, this.zoom * (e.deltaY > 0 ? 1.08 : 0.92)));
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (!this.running || !worldHasFocus() || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(k)) {
        this.keys.add(k);
        e.preventDefault();
      } else if (k === 'KeyQ') this.yaw -= 0.4;
      else if (k === 'KeyE') this.yaw += 0.4;
      else if ((k === 'Enter' || k === 'Space') && tag !== 'BUTTON') {
        e.preventDefault();
        this.activateNearest();
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  private groundClick(cx: number, cy: number) {
    if (!this.terrain || !this.built) return;
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), this.camera);
    const hit = this.ray.intersectObject(this.terrain, false)[0];
    if (!hit) return;
    const n = hit.face?.normal ?? new THREE.Vector3(0, 1, 0);
    const px = hit.point.x + (n.y > 0.5 ? 0 : n.x * 0.5);
    const pz = hit.point.z + (n.y > 0.5 ? 0 : n.z * 0.5);
    // clicar junto a uma missão = ir à missão
    for (const s of this.built.spots) {
      if (Math.hypot(px - (s.x + 0.5), pz - (s.z + 0.5)) < 1.8) {
        audio.play('tap');
        this.goTo(s.id);
        return;
      }
    }
    this.pending = null;
    this.walkTo(Math.floor(px), Math.floor(pz));
  }

  /* ------------------------------ andar ------------------------------ */

  goTo(id: string) {
    const s = this.built?.spots.find((x) => x.id === id);
    if (!s) return;
    this.pending = s;
    this.walkTo(s.x, s.z);
  }

  private walkTo(tx: number, tz: number) {
    const L = this.built!.land;
    const goal = L.walkable(tx, tz) ? { x: tx, z: tz } : nearestWalkable(L, tx, tz);
    if (!goal) return;
    const from = { x: Math.floor(this.p.x), z: Math.floor(this.p.z) };
    const cells = findPath(L, from, goal);
    if (!cells) {
      if (this.pending) {
        this.api.say('Ainda não consigo chegar lá. Há um rio no caminho!');
        this.pending = null;
      }
      this.path = [];
      return;
    }
    this.path = this.smooth([{ x: this.p.x, z: this.p.z }, ...cells.slice(1)]).slice(1);
    if (!this.path.length) this.arrive();
  }

  /** Corta curvas desnecessárias: salta pontos se o caminho em linha reta estiver livre. */
  private smooth(pts: P2[]): P2[] {
    const L = this.built!.land;
    const clear = (a: P2, b: P2) => {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25);
      let h = L.top(Math.floor(a.x), Math.floor(a.z));
      for (let i = 1; i <= n; i++) {
        const x = a.x + ((b.x - a.x) * i) / n;
        const z = a.z + ((b.z - a.z) * i) / n;
        if (!L.stand(x, z, h)) return false;
        h = L.top(Math.floor(x), Math.floor(z));
      }
      return true;
    };
    const out = [pts[0]];
    let i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !clear(pts[i], pts[j])) j--;
      out.push(pts[j]);
      i = j;
    }
    return out;
  }

  private arrive() {
    const s = this.pending;
    this.pending = null;
    if (s) this.trigger(s);
  }

  private trigger(s: SpotDef) {
    if (s.locked) {
      this.api.lockedRegion(s.id);
      return;
    }
    this.burst(s.x + 0.5, this.built!.land.top(s.x, s.z) + 1.2, s.z + 0.5);
    audio.play('pop');
    s.onEnter();
  }

  private activateNearest() {
    if (!worldHasFocus() || !this.running) return;
    if (this.near) this.trigger(this.near);
  }

  private burst(x: number, y: number, z: number) {
    const geo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffd23f });
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.bursts.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 6, 3 + Math.random() * 4, (Math.random() - 0.5) * 6), life: 0.9 });
    }
  }

  /* ------------------------------ por frame ------------------------------ */

  private update(dt: number) {
    const b = this.built;
    if (!b) return;
    this.t += dt;
    const L = b.land;
    const p = this.p;

    // teclado (relativo à câmara)
    const free = worldHasFocus();
    const k = this.keys;
    let ix = (k.has('ArrowRight') || k.has('KeyD') ? 1 : 0) - (k.has('ArrowLeft') || k.has('KeyA') ? 1 : 0);
    let iz = (k.has('ArrowUp') || k.has('KeyW') ? 1 : 0) - (k.has('ArrowDown') || k.has('KeyS') ? 1 : 0);
    if (!free) ix = iz = 0;
    let moving = false;
    let mx = 0;
    let mz = 0;
    if (ix || iz) {
      this.path = [];
      this.pending = null;
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const rx = Math.cos(this.yaw);
      const rz = -Math.sin(this.yaw);
      mx = fx * iz + rx * ix;
      mz = fz * iz + rz * ix;
      const len = Math.hypot(mx, mz) || 1;
      mx = (mx / len) * WALK_SPEED * dt;
      mz = (mz / len) * WALK_SPEED * dt;
      if (L.stand(p.x + mx, p.z, p.h)) p.x += mx;
      if (L.stand(p.x, p.z + mz, p.h)) p.z += mz;
      moving = true;
    } else if (this.path.length) {
      const w = this.path[0];
      const dx = w.x - p.x;
      const dz = w.z - p.z;
      const d = Math.hypot(dx, dz);
      const step = WALK_SPEED * dt;
      if (d <= step) {
        p.x = w.x;
        p.z = w.z;
        this.path.shift();
        if (!this.path.length) this.arrive();
      } else {
        mx = (dx / d) * step;
        mz = (dz / d) * step;
        p.x += mx;
        p.z += mz;
      }
      moving = true;
    }
    p.h = L.top(Math.floor(p.x), Math.floor(p.z)) || p.h;
    p.y += (p.h - p.y) * Math.min(1, dt * 16);
    if (moving && (mx || mz)) {
      let da = Math.atan2(mx, mz) - p.face;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      p.face += da * Math.min(1, dt * 14);
    }
    p.speed += ((moving ? 1 : 0) - p.speed) * Math.min(1, dt * 10);
    if (this.player) {
      this.player.group.position.set(p.x, p.y, p.z);
      this.player.group.rotation.y = p.face;
      this.player.animate(this.t, p.speed);
    }

    // personagens e cenário vivo
    for (const n of this.npcs) {
      n.av.animate(this.t + n.p.x, 0);
      const dx = p.x - n.av.group.position.x;
      const dz = p.z - n.av.group.position.z;
      if (Math.hypot(dx, dz) < 7) n.av.group.rotation.y = Math.atan2(dx, dz);
    }
    for (const bc of this.beacons) {
      const gem = bc.g.children[0];
      gem.position.y = 2.7 + Math.sin(this.t * 2 + bc.ph) * 0.25;
      gem.rotation.y = this.t * 1.4;
      (bc.g.children[2] as THREE.Mesh).scale.setScalar(1 + Math.sin(this.t * 3 + bc.ph) * 0.06);
    }
    for (const c of this.clouds) {
      c.position.x += dt * 0.9;
      if (c.position.x > L.w + 25) c.position.x = -25;
    }
    if (this.water) this.water.color.setHSL(0.56, 0.45, 0.82 + Math.sin(this.t * 1.2) * 0.06);
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const s = this.bursts[i];
      s.life -= dt;
      s.v.y -= 14 * dt;
      s.m.position.addScaledVector(s.v, dt);
      s.m.scale.setScalar(Math.max(0.01, s.life / 0.9));
      if (s.life <= 0) {
        this.scene.remove(s.m);
        this.bursts.splice(i, 1);
      }
    }
    b.tick?.(this.t, dt);

    // dica «entrar» quando se está junto de uma missão
    let near: SpotDef | null = null;
    let bd = NEAR;
    for (const s of b.spots) {
      const d = Math.hypot(p.x - (s.x + 0.5), p.z - (s.z + 0.5));
      if (d < bd) {
        bd = d;
        near = s;
      }
    }
    if (near !== this.near) {
      this.near = near;
      this.hint.hidden = !near;
      if (near) this.hint.textContent = isTouch() ? 'Toca aqui para entrar' : 'Prime Enter ou clica aqui';
    }
  }

  private frame(force = false) {
    if (!this.built) return;
    const p = this.p;
    const target = new THREE.Vector3(p.x, p.y + 1.2, p.z);
    this.cam.lerp(target, force ? 1 : 0.12);
    const asp = this.camera.aspect;
    const dist = this.built.camDist * this.zoom * (asp < 1.3 ? Math.min(1.7, 1.3 / asp) : 1);
    const cp = Math.cos(this.pitch);
    this.camera.position.set(this.cam.x + Math.sin(this.yaw) * cp * dist, this.cam.y + Math.sin(this.pitch) * dist, this.cam.z + Math.cos(this.yaw) * cp * dist);
    this.camera.lookAt(this.cam);
    this.sun.position.set(this.cam.x - 22, this.cam.y + 34, this.cam.z + 16);
    this.sun.target.position.copy(this.cam);
    this.sun.target.updateMatrixWorld();

    // etiquetas por cima dos locais
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    const v = new THREE.Vector3();
    const big = isTouch();
    for (const s of this.built.spots) {
      const el = this.labels.get(s.id);
      if (!el) continue;
      v.set(s.x + 0.5, this.built.land.top(s.x, s.z) + (s.locked ? 7.5 : 4.4), s.z + 0.5).project(this.camera);
      const vis = v.z < 1 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15;
      el.style.display = vis ? '' : 'none';
      if (vis) {
        el.style.transform = `translate(${((v.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-v.y * 0.5 + 0.5) * h).toFixed(1)}px) translate(-50%, -100%)`;
        el.classList.toggle('big', big);
      }
    }
    this.renderer.render(this.scene, this.camera);
  }
}
