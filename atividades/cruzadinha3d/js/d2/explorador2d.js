// ============================================================
//  js/d2/explorador2d.js — O explorador visto de cima
//  Mesmo visual do 3D (roupa, cabelo, pele e acessório) e mesmas
//  regras: anda, desvia dos obstáculos e, se entrar no mar, volta
//  sozinho para o último lugar seguro. Nada se perde.
//  Na vista de cima não existe pulo.
// ============================================================
import { CONFIG } from '../config.js';
import { lerpAngulo, suavizar } from '../util.js';
import { clarear, escurecer } from './sprites2d.js';

const DOIS_PI = Math.PI * 2;
/** Visto de cima o explorador é desenhado um pouco maior, para ser fácil de achar. */
const TAMANHO = 1.3;
export const VISUAL_PADRAO = { roupa: '#E0A537', cabelo: '#2B1A0E', pele: '#E8B894', acessorio: 'nenhum' };

export class Explorador2D {
  constructor(visual = {}) {
    this.visual = { ...VISUAL_PADRAO, ...visual };
    this.x = 0; this.z = 0;
    this.vx = 0; this.vz = 0;
    this.angulo = -Math.PI / 2;         // olhando para o norte (para cima na tela)
    this.estado = 'parado';             // parado | andando | agua | comemorando
    this.fase = 0;                      // ciclo dos passos
    this.tempoAgua = 0;
    this.seguro = { x: 0, z: 0 };
    this._tSeguro = 0;
    this.tComemora = 0;
    this.eventos = {};
  }

  on(nome, fn) { (this.eventos[nome] ||= []).push(fn); }
  _emitir(nome, dados) { for (const fn of this.eventos[nome] || []) fn(dados); }

  get posicao() { return { x: this.x, y: 0, z: this.z }; }
  aplicarVisual(v) { this.visual = { ...this.visual, ...v }; }

  colocarEm(p, angulo = -Math.PI / 2) {
    this.x = p.x; this.z = p.z; this.vx = this.vz = 0; this.angulo = angulo;
    this.seguro = { x: p.x, z: p.z }; this.estado = 'parado';
  }

  comemorar(seg = 1.2) { this.estado = 'comemorando'; this.tComemora = seg; }

  /**
   * @param eixo      { x, z } de -1 a 1, já no sentido da tela (x = direita, z = para baixo)
   * @param colisao   js/colisao.js
   * @param parado    verdadeiro quando um painel está aberto
   */
  atualizar(dt, eixo, colisao, parado = false) {
    const P = CONFIG.personagem;
    if (this.estado === 'agua') {
      this.tempoAgua += dt;
      if (this.tempoAgua >= CONFIG.agua.tempoAteVoltar) {
        this.x = this.seguro.x; this.z = this.seguro.z; this.vx = this.vz = 0;
        this.estado = 'parado';
        this._emitir('voltou');
      }
      return;
    }
    if (this.estado === 'comemorando') {
      this.tComemora -= dt;
      this.vx = this.vz = 0;
      if (this.tComemora <= 0) this.estado = 'parado';
      return;
    }
    const ex = parado ? 0 : eixo.x, ez = parado ? 0 : eixo.z;
    const k = suavizar(P.aceleracao / P.velocidade * 1.6, dt);
    this.vx += (ex * P.velocidade - this.vx) * k;
    this.vz += (ez * P.velocidade - this.vz) * k;
    const vel = Math.hypot(this.vx, this.vz);

    if (vel > 0.02) {
      const novo = colisao.moverHorizontal({ x: this.x, y: 0, z: this.z }, this.vx * dt, this.vz * dt, P.raio, P.altura);
      this.x = novo.x; this.z = novo.z;
    }
    if (Math.hypot(ex, ez) > 0.1) this.angulo = lerpAngulo(this.angulo, Math.atan2(ez, ex), suavizar(P.giro, dt));

    if (vel > 0.5) {
      this.estado = 'andando';
      const antes = Math.floor(this.fase / Math.PI);
      this.fase += dt * vel * 2.9;
      if (Math.floor(this.fase / Math.PI) !== antes) this._emitir('passo');
    } else {
      this.estado = 'parado';
    }

    // Entrou no mar: mergulho rápido e volta ao último lugar seguro
    const d = Math.hypot(this.x, this.z);
    if (d > CONFIG.mundo.raioAreia + 0.35) {
      this.estado = 'agua'; this.tempoAgua = 0; this.vx = this.vz = 0;
      this._emitir('agua', { x: this.x, z: this.z });
      return;
    }
    this._tSeguro += dt;
    if (this._tSeguro > 0.4 && d < CONFIG.mundo.raioAreia - 1.2) { this.seguro = { x: this.x, z: this.z }; this._tSeguro = 0; }
  }

