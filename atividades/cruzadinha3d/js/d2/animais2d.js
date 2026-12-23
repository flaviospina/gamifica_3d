// ============================================================
//  js/d2/animais2d.js — Vida na ilha, vista de cima
//  Os mesmos animais e o mesmo comportamento do 3D (js/animais.js):
//  gaivotas voando em círculos, coelhos que mordiscam e pulam,
//  um cervo que pasta e caminha, borboletas. Fogem suavemente do
//  explorador e nunca bloqueiam o caminho.
// ============================================================
import { lerp, lerpAngulo, suavizar } from '../util.js';

const DOIS_PI = Math.PI * 2;
/** Direção em que as sombras caem na tela (oposta ao sol). */
const SOMBRA = { x: -0.8, z: 0.6 };

export class Animais2D {
  /**
   * @param ctx { rnd, areaLivre(x,z,raio), raioIlha, audio, fator (0..1) }
   */
  constructor(ctx) {
    this.rnd = ctx.rnd;
    this.areaLivre = ctx.areaLivre;
    this.raioIlha = ctx.raioIlha;
    this.audio = ctx.audio;
    this.itens = [];
    const fator = ctx.fator ?? 1;
    if (fator <= 0) return;
    const rnd = this.rnd;
    for (let i = 0; i < (Math.round(4 * fator) || 2); i++) {
      this.itens.push({
        tipo: 'passaro', cx: rnd.entre(-6, 6), cz: rnd.entre(-6, 6), alturaBase: rnd.entre(7, 11), raio: rnd.entre(7, 13), fase: rnd() * 6.28,
        vel: rnd.entre(0.18, 0.3) * (rnd() < 0.5 ? 1 : -1), bater: rnd.entre(5, 7), sobe: rnd() * 6.28, x: 0, z: 0, h: 9, ang: 0, asa: 0,
      });
    }
    for (let i = 0; i < (fator >= 1 ? 2 : 1); i++) {
      const p = this._pontoLivre();
      this.itens.push({ tipo: 'coelho', cor: i % 2 ? '#D9C7A9' : '#F3EBDD', x: p.x, z: p.z, alvo: { ...p }, estado: 'parado', t: rnd.entre(1, 3), ang: rnd() * 6.28, dir: rnd() * 6.28, puloT: 0, h: 0, morde: 0 });
    }
    if (fator >= 1) {
      const p = this._pontoLivre(6, this.raioIlha - 4, 1.8);
      this.itens.push({ tipo: 'cervo', x: p.x, z: p.z, alvo: { ...p }, estado: 'pastando', t: rnd.entre(2, 5), ang: rnd() * 6.28, dir: rnd() * 6.28, fase: 0, cabeca: 0.95 });
    }
    const cores = ['#F7B500', '#7AC8FF', '#FF8AB3'];
    for (let i = 0; i < (Math.round(3 * fator) || 2); i++) {
      const p = this._pontoLivre(3, this.raioIlha - 2, 0.6);
      this.itens.push({ tipo: 'borboleta', cor: cores[i % cores.length], cx: p.x, cz: p.z, fase: rnd() * 6.28, vel: rnd.entre(0.6, 1), raio: rnd.entre(0.8, 2), x: p.x, z: p.z, ang: 0, asa: 0 });
    }
    this._tChilrear = 4 + rnd() * 6;
  }

  /** Ponto livre na grama, longe da grade e do início. */
  _pontoLivre(dMin = 4, dMax = this.raioIlha - 3, raio = 1.2) {
    for (let t = 0; t < 40; t++) {
      const a = this.rnd() * DOIS_PI, d = this.rnd.entre(dMin, dMax);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (this.areaLivre(x, z, raio)) return { x, z };
    }
    return { x: 0, z: this.raioIlha - 4 };
  }

  /** Destino válido próximo, de preferência longe do explorador. */
  _novoAlvo(item, dist, p) {
    for (let t = 0; t < 12; t++) {
      let ang = this.rnd() * DOIS_PI;
      if (p && Math.hypot(item.x - p.x, item.z - p.z) < 3.5) ang = Math.atan2(item.z - p.z, item.x - p.x) + this.rnd.entre(-0.6, 0.6);
      const x = item.x + Math.cos(ang) * dist, z = item.z + Math.sin(ang) * dist;
      if (Math.hypot(x, z) < this.raioIlha - 2.5 && this.areaLivre(x, z, 1)) return { x, z };
    }
    return null;
  }

