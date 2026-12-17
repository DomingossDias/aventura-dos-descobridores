import { avatarSVG } from '../art/avatar';
import { tukaSVG } from '../art/guide';
import { titleSceneSVG } from '../art/scenes';
import { store } from '../core/store';
import { audio } from '../audio/audio';
import { button, coverSVG, fromHTML, h, setScreen } from './dom';

export function showTitle(handlers: { play: () => void; newGame: () => void; arena?: () => void }) {
  const profile = store.data.profile;
  const logo = h(
    'h1',
    { class: 'logo' },
    h('span', { class: 'logo-small' }, 'Aventura dos'),
    h('span', { class: 'logo-big', 'data-text': 'Descobridores' }, 'Descobridores'),
  );
  const actions = h(
    'div',
    { class: 'title-actions' },
    button(profile ? `Continuar, ${profile.name}` : 'Jogar', () => {
      audio.unlock();
      handlers.play();
    }, 'btn btn-primary btn-huge', 'map'),
    profile && handlers.arena
      ? button('Jogos de ação', () => {
          audio.unlock();
          handlers.arena!();
        }, 'btn btn-arena btn-big', 'arena')
      : null,
    profile
      ? button('Novo jogo', () => {
          if (window.confirm('Começar de novo vai apagar o progresso guardado neste dispositivo. Queres mesmo?')) handlers.newGame();
        }, 'btn btn-ghost')
      : null,
  );
  const el = h(
    'div',
    { class: 'screen title-screen' },
    coverSVG(titleSceneSVG(), 'title-bg'),
    fromHTML(tukaSVG(), 'title-tuka'),
    profile ? fromHTML(avatarSVG(profile.avatar), 'title-avatar') : null,
    h('div', { class: 'title-center' }, logo, h('p', { class: 'tagline' }, 'Explora, resolve, constrói e descobre o mundo!'), actions),
    h('p', { class: 'privacy-note' }, 'Sem contas e sem anúncios. O teu progresso fica guardado só neste dispositivo.'),
  );
  setScreen(el);
}
