/** Áudio 100% sintetizado (Web Audio): sem ficheiros, sem licenças, funciona offline. */
type Sfx = 'tap' | 'ok' | 'soft' | 'star' | 'build' | 'pop' | 'step' | 'win' | 'drum';

const MAJOR_PENTA = [0, 2, 4, 7, 9];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxOn = true;
  private musicOn = true;
  private musicTimer: number | null = null;
  private step = 0;

  setEnabled(sfx: boolean, music: boolean) {
    this.sfxOn = sfx;
    this.musicOn = music;
    this.applyMusic();
  }

  /** Tem de ser chamado a partir de um gesto do utilizador. */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.0;
      this.musicGain.connect(this.master);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.applyMusic();
  }

  private tone(freq: number, t0: number, dur: number, type: OscillatorType, vol: number, dest: AudioNode, slideTo?: number) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  play(name: Sfx) {
    if (!this.sfxOn || !this.ctx || !this.master) return;
    const c = this.ctx;
    const t = c.currentTime;
    const d = this.master;
    const n = (semi: number, base = 523.25) => base * 2 ** (semi / 12);
    switch (name) {
      case 'tap': this.tone(n(7), t, 0.09, 'triangle', 0.18, d); break;
      case 'pop': this.tone(300, t, 0.12, 'sine', 0.25, d, 700); break;
      case 'ok':
        this.tone(n(0), t, 0.16, 'triangle', 0.22, d);
        this.tone(n(4), t + 0.09, 0.16, 'triangle', 0.22, d);
        this.tone(n(7), t + 0.18, 0.28, 'triangle', 0.24, d);
        break;
      case 'soft': // erro amigável: duas notas descendentes e suaves
        this.tone(n(2), t, 0.18, 'sine', 0.2, d);
        this.tone(n(-3), t + 0.14, 0.26, 'sine', 0.2, d);
        break;
      case 'star': [0, 4, 7, 12].forEach((s, i) => this.tone(n(s, 659), t + i * 0.08, 0.22, 'sine', 0.2, d)); break;
      case 'build': this.tone(140, t, 0.1, 'square', 0.12, d, 90); this.tone(900, t + 0.02, 0.05, 'triangle', 0.1, d); break;
      case 'step': this.tone(220 + Math.random() * 40, t, 0.05, 'sine', 0.06, d); break;
      case 'drum': this.tone(180, t, 0.18, 'sine', 0.4, d, 70); break;
      case 'win': [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => this.tone(n(s), t + i * 0.12, 0.3, 'triangle', 0.22, d)); break;
    }
  }

  private applyMusic() {
    if (!this.ctx || !this.musicGain) return;
    const target = this.musicOn ? 0.5 : 0;
    this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.musicGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.6);
    if (this.musicOn && this.musicTimer === null) this.startMusic();
    if (!this.musicOn && this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /** Melodia suave e discreta em pentatónica maior, com pad e pulso leve. */
  private startMusic() {
    const beat = 0.5;
    const root = 261.63;
    const bass = [0, 0, -3, -3, -5, -5, -3, -3];
    const tick = () => {
      if (!this.ctx || !this.musicGain || !this.musicOn) return;
      const c = this.ctx;
      const t = c.currentTime + 0.05;
      const i = this.step++;
      const st = i % 16;
      if (st % 2 === 0) {
        const b = bass[(st / 2) % bass.length];
        this.tone(root * 2 ** ((b - 12) / 12), t, beat * 1.9, 'sine', 0.16, this.musicGain);
      }
      if (st % 4 === 0) {
        const deg = MAJOR_PENTA[Math.floor(Math.random() * 5)];
        this.tone(root * 2 ** (deg / 12) * 2, t, beat * 1.4, 'triangle', 0.07, this.musicGain);
      }
      if (st % 8 === 4) this.tone(root * 2 ** (MAJOR_PENTA[(i >> 3) % 5] / 12) * 4, t + beat * 0.5, beat, 'sine', 0.05, this.musicGain);
    };
    this.musicTimer = window.setInterval(tick, beat * 1000);
    tick();
  }
}

export const audio = new AudioEngine();

/** Narração opcional com a voz do dispositivo (se existir em português). */
export function speak(text: string, lang: 'pt' | 'en' = 'pt') {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'en' ? 'en-GB' : 'pt-PT';
    const v = window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(lang === 'en' ? 'en' : 'pt'));
    if (v) u.voice = v;
    u.rate = lang === 'en' ? 0.85 : 0.95;
    window.speechSynthesis.speak(u);
  } catch {
    /* sem voz disponível: o texto continua visível */
  }
}
export function stopSpeaking() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
}