  /** Desenha no sistema do mundo (1 unidade = 1 casa da cruzadinha). */
  desenhar(ctx, t) {
    const v = this.visual;
    const andando = this.estado === 'andando';
    const s = andando ? Math.sin(this.fase) : 0;
    let escala = 1 + (andando ? Math.abs(Math.cos(this.fase)) * 0.03 : Math.sin(t * 2.2) * 0.012);
    let alfa = 1, giro = 0;
    if (this.estado === 'agua') { const u = Math.min(1, this.tempoAgua / CONFIG.agua.tempoAteVoltar); escala = 1 - u * 0.55; alfa = 1 - u * 0.75; }
    if (this.estado === 'comemorando') { const u = this.tComemora; escala = 1 + Math.abs(Math.sin(u * 7)) * 0.16; giro = u * 5; }

    ctx.save();
    ctx.translate(this.x, this.z);
    ctx.rotate(this.angulo + giro);          // no desenho, "frente" é o +x
    ctx.scale(escala * TAMANHO, escala * TAMANHO);
    ctx.globalAlpha = alfa;
    const roupaEscura = escurecer(v.roupa, 0.28), roupaClara = clarear(v.roupa, 0.25);

    // Botas
    ctx.fillStyle = '#6B4226';
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.ellipse(lado * s * 0.15 + 0.02, lado * 0.105, 0.115, 0.075, 0, 0, DOIS_PI); ctx.fill(); }
    // Mochila (atrás do corpo)
    if (v.acessorio === 'mochila') {
      ctx.fillStyle = '#7A4A26'; this._retArred(ctx, -0.3, -0.17, 0.2, 0.34, 0.07); ctx.fill();
      ctx.fillStyle = '#A8733F'; this._retArred(ctx, -0.285, -0.1, 0.1, 0.2, 0.04); ctx.fill();
    }
    // Braços (mangas) e mãos
    for (const lado of [-1, 1]) {
      const bx = -lado * s * 0.13;
      ctx.fillStyle = roupaEscura;
      ctx.beginPath(); ctx.ellipse(bx * 0.5, lado * 0.32, 0.12, 0.08, bx * lado * 1.2, 0, DOIS_PI); ctx.fill();
      ctx.fillStyle = v.pele;
      ctx.beginPath(); ctx.arc(bx + 0.07, lado * 0.36, 0.065, 0, DOIS_PI); ctx.fill();
    }
    // Tronco (ombros largos, visto de cima)
    const grad = ctx.createLinearGradient(0.15, -0.25, -0.15, 0.25);
    grad.addColorStop(0, roupaClara); grad.addColorStop(0.55, v.roupa); grad.addColorStop(1, roupaEscura);
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(0, 0, 0.2, 0.32, 0, 0, DOIS_PI); ctx.fill();
    // Gola felpuda
    ctx.fillStyle = '#FFF6E2';
    for (let i = 0; i < 9; i++) { const a = (i / 9) * DOIS_PI; ctx.beginPath(); ctx.arc(Math.cos(a) * 0.15 + 0.01, Math.sin(a) * 0.17, 0.052, 0, DOIS_PI); ctx.fill(); }
    ctx.strokeStyle = 'rgba(22,31,56,.45)'; ctx.lineWidth = 0.022;
    ctx.beginPath(); ctx.ellipse(0, 0, 0.2, 0.32, 0, 0, DOIS_PI); ctx.stroke();

