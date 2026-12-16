import { UI_ICONS } from '../art/icons';
import { audio } from '../audio/audio';

type Child = Node | string | null | undefined | false;
type Attrs = Record<string, string | number | boolean | EventListener | undefined>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
    else if (k === 'class') el.className = String(v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return el;
}

/** Cria um elemento a partir de HTML/SVG controlado por nós (nunca de input do utilizador). */
export function fromHTML(html: string, cls = ''): HTMLElement {
  const d = document.createElement('div');
  d.innerHTML = html.trim();
  if (cls) d.className = cls;
  return d;
}

export function icon(name: keyof typeof UI_ICONS, cls = 'ico'): HTMLElement {
  const s = document.createElement('span');
  s.className = cls;
  s.innerHTML = UI_ICONS[name];
  return s;
}

export function button(label: string, onClick: () => void, cls = 'btn', ico?: keyof typeof UI_ICONS): HTMLButtonElement {
  const b = h('button', { class: cls, type: 'button' });
  if (ico) b.append(icon(ico));
  b.append(h('span', {}, label));
  b.addEventListener('click', () => {
    audio.unlock();
    audio.play('tap');
    onClick();
  });
  return b;
}

export function iconButton(name: keyof typeof UI_ICONS, label: string, onClick: () => void, cls = 'icon-btn'): HTMLButtonElement {
  const b = h('button', { class: cls, type: 'button', 'aria-label': label, title: label });
  b.append(icon(name));
  b.addEventListener('click', () => {
    audio.unlock();
    audio.play('tap');
    onClick();
  });
  return b;
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function root(): HTMLElement {
  return document.getElementById('ui')!;
}

/** Substitui o ecrã actual com uma transição suave. */
export function setScreen(node: HTMLElement) {
  const ui = root();
  node.classList.add('screen-in');
  ui.replaceChildren(node);
}

export function toast(msg: string, ms = 2600) {
  const box = document.getElementById('toasts')!;
  const t = h('div', { class: 'toast' }, msg);
  box.append(t);
  setTimeout(() => t.classList.add('out'), ms);
  setTimeout(() => t.remove(), ms + 400);
}

/** Modal acessível com foco preso e Escape. */
export function modal(title: string, body: HTMLElement, onClose?: () => void): () => void {
  const prev = document.activeElement as HTMLElement | null;
  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    prev?.focus?.();
    onClose?.();
  };
  const closeBtn = iconButton('close', 'Fechar', close, 'icon-btn modal-close');
  const overlay = h(
    'div',
    { class: 'modal-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'modal-card' }, h('h2', { class: 'modal-title' }, title), closeBtn, body),
  );
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', onKey);
  root().append(overlay);
  closeBtn.focus();
  return close;
}

/** SVG de fundo que cobre o ecrã todo (corta nas margens em vez de deformar). */
export function coverSVG(svg: string, cls = ''): HTMLElement {
  return fromHTML(svg.replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" '), cls);
}

/** O mundo (Phaser) só deve ouvir o teclado quando não há nada por cima: diálogo, painel, missão, ecrã inicial… */
export function worldHasFocus(): boolean {
  return !document.querySelector('.dlg-overlay, .modal-overlay, .mission-screen, .result-screen, .creator, .title-screen, .loading');
}