  atualizar(dt, t, p) {
    if (!this.itens.length) return;
    this._tChilrear -= dt;
    if (this._tChilrear < 0) { this.audio?.passaro(); this._tChilrear = 6 + this.rnd() * 10; }

    for (const it of this.itens) {
      if (it.tipo === 'passaro') {
        it.fase += dt * it.vel;
        it.x = it.cx + Math.cos(it.fase) * it.raio; it.z = it.cz + Math.sin(it.fase) * it.raio;
        it.h = it.alturaBase + Math.sin(t * 0.5 + it.sobe) * 0.8;
        it.ang = Math.atan2(Math.cos(it.fase) * it.vel, -Math.sin(it.fase) * it.vel);
        it.asa = Math.sin(t * it.bater);
      } else if (it.tipo === 'coelho') {
        it.t -= dt;
        const perto = p && Math.hypot(it.x - p.x, it.z - p.z) < 2.2;
        if (it.estado === 'parado') {
          it.morde = Math.abs(Math.sin(t * 4));
          it.h = 0;
          if (it.t < 0 || perto) {
            const alvo = this._novoAlvo(it, this.rnd.entre(1.5, 3.5), p);
            if (alvo) { it.alvo = alvo; it.estado = 'pulando'; it.dir = Math.atan2(alvo.z - it.z, alvo.x - it.x); it.puloT = 0; }
            else it.t = 1;
          }
        } else {
          const vel = perto ? 3.2 : 2.2;
          const dx = it.alvo.x - it.x, dz = it.alvo.z - it.z, dist = Math.hypot(dx, dz);
          if (dist < 0.1) { it.estado = 'parado'; it.t = this.rnd.entre(1.5, 4); it.h = 0; }
          else {
            const passo = Math.min(dist, vel * dt);
            it.x += dx / dist * passo; it.z += dz / dist * passo;
            it.puloT += dt * 6;
            it.h = Math.abs(Math.sin(it.puloT)) * 0.28;
          }
        }
        it.ang = lerpAngulo(it.ang, it.dir, suavizar(8, dt));
      } else if (it.tipo === 'cervo') {
        it.t -= dt;
        const perto = p && Math.hypot(it.x - p.x, it.z - p.z) < 3;
        if (it.estado === 'pastando') {
          it.cabeca = lerp(it.cabeca, 0.95, suavizar(2, dt));
          if (it.t < 0 || perto) {
            const alvo = this._novoAlvo(it, this.rnd.entre(3, 6), p);
            if (alvo) { it.alvo = alvo; it.estado = 'andando'; }
            it.t = this.rnd.entre(4, 8);
          }
        } else {
          it.cabeca = lerp(it.cabeca, 0.68, suavizar(3, dt));
          const dx = it.alvo.x - it.x, dz = it.alvo.z - it.z, dist = Math.hypot(dx, dz);
          if (dist < 0.15) { it.estado = 'pastando'; it.t = this.rnd.entre(4, 9); }
          else {
            const vel = perto ? 2.6 : 1.1, passo = Math.min(dist, vel * dt);
            it.x += dx / dist * passo; it.z += dz / dist * passo;
            it.dir = Math.atan2(dz, dx);
            it.fase += dt * (perto ? 11 : 6);
          }
        }
        it.ang = lerpAngulo(it.ang, it.dir, suavizar(4, dt));
      } else if (it.tipo === 'borboleta') {
        it.fase += dt * it.vel;
        const nx = it.cx + Math.cos(it.fase * 1.3) * it.raio, nz = it.cz + Math.sin(it.fase) * it.raio;
        if (nx !== it.x || nz !== it.z) it.ang = Math.atan2(nz - it.z, nx - it.x);
        it.x = nx; it.z = nz;
        it.asa = Math.abs(Math.sin(t * 14 + it.fase));
      }
    }
  }

  /** Sombras no chão (antes dos objetos). */
  desenharSombras(ctx, sombra) {
    for (const it of this.itens) {
      if (it.tipo === 'passaro') {
        const k = it.h * 0.42;
        ctx.globalAlpha = 0.3;
        ctx.drawImage(sombra.img, it.x + SOMBRA.x * k - 0.45, it.z + SOMBRA.z * k - 0.22, 0.9, 0.44);
      } else if (it.tipo === 'coelho') {
        ctx.globalAlpha = 0.5;
        ctx.drawImage(sombra.img, it.x + SOMBRA.x * (0.08 + it.h * 0.6) - 0.3, it.z + SOMBRA.z * (0.08 + it.h * 0.6) - 0.22, 0.6, 0.44);
      } else if (it.tipo === 'cervo') {
        ctx.globalAlpha = 0.55;
        ctx.save(); ctx.translate(it.x + SOMBRA.x * 0.3, it.z + SOMBRA.z * 0.3); ctx.rotate(it.ang);
        ctx.drawImage(sombra.img, -0.85, -0.42, 1.7, 0.84); ctx.restore();
      } else if (it.tipo === 'borboleta') {
        ctx.globalAlpha = 0.25;
        ctx.drawImage(sombra.img, it.x + SOMBRA.x * 0.4 - 0.1, it.z + SOMBRA.z * 0.4 - 0.07, 0.2, 0.14);
      }
    }
    ctx.globalAlpha = 1;
  }

