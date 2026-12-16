import { NUMEROS_SPOTS } from '../art/scenes';
import { store } from '../core/store';
import { ExploreScene, Spot, WalkArea } from './Explore';

export class NumerosScene extends ExploreScene {
  protected bgKey = 'bg-numeros';
  protected area: WalkArea = { minX: 80, maxX: 1200, minY: 470, maxY: 690 };
  protected avatarH = 150;

  constructor() {
    super('Numeros');
  }

  protected startPoint() {
    return { x: NUMEROS_SPOTS.start.x, y: NUMEROS_SPOTS.start.y };
  }

  /** O rio não se atravessa a pé: só pela ponte, depois de construída. */
  protected clamp(x: number, y: number) {
    const p = super.clamp(x, y);
    const left = 800 - (p.y - 400) * 0.31 - 22;
    const right = 880 + (p.y - 400) * 0.25 + 22;
    const onBridge = store.isDone('numeros-ponte') && Math.abs(p.y - 520) < 34;
    if (p.x > left && p.x < right && !onBridge) p.x = p.x < (left + right) / 2 ? left : right;
    return p;
  }

  protected decorate() {
    const S = NUMEROS_SPOTS;
    if (store.isDone('numeros-ponte')) {
      const b = this.add.image(S.bridgeSprite.x, S.bridgeSprite.y, 'bridge').setDisplaySize(224, 72).setDepth(S.bridgeSprite.y - 100);
      b.setAlpha(0);
      this.tweens.add({ targets: b, alpha: 1, duration: 600 });
    }
    if (store.isDone('numeros-tambores')) {
      const d = this.add.image(S.drumSprite.x, S.drumSprite.y, 'drum-gold').setDisplaySize(86, 86).setDepth(S.drumSprite.y);
      this.tweens.add({ targets: d, scale: d.scale * 1.06, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.add.particles(S.drumSprite.x, S.drumSprite.y - 40, 'note', {
        speedY: { min: -50, max: -30 }, speedX: { min: -20, max: 20 }, scale: { start: 0.35, end: 0.1 }, alpha: { start: 1, end: 0 }, lifespan: 2200, frequency: 900,
      }).setDepth(1000);
    }
    if (store.isDone('numeros-mercado')) {
      this.add.image(S.basketSprite.x, S.basketSprite.y, 'basket').setDisplaySize(90, 84).setDepth(S.basketSprite.y);
    }
    // brilho na água
    for (let i = 0; i < 6; i++) {
      const g = this.add.image(760 + Math.random() * 170, 430 + Math.random() * 260, 'sparkle').setScale(0.25).setAlpha(0).setDepth(2);
      this.tweens.add({ targets: g, alpha: { from: 0, to: 0.9 }, duration: 900, yoyo: true, repeat: -1, delay: i * 420 });
    }
  }

  protected buildSpots(): Spot[] {
    const S = NUMEROS_SPOTS;
    const mk = (id: string, label: string, p: { x: number; y: number }, my: number): Spot => ({
      id, label, x: p.x, y: p.y, mx: p.x + 20, my, done: store.isDone(id), onEnter: () => this.api.openMission(id),
    });
    return [
      mk('numeros-ponte', 'A Ponte', S.ponte, 440),
      mk('numeros-tambores', 'Os Tambores', S.tambores, 500),
      mk('numeros-mercado', 'A Colheita', S.mercado, 400),
    ];
  }
}
