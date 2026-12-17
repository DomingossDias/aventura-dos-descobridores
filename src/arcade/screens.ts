import { audio, speak, stopSpeaking } from '../audio/audio';
import { ITEM_ICONS } from '../art/icons';
import { DEFAULT_AVATAR } from '../art/avatar';
import { makeRng, newSeed } from '../core/rng';
import { store } from '../core/store';
import { button, fromHTML, h, iconButton, setScreen, sleep } from '../ui/dom';
import { ArenaHandle, mountArena } from './arena';
import { ArenaMode, buildLevel, GlyphSpec, isSpecial, LevelSpec, MAX_LEVEL, MODES, perksFor, PERK_TEXT, RANKS, rankOf, starsForLives, themeFor, unlockedLevel, xpForWin } from './levels';
import { avatarSVG } from '../art/avatar';

let currentMode: ArenaMode = 'zumbis';

const SHAPE_CHAR: Record<string, string> = { circle: '●', triangle: '▲', square: '■', star: '★' };
function glyphText(g: GlyphSpec): { text: string; color?: string } {
  if (g.k === 'emoji' || g.k === 'text') return { text: g.t };
  if (g.k === 'planet') return { text: '🪐' };
  return { text: SHAPE_CHAR[g.shape], color: g.color };
}
function badgeOf(spec: LevelSpec): { text: string; color?: string } {
  if (spec.category) return glyphText(spec.category.badge);
  return { text: spec.numRule!.badge };
}

const starsText = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);

/** Patente do herói: mostra a evolução, a barra de experiência e as recompensas por desbloquear. */
function heroCard(): HTMLElement {
  const xp = store.data.heroXp;
  const r = rankOf(xp);
  const next = RANKS[r + 1];
  const pct = next ? ((xp - RANKS[r].xp) / (next.xp - RANKS[r].xp)) * 100 : 100;
  const perk = Object.keys(PERK_TEXT).map(Number).find((k) => k > r);
  const av = store.data.profile ? fromHTML(avatarSVG(store.data.profile.avatar), 'hero-av') : null;
  return h('div', { class: 'hero-card' }, av,
    h('div', { class: 'hero-info' },
      h('div', { class: 'hero-rank' }, `${RANKS[r].emoji} ${RANKS[r].name}`),
      h('div', { class: 'arena-bar' }, h('span', { class: 'arena-bar-fill', style: `width:${pct}%` })),
      h('small', {}, next ? `${xp}/${next.xp} XP para ${next.emoji} ${next.name}${perk ? ` · ${RANKS[perk].emoji} ${PERK_TEXT[perk]}` : ''}` : 'Patente máxima! 🌟')));
}

