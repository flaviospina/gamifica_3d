// ============================================================
//  js/d2/sprites2d.js — Desenhos prontos da vista de cima
//  Cada peça (copa de árvore, pedra, flor, tufo de grama…) é
//  pintada uma única vez em uma tela escondida e depois só é
//  carimbada na cena. Sem imagens externas: tudo é desenhado aqui.
//  A luz vem do canto superior direito (mesmo sol do 3D).
// ============================================================

/** Pixels por unidade do mundo nas peças pré-pintadas. */
const PPU = 72;
const DOIS_PI = Math.PI * 2;
/** Direção da luz na tela (sol a nordeste). */
export const LUZ = { x: 0.8, z: -0.6 };

// ── Cores ─────────────────────────────────────────────────────
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const paraHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const misturar = (a, b, t) => { const p = hex(a), q = hex(b); return paraHex(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
export const clarear = (c, t) => misturar(c, '#FFFFFF', t);
export const escurecer = (c, t) => misturar(c, '#10243A', t);
export const rgba = (c, a) => { const p = hex(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };

// ── Telas escondidas ──────────────────────────────────────────
function tela(larg, alt, ppu = PPU) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(larg * ppu); c.height = Math.ceil(alt * ppu);
  const g = c.getContext('2d');
  g.translate(c.width / 2, c.height / 2);
  g.scale(ppu, ppu);
  return { img: c, g, w: larg, h: alt };
}
const pronto = (t) => ({ img: t.img, w: t.w, h: t.h });

/** Contorno orgânico fechado (curvas suaves entre pontos sorteados). */
function bolha(g, r, n, variacao, rnd, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * DOIS_PI, rr = r * (1 - variacao + rnd() * variacao * 2);
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  const meio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  g.beginPath();
  const m0 = meio(pts[0], pts[1]);
  g.moveTo(m0[0], m0[1]);
  for (let i = 1; i <= n; i++) {
    const p = pts[i % n], m = meio(p, pts[(i + 1) % n]);
    g.quadraticCurveTo(p[0], p[1], m[0], m[1]);
  }
  g.closePath();
}

/** Sombreia o que já foi pintado: claro do lado do sol, escuro do lado oposto. */
function sombrear(g, r, claro = 0.28, escuro = 0.36) {
  g.save();
  g.globalCompositeOperation = 'source-atop';
  const grad = g.createLinearGradient(LUZ.x * r, LUZ.z * r, -LUZ.x * r, -LUZ.z * r);
  grad.addColorStop(0, `rgba(255,250,215,${claro})`);
  grad.addColorStop(0.45, 'rgba(255,250,215,0)');
  grad.addColorStop(0.6, 'rgba(10,40,45,0)');
  grad.addColorStop(1, `rgba(10,40,45,${escuro})`);
  g.fillStyle = grad;
  g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
  g.restore();
}

// ── Peças ─────────────────────────────────────────────────────
function copaRedonda(r, corEscura, corClara, rnd, camada) {
  const t = tela(r * 2.5, r * 2.5);
  const { g } = t;
  bolha(g, r, 11, 0.1, rnd, rnd() * 6.28);
  g.fillStyle = corEscura; g.fill();
  // Montes de folhas: círculos em tons do escuro ao claro, os claros do lado do sol
  const n = camada === 'alta' ? 9 : 13;
  for (let i = 0; i < n; i++) {
    const a = rnd() * DOIS_PI, d = Math.sqrt(rnd()) * r * 0.62, rr = r * rnd.entre(0.24, 0.4);
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const lado = (x * LUZ.x + z * LUZ.z) / r;            // -1 (sombra) .. 1 (sol)
    g.fillStyle = misturar(corEscura, corClara, Math.max(0, Math.min(1, 0.55 + lado * 0.6)));
    g.beginPath(); g.arc(x, z, rr, 0, DOIS_PI); g.fill();
    g.fillStyle = rgba(clarear(corClara, 0.35), 0.5);
    g.beginPath(); g.arc(x + LUZ.x * rr * 0.35, z + LUZ.z * rr * 0.35, rr * 0.5, 0, DOIS_PI); g.fill();
  }
  sombrear(g, r, camada === 'alta' ? 0.3 : 0.16, camada === 'alta' ? 0.3 : 0.42);
  return pronto(t);
}

function copaPinheiro(r, cor, corPonta, rnd, pontas = 11) {
  const t = tela(r * 2.5, r * 2.5);
  const { g } = t;
  const rot = rnd() * 6.28;
  g.beginPath();
  for (let i = 0; i < pontas * 2; i++) {
    const a = rot + (i / (pontas * 2)) * DOIS_PI, rr = i % 2 ? r * rnd.entre(0.6, 0.7) : r * rnd.entre(0.92, 1.05);
    g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  g.fillStyle = cor; g.fill();
  // Nervuras dos galhos, do centro para as pontas
  g.strokeStyle = rgba(corPonta, 0.55); g.lineWidth = r * 0.05; g.lineCap = 'round';
  for (let i = 0; i < pontas; i++) {
    const a = rot + (i / pontas) * DOIS_PI;
    g.beginPath(); g.moveTo(Math.cos(a) * r * 0.15, Math.sin(a) * r * 0.15); g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); g.stroke();
  }
  sombrear(g, r, 0.26, 0.4);
  return pronto(t);
}

function arbusto(r, cor, rnd) {
  const t = tela(r * 2.6, r * 2.6);
  const { g } = t;
  bolha(g, r, 9, 0.14, rnd, rnd() * 6.28);
  g.fillStyle = escurecer(cor, 0.22); g.fill();
  for (let i = 0; i < 8; i++) {
    const a = rnd() * DOIS_PI, d = Math.sqrt(rnd()) * r * 0.55, rr = r * rnd.entre(0.25, 0.4);
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    g.fillStyle = misturar(escurecer(cor, 0.15), clarear(cor, 0.2), Math.max(0, Math.min(1, 0.5 + (x * LUZ.x + z * LUZ.z) / r * 0.7)));
    g.beginPath(); g.arc(x, z, rr, 0, DOIS_PI); g.fill();
  }
  // Florzinhas claras
  for (let i = 0; i < 5; i++) {
    const a = rnd() * DOIS_PI, d = rnd() * r * 0.7;
    g.fillStyle = 'rgba(255,250,225,.85)';
    g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.06, 0, DOIS_PI); g.fill();
  }
  sombrear(g, r, 0.2, 0.36);
  return pronto(t);
}

/** Pedra facetada: polígono dividido em faces, cada uma clareada conforme olha para o sol. */
function pedra(r, cor, rnd, musgo = false) {
  const t = tela(r * 2.6, r * 2.6);
  const { g } = t;
  const n = 7, rot = rnd() * 6.28, pts = [];
  for (let i = 0; i < n; i++) { const a = rot + (i / n) * DOIS_PI, rr = r * rnd.entre(0.78, 1.05); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.9]); }
  const cx = LUZ.x * r * 0.16 + rnd.entre(-0.08, 0.08) * r, cz = LUZ.z * r * 0.16 + rnd.entre(-0.08, 0.08) * r;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const mx = (p[0] + q[0]) / 2 - cx, mz = (p[1] + q[1]) / 2 - cz, m = Math.hypot(mx, mz) || 1;
    const luz = (mx / m) * LUZ.x + (mz / m) * LUZ.z;     // -1..1
    g.fillStyle = luz > 0 ? clarear(cor, luz * 0.34) : escurecer(cor, -luz * 0.38);
    g.beginPath(); g.moveTo(cx, cz); g.lineTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.closePath(); g.fill();
    g.strokeStyle = g.fillStyle; g.lineWidth = 0.012; g.stroke();
  }
  // Face de cima, mais clara
  g.fillStyle = clarear(cor, 0.22);
  g.beginPath();
  pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](cx + (p[0] - cx) * 0.45, cz + (p[1] - cz) * 0.45));
  g.closePath(); g.fill();
  if (musgo) {
    g.save(); g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 5; i++) {
      g.fillStyle = `rgba(110,160,80,${rnd.entre(0.25, 0.5)})`;
      g.beginPath(); g.arc(rnd.entre(-r, r) * 0.6, rnd.entre(-r, r) * 0.6, r * rnd.entre(0.18, 0.34), 0, DOIS_PI); g.fill();
    }
    g.restore();
  }
  return pronto(t);
}

