import './styles/fonts.css';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-800.css';
import './styles/main.css';
import { tukaSVG } from './art/guide';
import { audio } from './audio/audio';
import { store } from './core/store';
import { REGIONS, missionById, regionById } from './missions/regions';
import { runMission } from './missions/runner';
import { dialogue } from './ui/dialogue';
import { fromHTML, h, setScreen } from './ui/dom';
import { showAvatarCreator } from './ui/avatarCreator';
import { showHud } from './ui/hud';
import { applySettings } from './ui/settings';
import { showTitle } from './ui/title';
import type Phaser from 'phaser';
import type { WorldApi } from './world/game';

type GameMod = typeof import('./world/game');
let mod: GameMod | null = null;
let game: Phaser.Game | null = null;
const gameEl = () => document.getElementById('game')!;

const TUKA = { name: 'Tuka', portrait: tukaSVG() };

function showGame(on: boolean) {
  gameEl().classList.toggle('hidden', !on);
  if (mod) mod.setGameRunning(game, on);
  // com a missão aberta o mundo não pode ouvir Enter/Espaço (reabria o local onde o avatar está parado)
  if (game?.input.keyboard) game.input.keyboard.enabled = on;
  // com o contentor escondido o canvas perde o tamanho: recalcular ao voltar a mostrar
  if (on && game) requestAnimationFrame(() => game?.scale.refresh());
}

const api: WorldApi = {
  openMission(id) {
    const def = missionById(id);
    if (!def) return;
    showGame(false);
    void runMission(def, () => void enterRegion(def.region));
  },
  openRegion(id) {
    const reg = regionById(id);
    if (!reg || !reg.unlock().open) {
      api.lockedRegion(id);
      return;
    }
    store.visit(id);
    void enterRegion(id);
  },
  lockedRegion(id) {
    const reg = regionById(id);
    const hint = reg ? reg.unlock().hint : 'Esta região ainda não está pronta. Vai abrir em breve!';
    void dialogue(TUKA, ['Esta região ainda está escondida no nevoeiro!', hint]);
  },
  say(text) {
    void dialogue(TUKA, [text]);
  },
};

function loadingScreen() {
  setScreen(h('div', { class: 'screen loading' }, fromHTML(tukaSVG(), 'loading-tuka'), h('p', {}, 'A preparar a aventura…')));
}

async function openScene(scene: 'World' | 'Numeros' | 'Palavras') {
  loadingScreen();
  mod ??= await import('./world/game');
  game = await mod.ensureGame(api);
  await mod.showScene(game, scene);
  showGame(true);
}

function placesOf(kind: 'world' | 'region', regionId = '') {
  return kind === 'world'
    ? [
        ...REGIONS.map((r) => ({ id: r.id as string, label: r.name, locked: !r.unlock().open })),
        { id: 'ciencia', label: 'Vale da Ciência', locked: true },
        { id: 'decisoes', label: 'Cidade das Decisões', locked: true },
      ]
    : (regionById(regionId)?.missions ?? []).map((m) => ({ id: m.id, label: m.title }));
}

function currentExplore() {
  const s = game?.scene.getScenes(true)[0] as unknown as { goTo(id: string): void } | undefined;
  return s;
}

async function enterWorld() {
  await openScene('World');
  showHud({
    backLabel: 'Voltar ao início',
    onBack: toTitle,
    title: 'Mapa-mundo',
    places: placesOf('world'),
    goTo: (id) => currentExplore()?.goTo(id),
  });
  if (!store.data.visited.includes('intro')) {
    store.visit('intro');
    await dialogue(TUKA, [
      `Olá, ${store.data.profile?.name ?? 'descobridor'}! Eu sou a Tuka, a coruja exploradora.`,
      `O mundo perdeu os seus conhecimentos e só tu o podes ajudar. Toca no mapa para andares${window.matchMedia('(pointer: coarse)').matches ? '.' : ', ou usa as setas do teclado.'}`,
      'Vamos começar pelo Reino dos Números. Toca no marcador dourado!',
    ]);
  }
  if (regionById('palavras')?.unlock().open && !store.data.visited.includes('aviso-palavras')) {
    store.visit('aviso-palavras');
    await dialogue(TUKA, ['Olha! O nevoeiro desapareceu e abriu-se um caminho para a Floresta das Palavras.', 'Lá vais ler, escrever e descobrir muitas histórias. Toca na floresta, no canto de cima à esquerda!']);
  }
}

async function enterRegion(id: string) {
  const reg = regionById(id);
  if (!reg) return;
  await openScene(reg.scene);
  showHud({
    backLabel: 'Voltar ao mapa',
    onBack: () => void enterWorld(),
    title: reg.name,
    places: placesOf('region', id),
    goTo: (mid) => currentExplore()?.goTo(mid),
  });
}

function toTitle() {
  showGame(false);
  showTitle({ play: start, newGame: () => { store.reset(); applySettings(); toTitle(); } });
}

function start() {
  if (!store.hasProfile()) showAvatarCreator(() => void enterWorld());
  else void enterWorld();
}

function init() {
  applySettings();
  // o áudio só pode arrancar depois de um gesto do utilizador
  window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
  gameEl().classList.add('hidden');
  toTitle();
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* offline indisponível: o jogo continua a funcionar online */
    });
  }
}

init();