/* ------------------------------ menu da Arena ------------------------------ */
export function showArenaMenu(onBack: () => void) {
  const render = () => {
    const best = store.arcade(currentMode);
    const open = unlockedLevel(best.best);
    const tabs = h('div', { class: 'arena-tabs', role: 'tablist' });
    MODES.forEach((m) => {
      const b = store.arcade(m.id).best;
      const tab = h('button', { class: `arena-tab ${m.id === currentMode ? 'on' : ''}`, type: 'button', role: 'tab', 'aria-selected': String(m.id === currentMode), 'data-mode': m.id },
        h('span', { class: 'arena-tab-ico' }, m.icon), h('span', { class: 'arena-tab-name' }, m.name), h('span', { class: 'arena-tab-lv' }, b ? `Nível ${b}` : 'Novo!'));
      tab.addEventListener('click', () => { audio.play('tap'); currentMode = m.id; render(); });
      tabs.append(tab);
    });
    const mode = MODES.find((m) => m.id === currentMode)!;
    const groups = h('div', { class: 'arena-groups' });
    for (let g = 0; g < MAX_LEVEL / 3; g++) {
      const first = g * 3 + 1;
      const theme = themeFor(first);
      const row = h('div', { class: 'arena-levels' });
      for (let lv = first; lv < first + 3; lv++) {
        const locked = lv > open;
        const st = best.stars[lv] ?? 0;
        const b = h('button', { class: `arena-lv ${locked ? 'locked' : ''} ${lv === open ? 'next' : ''} ${isSpecial(lv) ? 'special' : ''}`, type: 'button', disabled: locked, 'data-level': lv, 'aria-label': `Nível ${lv}${locked ? ' (bloqueado)' : ''}` },
          h('span', { class: 'lv-n' }, locked ? '🔒' : String(lv)),
          h('span', { class: 'lv-s' }, isSpecial(lv) ? '🏆' : st ? starsText(st) : ''));
        b.addEventListener('click', () => { audio.unlock(); audio.play('tap'); playLevel(currentMode, lv, render, onBack); });
        row.append(b);
      }
      groups.append(h('div', { class: `arena-group ${first > open ? 'far' : ''}` }, h('div', { class: 'arena-theme' }, h('span', { class: 'arena-theme-ico' }, theme.deco), h('span', {}, `${theme.name}`)), row));
    }
    const el = h('div', { class: 'screen arena-menu' },
      h('div', { class: 'arena-menu-top' }, iconButton('back', 'Voltar', onBack), h('h2', {}, 'Arena dos Desafios'), h('div', { class: 'arena-total' }, fromHTML(ITEM_ICONS.estrela, 'star-ico'), String(store.totalStars()))),
      heroCard(),
      tabs,
      h('p', { class: 'arena-blurb' }, `${mode.icon} ${mode.blurb}`),
      groups);
    setScreen(el);
    el.querySelector<HTMLElement>('.arena-lv.next')?.scrollIntoView({ block: 'center' });
  };
  render();
}