function flor(cor) {
  const r = 0.13, t = tela(0.36, 0.36);
  const { g } = t;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * DOIS_PI;
    g.fillStyle = i % 2 ? cor : clarear(cor, 0.18);
    g.beginPath(); g.ellipse(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.6, r * 0.42, a, 0, DOIS_PI); g.fill();
  }
  g.fillStyle = cor === '#FFD84D' ? '#E8862E' : '#FFD84D';
  g.beginPath(); g.arc(0, 0, r * 0.36, 0, DOIS_PI); g.fill();
  return pronto(t);
}

function cogumelo() {
  const r = 0.16, t = tela(0.44, 0.44);
  const { g } = t;
  g.fillStyle = '#B8402C'; g.beginPath(); g.arc(0, 0, r, 0, DOIS_PI); g.fill();
  const grad = g.createRadialGradient(LUZ.x * r * 0.4, LUZ.z * r * 0.4, 0, 0, 0, r);
  grad.addColorStop(0, '#F08A6C'); grad.addColorStop(1, 'rgba(216,85,59,0)');
  g.fillStyle = grad; g.beginPath(); g.arc(0, 0, r, 0, DOIS_PI); g.fill();
  g.fillStyle = '#FFF8EA';
  for (const [x, z, s] of [[0.03, -0.05, 0.035], [-0.07, 0.01, 0.028], [0.06, 0.06, 0.026], [-0.02, 0.09, 0.02], [0.1, -0.02, 0.018]]) { g.beginPath(); g.arc(x, z, s, 0, DOIS_PI); g.fill(); }
  return pronto(t);
}

