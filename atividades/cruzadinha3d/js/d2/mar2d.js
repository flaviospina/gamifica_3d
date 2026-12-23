// ============================================================
//  js/d2/mar2d.js — Mar visto de cima, com ondas em movimento
//  · ondas em anéis que viajam do mar aberto até a praia;
//  · riscos de onda e cintilação espalhados pela água;
//  · água que avança e recua sobre a areia, com espuma na beira.
//  Tudo desenhado com a tela 2D (não precisa de placa de vídeo).
// ============================================================
import { CONFIG } from '../config.js';
import { clarear, rgba } from './sprites2d.js';

const DOIS_PI = Math.PI * 2;

export class Mar2D {
  constructor(paleta, rnd, densidade = 1) {
    this.Ra = CONFIG.mundo.raioAreia;
    this.definirPaleta(paleta);
    // Riscos de onda: pequenos arcos paralelos à praia
    this.riscos = [];
    for (let i = 0; i < Math.round(320 * densidade); i++) {
      this.riscos.push({ ang: rnd() * DOIS_PI, d: rnd() * 30, comp: rnd.entre(0.7, 2.4), fase: rnd() * DOIS_PI, vel: rnd.entre(0.35, 0.6), larg: rnd.entre(0.04, 0.085) });
    }
    // Pontos de cintilação (reflexo do sol)
    this.brilhos = [];
    for (let i = 0; i < Math.round(150 * densidade); i++) {
      const a = rnd() * DOIS_PI, d = this.Ra + rnd.entre(0.8, 30);
      this.brilhos.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, fase: rnd() * DOIS_PI, tam: rnd.entre(0.06, 0.13), vel: rnd.entre(1.3, 2.3) });
    }
  }

  definirPaleta(paleta) {
    this.corRasa = paleta.cores.agua;
    this.corFunda = paleta.cores.aguaFunda || paleta.cores.agua;
    this.corBeira = clarear(paleta.cores.agua, 0.38);
  }

  /** Recuo/avanço da água sobre a areia no ângulo a (em unidades do mundo). */
  avanco(a, t) {
    return 0.42 + 0.3 * Math.sin(t * 0.9 + a * 3) + 0.12 * Math.sin(a * 11 + t * 1.3);
  }

  /** Água funda, ondas e cintilação. Desenhar ANTES da areia. */
  desenharFundo(ctx, v, t) {
    const { Ra } = this;
    const grad = ctx.createRadialGradient(0, 0, Ra - 1, 0, 0, Ra + 27);
    grad.addColorStop(0, this.corBeira);
    grad.addColorStop(0.1, this.corRasa);
    grad.addColorStop(1, this.corFunda);
    ctx.fillStyle = grad;
    ctx.fillRect(v.x0, v.z0, v.x1 - v.x0, v.z1 - v.z0);

    // Riscos de onda viajando para a praia
    ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round';
    for (const r of this.riscos) {
      const u = (((r.d - t * r.vel) % 30) + 30) % 30;      // 0 = junto da praia, 30 = mar aberto
      const d = Ra + 1.2 + u;
      const x = Math.cos(r.ang) * d, z = Math.sin(r.ang) * d;
      if (x < v.x0 - 3 || x > v.x1 + 3 || z < v.z0 - 3 || z > v.z1 + 3) continue;
      const some = Math.min(1, u / 3) * Math.min(1, (30 - u) / 6);
      const alfa = (0.1 + 0.3 * Math.max(0, Math.sin(t * 0.7 + r.fase))) * some;
      if (alfa < 0.02) continue;
      const meio = r.comp / (2 * d);
      ctx.globalAlpha = alfa; ctx.lineWidth = r.larg;
      ctx.beginPath(); ctx.arc(0, 0, d, r.ang - meio, r.ang + meio); ctx.stroke();
    }

    // Anéis de onda: nascem ao largo, crescem e quebram na areia
    const N = 4, alcance = 7.5;
    for (let k = 0; k < N; k++) {
      const u = (((k / N) - t * 0.06) % 1 + 1) % 1;        // 1 = longe, 0 = na praia
      const raio = Ra + 0.25 + u * alcance;
      ctx.globalAlpha = (0.08 + 0.5 * Math.pow(1 - u, 1.6)) * Math.min(1, (1 - u) * 6);
      ctx.lineWidth = 0.06 + 0.2 * (1 - u);
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * DOIS_PI;
        const rr = raio + 0.24 * Math.sin(a * 7 + k * 2.1 + t * 0.6) + 0.12 * Math.sin(a * 13 - t);
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        if (i) ctx.lineTo(x, z); else ctx.moveTo(x, z);
      }
      ctx.stroke();
    }

    // Cintilação
    ctx.lineWidth = 0.028;
    for (const b of this.brilhos) {
      if (b.x < v.x0 || b.x > v.x1 || b.z < v.z0 || b.z > v.z1) continue;
      const s = Math.max(0, Math.sin(t * b.vel + b.fase));
      const alfa = s * s * s * s;
      if (alfa < 0.05) continue;
      ctx.globalAlpha = alfa * 0.9;
      const k = b.tam * (0.6 + alfa * 0.6);
      ctx.beginPath(); ctx.moveTo(b.x - k, b.z); ctx.lineTo(b.x + k, b.z); ctx.moveTo(b.x, b.z - k); ctx.lineTo(b.x, b.z + k); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /** Água sobre a areia e espuma da beira. Desenhar DEPOIS da areia. */
  desenharBeira(ctx, t) {
    const { Ra } = this;
    const P = 144;
    const interno = (a) => Ra - this.avanco(a, t);
    // Lâmina de água que sobe na areia
    ctx.beginPath();
    ctx.arc(0, 0, Ra + 0.5, 0, DOIS_PI);
    for (let i = 0; i <= P; i++) {
      const a = (i / P) * DOIS_PI, r = interno(a);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (i) ctx.lineTo(x, z); else ctx.moveTo(x, z);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(this.corBeira, 0.55);
    ctx.fill('evenodd');
    // Espuma na ponta da lâmina
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.1; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= P; i++) {
      const a = (i / P) * DOIS_PI, r = interno(a);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (i) ctx.lineTo(x, z); else ctx.moveTo(x, z);
    }
    ctx.stroke();
    // Segunda linha de espuma, mais fraca, um pouco atrás
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 0.07;
    ctx.beginPath();
    for (let i = 0; i <= P; i++) {
      const a = (i / P) * DOIS_PI, r = Ra + 0.25 + 0.14 * Math.sin(a * 9 - t * 1.1) + 0.08 * Math.sin(a * 21 + t * 0.8);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (i) ctx.lineTo(x, z); else ctx.moveTo(x, z);
    }
    ctx.stroke();
  }
}
