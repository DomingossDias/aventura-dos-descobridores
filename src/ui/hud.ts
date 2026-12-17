import { ITEM_ICONS } from '../art/icons';
import { store } from '../core/store';
import { fromHTML, h, icon, iconButton, modal, root, setScreen, button } from './dom';
import { applySettings } from './settings';
import { openInventory, openParents } from './panels';

export interface HudOptions {
  backLabel: string;
  onBack: () => void;
  title: string;
  places: { id: string; label: string; locked?: boolean }[];
  goTo: (id: string) => void;
  onArena?: () => void;
}

export function showHud(o: HudOptions) {
  const starsEl = h('span', { class: 'stars-n' }, String(store.totalStars()));
  const soundBtn = iconButton('soundOn', 'Efeitos sonoros', () => {
    store.data.settings.sfx = !store.data.settings.sfx;
    store.commit();
    applySettings();
    paint();
  });
  const musicBtn = iconButton('music', 'Música', () => {
    store.data.settings.music = !store.data.settings.music;
    store.commit();
    applySettings();
    paint();
  });
  const paint = () => {
    const s = store.data.settings;
    soundBtn.setAttribute('aria-pressed', String(s.sfx));
    soundBtn.replaceChildren(icon(s.sfx ? 'soundOn' : 'soundOff'));
    musicBtn.setAttribute('aria-pressed', String(s.music));
    musicBtn.classList.toggle('off', !s.music);
  };
  paint();

  const travel = iconButton('list', 'Ir para um local', () => {
    const list = h('div', { class: 'travel-list' });
    let close = () => {};
    o.places.forEach((p) =>
      list.append(
        button(p.locked ? `${p.label} (no nevoeiro)` : p.label, () => {
          close();
          o.goTo(p.id);
        }, 'btn btn-ghost travel-btn', p.locked ? undefined : 'map'),
      ),
    );
    close = modal('Para onde queres ir?', list);
  });

  const rotate = h('div', { class: 'rotate-hint', role: 'note' }, 'Dica: roda o telemóvel para jogar em ecrã largo.', iconButton('close', 'Fechar dica', () => rotate.remove(), 'icon-btn small'));

  const hud = h(
    'div',
    { class: 'screen hud' },
    h(
      'div',
      { class: 'hud-top' },
      h('div', { class: 'hud-left' }, iconButton('back', o.backLabel, o.onBack), h('div', { class: 'hud-title' }, o.title)),
      h('div', { class: 'hud-right' },
        h('div', { class: 'star-count', 'aria-label': 'Estrelas ganhas' }, fromHTML(ITEM_ICONS.estrela, 'star-ico'), starsEl),
        travel, o.onArena ? iconButton('arena', 'Arena dos Desafios', o.onArena, 'icon-btn arena-btn') : null, iconButton('bag', 'Saco de objetos', openInventory), musicBtn, soundBtn, iconButton('parents', 'Área dos pais', openParents)),
    ),
    rotate,
    o.onArena ? button('Jogos de ação', o.onArena, 'btn btn-arena arena-cta', 'arena') : null,
  );
  setScreen(hud);
  void root;
}
