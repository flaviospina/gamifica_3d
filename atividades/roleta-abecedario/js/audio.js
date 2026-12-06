// ============================================================
//  Roleta do Abecedário — sons (Web Audio API, sem arquivos)
//  As palmas são sintetizadas; para usar um arquivo, defina
//  AUDIO.APPLAUSE_FILE em js/config.js (ex.: 'assets/audio/palmas.mp3').
// ============================================================
import { AUDIO } from './config.js';

const KEY = 'roleta_mudo';

export class GameAudio {
  constructor() {
    this.ctx = null; this.master = null; this.noise = null; this.applause = null;
    this.muted = false;
    try { this.muted = localStorage.getItem(KEY) === '1'; } catch { /* modo privado */ }
    this._lastTick = 0;
    // Libera o áudio no primeiro toque (política de autoplay dos navegadores)
    const unlock = () => { this._ensure(); window.removeEventListener('pointerdown', unlock, true); window.removeEventListener('keydown', unlock, true); };
    window.addEventListener('pointerdown', unlock, true); window.addEventListener('keydown', unlock, true);
  }

  _ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : AUDIO.VOLUME; this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate; this.noise = this.ctx.createBuffer(1, len, len);
      const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      if (AUDIO.APPLAUSE_FILE) this._loadApplause(AUDIO.APPLAUSE_FILE);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  async _loadApplause(url) {
    try { const r = await fetch(url); if (!r.ok) return; this.applause = await this.ctx.decodeAudioData(await r.arrayBuffer()); } catch { /* fica com as palmas sintetizadas */ }
  }

  setMuted(v) { this.muted = !!v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* ignora */ } if (this.master) this.master.gain.value = v ? 0 : AUDIO.VOLUME; }
  /** Relógio do áudio (s), para agendar os "tec" com precisão. */
  now() { const c = this._ensure(); return c ? c.currentTime : 0; }

  _tone(freq, dur, { type = 'sine', vol = 0.2, at = 0, slide = 0 } = {}) {
    const c = this._ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.03);
  }

  _burst(at, dur, freq, q, vol) {
    const c = this.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = this.noise; src.loop = true;
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(at, Math.random() * 0.9); src.stop(at + dur + 0.01);
  }

  /**
   * "Tec" de um pino escapando da haste, agendado no relógio do áudio.
   * @param {number} when   instante no relógio do áudio (s)
   * @param {number} speed  velocidade da roleta no escape (rad/s): muda timbre e volume
   */
  tick(when, speed = 3) {
    const c = this._ensure(); if (!c) return;
    const at = Math.max(c.currentTime, when);
    if (at - this._lastTick < AUDIO.MIN_TICK_INTERVAL) return;   // limita sons simultâneos
    this._lastTick = at;
    const k = Math.min(1, speed / 12), vol = AUDIO.TICK_VOLUME * (0.55 + 0.45 * (1 - k * 0.5));
    this._burst(at, 0.028, 2300 + 1500 * k + Math.random() * 300, 2.2, vol);
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(520 + 260 * k, at); o.frequency.exponentialRampToValueAtTime(170, at + 0.04);
    g.gain.setValueAtTime(vol * 0.55, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
    o.connect(g).connect(this.master); o.start(at); o.stop(at + 0.06);
  }

  buttonDown() { this._tone(180, 0.07, { type: 'square', vol: 0.10, slide: 0.6 }); const c = this._ensure(); if (c) this._burst(c.currentTime, 0.02, 1400, 1.2, 0.18); }
  buttonUp() { this._tone(320, 0.06, { type: 'square', vol: 0.09, slide: 1.5 }); const c = this._ensure(); if (c) this._burst(c.currentTime, 0.018, 2600, 1.4, 0.16); }
  /** Acerto de letra: curto e alegre. */
  hit() { [659, 880].forEach((f, i) => this._tone(f, 0.16, { type: 'triangle', vol: 0.2, at: i * 0.08 })); }
  /** Letra bônus da roleta. */
  bonus() { [784, 988, 1319].forEach((f, i) => this._tone(f, 0.14, { type: 'sine', vol: 0.16, at: i * 0.07 })); }
  /** Alerta de letra inexistente: curto e suave (nunca estridente). */
  miss() { this._tone(330, 0.16, { type: 'sine', vol: 0.16 }); this._tone(262, 0.22, { type: 'sine', vol: 0.16, at: 0.13 }); }
  /** Giro fraco. */
  weak() { this._tone(300, 0.18, { type: 'sine', vol: 0.12, slide: 0.7 }); }
  /** Quadro do painel virando. */
  flip() { const c = this._ensure(); if (c) this._burst(c.currentTime, 0.03, 900, 0.9, 0.12); }

  /** Vitória: fanfarra curta + palmas. */
  win() {
    const c = this._ensure(); if (!c) return;
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this._tone(f, 0.26, { type: 'triangle', vol: 0.2, at: i * 0.13 }));
    this.clap(0.25);
  }

  /** Palmas: arquivo (se configurado) ou centenas de estalos de ruído filtrado. */
  clap(delay = 0, seconds = 3.6) {
    const c = this._ensure(); if (!c) return;
    const t0 = c.currentTime + delay;
    if (this.applause) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.applause; g.gain.value = 0.9; s.connect(g).connect(this.master); s.start(t0); return; }
    const people = 26;
    for (let p = 0; p < people; p++) {
      const pace = 0.17 + Math.random() * 0.1, freq = 900 + Math.random() * 1700, start = Math.random() * 0.35;
      for (let t = start; t < seconds; t += pace * (0.9 + Math.random() * 0.2)) {
        const env = Math.min(1, t / 0.4) * Math.min(1, (seconds - t) / 1.4);   // sobe rápido e some aos poucos
        this._burst(t0 + t, 0.035 + Math.random() * 0.02, freq * (0.95 + Math.random() * 0.1), 0.8, 0.11 * env);
      }
    }
  }
}
