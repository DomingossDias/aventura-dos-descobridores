import { PALAVRAS_SPOTS } from '../art/scenes';
import { store } from '../core/store';
import { ExploreScene, Spot, WalkArea } from './Explore';

export class PalavrasScene extends ExploreScene {
  protected bgKey = 'bg-palavras';
  protected area: WalkArea = { minX: 80, maxX: 1200, minY: 480, maxY: 695 };
  protected avatarH = 150;

  constructor() {
    super('Palavras');
  }

  protected startPoint() {
    return { x: PALAVRAS_SPOTS.start.x, y: PALAVRAS_SPOTS.start.y };
  }

  protected decorate() {
    const S = PALAVRAS_SPOTS;
    if (store.isDone('palavras-silabas')) {
      const b = this.add.image(S.bookSprite.x, S.bookSprite.y, 'book').setDisplaySize(90, 84).setDepth(800).setAlpha(0);
      this.tweens.add({ targets: b, alpha: 1, duration: 600 });
      this.tweens.add({ targets: b, y: S.bookSprite.y - 12, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    if (store.isDone('palavras-historia')) {
      const f = this.add.image(S.fireSprite.x, S.fireSprite.y, 'fire').setDisplaySize(80, 100).setOrigin(0.5, 1).setDepth(S.fireSprite.y);
      this.tweens.add({ targets: f, scaleY: f.scaleY * 1.08, scaleX: f.scaleX * 0.95, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.add.particles(S.fireSprite.x, S.fireSprite.y - 70, 'sparkle', {
        speedY: { min: -70, max: -35 }, speedX: { min: -18, max: 18 }, scale: { start: 0.3, end: 0 }, alpha: { start: 1, end: 0 }, lifespan: 1600, frequency: 300, tint: 0xffa63d,
      }).setDepth(1000);
    }
    if (store.isDone('palavras-erros')) {
      const l = this.add.image(S.lupaSprite.x, S.lupaSprite.y, 'lupa').setDisplaySize(84, 84).setDepth(S.lupaSprite.y).setAlpha(0);
      this.tweens.add({ targets: l, alpha: 1, duration: 600 });
      this.tweens.add({ targets: l, angle: { from: -8, to: 8 }, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    // pirilampos
    for (let i = 0; i < 9; i++) {
      const g = this.add.image(80 + Math.random() * 1120, 180 + Math.random() * 480, 'sparkle').setScale(0.22).setAlpha(0).setDepth(5).setTint(0xfff3b0);
      this.tweens.add({ targets: g, alpha: { from: 0, to: 0.9 }, x: g.x + 40, y: g.y - 30, duration: 2200, yoyo: true, repeat: -1, delay: i * 500, ease: 'Sine.easeInOut' });
    }
  }

  protected buildSpots(): Spot[] {
    const S = PALAVRAS_SPOTS;
    const mk = (id: string, label: string, p: { x: number; y: number }, mx: number, my: number): Spot => ({
      id, label, x: p.x, y: p.y, mx, my, done: store.isDone(id), onEnter: () => this.api.openMission(id),
    });
    return [
      mk('palavras-silabas', 'A Árvore das Sílabas', S.silabas, 330, 470),
      mk('palavras-historia', 'A Fogueira', S.historia, 720, 500),
      mk('palavras-erros', 'As Placas', S.erros, 1010, 450),
    ];
  }
}