/** Tufo de grama: um leque de folhas curvas saindo do mesmo ponto. */
function tufo(cores, rnd) {
  const t = tela(0.7, 0.7);
  const { g } = t;
  const n = 6, centro = rnd() * DOIS_PI;
  for (let i = 0; i < n; i++) {
    const a = centro + ((i / (n - 1)) - 0.5) * 2.3 + rnd.entre(-0.15, 0.15);
    const c = rnd.entre(0.14, 0.26), l = 0.028, curva = rnd.entre(-0.5, 0.5);
    const px = Math.cos(a) * c, pz = Math.sin(a) * c;
    const mx = Math.cos(a + curva) * c * 0.55, mz = Math.sin(a + curva) * c * 0.55;
    g.fillStyle = cores[i % cores.length];
    g.beginPath();
    g.moveTo(Math.cos(a + 1.57) * l, Math.sin(a + 1.57) * l);
    g.quadraticCurveTo(mx + Math.cos(a + 1.57) * l, mz + Math.sin(a + 1.57) * l, px, pz);
    g.quadraticCurveTo(mx - Math.cos(a + 1.57) * l, mz - Math.sin(a + 1.57) * l, Math.cos(a - 1.57) * l, Math.sin(a - 1.57) * l);
    g.closePath(); g.fill();
  }
  return pronto(t);
}

function folhasPalmeira(rnd) {
  const r = 1.55, t = tela(r * 2.3, r * 2.3);
  const { g } = t;
  const n = 9, rot = rnd() * 6.28;
  for (let passo = 0; passo < 2; passo++) {
    for (let i = passo; i < n; i += 2) {
      const a = rot + (i / n) * DOIS_PI + rnd.entre(-0.12, 0.12), c = r * rnd.entre(0.82, 1), l = r * 0.2;
      const cor = passo ? '#5DB046' : '#3F8A33';
      g.save(); g.rotate(a);
      const grad = g.createLinearGradient(0, 0, c, 0);
      grad.addColorStop(0, cor); grad.addColorStop(1, escurecer(cor, 0.22));
      g.fillStyle = grad;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(c * 0.45, -l, c, 0); g.quadraticCurveTo(c * 0.45, l, 0, 0); g.fill();
      // Recortes da folha e nervura
      g.strokeStyle = 'rgba(20,60,25,.35)'; g.lineWidth = 0.014;
      for (let k = 1; k < 9; k++) { const x = c * k / 9, w = l * Math.sin(k / 9 * Math.PI) * 0.85; g.beginPath(); g.moveTo(x, -w); g.lineTo(x + 0.05, 0); g.lineTo(x, w); g.stroke(); }
      g.strokeStyle = 'rgba(215,240,138,.7)'; g.lineWidth = 0.022;
      g.beginPath(); g.moveTo(0.05, 0); g.lineTo(c * 0.96, 0); g.stroke();
      g.restore();
    }
  }
  g.fillStyle = '#6B4A2B';
  for (const [x, z] of [[0.07, 0.03], [-0.06, 0.06], [0, -0.08]]) { g.beginPath(); g.arc(x, z, 0.075, 0, DOIS_PI); g.fill(); }
  sombrear(g, r, 0.16, 0.22);
  return pronto(t);
}

