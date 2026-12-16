import { WORLD_SPOTS } from '../art/scenes';
import { store } from '../core/store';
import { ExploreScene, Spot, WalkArea } from './Explore';

export class WorldScene extends ExploreScene {
  protected bgKey = 'bg-world';
  protected area: WalkArea = { minX: 130, maxX: 1150, minY: 150, maxY: 640 };
  protected avatarH = 108;

  constructor() {
    super('World');
  }

  protected startPoint() {
    const seen = store.data.visited.includes('numeros');
    return seen ? { x: WORLD_SPOTS.numeros.x + 70, y: WORLD_SPOTS.numeros.y + 30 } : { x: WORLD_SPOTS.centro.x, y: WORLD_SPOTS.centro.y + 40 };
  }

  protected buildSpots(): Spot[] {
    const S = WORLD_SPOTS;
    const mk = (id: string, label: string, locked: boolean): Spot => ({
      id, label, x: S[id as keyof typeof S].x, y: S[id as keyof typeof S].y + 40,
      mx: S[id as keyof typeof S].x, my: S[id as keyof typeof S].y - 60, locked,
      done: id === 'numeros' && ['numeros-ponte', 'numeros-tambores', 'numeros-mercado'].every((m) => store.isDone(m)),
      onEnter: () => this.api.openRegion(id),
    });
    return [
      mk('numeros', 'Reino dos Números', false),
      mk('palavras', 'Floresta das Palavras', true),
      mk('ciencia', 'Vale da Ciência', true),
      mk('decisoes', 'Cidade das Decisões', true),
    ];
  }
}
