// ============================================================
//  Roleta do Abecedário — a roleta na tela (SVG)
//  Três camadas: moldura fixa com luzes, disco que gira (26 letras
//  e 26 pinos) e a haste flexível, fixa no topo, que enverga a cada pino.
// ============================================================
import { LETTERS, PHYSICS } from './config.js';
import { DELTA, STEP, N, planSpin, planWeakSpin, letterAt } from './fisica.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}, parent = null) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (parent) parent.appendChild(e); return e; };
const SIZE = 640, C = SIZE / 2, R = 262, R_PIN = 250, R_TEXT = 205, R_HUB = 62;
const COLORS = ['#D9433B', '#E0A537', '#286456', '#3E7CB1', '#9B59B6', '#EE8B3A'];
const polar = (r, a) => [C + r * Math.sin(a), C - r * Math.cos(a)];   // ângulo 0 = topo, horário

export class Wheel {
  /**
   * @param {HTMLElement} host
   * @param {{audio?:import('./audio.js').GameAudio, physics?:object}} [o]
   */
  constructor(host, { audio = null, physics = PHYSICS } = {}) {
    this.host = host; this.audio = audio; this.physics = physics;
    this.theta = 0.37 * DELTA;          // começa no meio de uma letra, longe dos pinos
    this.rod = 0; this.spinning = false; this.used = new Set();
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._build();
    this._draw();
  }