/* ------------------------------ um nível ------------------------------ */
function playLevel(mode: ArenaMode, level: number, backToMenu: () => void, backToWorld: () => void) {
  const age = store.data.profile?.age ?? 'B';
  const rank = rankOf(store.data.heroXp);
  const spec = buildLevel(mode, level, age, makeRng(newSeed()), perksFor(rank));
  const avatar = store.data.profile?.avatar ?? DEFAULT_AVATAR;
  let handle: ArenaHandle | null = null;

  const hearts = h('div', { class: 'arena-hearts', 'aria-live': 'polite' });
  const bar = h('div', { class: 'arena-bar' }, h('span', { class: 'arena-bar-fill' }));
  const count = h('span', { class: 'arena-count' }, `0/${spec.goal}`);
  const say = h('p', { class: 'arena-say' }, '');
  const field = h('div', { class: 'arena-field' });
  const overlay = h('div', { class: 'arena-overlay' });
  const b = badgeOf(spec);
  const badge = h('span', { class: 'arena-badge' }, b.text);
  if (b.color) badge.style.color = b.color;
  const exit = () => { handle?.destroy(); handle = null; stopSpeaking(); backToMenu(); };
  const banner = h('div', { class: 'arena-banner' }, badge, h('span', { class: 'arena-rule' }, spec.instruction),
    iconButton('speak', 'Ouvir o pedido', () => speak(spec.instruction), 'icon-btn small'));

  const el = h('div', { class: `screen arena-screen ${spec.theme.night ? 'night' : ''}`, 'data-mode': mode, 'data-level': level },
    h('div', { class: 'arena-top' }, iconButton('back', 'Sair do desafio', exit),
      h('div', { class: 'arena-title' }, h('strong', {}, spec.title), h('small', {}, `${spec.theme.deco} ${spec.theme.name}`)),
      h('div', { class: 'arena-prog' }, bar, count), hearts, banner),
    field, say, overlay);
  setScreen(el);

  const paintLives = (n: number, max: number) => hearts.replaceChildren(...Array.from({ length: max }, (_, i) => h('span', { class: i < n ? 'heart' : 'heart lost' }, i < n ? '❤️' : '🖤')));
  paintLives(spec.lives, spec.lives);

  const showResult = async (won: boolean, livesLost: number) => {
    handle?.destroy();
    handle = null;
    overlay.className = 'arena-overlay on';
    if (won) {
      const stars = starsForLives(livesLost);
      const gained = store.arcadeWin(mode, level, stars, (ns, first) => xpForWin(level, ns, first));
      const newRank = rankOf(store.data.heroXp);
      const rankUp = newRank > rank ? newRank : 0;
      const nextTheme = level < MAX_LEVEL && themeFor(level + 1).id !== spec.theme.id ? themeFor(level + 1) : null;
      const starRow = h('div', { class: 'stars-row' });
      for (let i = 0; i < 3; i++) starRow.append(fromHTML(i < stars ? ITEM_ICONS.estrela : ITEM_ICONS.estrelaVazia, `big-star ${i < stars ? 'on' : ''}`));
      overlay.replaceChildren(h('div', { class: 'result-card arena-card' },
        h('h2', {}, spec.special ? 'Desafio especial vencido! 🏆' : 'Nível vencido!'), starRow,
        h('p', { class: 'arena-xp' }, `+${gained} de experiência ✨`),
        rankUp ? h('p', { class: 'arena-new rankup' }, `Evoluíste! Agora és ${RANKS[rankUp].emoji} ${RANKS[rankUp].name}${PERK_TEXT[rankUp] ? ` — ${PERK_TEXT[rankUp]}` : ''}`) : null,
        nextTheme ? h('p', { class: 'arena-new' }, `Novo cenário desbloqueado: ${nextTheme.deco} ${nextTheme.name}!`) : null,
        h('p', { class: 'result-msg' }, stars === 3 ? 'Perfeito! Nem uma vida perdida.' : 'Muito bem! Tenta de novo para ganhar as 3 estrelas.'),
        level < MAX_LEVEL ? button(`Nível ${level + 1}`, () => playLevel(mode, level + 1, backToMenu, backToWorld), 'btn btn-primary btn-big next-level') : h('p', { class: 'arena-new' }, 'Chegaste ao último nível. És um campeão!'),
        button('Repetir', () => playLevel(mode, level, backToMenu, backToWorld), 'btn btn-ghost'),
        button('Escolher nível', exit, 'btn btn-ghost')));
      for (const s of Array.from(starRow.children)) { await sleep(300); s.classList.add('pop'); if (s.classList.contains('on')) audio.play('star'); }
    } else {
      overlay.replaceChildren(h('div', { class: 'result-card arena-card' },
        h('h2', {}, 'Quase!'), h('p', { class: 'result-msg' }, 'Ficaste sem vidas, mas já aprendeste algo. Tenta outra vez!'),
        button('Tentar outra vez', () => playLevel(mode, level, backToMenu, backToWorld), 'btn btn-primary btn-big retry'),
        button('Escolher nível', exit, 'btn btn-ghost')));
    }
  };

  const start = () => {
    overlay.className = 'arena-overlay';
    overlay.replaceChildren();
    handle = mountArena(field, spec, makeRng(newSeed()), {
      onProgress: (n, goal) => { count.textContent = `${n}/${goal}`; (bar.firstElementChild as HTMLElement).style.width = `${(n / goal) * 100}%`; },
      onLives: paintLives,
      onSay: (t, k) => { say.textContent = t; say.className = `arena-say ${k}`; },
      onEnd: (r) => void showResult(r.won, r.livesLost),
    }, avatar, { reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches, rank });
    if (location.search.includes('debug3d')) (window as unknown as { __arena: ArenaHandle }).__arena = handle;
  };

  overlay.className = 'arena-overlay on';
  overlay.append(h('div', { class: 'result-card arena-card' },
    h('h2', {}, spec.title), h('p', { class: 'arena-intro-theme' }, `${spec.theme.deco} ${spec.theme.name}`),
    h('div', { class: 'arena-intro-rule' }, badge.cloneNode(true), h('span', {}, spec.instruction)),
    h('p', { class: 'arena-lives-note' }, `Tens ${spec.lives} vidas${spec.shield ? ' e um escudo 🛡️' : ''}.${spec.boss ? ` No fim vais enfrentar o ${spec.boss.name}!` : ''}`),
    button('Começar!', () => { stopSpeaking(); start(); }, 'btn btn-primary btn-big start-level', 'check')));
  if (age === 'A' || store.data.settings.narration) speak(spec.instruction);
}
