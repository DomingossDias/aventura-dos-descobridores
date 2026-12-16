import Phaser from 'phaser';
import { avatarSVG } from '../art/avatar';
import {
  bridgeSprite, cloudSVG, goldenDrumSprite, lockedFogSVG, mangoBasketSprite, markerSVG,
  noteSVG, numerosRegionSVG, palavrasRegionSVG, sparkleSVG, worldMapSVG,
  bookSprite, campfireSprite, lupaSprite,
} from '../art/scenes';
import { store } from '../core/store';
import { NumerosScene } from './NumerosScene';
import { PalavrasScene } from './PalavrasScene';
import { WorldScene } from './WorldScene';

export interface WorldApi {
  openMission(id: string): void;
  openRegion(id: string): void;
  lockedRegion(id: string): void;
  say(text: string): void;
}

const DPR = Math.min(2, Math.max(1, Math.ceil(window.devicePixelRatio || 1)));

function loadImage(svg: string, w: number, h: number, scale: number): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.width = Math.round(w * scale);
    img.height = Math.round(h * scale);
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha a desenhar textura'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }
  create() {
    const add = async (key: string, svg: string, w: number, h: number, scale = 1) => {
      const img = await loadImage(svg, w, h, scale);
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addImage(key, img);
    };
    const av = store.data.profile?.avatar;
    const jobs = [
      add('bg-world', worldMapSVG(), 1280, 720, DPR),
      add('bg-numeros', numerosRegionSVG(), 1280, 720, DPR),
      add('bg-palavras', palavrasRegionSVG(), 1280, 720, DPR),
      add('book', bookSprite(), 90, 84, 2),
      add('fire', campfireSprite(), 80, 100, 2),
      add('lupa', lupaSprite(), 84, 84, 2),
      add('cloud', cloudSVG(), 240, 110, DPR),
      add('marker', markerSVG(false), 80, 92, 2),
      add('marker-done', markerSVG(true), 80, 92, 2),
      add('fog', lockedFogSVG(), 300, 220, 1.5),
      add('sparkle', sparkleSVG(), 32, 32, 2),
      add('note', noteSVG(), 56, 56, 2),
      add('bridge', bridgeSprite(), 224, 72, 2),
      add('drum-gold', goldenDrumSprite(), 80, 80, 2),
      add('basket', mangoBasketSprite(), 90, 84, 2),
      av ? add('avatar', avatarSVG(av), 200, 250, 1.5) : Promise.resolve(),
    ];
    void Promise.all(jobs).then(() => {
      this.registry.set('ready', true);
      this.scene.start(this.registry.get('startScene') ?? 'World');
    });
  }
}

let game: Phaser.Game | null = null;

export async function ensureGame(api: WorldApi): Promise<Phaser.Game> {
  await document.fonts.load('800 24px "Baloo 2"');
  await document.fonts.load('700 18px "Nunito Variable"');
  if (game) {
    game.registry.set('api', api);
    return game;
  }
  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: 1280,
    height: 720,
    backgroundColor: '#4cc9f0',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, WorldScene, NumerosScene, PalavrasScene],
    render: { antialias: true, powerPreference: 'low-power' },
    banner: false,
    // sem isto, cliques nos botões HTML por cima do jogo também seriam lidos pelo Phaser
    input: { windowEvents: false },
    audio: { noAudio: true },
  });
  game.registry.set('api', api);
  game.registry.set('startScene', 'World');
  return game;
}

/** Recria a textura do avatar (depois de editar) e entra numa cena. */
export async function showScene(g: Phaser.Game, key: 'World' | 'Numeros' | 'Palavras') {
  const av = store.data.profile?.avatar;
  if (av) {
    const img = await loadImage(avatarSVG(av), 200, 250, 1.5);
    if (g.textures.exists('avatar')) g.textures.remove('avatar');
    g.textures.addImage('avatar', img);
  }
  const ready = g.registry.get('ready');
  g.registry.set('startScene', key);
  if (!ready) return; // o Boot iniciará a cena pedida quando acabar
  // `start` é imediato e `stop` fica em fila: parar a própria cena pedida mataria a nova.
  // Se já estiver ativa, o `start` reinicia-a sozinho.
  for (const s of g.scene.getScenes(true)) if (s.scene.key !== key) s.scene.stop();
  g.scene.start(key);
}

export function setGameRunning(g: Phaser.Game | null, running: boolean) {
  if (!g) return;
  if (running) g.loop.wake();
  else g.loop.sleep();
}
export function currentGame() {
  return game;
}