  _build() {
    this.host.classList.add('roleta');
    this.host.innerHTML = '';
    // 1. Moldura fixa
    const frame = el('svg', { viewBox: `0 0 ${SIZE} ${SIZE}`, class: 'roleta-moldura', 'aria-hidden': 'true' }, this.host);
    const defs = el('defs', {}, frame);
    const g1 = el('radialGradient', { id: 'rlAro', cx: '50%', cy: '50%', r: '50%' }, defs);
    el('stop', { offset: '86%', 'stop-color': '#161F38' }, g1); el('stop', { offset: '94%', 'stop-color': '#2A3A6A' }, g1); el('stop', { offset: '100%', 'stop-color': '#0D1326' }, g1);
    el('circle', { cx: C, cy: C, r: R + 46, fill: 'url(#rlAro)' }, frame);
    el('circle', { cx: C, cy: C, r: R + 46, fill: 'none', stroke: '#E0A537', 'stroke-width': 4 }, frame);
    for (let i = 0; i < 26; i++) { const [x, y] = polar(R + 30, (i + 0.5) * DELTA); el('circle', { cx: x, cy: y, r: 6.5, class: 'roleta-luz', style: `animation-delay:${(i % 4) * 0.18}s` }, frame); }
    // 2. Disco giratório
    const disc = this.disc = el('svg', { viewBox: `0 0 ${SIZE} ${SIZE}`, class: 'roleta-disco', role: 'img', 'aria-label': 'Roleta com as letras de A a Z' }, this.host);
    const dd = el('defs', {}, disc);
    const gm = el('radialGradient', { id: 'rlPino', cx: '35%', cy: '30%', r: '70%' }, dd);
    el('stop', { offset: '0%', 'stop-color': '#FFFFFF' }, gm); el('stop', { offset: '55%', 'stop-color': '#C9CDD6' }, gm); el('stop', { offset: '100%', 'stop-color': '#6C7384' }, gm);
    const gs = el('radialGradient', { id: 'rlBrilho', cx: '50%', cy: '50%', r: '50%' }, dd);
    el('stop', { offset: '55%', 'stop-color': '#000', 'stop-opacity': 0 }, gs); el('stop', { offset: '100%', 'stop-color': '#000', 'stop-opacity': 0.22 }, gs);
    this.slices = []; this.labels = [];
    for (let i = 0; i < N; i++) {
      const a0 = (i - 0.5) * DELTA, a1 = (i + 0.5) * DELTA, [x0, y0] = polar(R, a0), [x1, y1] = polar(R, a1);
      const g = el('g', { class: 'roleta-fatia' }, disc);
      el('path', { d: `M${C} ${C}L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z`, fill: COLORS[i % COLORS.length], stroke: '#FBF7EF', 'stroke-width': 1.5 }, g);
      const [tx, ty] = polar(R_TEXT, i * DELTA);
      const t = el('text', { x: tx, y: ty, class: 'roleta-letra', 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(${(i * DELTA * 180) / Math.PI} ${tx} ${ty})` }, g);
      t.textContent = LETTERS[i];
      // Marca de "já usada": não depende só da cor
      const [mx, my] = polar(R_TEXT - 46, i * DELTA);
      const m = el('text', { x: mx, y: my, class: 'roleta-usada-marca', 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(${(i * DELTA * 180) / Math.PI} ${mx} ${my})` }, g);
      m.textContent = '✓';
      this.slices.push(g); this.labels.push(t);
    }
    el('circle', { cx: C, cy: C, r: R, fill: 'url(#rlBrilho)', 'pointer-events': 'none' }, disc);
    el('circle', { cx: C, cy: C, r: R, fill: 'none', stroke: '#161F38', 'stroke-width': 7 }, disc);
    for (let i = 0; i < N; i++) { const [x, y] = polar(R_PIN, (i + 0.5) * DELTA); el('circle', { cx: x, cy: y, r: 7.5, fill: 'url(#rlPino)', stroke: '#3B4152', 'stroke-width': 1.2 }, disc); }
    el('circle', { cx: C, cy: C, r: R_HUB, fill: '#161F38', stroke: '#E0A537', 'stroke-width': 5 }, disc);
    const hub = el('text', { x: C, y: C, class: 'roleta-miolo', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, disc); hub.textContent = 'A–Z';
    // 3. Haste (fixa) e seu suporte
    const top = el('svg', { viewBox: `0 0 ${SIZE} ${SIZE}`, class: 'roleta-haste', 'aria-hidden': 'true' }, this.host);
    this.rodShadow = el('path', { fill: 'none', stroke: 'rgba(0,0,0,.28)', 'stroke-width': 13, 'stroke-linecap': 'round' }, top);
    this.rodPath = el('path', { fill: 'none', stroke: '#FBF7EF', 'stroke-width': 10, 'stroke-linecap': 'round' }, top);
    this.rodCore = el('path', { fill: 'none', stroke: '#E0A537', 'stroke-width': 4, 'stroke-linecap': 'round' }, top);
    this.rodTip = el('circle', { r: 6.5, fill: '#D9433B', stroke: '#FBF7EF', 'stroke-width': 2 }, top);
    el('path', { d: `M${C - 30} 6h60a8 8 0 0 1 8 8v22a8 8 0 0 1 -8 8h-60a8 8 0 0 1 -8 -8v-22a8 8 0 0 1 8 -8z`, fill: '#161F38', stroke: '#E0A537', 'stroke-width': 3 }, top);
    el('circle', { cx: C, cy: 25, r: 7, fill: '#E0A537' }, top);
  }

  /** Desenha o disco no ângulo atual e a haste envergada. */
  _draw() {
    this.disc.style.transform = `rotate(${(this.theta * 180) / Math.PI}deg)`;
    // Haste: presa no suporte (vertical) e com a ponta levada pelo pino
    const phiMax = this.physics.ESCAPE_FRACTION * DELTA, k = Math.min(1, Math.abs(this.rod) / phiMax);
    const x0 = C, y0 = 30, len = C - R_PIN + 13 - 30;                 // comprimento em repouso
    const dx = R_PIN * Math.sin(this.rod);
    const reach = Math.sqrt(Math.max(len * len * 0.25, len * len - dx * dx * 0.9));   // a ponta sobe ao envergar
    const x3 = x0 + dx, y3 = y0 + reach - 9 * k;
    // Viga engastada: sai reta do suporte e curva perto da ponta
    const d = `M${x0} ${y0}C${x0} ${y0 + len * 0.55} ${x0 + dx * 0.35} ${y3 - len * 0.28} ${x3} ${y3}`;
    this.rodShadow.setAttribute('d', d); this.rodPath.setAttribute('d', d); this.rodCore.setAttribute('d', d);
    this.rodTip.setAttribute('cx', x3); this.rodTip.setAttribute('cy', y3);
  }

  /** Letras já usadas (índices 0–25) ficam esmaecidas e marcadas. */
  setUsed(indices) {
    this.used = new Set(indices);
    this.slices.forEach((g, i) => g.classList.toggle('usada', this.used.has(i)));
  }

  /** Deixa a roleta parada em uma letra (ao reabrir a página no meio da rodada). */
  setLetter(index) {
    if (this.spinning) return;
    this.theta = (0.2 - index) * DELTA;   // um pouco fora do centro, longe dos pinos
    this.rod = 0; this._draw();
  }

  /** Letra sob a haste agora (0 = A). */
  get letter() { return letterAt(this.theta); }

  /** Giro válido até a letra sorteada. Resolve quando a roleta assenta. */
  spin(target, force) { return this._play(planSpin(this.theta, target, force, { reduced: this.reduced }, this.physics)); }
  /** Giro fraco: poucas letras, não vale. */
  spinWeak() { return this._play(planWeakSpin(this.theta, this.physics)); }

  _play(plan) {
    if (this.spinning) return Promise.reject(new Error('A roleta já está girando.'));
    this.spinning = true;
    this.host.classList.add('girando');
    const start = performance.now(), audioStart = this.audio ? this.audio.now() : 0;
    const last = plan.theta.length - 1, ticks = plan.ticks;
    let nextTick = 0;
    return new Promise((resolve) => {
      const frame = (now) => {
        const t = Math.max(0, (now - start) / 1000);       // tempo real: mesma duração em qualquer tela
        const f = t / STEP, i = Math.min(last, Math.floor(f)), j = Math.min(last, i + 1), k = Math.min(1, f - i);
        this.theta = plan.theta0 + plan.theta[i] + (plan.theta[j] - plan.theta[i]) * k;
        this.rod = plan.rod[i] + (plan.rod[j] - plan.rod[i]) * k;
        // Agenda os "tec" um pouco à frente, no relógio do áudio (sincronia com o pino)
        while (nextTick < ticks.length && ticks[nextTick].t <= t + 0.06) { this.audio?.tick(audioStart + ticks[nextTick].t, ticks[nextTick].v); nextTick++; }
        this._draw();
        if (f < last) { requestAnimationFrame(frame); return; }
        this.theta = plan.theta0 + plan.theta[last]; this.rod = 0; this._draw();
        this.spinning = false; this.host.classList.remove('girando');
        resolve({ letter: this.letter, valid: plan.valid, duration: plan.duration, turns: plan.turns, pins: plan.pins, force: plan.force, restGap: plan.restGap, fallback: !!plan.fallback });
      };
      requestAnimationFrame(frame);
    });
  }
}
