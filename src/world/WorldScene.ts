import { WORLD_SPOTS } from '../art/scenes';
import { store } from '../core/store';
import { regionById, regionDone } from '../missions/regions';
import { ExploreScene, Spot, WalkArea } from './Explore';

export class WorldScene extends ExploreScene {
  protected bgKey = 'bg-world';
  protected area: WalkArea = { minX: 130, maxX: 1150, minY: 150, maxY: 640 };
  protected avatarH = 108;

  constructor() {
    super('World');
  }

  protected startPoint() {
    const last = [...store.data.visited].reverse().find((id) => id === 'palavras' || id === 'numeros') as 'palavras' | 'numeros' | undefined;
    return last ? { x: WORLD_SPOTS[last].x + 70, y: WORLD_SPOTS[last].y + 30 } : { x: WORLD_SPOTS.centro.x, y: WORLD_SPOTS.centro.y + 40 };
  }

  protected buildSpots(): Spot[] {
    const S = WORLD_SPOTS;
    const mk = (id: string, label: string): Spot => {
      const reg = regionById(id);
      return {
        id, label, x: S[id as keyof typeof S].x, y: S[id as keyof typeof S].y + 40,
        mx: S[id as keyof typeof S].x, my: S[id as keyof typeof S].y - 60,
        // regiões ainda por construir, ou por desbloquear, ficam no nevoeiro
        locked: !reg || !reg.unlock().open,
        done: !!reg && regionDone(reg),
        onEnter: () => this.api.openRegion(id),
      };
    };
    return [
      mk('numeros', 'Reino dos Números'),
      mk('palavras', 'Floresta das Palavras'),
      mk('ciencia', 'Vale da Ciência'),
      mk('decisoes', 'Cidade das Decisões'),
    ];
  }
}
