import Phaser from 'phaser';
import { audio } from '../audio/audio';
import { worldHasFocus } from '../ui/dom';
import type { WorldApi } from './game';

export interface Spot {
  id: string;
  label: string;
  /** onde o avatar pára */
  x: number;
  y: number;
  /** onde fica o marcador */
  mx: number;
  my: number;
  locked?: boolean;
  done?: boolean;
  onEnter: () => void;
}

export interface WalkArea {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** Base comum: fundo, nuvens, avatar a andar, marcadores clicáveis, teclado. */
export abstract class ExploreScene extends Phaser.Scene {
  protected avatar!: Phaser.GameObjects.Container;
  protected body!: Phaser.GameObjects.Image;
  protected spots: Spot[] = [];
  protected walkTween: Phaser.Tweens.Tween | null = null;
  protected bobTween: Phaser.Tweens.Tween | null = null;
  protected pending: Spot | null = null;
  protected abstract bgKey: string;
  protected abstract area: WalkArea;
  protected avatarH = 120;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private kbMoving = false;
  private nearHint!: Phaser.GameObjects.Text;
  protected get api(): WorldApi {
    return this.registry.get('api');
  }

  protected abstract buildSpots(): Spot[];
  protected abstract startPoint(): { x: number; y: number };
  protected decorate(): void {}

