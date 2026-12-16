import { audio, speak, stopSpeaking } from '../audio/audio';
import { store } from '../core/store';
import { button, fromHTML, h, iconButton, root, sleep } from './dom';

export interface Speaker {
  name: string;
  portrait: string; // SVG
}

/** Caixa de diálogo com texto a surgir aos poucos. Resolve quando a criança chega ao fim. */
export async function dialogue(speaker: Speaker, lines: string[]): Promise<void> {
  const textEl = h('p', { class: 'dlg-text', 'aria-live': 'polite' });
  const nextBtn = button('Continuar', () => {}, 'btn btn-primary');
  const speakBtn = iconButton('speak', 'Ouvir o texto', () => speak(lines[idx]), 'icon-btn');
  const card = h(
    'div',
    { class: 'dlg-card' },
    h('div', { class: 'dlg-name' }, speaker.name),
    textEl,
    h('div', { class: 'dlg-actions' }, speakBtn, nextBtn),
  );
  const overlay = h('div', { class: 'dlg-overlay', role: 'dialog', 'aria-label': `${speaker.name} diz` }, fromHTML(speaker.portrait, 'dlg-portrait'), card);
  root().append(overlay);
  let idx = 0;

  return new Promise<void>((resolve) => {
    let typing = false;
    let skip = false;
    const show = async () => {
      const line = lines[idx];
      if (store.data.settings.narration) speak(line);
      typing = true;
      skip = false;
      textEl.textContent = '';
      nextBtn.querySelector('span')!.textContent = idx === lines.length - 1 ? 'Vamos!' : 'Continuar';
      for (let i = 1; i <= line.length; i++) {
        if (skip) break;
        textEl.textContent = line.slice(0, i);
        if (i % 3 === 0) audio.play('step');
        await sleep(18);
      }
      textEl.textContent = line;
      typing = false;
    };
    const advance = () => {
      if (typing) {
        skip = true;
        return;
      }
      idx++;
      if (idx >= lines.length) {
        stopSpeaking();
        document.removeEventListener('keydown', onKey);
        overlay.remove();
        resolve();
      } else void show();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (document.activeElement === nextBtn) return; // o botão trata
        e.preventDefault();
        advance();
      }
    };
    nextBtn.onclick = advance;
    document.addEventListener('keydown', onKey);
    void show();
    nextBtn.focus();
  });
}