function pedraCaminho(rnd) {
  const r = 0.36, t = tela(0.95, 0.95);
  const { g } = t;
  const rot = rnd() * 6.28, semente = rnd();
  const forma = (dx, dz, cor) => { g.save(); g.translate(dx, dz); bolha(g, r, 7, 0.1, criarSequencia(semente), rot); g.fillStyle = cor; g.fill(); g.restore(); };
  forma(-0.035, 0.04, 'rgba(60,70,40,.35)');
  forma(0, 0, '#D8CDB4');
  g.save(); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(120,100,70,.18)'; g.beginPath(); g.arc(rnd.entre(-r, r), rnd.entre(-r, r), rnd.entre(0.012, 0.04), 0, DOIS_PI); g.fill(); }
  g.restore();
  sombrear(g, r, 0.2, 0.16);
  return pronto(t);
}
/** Sequência repetível (para desenhar a mesma forma duas vezes). */
function criarSequencia(semente) { let a = semente * 9973; return () => { a = (a * 16807 + 0.12345) % 1; return a; }; }

function circuloSuave(cor, alfa) {
  const t = tela(2, 2, 48);
  const { g } = t;
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, rgba(cor, alfa)); grad.addColorStop(0.55, rgba(cor, alfa * 0.55)); grad.addColorStop(1, rgba(cor, 0));
  g.fillStyle = grad; g.fillRect(-1, -1, 2, 2);
  return pronto(t);
}

function sombraNuvem(rnd) {
  const t = tela(2.6, 2.6, 40);
  const { g } = t;
  for (let i = 0; i < 7; i++) {
    const x = rnd.entre(-0.55, 0.55), z = rnd.entre(-0.35, 0.35), rr = rnd.entre(0.4, 0.7);
    const grad = g.createRadialGradient(x, z, 0, x, z, rr);
    grad.addColorStop(0, 'rgba(18,40,70,.5)'); grad.addColorStop(1, 'rgba(18,40,70,0)');
    g.fillStyle = grad; g.fillRect(-1.3, -1.3, 2.6, 2.6);
  }
  return pronto(t);
}

// ── Texturas que se repetem (grama, areia, pedra) ─────────────
function textura(lado, pintar) {
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const g = c.getContext('2d');
  /** Desenha também nas bordas opostas, para a emenda não aparecer. */
  const repetir = (x, y, r, fn) => {
    for (const dx of [0, x < r ? lado : x > lado - r ? -lado : null]) for (const dy of [0, y < r ? lado : y > lado - r ? -lado : null]) {
      if (dx === null || dy === null) continue;
      fn(x + dx, y + dy);
    }
  };
  pintar(g, lado, repetir);
  return c;
}

function texturaGrama(base, escura, rnd) {
  return textura(256, (g, L, rep) => {
    g.fillStyle = base; g.fillRect(0, 0, L, L);
    for (let i = 0; i < 46; i++) {
      const x = rnd() * L, y = rnd() * L, r = rnd.entre(18, 46), claro = rnd() < 0.45;
      rep(x, y, r, (px, py) => {
        const grad = g.createRadialGradient(px, py, 0, px, py, r);
        grad.addColorStop(0, claro ? 'rgba(215,240,138,.22)' : rgba(escura, 0.42)); grad.addColorStop(1, claro ? 'rgba(215,240,138,0)' : rgba(escura, 0));
        g.fillStyle = grad; g.fillRect(px - r, py - r, r * 2, r * 2);
      });
    }
    g.lineCap = 'round';
    for (let i = 0; i < 520; i++) {
      const x = rnd() * L, y = rnd() * L, a = rnd.entre(-2.2, -0.9), c = rnd.entre(3, 7);
      g.strokeStyle = rnd() < 0.5 ? rgba(escurecer(escura, 0.1), 0.35) : 'rgba(225,245,160,.3)';
      g.lineWidth = rnd.entre(0.8, 1.6);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * c, y + Math.sin(a) * c); g.stroke();
    }
  });
}