  /** Animais que andam no chão (coelhos e cervo). */
  desenharChao(ctx) {
    for (const it of this.itens) {
      if (it.tipo === 'coelho') this._coelho(ctx, it);
      else if (it.tipo === 'cervo') this._cervo(ctx, it);
    }
  }

  /** Animais no ar. `deslocar(x, z, altura)` devolve a posição com o efeito de altura. */
  desenharAr(ctx, deslocar) {
    for (const it of this.itens) {
      if (it.tipo === 'borboleta') { const [x, z] = deslocar(it.x, it.z, 0.9); this._borboleta(ctx, it, x, z); }
    }
    for (const it of this.itens) {
      if (it.tipo === 'passaro') { const [x, z] = deslocar(it.x, it.z, it.h); this._passaro(ctx, it, x, z); }
    }
  }

  _coelho(ctx, it) {
    const e = 1 + it.h * 0.55;
    ctx.save(); ctx.translate(it.x, it.z); ctx.rotate(it.ang); ctx.scale(e, e);
    const claro = '#FFFFFF', rosa = '#F3B3C0';
    ctx.fillStyle = claro; ctx.beginPath(); ctx.arc(-0.27, 0, 0.075, 0, DOIS_PI); ctx.fill();                 // rabo
    ctx.fillStyle = it.cor; ctx.beginPath(); ctx.ellipse(0, 0, 0.27, 0.2, 0, 0, DOIS_PI); ctx.fill();           // corpo
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(0.04, -0.05, 0.14, 0.08, 0, 0, DOIS_PI); ctx.fill();
    const cx = 0.25 + (it.estado === 'parado' ? it.morde * 0.03 : 0);
    for (const lado of [-1, 1]) {                                                                             // orelhas para trás
      ctx.save(); ctx.translate(cx - 0.04, lado * 0.07); ctx.rotate(lado * 0.28);
      ctx.fillStyle = it.cor; ctx.beginPath(); ctx.ellipse(-0.13, 0, 0.14, 0.045, 0, 0, DOIS_PI); ctx.fill();
      ctx.fillStyle = rosa; ctx.beginPath(); ctx.ellipse(-0.13, 0, 0.09, 0.02, 0, 0, DOIS_PI); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = it.cor; ctx.beginPath(); ctx.arc(cx, 0, 0.145, 0, DOIS_PI); ctx.fill();                    // cabeça
    ctx.fillStyle = rosa; ctx.beginPath(); ctx.arc(cx + 0.14, 0, 0.022, 0, DOIS_PI); ctx.fill();
    ctx.fillStyle = '#2A2A2A';
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + 0.07, lado * 0.09, 0.022, 0, DOIS_PI); ctx.fill(); }
    ctx.restore();
  }

  _cervo(ctx, it) {
    const cor = '#B07A4A', claro = '#E8D2B5', escuro = '#6B4A2B';
    const andando = it.estado === 'andando';
    ctx.save(); ctx.translate(it.x, it.z); ctx.rotate(it.ang);
    // Pernas aparecendo dos lados
    ctx.fillStyle = '#8E5F36';
    [[0.32, 1], [0.32, -1], [-0.32, 1], [-0.32, -1]].forEach(([x, lado], k) => {
      const d = andando ? Math.sin(it.fase + (k % 2 ? Math.PI : 0) + (k > 1 ? Math.PI / 2 : 0)) * 0.16 : 0;
      ctx.beginPath(); ctx.ellipse(x + d, lado * 0.2, 0.1, 0.055, 0, 0, DOIS_PI); ctx.fill();
    });
    ctx.fillStyle = claro; ctx.beginPath(); ctx.arc(-0.6, 0, 0.07, 0, DOIS_PI); ctx.fill();                    // rabo
    ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(0, 0, 0.58, 0.26, 0, 0, DOIS_PI); ctx.fill();             // corpo
    ctx.fillStyle = 'rgba(255,240,215,.28)'; ctx.beginPath(); ctx.ellipse(0.05, -0.07, 0.36, 0.1, 0, 0, DOIS_PI); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';                                                                  // pintas
    for (const [x, z] of [[-0.25, 0.08], [-0.1, -0.1], [0.08, 0.1], [-0.36, -0.06], [0.2, -0.04]]) { ctx.beginPath(); ctx.arc(x, z, 0.03, 0, DOIS_PI); ctx.fill(); }
    // Pescoço e cabeça (mais à frente quando está pastando)
    const hx = it.cabeca;
    ctx.strokeStyle = cor; ctx.lineWidth = 0.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.42, 0); ctx.lineTo(hx - 0.1, 0); ctx.stroke();
    for (const lado of [-1, 1]) {                                                                             // galhada
      ctx.strokeStyle = escuro; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(hx - 0.04, lado * 0.07); ctx.lineTo(hx - 0.2, lado * 0.26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 0.12, lado * 0.17); ctx.lineTo(hx - 0.02, lado * 0.28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 0.17, lado * 0.23); ctx.lineTo(hx - 0.3, lado * 0.22); ctx.stroke();
      ctx.fillStyle = cor;                                                                                    // orelhas
      ctx.beginPath(); ctx.ellipse(hx - 0.07, lado * 0.15, 0.07, 0.035, lado * 0.9, 0, DOIS_PI); ctx.fill();
    }
    ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(hx, 0, 0.17, 0.125, 0, 0, DOIS_PI); ctx.fill();
    ctx.fillStyle = claro; ctx.beginPath(); ctx.ellipse(hx + 0.15, 0, 0.085, 0.07, 0, 0, DOIS_PI); ctx.fill();
    ctx.fillStyle = '#2A2A2A'; ctx.beginPath(); ctx.arc(hx + 0.22, 0, 0.03, 0, DOIS_PI); ctx.fill();
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + 0.05, lado * 0.1, 0.024, 0, DOIS_PI); ctx.fill(); }
    ctx.restore();
  }

  _borboleta(ctx, it, x, z) {
    ctx.save(); ctx.translate(x, z); ctx.rotate(it.ang);
    const abre = 0.25 + it.asa * 0.75;
    ctx.fillStyle = it.cor;
    for (const lado of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(0.035, lado * 0.075 * abre, 0.085, 0.085 * abre, 0, 0, DOIS_PI); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-0.05, lado * 0.06 * abre, 0.06, 0.065 * abre, 0, 0, DOIS_PI); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.arc(0.045, lado * 0.08 * abre, 0.025 * abre, 0, DOIS_PI); ctx.fill(); }
    ctx.strokeStyle = '#333333'; ctx.lineWidth = 0.028; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.07, 0); ctx.lineTo(0.08, 0); ctx.stroke();
    ctx.restore();
  }

  _passaro(ctx, it, x, z) {
    const e = 1.55;
    ctx.save(); ctx.translate(x, z); ctx.rotate(it.ang); ctx.scale(e, e);
    // Asas: abertas, batendo (encurtam e alongam vistas de cima)
    const envergadura = 0.46 + it.asa * 0.2;
    for (const lado of [-1, 1]) {
      ctx.fillStyle = '#F4F4F2';
      ctx.beginPath();
      ctx.moveTo(0.1, lado * 0.05);
      ctx.quadraticCurveTo(0.08, lado * envergadura * 0.6, -0.06, lado * envergadura);
      ctx.quadraticCurveTo(-0.12, lado * envergadura * 0.55, -0.12, lado * 0.05);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5E6A78';                                           // ponta escura da asa
      ctx.beginPath();
      ctx.moveTo(-0.02, lado * envergadura * 0.8); ctx.quadraticCurveTo(-0.03, lado * envergadura * 0.93, -0.06, lado * envergadura);
      ctx.quadraticCurveTo(-0.1, lado * envergadura * 0.86, -0.1, lado * envergadura * 0.76); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#E9EDF0';                                              // cauda
    ctx.beginPath(); ctx.moveTo(-0.14, -0.04); ctx.lineTo(-0.3, -0.07); ctx.lineTo(-0.3, 0.07); ctx.lineTo(-0.14, 0.04); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, 0, 0.2, 0.085, 0, 0, DOIS_PI); ctx.fill();   // corpo
    ctx.beginPath(); ctx.arc(0.2, 0, 0.07, 0, DOIS_PI); ctx.fill();                                           // cabeça
    ctx.fillStyle = '#F2B233'; ctx.beginPath(); ctx.moveTo(0.26, -0.025); ctx.lineTo(0.36, 0); ctx.lineTo(0.26, 0.025); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2A2A2A';
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.arc(0.22, lado * 0.045, 0.012, 0, DOIS_PI); ctx.fill(); }
    ctx.restore();
  }
}
