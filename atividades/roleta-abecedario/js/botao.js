// ============================================================
//  Roleta do Abecedário — botão GIRAR
//  Afunda ao pressionar, fica afundado enquanto segurado e só
//  dispara ao soltar. O tempo segurado define a força.
//  Funciona com mouse, toque (lousa) e barra de espaço.
// ============================================================
import { BUTTON } from './config.js';

export class SpinButton {
  /**
   * @param {HTMLButtonElement} button
   * @param {{meter:HTMLElement, label:HTMLElement, audio?:object, onRelease:(seconds:number)=>void, canUseKeyboard?:()=>boolean}} o
   */
  constructor(button, { meter, label, audio = null, onRelease, canUseKeyboard = () => true }) {
    this.button = button; this.meter = meter; this.label = label; this.audio = audio;
    this.onRelease = onRelease; this.canUseKeyboard = canUseKeyboard;
    this.locked = false; this.pressing = false; this.source = null; this.t0 = 0; this.raf = 0; this.pointerId = null;
    this.config = BUTTON;   // referência viva: a calibração do protótipo muda estes valores

    button.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;       // só o botão principal
      if (this.locked || this.pressing) return;
      ev.preventDefault();
      try { button.setPointerCapture(ev.pointerId); } catch { /* alguns navegadores antigos */ }
      this.pointerId = ev.pointerId;
      this._press('pointer');
    });
    button.addEventListener('pointerup', (ev) => { if (this.pressing && this.source === 'pointer' && ev.pointerId === this.pointerId) { ev.preventDefault(); this._release(); } });
    button.addEventListener('pointercancel', () => { if (this.source === 'pointer') this._cancel(); });
    button.addEventListener('lostpointercapture', () => { if (this.pressing && this.source === 'pointer') this._cancel(); });
    // Na lousa, o toque longo abre o menu de contexto: bloqueia
    button.addEventListener('contextmenu', (ev) => ev.preventDefault());
    // O clique nativo (Enter/Espaço no botão) não dispara nada: quem manda é segurar e soltar
    button.addEventListener('click', (ev) => ev.preventDefault());
    button.addEventListener('dragstart', (ev) => ev.preventDefault());

    window.addEventListener('keydown', (ev) => {
      if (ev.code !== 'Space') return;
      const alvo = ev.target, campo = alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.tagName === 'SELECT' || alvo.isContentEditable);
      if (campo || !this.canUseKeyboard()) return;
      if (alvo && alvo.tagName === 'BUTTON' && alvo !== this.button) return;   // espaço em outro botão é dele
      ev.preventDefault();                                           // não rola a página
      if (ev.repeat || this.locked || this.pressing) return;
      this._press('key');
    });
    window.addEventListener('keyup', (ev) => { if (ev.code === 'Space' && this.pressing && this.source === 'key') { ev.preventDefault(); this._release(); } });
    // Perdeu o foco no meio do aperto: cancela sem girar
    window.addEventListener('blur', () => this._cancel());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this._cancel(); });
    this._showIdle();
  }

  /** Bloqueia (enquanto a roleta gira) ou libera o botão. */
  setLocked(v) { this.locked = !!v; this.button.classList.toggle('bloqueado', this.locked); this.button.setAttribute('aria-disabled', String(this.locked)); if (v) this._cancel(); }

  /** Volta o medidor e o texto ao estado de espera (se o botão não estiver sendo segurado). */
  idle() { if (!this.pressing) this._showIdle(); }

  _press(source) {
    this.pressing = true; this.source = source; this.t0 = performance.now();
    this.button.classList.add('pressionado');
    this.audio?.buttonDown();
    const loop = () => { if (!this.pressing) return; this._showForce((performance.now() - this.t0) / 1000); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
  }

  _end() {
    cancelAnimationFrame(this.raf);
    this.pressing = false; this.source = null;
    this.button.classList.remove('pressionado');
    if (this.pointerId !== null) { try { this.button.releasePointerCapture(this.pointerId); } catch { /* já solto */ } this.pointerId = null; }
  }

  _release() {
    const seconds = (performance.now() - this.t0) / 1000;
    this._end();
    this.audio?.buttonUp();
    this._showForce(seconds, true);
    this.onRelease(seconds);
  }

  _cancel() { if (!this.pressing) return; this._end(); this._showIdle(); }

  /** Força de 0 a 1 para um tempo segurado (só vale a partir do tempo mínimo). */
  forceFor(seconds) { const { WEAK_BELOW, MAX_AT } = this.config; return Math.min(1, Math.max(0, (seconds - WEAK_BELOW) / (MAX_AT - WEAK_BELOW))); }

  _showIdle() { this.meter.style.setProperty('--nivel', '0'); this.meter.dataset.zona = 'parado'; this.label.textContent = 'Segure o botão e solte para girar'; }

  _showForce(seconds, final = false) {
    const { WEAK_BELOW, MAX_AT } = this.config, level = Math.min(1, seconds / MAX_AT);
    this.meter.style.setProperty('--nivel', level.toFixed(3));
    this.meter.style.setProperty('--fraco', (WEAK_BELOW / MAX_AT).toFixed(3));
    let zona, texto;
    if (seconds < WEAK_BELOW) { zona = 'fraco'; texto = 'Fraco: continue segurando'; }
    else if (seconds < MAX_AT) { const pct = Math.round(this.forceFor(seconds) * 100); zona = pct < 50 ? 'bom' : 'forte'; texto = `${pct < 50 ? 'Bom' : 'Forte'}: ${pct} % da força`; }
    else { zona = 'maximo'; texto = 'Força máxima!'; }
    if (final) texto = seconds < WEAK_BELOW ? 'Giro fraco' : `Soltou com ${Math.round(this.forceFor(seconds) * 100)} % da força`;
    this.meter.dataset.zona = zona; this.label.textContent = texto;
    this.meter.setAttribute('aria-valuenow', String(Math.round(level * 100)));
  }
}
