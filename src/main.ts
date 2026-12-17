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
import type { World3D } from './world3d';
import type { SceneKey as RegionScene } from './missions/regions';
import type { WorldApi } from './world3d';

type GameMod = typeof import('./world3d');
let mod: GameMod | null = null;
let game: World3D | null = null;
const gameEl = () => document.getElementById('game')!;

const TUKA = { name: 'Tuka', portrait: tukaSVG() };

function showGame(on: boolean) {
  gameEl().classList.toggle('hidden', !on);
  // com a missão aberta o mundo não ouve o teclado nem desenha (e retoma ao voltar)
  game?.setRunning(on);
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

async function openScene(scene: 'World' | RegionScene) {
  loadingScreen();
  mod ??= await import('./world3d');
  game = await mod.ensureGame(api);
  await mod.showScene(game, scene);
  showGame(true);
}

function placesOf(kind: 'world' | 'region', regionId = '') {
  return kind === 'world'
    ? [
        ...REGIONS.map((r) => ({ id: r.id as string, label: r.name, locked: !r.unlock().open })),
      ]
    : (regionById(regionId)?.missions ?? []).map((m) => ({ id: m.id, label: m.title }));
}

function currentExplore() {
  return game;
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
  if (regionById('ciencia')?.unlock().open && !store.data.visited.includes('aviso-ciencia')) {
    store.visit('aviso-ciencia');
    await dialogue(TUKA, ['Uau! O nevoeiro sobre o Vale da Ciência desapareceu.', 'Lá vais fazer experiências e descobrir os segredos da natureza. Toca no vale, no canto de cima à direita!']);
  }
  if (regionById('decisoes')?.unlock().open && !store.data.visited.includes('aviso-decisoes')) {
    store.visit('aviso-decisoes');
    await dialogue(TUKA, ['A última região está aberta: a Cidade das Decisões!', 'Lá vais aprender a gerir moedas e a resolver conflitos. Toca na cidade, no canto de baixo à direita!']);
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