function texturaAreia(base, rnd) {
  return textura(256, (g, L, rep) => {
    g.fillStyle = base; g.fillRect(0, 0, L, L);
    for (let i = 0; i < 26; i++) {
      const x = rnd() * L, y = rnd() * L, r = rnd.entre(20, 50);
      rep(x, y, r, (px, py) => {
        const grad = g.createRadialGradient(px, py, 0, px, py, r);
        grad.addColorStop(0, i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(190,150,90,.16)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad; g.fillRect(px - r, py - r, r * 2, r * 2);
      });
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(150,115,70,.28)' : 'rgba(255,255,255,.5)';
      g.fillRect(rnd() * L, rnd() * L, rnd.entre(0.8, 1.8), rnd.entre(0.8, 1.8));
    }
  });
}

function texturaPedra(base, rnd) {
  return textura(256, (g, L, rep) => {
    g.fillStyle = base; g.fillRect(0, 0, L, L);
    for (let i = 0; i < 30; i++) {
      const x = rnd() * L, y = rnd() * L, r = rnd.entre(14, 40);
      rep(x, y, r, (px, py) => {
        const grad = g.createRadialGradient(px, py, 0, px, py, r);
        grad.addColorStop(0, i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(110,95,70,.18)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad; g.fillRect(px - r, py - r, r * 2, r * 2);
      });
    }
    g.strokeStyle = 'rgba(120,105,80,.22)'; g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      let x = rnd() * L, y = rnd() * L;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += rnd.entre(-16, 16); y += rnd.entre(6, 16); g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 500; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(90,80,60,.2)' : 'rgba(255,255,255,.3)'; g.fillRect(rnd() * L, rnd() * L, 1.2, 1.2); }
  });
}

/** Padrão de preenchimento em unidades do mundo (unidadesPorLado = quanto do mundo a textura cobre). */
export function padrao(ctx, canvasTextura, unidadesPorLado) {
  const p = ctx.createPattern(canvasTextura, 'repeat');
  const e = unidadesPorLado / canvasTextura.width;
  p.setTransform(new DOMMatrix([e, 0, 0, e, 0, 0]));
  return p;
}

/**
 * Pinta todas as peças do tema. Chamar uma vez (e de novo se o tema mudar).
 * @param paleta  js/temas/paletas.js
 * @param rnd     gerador de js/util.js
 */
export function criarSprites(paleta, rnd) {
  const c = paleta.cores;
  const tres = (fn) => [fn(), fn(), fn()];
  return {
    copaBaixa: tres(() => copaRedonda(1, escurecer(c.copaEscura, 0.12), c.copa, rnd, 'baixa')),
    copaAlta: tres(() => copaRedonda(0.72, c.copaEscura, clarear(c.copa, 0.12), rnd, 'alta')),
    pinheiro: [
      tres(() => copaPinheiro(1, escurecer(c.copaEscura, 0.22), c.copaEscura, rnd)),
      tres(() => copaPinheiro(0.72, escurecer(c.copaEscura, 0.06), c.copa, rnd, 10)),
      tres(() => copaPinheiro(0.42, c.copa, clarear(c.copa, 0.3), rnd, 8)),
    ],
    arbusto: tres(() => arbusto(0.62, c.arbusto, rnd)),
    pedra: tres(() => pedra(0.5, c.pedra, rnd)),
    rochaMar: tres(() => pedra(0.6, '#7F8A8C', rnd, true)),
    flor: c.flores.map(flor),
    cogumelo: cogumelo(),
    tufo: [
      tres(() => tufo([misturar(c.gramaEscura, c.grama, 0.25), c.gramaEscura], rnd)),
      tres(() => tufo([c.gramaEscura, misturar(c.gramaEscura, c.grama, 0.5), clarear(c.grama, 0.1)], rnd)),
      tres(() => tufo([clarear(c.grama, 0.12), misturar(c.grama, '#D7F08A', 0.55)], rnd)),
    ],
    folhasPalmeira: tres(() => folhasPalmeira(rnd)),
    pedraCaminho: tres(() => pedraCaminho(rnd)),
    sombra: circuloSuave('#0E2233', 0.42),
    brilhoOuro: circuloSuave('#FFC860', 0.85),
    brilhoVerde: circuloSuave('#5BF09A', 0.8),
    brilhoBranco: circuloSuave('#FFFFFF', 0.9),
    montinho: circuloSuave(clarear(c.grama, 0.22), 0.75),
    nuvem: tres(() => sombraNuvem(rnd)),
    texGrama: texturaGrama(c.grama, c.gramaEscura, rnd),
    texAreia: texturaAreia(c.areia, rnd),
    texPedra: texturaPedra('#CFC3A6', rnd),
  };
}