    // Cabeça: vista de cima, mas com o rosto à mostra na frente,
    // para a criança ver na hora para onde o explorador está olhando.
    const hx = 0.07, hr = 0.2;
    ctx.fillStyle = v.pele;
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.arc(hx - 0.03, lado * hr, 0.045, 0, DOIS_PI); ctx.fill(); }   // orelhas
    ctx.beginPath(); ctx.arc(hx, 0, hr, 0, DOIS_PI); ctx.fill();
    // Cabelo: cachos na nuca e uma "touca" que cobre o alto da cabeça
    const cacho = clarear(v.cabelo, 0.18);
    ctx.fillStyle = v.cabelo;
    for (let i = 0; i < 7; i++) { const a = Math.PI + (i - 3) * 0.36; ctx.beginPath(); ctx.arc(hx + Math.cos(a) * hr * 0.92, Math.sin(a) * hr * 0.92, 0.07, 0, DOIS_PI); ctx.fill(); }
    ctx.save();
    ctx.beginPath(); ctx.arc(hx, 0, hr + 0.004, 0, DOIS_PI); ctx.clip();
    ctx.fillRect(hx - hr - 0.05, -hr - 0.05, hr + 0.07, hr * 2 + 0.1);
    for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(hx + 0.02, k * 0.13, 0.078, 0, DOIS_PI); ctx.fill(); }     // franja
    ctx.fillStyle = cacho;
    for (let i = 0; i < 5; i++) { const a = Math.PI + (i - 2) * 0.5; ctx.beginPath(); ctx.arc(hx + Math.cos(a) * 0.09 - 0.03, Math.sin(a) * 0.1, 0.04, 0, DOIS_PI); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(22,31,56,.45)'; ctx.lineWidth = 0.022;
    ctx.beginPath(); ctx.arc(hx, 0, hr, 0, DOIS_PI); ctx.stroke();
    // Bochechas e olhos
    const ox = hx + (v.acessorio === 'chapeu' ? 0.14 : 0.125);
    ctx.fillStyle = 'rgba(240,110,110,.4)';
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.arc(ox - 0.035, lado * 0.14, 0.03, 0, DOIS_PI); ctx.fill(); }
    ctx.fillStyle = '#20263A';
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ox, lado * 0.072, 0.024, 0.03, 0, 0, DOIS_PI); ctx.fill(); }
    ctx.fillStyle = '#FFFFFF';
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.arc(ox + 0.008, lado * 0.072 - 0.01, 0.009, 0, DOIS_PI); ctx.fill(); }

    if (v.acessorio === 'oculos') {
      ctx.strokeStyle = '#1E2A44'; ctx.lineWidth = 0.022;
      for (const lado of [-1, 1]) { ctx.beginPath(); ctx.arc(ox, lado * 0.075, 0.05, 0, DOIS_PI); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(ox + 0.01, -0.027); ctx.lineTo(ox + 0.01, 0.027); ctx.stroke();
    }
    if (v.acessorio === 'chapeu') {
      const cx = hx - 0.09;
      ctx.fillStyle = '#B88A4E'; ctx.beginPath(); ctx.arc(cx, 0, 0.25, 0, DOIS_PI); ctx.fill();
      ctx.fillStyle = '#D2A866'; ctx.beginPath(); ctx.arc(cx + 0.015, -0.015, 0.23, 0, DOIS_PI); ctx.fill();
      ctx.fillStyle = '#7A4A26'; ctx.beginPath(); ctx.arc(cx, 0, 0.15, 0, DOIS_PI); ctx.fill();
      ctx.fillStyle = '#C79A58'; ctx.beginPath(); ctx.arc(cx + 0.01, -0.01, 0.125, 0, DOIS_PI); ctx.fill();
    }
    ctx.restore();
  }

  _retArred(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
}
