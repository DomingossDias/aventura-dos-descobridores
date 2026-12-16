import { World3D } from './engine';
import type { SceneKey, WorldApi } from './maps';

export type { SceneKey, WorldApi };
export { World3D };

let world: World3D | null = null;

export async function ensureGame(api: WorldApi): Promise<World3D> {
  await document.fonts.load('800 24px "Baloo 2"');
  await document.fonts.load('700 18px "Nunito Variable"');
  if (world) {
    world.api = api;
    return world;
  }
  world = new World3D(api, document.getElementById('game')!);
  return world;
}

export async function showScene(w: World3D, key: SceneKey) {
  w.show(key);
}

export function setGameRunning(w: World3D | null, on: boolean) {
  w?.setRunning(on);
}
