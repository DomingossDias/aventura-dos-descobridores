import { audio } from '../audio/audio';
import { store } from '../core/store';

export function applySettings() {
  const s = store.data.settings;
  audio.setEnabled(s.sfx, s.music);
  document.body.classList.toggle('big-text', s.bigText);
}