  create() {
    this.cameras.main.fadeIn(450, 255, 255, 255);
    this.add.image(640, 360, this.bgKey).setDisplaySize(1280, 720);
    this.drift();
    this.decorate();
    this.spots = this.buildSpots();
    this.spots.forEach((s) => this.makeMarker(s));
    const p = this.startPoint();
    this.avatar = this.add.container(p.x, p.y);
    const shadow = this.add.ellipse(0, 0, this.avatarH * 0.55, this.avatarH * 0.14, 0x1b2a41, 0.25);
    this.body = this.add.image(0, 0, 'avatar').setOrigin(0.5, 1);
    this.body.setScale(this.avatarH / this.body.height);
    this.avatar.add([shadow, this.body]);
    this.avatar.setDepth(p.y);
    this.idleBob();
    // Em ecrãs de toque não há Enter: a dica é um botão que se toca (e também se clica com o rato).
    const touch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.nearHint = this.add.text(0, 0, touch ? 'Toca aqui para entrar' : 'Prime Enter ou clica aqui', {
      fontFamily: '"Nunito Variable", sans-serif', fontSize: touch ? '40px' : '22px', fontStyle: '800', color: '#1b2a41', backgroundColor: '#ffd24df2',
      padding: touch ? { x: 22, y: 12 } : { x: 12, y: 6 },
    }).setOrigin(0.5, 1).setVisible(false);
    this.nearHint.setInteractive({ useHandCursor: true });
    this.nearHint.on('pointerdown', () => {
      audio.unlock();
      this.activateNearest();
    });

    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer, over: unknown[]) => {
      audio.unlock();
      if (over.length) return;
      this.pending = null;
      this.walkTo(ptr.worldX, ptr.worldY);
    });
    if (this.input.keyboard) {
      this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,ENTER,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
      this.input.keyboard.on('keydown-ENTER', () => this.activateNearest());
      this.input.keyboard.on('keydown-SPACE', () => this.activateNearest());
    }
    this.registry.set('scene', this);
  }

  /** Nuvens suaves que atravessam o céu. */
  private drift() {
    [[120, 70, 0.9, 70000], [700, 120, 0.7, 90000], [1100, 40, 0.8, 80000]].forEach(([x, y, s, d]) => {
      const c = this.add.image(x, y, 'cloud').setScale(s * 0.55).setAlpha(0.85).setDepth(1);
      this.tweens.add({ targets: c, x: x + 1500, duration: d, repeat: -1, onRepeat: () => (c.x = -250) });
    });
  }

  private makeMarker(s: Spot) {
    const c = this.add.container(s.mx, s.my).setDepth(900);
    if (s.locked) {
      const fog = this.add.image(0, 20, 'fog').setScale(0.7).setAlpha(0.97);
      c.add(fog);
      this.tweens.add({ targets: fog, y: 14, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else {
      const m = this.add.image(0, 0, s.done ? 'marker-done' : 'marker').setScale(0.6);
      c.add(m);
      this.tweens.add({ targets: m, y: -10, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    const t = this.add.text(0, s.locked ? 70 : 52, s.label, {
      fontFamily: '"Baloo 2", "Nunito Variable", sans-serif', fontSize: '26px', fontStyle: '800', color: '#ffffff',
      stroke: '#1b2a41', strokeThickness: 7,
    }).setOrigin(0.5);
    c.add(t);
    const hit = s.locked ? new Phaser.Geom.Rectangle(-110, -50, 220, 150) : new Phaser.Geom.Rectangle(-60, -60, 120, 150);
    c.setSize(hit.width, hit.height);
    c.setInteractive(hit, Phaser.Geom.Rectangle.Contains);
    c.input!.cursor = 'pointer';
    c.on('pointerdown', () => {
      audio.unlock();
      audio.play('tap');
      this.goTo(s.id);
    });
  }

  goTo(id: string) {
    const s = this.spots.find((x) => x.id === id);
    if (!s) return;
    this.pending = s;
    this.walkTo(s.x, s.y);
  }

  protected clamp(x: number, y: number) {
    return {
      x: Phaser.Math.Clamp(x, this.area.minX, this.area.maxX),
      y: Phaser.Math.Clamp(y, this.area.minY, this.area.maxY),
    };
  }

  protected walkTo(tx: number, ty: number) {
    const t = this.clamp(tx, ty);
    const dist = Phaser.Math.Distance.Between(this.avatar.x, this.avatar.y, t.x, t.y);
    this.walkTween?.stop();
    if (dist < 6) {
      this.arrive();
      return;
    }
    this.body.setFlipX(t.x < this.avatar.x);
    this.startHop();
    this.walkTween = this.tweens.add({
      targets: this.avatar, x: t.x, y: t.y, duration: Math.max(250, dist * 3.6), ease: 'Sine.easeInOut',
      onUpdate: () => this.avatar.setDepth(this.avatar.y),
      onComplete: () => {
        this.idleBob();
        this.arrive();
      },
    });
  }

  private arrive() {
    const s = this.pending;
    this.pending = null;
    if (s) this.trigger(s);
  }

  protected trigger(s: Spot) {
    if (s.locked) {
      this.api.lockedRegion(s.id);
      return;
    }
    this.sparkle(s.mx, s.my);
    audio.play('pop');
    s.onEnter();
  }

  private activateNearest() {
    if (!worldHasFocus()) return;
    const near = this.nearest();
    if (near) this.trigger(near);
  }

  private nearest(): Spot | null {
    let best: Spot | null = null;
    let bd = 90;
    for (const s of this.spots) {
      const d = Phaser.Math.Distance.Between(this.avatar.x, this.avatar.y, s.x, s.y);
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  }

  private idleBob() {
    this.bobTween?.stop();
    this.body.setAngle(0).setY(0);
    this.bobTween = this.tweens.add({ targets: this.body, scaleY: this.body.scaleX * 1.03, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private startHop() {
    this.bobTween?.stop();
    this.body.setScale(this.avatarH / this.body.height);
    this.bobTween = this.tweens.add({ targets: this.body, y: -9, angle: { from: -4, to: 4 }, duration: 170, yoyo: true, repeat: -1, ease: 'Sine.easeOut' });
  }

  protected sparkle(x: number, y: number) {
    this.add.particles(x, y, 'sparkle', {
      speed: { min: 60, max: 180 }, angle: { min: 200, max: 340 }, scale: { start: 0.5, end: 0 },
      lifespan: 800, quantity: 14, gravityY: 160, emitting: false,
    }).setDepth(1000).explode(14);
  }

  update() {
    // sem diálogo/painel/missão por cima: só então o teclado pertence ao mundo (e não bloqueia Enter/Espaço dos botões)
    const free = worldHasFocus();
    const kb = this.game.input.keyboard;
    if (kb && kb.enabled !== free) kb.enabled = free;
    if (!this.keys || !free) {
      if (this.kbMoving) {
        this.kbMoving = false;
        this.idleBob();
      }
      return;
    }
    const k = this.keys;
    const dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
    const dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
    if (dx || dy) {
      this.walkTween?.stop();
      this.pending = null;
      if (!this.kbMoving) {
        this.kbMoving = true;
        this.startHop();
      }
      const len = Math.hypot(dx, dy);
      const p = this.clamp(this.avatar.x + (dx / len) * 5, this.avatar.y + (dy / len) * 3.5);
      this.avatar.setPosition(p.x, p.y).setDepth(p.y);
      if (dx) this.body.setFlipX(dx < 0);
    } else if (this.kbMoving) {
      this.kbMoving = false;
      this.idleBob();
    }
    const near = this.nearest();
    this.nearHint.setVisible(!!near && !this.walkTween?.isPlaying());
    if (near) this.nearHint.setPosition(this.avatar.x, this.avatar.y - this.avatarH - 14).setDepth(2000);
  }
}
