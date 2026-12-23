// ============================================================
//  js/d2/cena2d.js — A ilha vista de cima (tela 2D)
//  Junta tudo: mar com ondas, praia, grama, cruzadinha, totens,
//  árvores, lampiões, estação, explorador, animais e partículas.
//  Não usa Three.js nem placa de vídeo: roda em qualquer navegador.
//
//  Truque de profundidade: o que é alto (copas, lampiões, pássaros)
//  é desenhado um pouco deslocado para fora do centro da tela, como
//  em uma foto tirada de um drone. Assim a vista de cima ganha volume.
// ============================================================
import { CONFIG } from '../config.js';
import { clamp, suavizar, criarAleatorio, hashTexto } from '../util.js';
import { zonasDasPalavras } from '../zonas.js';
import { gerarIlha } from './ilha2d.js';
import { criarSprites, padrao, clarear, escurecer, rgba } from './sprites2d.js';
import { Mar2D } from './mar2d.js';
import { Explorador2D } from './explorador2d.js';
import { Animais2D } from './animais2d.js';
import { Rota2D } from './rota2d.js';

const DOIS_PI = Math.PI * 2;
/** Quanto a altura desloca o desenho (efeito "drone"). */
const DESLOCAMENTO_ALTURA = 0.028;
/** Direção em que as sombras caem na tela (oposta ao sol do 3D). */
const SOMBRA = { x: -0.8, z: 0.6 };
const ALTURA_PILAR = 2.3;
const PPU_PLACA = 96;

/** Qualidade da vista 2D: quanto desenhar em cada nível. */
export const QUALIDADE_2D = {
  baixa: { dprMax: 1,   tufos: 600,  densidade: 0.6,  animais: 0.5, mar: 0.5, luz: false, nuvens: false },
  media: { dprMax: 1.5, tufos: 1500, densidade: 0.85, animais: 1,   mar: 0.8, luz: true,  nuvens: true },
  alta:  { dprMax: 2,   tufos: 2400, densidade: 1,    animais: 1,   mar: 1,   luz: true,  nuvens: true },
};

function retArred(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export class Cena2D {
  /**
   * @param canvas
   * @param op { layout, estado, paleta, semente, nivel ('baixa'|'media'|'alta'), audio, visual, reduzirMovimento }
   */
  constructor(canvas, op) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.layout = op.layout;
    this.estado = op.estado;
    this.audio = op.audio || null;
    this.semente = op.semente || 'ilha';
    this.nivel = QUALIDADE_2D[op.nivel] ? op.nivel : 'alta';
    this.q = QUALIDADE_2D[this.nivel];
    this.reduzirMovimento = !!op.reduzirMovimento;
    this.tempo = 0;
    this.zoom = 1;                    // zoom escolhido pelo jogador
    this.zoomAtual = 1;               // zoom desenhado (acompanha com suavidade)
    this.foco = null;                 // enquadramento especial (tela do explorador, festa final)
    this.festa = null;                // festa final: { t, nome, titulo, aoTerminar }
    this.cam = { x: 0, z: 0 };
    this.ouvintes = { pousou: [], zonaAberta: [] };
    this.explorador = new Explorador2D(op.visual || {});
    this.explorador.on('agua', (p) => this._mergulho(p));
    this._placas = new Map();
    this.montar(op.paleta);
    this.redimensionar();
  }

  on(nome, fn) { this.ouvintes[nome].push(fn); }
  _emitir(nome, dados) { for (const fn of this.ouvintes[nome]) fn(dados); }

  /** (Re)constrói a ilha para um tema. O estado da cruzadinha é preservado. */
  montar(paleta) {
    this.paleta = paleta;
    const q = this.q;
    this.ilha = gerarIlha(this.layout, paleta, this.semente, { densidade: q.densidade, tufos: q.tufos });
    this.sprites = criarSprites(paleta, criarAleatorio(hashTexto(this.semente) + 77));
    this.mar = new Mar2D(paleta, criarAleatorio(hashTexto(this.semente) + 5), q.mar);
    this.padGrama = padrao(this.ctx, this.sprites.texGrama, 4);
    this.padAreia = padrao(this.ctx, this.sprites.texAreia, 4);
    this.padPedra = padrao(this.ctx, this.sprites.texPedra, 4);
    this._placas.clear();
    this._pecasDaGrade();
    this._contornoDaGrama();

    // Totens com zona e pilar (zona 0 já começa no chão)
    const { zonaDaPalavra, limiares } = zonasDasPalavras(this.layout.palavras);
    this.limiares = limiares;
    this.zonasAbertas = new Set([0]);
    this.totens = this.ilha.totens.map((t) => {
      const zona = zonaDaPalavra.get(t.palavra) ?? 0;
      const totem = { ...t, zona, bloqueado: zona > 0, pilar: zona > 0 ? 1 : 0, descendo: false, tDesce: 0, resolvido: false, aceso: 0, solido: null };
      if (zona > 0) totem.solido = this.ilha.colisao.solidoCentro(t.x, t.z, 1.25, 1.25, ALTURA_PILAR, -1);
      return totem;
    });

    // Copas, da mais baixa para a mais alta (as altas cobrem as baixas)
    this.copas = [];
    for (const a of this.ilha.arvores) {
      a.alfa = 1;
      if (a.tipo === 'pinheiro') [0.38, 0.66, 0.95].forEach((f, k) => this.copas.push({ a, h: a.altura * f, sprite: this.sprites.pinheiro[k][a.forma], esc: a.raio }));
      else {
        this.copas.push({ a, h: a.altura * 0.55, sprite: this.sprites.copaBaixa[a.forma], esc: a.raio });
        this.copas.push({ a, h: a.altura * 0.9, sprite: this.sprites.copaAlta[(a.forma + 1) % 3], esc: a.raio });
      }
    }
    this.copas.sort((p, q2) => p.h - q2.h);

    this.animais = new Animais2D({ rnd: this.ilha.rnd, areaLivre: this.ilha.areaLivre, raioIlha: CONFIG.mundo.raioIlha, audio: this.audio, fator: q.animais });
    this.letras = new Map();          // "l,c" → { letra, x, z, espera, t, pousou }
    this.casasResolvidas = new Set();
    this.particulas = [];
    this.aneis = [];
    this.festa = null; this.foco = null; this._placaFesta = null;
    this.explorador.colocarEm(this.ilha.inicio);
    this.cam.x = this.ilha.inicio.x; this.cam.z = this.ilha.inicio.z - 1.5;
    this.totemAtivo = null;
    this.rota = new Rota2D(this.ilha.colisao);
    this._rotaSuja = false;
    // Tufos "vivos" (balançam com o vento) e tufos pintados no fundo
    const vivos = this.reduzirMovimento || this.nivel === 'baixa' || this._aliviado ? 0 : 5;
    this.tufosVivos = vivos ? this.ilha.tufos.filter((_, i) => i % vivos === 0) : [];
    this.tufosParados = vivos ? this.ilha.tufos.filter((_, i) => i % vivos !== 0) : this.ilha.tufos;
    this.fundo = null;                // pintado no primeiro quadro (precisa do tamanho da tela)
  }

  // ── Fundo parado: areia, grama, laje, flores e sombras fixas ──
  /**
   * Pinta UMA vez tudo o que não se mexe em uma tela escondida. A cada quadro
   * basta carimbar esse fundo: é o que deixa a vista 2D leve mesmo em
   * computadores sem placa de vídeo.
   */
  _assarFundo() {
    const E = CONFIG.mundo.raioAreia + 0.6;
    const R = Math.round(clamp(this.escalaBase * this.dpr, 40, 80));
    const lado = Math.ceil(E * 2 * R);
    const el = this.fundo?.img || document.createElement('canvas');
    el.width = el.height = lado;
    const g = el.getContext('2d');
    const ctxTela = this.ctx, mTela = this._m, vTela = this._v;
    this.ctx = g;
    this._m = [R, 0, 0, R, E * R, E * R];
    this._v = { x0: -E, x1: E, z0: -E, z1: E };
    this._base();
    try {
      this._chaoParado(g);
      this._laje(g);
      this._miudezasParadas(g);
      this._sombrasParadas(g);
    } finally {
      this.ctx = ctxTela; this._m = mTela; this._v = vTela;
    }
    this.fundo = { img: el, E, R };
  }

  // ── Tamanho da tela e zoom ──────────────────────────────────
  redimensionar() {
    const w = window.innerWidth, h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, this._dprForcado || this.q.dprMax);
    const teto = Math.sqrt(2.6e6 / Math.max(1, w * h));       // nunca mais que ~2,6 milhões de pixels
    dpr = Math.max(0.75, Math.min(dpr, teto));
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.largura = w; this.altura = h;
    this.escalaBase = clamp(Math.min(w, h) / 12, 34, 120);
    const R = Math.round(clamp(this.escalaBase * this.dpr, 40, 80));
    if (this.fundo && Math.abs(R - this.fundo.R) > 6) this.fundo = null;
  }
  /** delta > 0 afasta, delta < 0 aproxima. */
  darZoom(delta) { this.zoom = clamp(this.zoom * (1 - delta * 0.12), 0.5, 1.7); }
  get escala() { return this.escalaBase * this.zoomAtual; }

  /**
   * Enquadramento especial: a câmera para de seguir o explorador e mostra o ponto pedido.
   * @param foco  { x, z, zoom, dx, dy } (dx/dy = deslocamento do centro, em fração da tela) ou null para voltar ao normal
   */
  enquadrar(foco) { this.foco = foco; }

  /** Ponto do mundo que está sob um ponto da tela (em pixels de CSS). */
  telaParaMundo(px, py) {
    const f = this.foco, cx = this.largura * (0.5 + (f?.dx || 0)), cy = this.altura * (0.5 + (f?.dy || 0));
    return { x: this.cam.x + (px - cx) / this.escala, z: this.cam.z + (py - cy) / this.escala };
  }

  /** Caminho do explorador até um ponto, desviando dos obstáculos (ou null). */
  caminho(para, raio = 0.3) {
    if (this._rotaSuja) { this.rota.refazer(); this._rotaSuja = false; }
    return this.rota.caminho({ x: this.explorador.x, z: this.explorador.z }, para, raio);
  }

  /** Baixa a carga quando o computador não acompanha (chamado pelo guarda de desempenho). */
  aliviar() {
    if (this._aliviado) return false;
    this._aliviado = true;
    this._dprForcado = 1;
    this.q = { ...this.q, luz: false, nuvens: false };
    this.tufosParados = this.tufosParados.concat(this.tufosVivos).filter((_, i) => i % 2 === 0);
    this.tufosVivos = [];
    this.redimensionar();
    this.fundo = null;
    return true;
  }

  // ── Regras do jogo refletidas na cena ───────────────────────
  /** Totem mais próximo dentro do raio de interação (ou null). */
  totemProximo() {
    const p = this.explorador;
    let melhor = null, dMin = CONFIG.interacao.raio;
    for (const t of this.totens) {
      const d = Math.hypot(t.x - p.x, t.z - p.z);
      if (d < dMin) { dMin = d; melhor = t; }
    }
    return melhor;
  }

  /** Quantas palavras ainda faltam para o totem abrir (0 = liberado). */
  faltam(totem) { return Math.max(0, (this.limiares[totem.zona] || 0) - this.estado.resolvidas.size); }

  /** Chamar após cada palavra resolvida (e no início, para restaurar o progresso). */
  verificarZonas(animar = true) {
    const resolvidas = this.estado.resolvidas.size;
    this.limiares.forEach((lim, z) => {
      if (z === 0 || this.zonasAbertas.has(z) || resolvidas < lim) return;
      this.zonasAbertas.add(z);
      const abertos = this.totens.filter(t => t.zona === z);
      for (const t of abertos) {
        if (animar && !this.reduzirMovimento) { t.descendo = true; t.tDesce = 0; }
        else this._abrirTotem(t);
      }
      if (animar && abertos.length) this._emitir('zonaAberta', { zona: z, totens: abertos });
    });
  }
  _abrirTotem(t) { t.descendo = false; t.pilar = 0; t.bloqueado = false; if (t.solido) t.solido.maxY = -1; this._rotaSuja = true; }

  marcarResolvido(indicePalavra) {
    const t = this.totens.find(tt => tt.palavra === indicePalavra);
    if (t) t.resolvido = true;
  }
  resolverCasa(l, c) { this.casasResolvidas.add(`${l},${c}`); }

  /** Mostra a letra na casa. Com queda, ela "pousa" com brilho. */
  mostrarLetra(l, c, letra, { atraso = 0, queda = true } = {}) {
    const ch = `${l},${c}`, cel = this.ilha.grade.celulas.get(ch);
    if (!cel || this.letras.has(ch)) return;
    const semAnimar = !queda || this.reduzirMovimento;
    this.letras.set(ch, { letra, x: cel.x, z: cel.z, espera: semAnimar ? 0 : atraso, t: semAnimar ? 1 : 0, pousou: semAnimar });
  }

  /** Estouro de partículas (na altura indicada). */
  explodir(x, z, { quantidade = 12, forca = 2.2, cores = ['#E0A537', '#FBF7EF'], altura = 0.4, tamanho = 1, duracao = 1 } = {}) {
    if (this.reduzirMovimento) quantidade = Math.ceil(quantidade / 3);
    for (let i = 0; i < quantidade; i++) {
      const a = Math.random() * DOIS_PI, v = forca * (0.35 + Math.random() * 0.65);
      this.particulas.push({ x, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, h: altura, vida: 0, dur: (0.5 + Math.random() * 0.5) * duracao, cor: cores[i % cores.length], tam: (0.05 + Math.random() * 0.06) * tamanho });
    }
  }
  anel(x, z, { raio = 1.2, dur = 0.8, cor = '#FFFFFF', larg = 0.08 } = {}) { this.aneis.push({ x, z, raio, dur, cor, larg, t: 0 }); }

  _mergulho(p) {
    for (let k = 0; k < 3; k++) setTimeout(() => this.anel(p.x, p.z, { raio: 1.1 + k * 0.5, dur: 0.9, cor: '#FFFFFF' }), k * 160);
    this.explodir(p.x, p.z, { quantidade: 16, forca: 2.6, cores: ['#FFFFFF', '#BFE9F7'], altura: 0.2 });
  }

  // ── Atualização ─────────────────────────────────────────────
  /**
   * @param eixo    { x, z } do controle (x = direita, z = para baixo na tela)
   * @param parado  verdadeiro quando um painel está aberto
   */
  atualizar(dt, eixo, parado = false) {
    this.tempo += dt;
    const t = this.tempo, ex = this.explorador;
    ex.atualizar(dt, eixo, this.ilha.colisao, parado);
    this.animais.atualizar(dt, t, ex);

    // Totens: lampião acende ao chegar perto; pilar desce quando a zona abre
    const proximo = this.totemProximo();
    this.totemAtivo = proximo;
    for (const tt of this.totens) {
      tt.aceso += ((tt === proximo ? 1 : 0) - tt.aceso) * suavizar(7, dt);
      if (tt.descendo) {
        tt.tDesce += dt;
        const f = Math.min(1, tt.tDesce / 1.8), e = 1 - Math.pow(1 - f, 3);
        tt.pilar = 1 - e;
        if (tt.solido) tt.solido.maxY = tt.pilar * ALTURA_PILAR > 0.5 ? tt.pilar * ALTURA_PILAR : -1;
        if (Math.random() < dt * 14) this.explodir(tt.x + (Math.random() - 0.5), tt.z + (Math.random() - 0.5), { quantidade: 1, forca: 0.8, cores: ['#D8CDB4', '#F3EAD2'], altura: 0.1 });
        if (f >= 1) { this._abrirTotem(tt); this.anel(tt.x, tt.z, { raio: 1.6, dur: 0.9, cor: '#E0A537' }); }
      }
    }

    // Letras pousando
    for (const L of this.letras.values()) {
      if (L.pousou) continue;
      if (L.espera > 0) { L.espera -= dt; continue; }
      L.t = Math.min(1, L.t + dt / 0.42);
      if (L.t >= 1) { L.pousou = true; this._emitir('pousou', { x: L.x, z: L.z }); }
    }

    // Copas ficam translúcidas quando o explorador passa por baixo
    for (const a of this.ilha.arvores) {
      const alvo = Math.hypot(a.x - ex.x, a.z - ex.z) < a.raio * 0.95 ? 0.36 : 1;
      a.alfa += (alvo - a.alfa) * suavizar(8, dt);
    }

    for (const p of this.particulas) { p.vida += dt; p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= 1 - 2.2 * dt; p.vz *= 1 - 2.2 * dt; p.h = Math.max(0, p.h + (0.9 - p.vida * 3.2) * dt); }
    this.particulas = this.particulas.filter(p => p.vida < p.dur);
    for (const a of this.aneis) a.t += dt;
    this.aneis = this.aneis.filter(a => a.t < a.dur);
    if (this.q.nuvens) for (const n of this.ilha.nuvens) { n.x += n.vel * dt; if (n.x > 48) n.x = -48; }

    // Festa final: confete sobre a cruzadinha
    if (this.festa && !this.festa.fixa) {
      const F = this.festa, L = this.ilha.grade.laje;
      F.t += dt;
      if (!this.reduzirMovimento && F.t > F.proximo && F.t < 7) {
        F.proximo = F.t + 0.3;
        this.explodir(L.cx + (Math.random() - 0.5) * L.larg, L.cz + (Math.random() - 0.5) * L.prof, { quantidade: 26, forca: 4.2, cores: ['#E0A537', '#FBF7EF', '#2ECC6A', '#FF7A9E', '#5BC8F5'], altura: 2.2, tamanho: 2.4, duracao: 1.8 });
      }
      if (F.t >= F.dur && !F.terminou) { F.terminou = true; F.aoTerminar?.(); }
    }

    // Câmera segue o explorador com suavidade (e olha um pouco adiante)
    const f = this.foco;
    const adiante = this.reduzirMovimento || f ? 0 : 0.22;
    const ax = f ? f.x : ex.x + ex.vx * adiante, az = f ? f.z : ex.z + ex.vz * adiante;
    const k = this.reduzirMovimento ? 1 : suavizar(f ? 3.2 : 5.5, dt);
    this.cam.x += (ax - this.cam.x) * k; this.cam.z += (az - this.cam.z) * k;
    this.zoomAtual += ((f?.zoom ?? this.zoom) - this.zoomAtual) * (this.reduzirMovimento ? 1 : suavizar(4, dt));
  }

  // ── Festa final ─────────────────────────────────────────────
  /**
   * A câmera sobe para mostrar a cruzadinha inteira, cai confete e aparece a placa
   * com o nome do aluno. Com `fixa`, só deixa a placa (cruzadinha já concluída antes).
   */
  celebrar({ nome, titulo, aoTerminar = null, fixa = false }) {
    const L = this.ilha.grade.laje;
    this.festa = { t: fixa ? 99 : 0, proximo: 0, dur: this.reduzirMovimento ? 3 : 5.5, nome, titulo, aoTerminar, fixa, terminou: fixa };
    this._placaFesta = null;
    // Se o explorador estiver em cima do lugar da placa, dá um passo para o lado de baixo dela (fica no caminho de pedras).
    const R = this._retanguloPlaca(), E = this.explorador;
    if (E.x > R.x - 0.5 && E.x < R.x + R.larg + 0.5 && E.z > R.z - 0.5 && E.z < R.z + R.alt + 0.5) {
      E.colocarEm({ x: L.cx, z: R.z + R.alt + 0.75 }, fixa ? -Math.PI / 2 : Math.PI / 2);
    }
    if (fixa) return;
    const zoom = clamp(Math.min(this.largura / (L.larg + 5), this.altura / (L.prof + 7)) / this.escalaBase, 0.3, 1.1);
    this.enquadrar({ x: L.cx, z: L.cz + 0.8, zoom });
    this.explorador.comemorar(this.festa.dur);
  }
  get festaAtiva() { return !!this.festa && !this.festa.fixa && !this.festa.encerrada; }
  /** Depois do resultado o aluno pode continuar explorando: a placa fica, a câmera volta. */
  encerrarFesta() { if (this.festa) this.festa.encerrada = true; this.enquadrar(null); }

  /** Onde fica a placa da festa (os lampiões do caminho que ficariam em cima dela não são desenhados). */
  _retanguloPlaca() {
    const L = this.ilha.grade.laje, larg = clamp(L.larg * 0.8, 3.2, 6.4);
    return { x: L.cx - larg / 2, z: L.cz + L.prof / 2 + 0.25, larg, alt: larg * 0.375 };
  }

  /** Placa com o nome do aluno, no chão, junto à borda de baixo da cruzadinha. */
  _desenharFesta(ctx, t) {
    const F = this.festa, L = this.ilha.grade.laje;
    const u = clamp((F.t - 0.6) / 0.9, 0, 1), e = 1 - Math.pow(1 - u, 3);
    // Aro dourado pulsando em volta da laje
    const pulso = 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.strokeStyle = `rgba(255,214,110,${(0.35 + 0.35 * pulso) * e})`; ctx.lineWidth = 0.16 + 0.08 * pulso;
    retArred(ctx, L.cx - L.larg / 2 - 0.22, L.cz - L.prof / 2 - 0.22, L.larg + 0.44, L.prof + 0.44, 0.4); ctx.stroke();
    if (e <= 0) return;
    if (!this._placaFesta) {
      const el = document.createElement('canvas'); el.width = 1024; el.height = 384;
      const g = el.getContext('2d');
      g.fillStyle = '#161F38'; retArred(g, 8, 8, 1008, 368, 48); g.fill();
      g.strokeStyle = '#E0A537'; g.lineWidth = 14; retArred(g, 28, 28, 968, 328, 40); g.stroke();
      g.fillStyle = '#FBF7EF'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const sub = 'Ilha das Palavras · ' + (F.titulo || '');
      let corpo = 52;
      do { g.font = `600 ${corpo}px Inter, system-ui, sans-serif`; corpo -= 2; } while (g.measureText(sub).width > 880 && corpo > 26);
      g.fillText(sub, 512, 112);
      g.fillStyle = '#E0A537'; g.font = '700 150px Fraunces, Georgia, serif';
      let nome = String(F.nome || '');
      while (g.measureText(nome).width > 900 && nome.length > 3) nome = nome.slice(0, -1);
      g.fillText(nome, 512, 245);
      this._placaFesta = el;
    }
    const R = this._retanguloPlaca(), larg = R.larg * (0.7 + 0.3 * e), alt = larg * 0.375;
    const x = L.cx - larg / 2, z = R.z;
    ctx.globalAlpha = e * 0.35; ctx.fillStyle = '#0B1226';
    retArred(ctx, x + SOMBRA.x * 0.14, z + SOMBRA.z * 0.14, larg, alt, 0.2); ctx.fill();
    ctx.globalAlpha = e;
    ctx.drawImage(this._placaFesta, x, z, larg, alt);
    ctx.globalAlpha = 1;
  }

  // ── Desenho ─────────────────────────────────────────────────
  desenhar() {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height, t = this.tempo;
    const k = this.escala * this.dpr;
    const cx = W * (0.5 + (this.foco?.dx || 0)), cy = H * (0.5 + (this.foco?.dy || 0));
    const m = this._m = [k, 0, 0, k, cx - this.cam.x * k, cy - this.cam.z * k];
    ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingQuality = 'medium';
    const v = this._v = { x0: this.cam.x - cx / k - 0.5, x1: this.cam.x + (W - cx) / k + 0.5, z0: this.cam.z - cy / k - 0.5, z1: this.cam.z + (H - cy) / k + 0.5 };
    if (!this.fundo) { this._assarFundo(); this._base(); }

    this._chao(ctx, v, t);
    this._grade(ctx, t);
    if (this.festa) this._desenharFesta(ctx, t);
    this._miudezas(ctx, t);
    this._sombras(ctx);
    this._baixos(ctx, t);

    this.animais.desenharChao(ctx);
    this.explorador.desenhar(ctx, t);
    this._particulas(ctx, 0, 0.6);

    this._altos(ctx, t);
    this.animais.desenharAr(ctx, (x, z, h) => this._deslocar(x, z, h));
    this._particulas(ctx, 0.6, 99);
    this._aneis(ctx);
    this._clima(ctx, v, W, H);
  }

  _deslocar(x, z, h) { return [x + (x - this.cam.x) * h * DESLOCAMENTO_ALTURA, z + (z - this.cam.z) * h * DESLOCAMENTO_ALTURA]; }
  _visivel(x, z, margem = 1) { const v = this._v; return x > v.x0 - margem && x < v.x1 + margem && z > v.z0 - margem && z < v.z1 + margem; }
  _base() { const m = this._m; this.ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); }

  /** Carimba uma peça centrada em (x, z). */
  _carimbo(s, x, z, esc = 1, rot = 0) {
    const ctx = this.ctx, w = s.w * esc, h = s.h * esc;
    if (!rot) { ctx.drawImage(s.img, x - w / 2, z - h / 2, w, h); return; }
    ctx.translate(x, z); ctx.rotate(rot);
    ctx.drawImage(s.img, -w / 2, -h / 2, w, h);
    this._base();
  }

  // ── Chão: mar, praia e grama ────────────────────────────────
  _contornoDaGrama() {
    const Ri = CONFIG.mundo.raioIlha;
    const fazer = (folga) => {
      const p = new Path2D();
      for (let i = 0; i <= 180; i++) {
        const a = (i / 180) * DOIS_PI;
        const r = Ri - 0.12 + folga + 0.2 * Math.sin(a * 9) + 0.14 * Math.sin(a * 17 + 1) + 0.09 * Math.sin(a * 31 + 2);
        if (i) p.lineTo(Math.cos(a) * r, Math.sin(a) * r); else p.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      p.closePath();
      return p;
    };
    this.caminhoGrama = fazer(0);
    this.caminhoBorda = fazer(0.16);
  }

  /** O mar aparece nesta vista? (no meio da ilha não: nem é desenhado) */
  _marVisivel(v) {
    const r = CONFIG.mundo.raioAreia - 1.2;
    return Math.max(Math.hypot(v.x0, v.z0), Math.hypot(v.x1, v.z0), Math.hypot(v.x0, v.z1), Math.hypot(v.x1, v.z1)) > r;
  }

  _chao(ctx, v, t) {
    const S = this.sprites, I = this.ilha, F = this.fundo;
    const mar = this._marVisivel(v);
    if (mar) this.mar.desenharFundo(ctx, v, t);

    // Carimba só o pedaço do fundo que aparece na tela
    const x0 = Math.max(v.x0, -F.E), x1 = Math.min(v.x1, F.E), z0 = Math.max(v.z0, -F.E), z1 = Math.min(v.z1, F.E);
    if (x1 > x0 && z1 > z0) {
      ctx.drawImage(F.img, (x0 + F.E) * F.R, (z0 + F.E) * F.R, (x1 - x0) * F.R, (z1 - z0) * F.R, x0, z0, x1 - x0, z1 - z0);
    }
    if (!mar) return;
    this.mar.desenharBeira(ctx, t);
    // Rochas no mar, com espuma em volta
    for (const r of I.rochasMar) {
      if (!this._visivel(r.x, r.z, 2)) continue;
      const pulso = 1.28 + 0.1 * Math.sin(t * 1.5 + r.fase);
      ctx.strokeStyle = `rgba(255,255,255,${0.45 + 0.2 * Math.sin(t * 1.5 + r.fase)})`; ctx.lineWidth = 0.09;
      ctx.beginPath(); ctx.ellipse(r.x, r.z, 0.6 * r.esc * pulso, 0.54 * r.esc * pulso, 0, 0, DOIS_PI); ctx.stroke();
      ctx.globalAlpha = 0.35; this._carimbo(S.sombra, r.x + SOMBRA.x * 0.15, r.z + SOMBRA.z * 0.15, r.esc * 0.75); ctx.globalAlpha = 1;
      this._carimbo(S.rochaMar[r.forma], r.x, r.z, r.esc, r.rot);
    }
  }

  /** Areia, grama, montinhos e caminho de pedras (vai para o fundo parado). */
  _chaoParado(ctx) {
    const S = this.sprites, I = this.ilha, c = this.paleta.cores;
    const Ri = CONFIG.mundo.raioIlha, Ra = CONFIG.mundo.raioAreia;
    // Areia e faixa molhada junto da água
    ctx.fillStyle = this.padAreia;
    ctx.beginPath(); ctx.arc(0, 0, Ra, 0, DOIS_PI); ctx.fill();
    ctx.strokeStyle = 'rgba(150,118,66,.3)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, 0, Ra - 0.55, 0, DOIS_PI); ctx.stroke();
    // Grama: uma beirada escura dá o degrau entre a areia e a grama
    ctx.fillStyle = rgba(escurecer(c.gramaEscura, 0.25), 0.55);
    ctx.fill(this.caminhoBorda);
    ctx.fillStyle = this.padGrama;
    ctx.fill(this.caminhoGrama);
    // Luz mais clara no centro da ilha
    const luz = ctx.createRadialGradient(4, -3, 2, 0, 0, Ri);
    luz.addColorStop(0, 'rgba(255,248,200,.16)'); luz.addColorStop(1, 'rgba(255,248,200,0)');
    ctx.fillStyle = luz; ctx.fill(this.caminhoGrama);

    for (const m of I.montinhos) {
      ctx.globalAlpha = 0.35; this._carimbo(S.sombra, m.x + SOMBRA.x * 0.2, m.z + SOMBRA.z * 0.2, m.raio * 0.95);
      ctx.globalAlpha = 1; this._carimbo(S.montinho, m.x, m.z, m.raio);
    }
    for (const p of I.caminho) this._carimbo(S.pedraCaminho[p.forma], p.x, p.z, p.esc, p.rot);
  }

  // ── Cruzadinha: laje, casas e letras ────────────────────────
  /** Pinta uma vez as casas (normal, resolvida e o brilho que pulsa). */
  _pecasDaGrade() {
    const c = this.paleta.cores, lado = CONFIG.ladrilho.tamanho - CONFIG.ladrilho.folga;
    const fazer = (cor, borda, alto) => {
      const el = document.createElement('canvas');
      el.width = el.height = Math.ceil(1.2 * PPU_PLACA);
      const g = el.getContext('2d');
      g.translate(el.width / 2, el.height / 2); g.scale(PPU_PLACA, PPU_PLACA);
      // Lateral (espessura) para o lado da sombra
      g.fillStyle = borda; retArred(g, -lado / 2 + SOMBRA.x * 0.05, -lado / 2 + SOMBRA.z * 0.05, lado, lado, 0.1); g.fill();
      const grad = g.createLinearGradient(lado / 2, -lado / 2, -lado / 2, lado / 2);
      grad.addColorStop(0, clarear(cor, 0.35)); grad.addColorStop(1, escurecer(cor, 0.1));
      g.fillStyle = grad; retArred(g, -lado / 2, -lado / 2, lado, lado, 0.1); g.fill();
      g.strokeStyle = rgba(borda, 0.9); g.lineWidth = 0.03; retArred(g, -lado / 2 + 0.015, -lado / 2 + 0.015, lado - 0.03, lado - 0.03, 0.09); g.stroke();
      g.strokeStyle = `rgba(255,255,255,${alto})`; g.lineWidth = 0.025; retArred(g, -lado / 2 + 0.06, -lado / 2 + 0.06, lado - 0.12, lado - 0.12, 0.06); g.stroke();
      return { img: el, w: 1.2, h: 1.2 };
    };
    this.casa = fazer('#F2EADA', c.ladrilhoBorda, 0.75);
    this.casaVerde = fazer(c.casaResolvida || '#2ECC6A', '#1E8F4C', 0.5);
    const el = document.createElement('canvas'); el.width = el.height = Math.ceil(1.2 * PPU_PLACA);
    const g = el.getContext('2d'); g.translate(el.width / 2, el.height / 2); g.scale(PPU_PLACA, PPU_PLACA);
    g.fillStyle = '#EFFFF4'; retArred(g, -lado / 2, -lado / 2, lado, lado, 0.1); g.fill();
    this.casaLuz = { img: el, w: 1.2, h: 1.2 };
  }

  /** Placa com a letra (pintada uma vez por letra e por cor). */
  _placa(letra, verde) {
    const chave = letra + (verde ? '1' : '0');
    let s = this._placas.get(chave);
    if (s) return s;
    const el = document.createElement('canvas'); el.width = el.height = PPU_PLACA;
    const g = el.getContext('2d'); g.translate(PPU_PLACA / 2, PPU_PLACA / 2); g.scale(PPU_PLACA, PPU_PLACA);
    g.fillStyle = 'rgba(20,40,60,.22)'; retArred(g, -0.34 + SOMBRA.x * 0.03, -0.34 + SOMBRA.z * 0.03, 0.68, 0.68, 0.12); g.fill();
    g.fillStyle = verde ? '#8EF0B0' : '#FFFDF6'; retArred(g, -0.34, -0.34, 0.68, 0.68, 0.12); g.fill();
    g.strokeStyle = verde ? '#2FA860' : '#CBBF9E'; g.lineWidth = 0.035; g.stroke();
    g.setTransform(1, 0, 0, 1, PPU_PLACA / 2, PPU_PLACA / 2);
    g.fillStyle = verde ? '#0E4A2A' : '#161F38';
    g.font = `800 ${Math.round(PPU_PLACA * 0.5)}px Inter, system-ui, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(letra, 0, PPU_PLACA * 0.035);
    s = { img: el, w: 1, h: 1 };
    this._placas.set(chave, s);
    return s;
  }

  /** Laje de arenito com friso dourado e a luz dos lampiões no chão (fundo parado). */
  _laje(ctx) {
    const L = this.ilha.grade.laje;
    const x = L.cx - L.larg / 2, z = L.cz - L.prof / 2;
    ctx.fillStyle = 'rgba(20,45,30,.3)'; retArred(ctx, x + SOMBRA.x * 0.16, z + SOMBRA.z * 0.16, L.larg, L.prof, 0.22); ctx.fill();
    ctx.fillStyle = this.padPedra; retArred(ctx, x, z, L.larg, L.prof, 0.2); ctx.fill();
    ctx.strokeStyle = '#B8923A'; ctx.lineWidth = 0.09; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,236,170,.75)'; ctx.lineWidth = 0.025; retArred(ctx, x + 0.035, z + 0.035, L.larg - 0.07, L.prof - 0.07, 0.17); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2;
    for (const l of this.ilha.lampioes) this._carimbo(this.sprites.brilhoOuro, l.x - l.lado * 0.25, l.z, 1.5);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  _grade(ctx, t) {
    const S = this.sprites, G = this.ilha.grade;
    // Halo verde sob as casas resolvidas
    if (this.casasResolvidas.size) {
      ctx.globalCompositeOperation = 'lighter';
      for (const ch of this.casasResolvidas) {
        const cel = G.celulas.get(ch);
        ctx.globalAlpha = 0.16 + 0.07 * Math.sin(t * 2.2 + cel.x * 0.9 + cel.z * 0.7);
        this._carimbo(S.brilhoVerde, cel.x, cel.z, 0.95);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    for (const [ch, cel] of G.celulas) {
      const verde = this.casasResolvidas.has(ch);
      this._carimbo(verde ? this.casaVerde : this.casa, cel.x, cel.z);
      if (verde) {
        ctx.globalAlpha = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.2 + cel.x * 0.9 + cel.z * 0.7));
        this._carimbo(this.casaLuz, cel.x, cel.z);
        ctx.globalAlpha = 1;
      }
    }
    // Letras (as que estão chegando aparecem maiores e vão pousando)
    for (const [ch, Lt] of this.letras) {
      if (Lt.espera > 0 && !Lt.pousou) continue;
      const s = this._placa(Lt.letra, this.casasResolvidas.has(ch));
      if (Lt.pousou) { this._carimbo(s, Lt.x, Lt.z); continue; }
      const u = Lt.t, queda = 1 - u;
      const [px, pz] = this._deslocar(Lt.x, Lt.z, queda * 9);
      ctx.globalAlpha = Math.min(1, u * 2.5);
      this._carimbo(s, px, pz, 1 + queda * 1.5 - Math.sin(u * Math.PI) * 0.08);
      ctx.globalAlpha = 1;
    }
  }

  // ── Coisas pequenas no chão: tufos, flores e cogumelos ──────
  _miudezas(ctx, t) {
    const S = this.sprites;
    // Só os tufos "vivos" são desenhados a cada quadro (balançam com o vento)
    for (const f of this.tufosVivos) {
      if (!this._visivel(f.x, f.z, 0.5)) continue;
      const balanco = Math.sin(t * 1.6 + f.fase) * 0.16 + Math.sin(t * 3.1 + f.z) * 0.06;
      this._carimbo(S.tufo[f.tom][f.forma], f.x + balanco * 0.06, f.z, f.esc, f.rot + balanco);
    }
  }

  /** Tufos, cogumelos e flores que ficam pintados no fundo. */
  _miudezasParadas(ctx) {
    const S = this.sprites, I = this.ilha;
    for (const f of this.tufosParados) this._carimbo(S.tufo[f.tom][f.forma], f.x, f.z, f.esc, f.rot);
    for (const f of I.cogumelos) {
      ctx.globalAlpha = 0.4; this._carimbo(S.sombra, f.x + SOMBRA.x * 0.05, f.z + SOMBRA.z * 0.05, 0.2 * f.esc); ctx.globalAlpha = 1;
      this._carimbo(S.cogumelo, f.x, f.z, f.esc, f.rot);
    }
    for (const f of I.flores) this._carimbo(S.flor[f.cor], f.x, f.z, f.esc, f.rot);
  }

  // ── Sombras de tudo o que tem altura ────────────────────────
  _sombra(x, z, altura, esc, alfa) {
    if (!this._visivel(x, z, esc + 2)) return;
    this.ctx.globalAlpha = alfa;
    this._carimbo(this.sprites.sombra, x + SOMBRA.x * altura * 0.3, z + SOMBRA.z * altura * 0.3, esc);
  }

  /** Sombras do que se mexe ou muda: totens, explorador e animais. */
  _sombras(ctx) {
    for (const tt of this.totens) this._sombra(tt.x, tt.z, 0.8 + tt.pilar * 2.2, 0.55 + tt.pilar * 0.35, 0.6);
    const ex = this.explorador;
    if (ex.estado !== 'agua') this._sombra(ex.x, ex.z, 0.35, 0.55, 0.62);
    this.animais.desenharSombras(ctx, this.sprites.sombra);
    ctx.globalAlpha = 1;
  }

  /** Sombras do que não sai do lugar (vão para o fundo parado). */
  _sombrasParadas(ctx) {
    const I = this.ilha, s = this.sprites.sombra;
    for (const p of I.pedras) this._sombra(p.x, p.z, 0.5, p.raio * 1.35, 0.6);
    for (const a of I.arbustos) this._sombra(a.x, a.z, 0.6, a.raio * 1.4, 0.6);
    for (const a of I.arvores) this._sombra(a.x, a.z, a.altura, a.raio * 1.3, 0.62);
    for (const p of I.palmeiras) this._sombra(p.x + Math.cos(p.ang) * 0.9 * p.esc, p.z + Math.sin(p.ang) * 0.9 * p.esc, 3.2, 1.45 * p.esc, 0.42);
    for (const l of I.lampioes) this._sombra(l.x, l.z, 0.8, 0.3, 0.55);
    if (I.estacao) {
      const e = I.estacao;
      ctx.globalAlpha = 0.6;
      ctx.drawImage(s.img, e.x + SOMBRA.x * 0.8 - e.larg * 0.72, e.z + SOMBRA.z * 0.8 - e.prof * 0.72, e.larg * 1.44, e.prof * 1.44);
    }
    ctx.globalAlpha = 1;
  }

  // ── Objetos baixos: pedras, arbustos, troncos, lampiões, totens, estação ──
  _baixos(ctx, t) {
    const S = this.sprites, I = this.ilha, c = this.paleta.cores, vento = this.reduzirMovimento ? 0 : 1;
    for (const p of I.pedras) if (this._visivel(p.x, p.z, 1.5)) this._carimbo(S.pedra[p.forma], p.x, p.z, p.esc, p.rot);
    for (const a of I.arbustos) if (this._visivel(a.x, a.z, 1.5)) this._carimbo(S.arbusto[a.forma], a.x + vento * Math.sin(t * 1.1 + a.fase) * 0.012, a.z, a.esc, a.rot);
    // Troncos
    ctx.fillStyle = escurecer(c.tronco, 0.15);
    for (const a of I.arvores) if (this._visivel(a.x, a.z, 1)) { ctx.beginPath(); ctx.arc(a.x, a.z, 0.2 * a.esc, 0, DOIS_PI); ctx.fill(); }
    for (const p of I.palmeiras) if (this._visivel(p.x, p.z, 4)) this._troncoPalmeira(ctx, p);
    if (I.estacao && this._visivel(I.estacao.x, I.estacao.z, 5)) this._estacao(ctx, I.estacao, t);
    const placa = this.festa && this.festa.t > 0.6 ? this._retanguloPlaca() : null;
    for (const l of I.lampioes) {
      if (!this._visivel(l.x, l.z, 2)) continue;
      if (placa && l.x > placa.x - 0.4 && l.x < placa.x + placa.larg + 0.4 && l.z > placa.z - 0.4 && l.z < placa.z + placa.alt + 0.4) continue;
      this._lampiao(ctx, l, t);
    }
    for (const tt of this.totens) if (this._visivel(tt.x, tt.z, 3)) this._totem(ctx, tt, t);
  }

  _topoPalmeira(p) {
    const bx = p.x + Math.cos(p.ang) * 0.9 * p.esc, bz = p.z + Math.sin(p.ang) * 0.9 * p.esc;
    return this._deslocar(bx, bz, 3.2 * p.esc);
  }
  _troncoPalmeira(ctx, p) {
    const [tx, tz] = this._topoPalmeira(p);
    const N = 7;
    ctx.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N;
      // Curva suave: sai reto do chão e inclina para o mar
      const px = (u) => p.x + (tx - p.x) * u * u * (3 - 2 * u), pz = (u) => p.z + (tz - p.z) * u * u * (3 - 2 * u);
      ctx.strokeStyle = i % 2 ? '#8B5E34' : '#A47444';
      ctx.lineWidth = (0.26 - 0.1 * u0) * p.esc;
      ctx.beginPath(); ctx.moveTo(px(u0), pz(u0)); ctx.lineTo(px(u1), pz(u1)); ctx.stroke();
    }
  }

  _lampiao(ctx, l, t) {
    const S = this.sprites;
    const [tx, tz] = this._deslocar(l.x, l.z, 1.6);
    const lx = tx - l.lado * 0.3, lz = tz;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#6B4526'; ctx.lineWidth = 0.1;
    ctx.beginPath(); ctx.moveTo(l.x, l.z); ctx.lineTo(tx, tz); ctx.stroke();
    ctx.lineWidth = 0.055;
    ctx.beginPath(); ctx.moveTo(tx, tz); ctx.lineTo(lx, lz); ctx.stroke();
    ctx.fillStyle = '#4E3018'; ctx.beginPath(); ctx.arc(tx, tz, 0.065, 0, DOIS_PI); ctx.fill();
    const chama = 1 + 0.07 * Math.sin(t * 7.3 + l.fase) + 0.04 * Math.sin(t * 19 + l.fase);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75;
    this._carimbo(S.brilhoOuro, lx, lz, 0.5 * chama);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFE9B0'; retArred(ctx, lx - 0.085, lz - 0.085, 0.17, 0.17, 0.04); ctx.fill();
    ctx.strokeStyle = '#4E3018'; ctx.lineWidth = 0.028; ctx.stroke();
    ctx.fillStyle = '#FFFBE6'; ctx.beginPath(); ctx.arc(lx, lz, 0.04 * chama, 0, DOIS_PI); ctx.fill();
  }

  /** Local da estação → mundo (ela gira em passos de 90°). */
  _daEstacao(e, x, z) {
    const f = -e.quarto * Math.PI / 2, co = Math.cos(f), se = Math.sin(f);
    return [e.x + x * co - z * se, e.z + x * se + z * co];
  }
  _estacao(ctx, e, t) {
    ctx.save();
    ctx.translate(e.x, e.z); ctx.rotate(-e.quarto * Math.PI / 2);
    // Tapete e porta
    ctx.fillStyle = 'rgba(190,150,95,.85)'; retArred(ctx, -0.55, 1.42, 1.1, 0.55, 0.1); ctx.fill();
    // Tanque de amostras
    ctx.fillStyle = '#1F4E44'; ctx.beginPath(); ctx.arc(-2.4, 0.6, 0.56, 0, DOIS_PI); ctx.fill();
    const agua = ctx.createRadialGradient(-2.25, 0.45, 0.05, -2.4, 0.6, 0.46);
    agua.addColorStop(0, '#9BDCF5'); agua.addColorStop(1, '#2E8FC4');
    ctx.fillStyle = agua; ctx.beginPath(); ctx.arc(-2.4, 0.6, 0.44, 0, DOIS_PI); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.arc(-2.4, 0.6, 0.26 + 0.05 * Math.sin(t * 1.4), 0, DOIS_PI); ctx.stroke();
    // Paredes (faixa verde) e laje do teto
    ctx.fillStyle = '#286456'; retArred(ctx, -1.86, -1.46, 3.72, 2.92, 0.2); ctx.fill();
    const teto = ctx.createLinearGradient(1.7, -1.3, -1.7, 1.3);
    teto.addColorStop(0, '#FFFBF0'); teto.addColorStop(1, '#E4DCC8');
    ctx.fillStyle = teto; retArred(ctx, -1.72, -1.32, 3.44, 2.64, 0.16); ctx.fill();
    ctx.fillStyle = '#8A5A2B'; retArred(ctx, -0.4, 1.36, 0.8, 0.14, 0.04); ctx.fill();
    ctx.fillStyle = '#E0A537'; ctx.beginPath(); ctx.arc(0.28, 1.47, 0.045, 0, DOIS_PI); ctx.fill();
    ctx.restore();

    // Cúpula (mais alta: desloca com a altura)
    const [dx, dz] = this._deslocar(e.x, e.z, 2.6);
    const girada = Math.abs(e.quarto) % 2 === 1;
    const rx = girada ? 1.45 : 1.75, rz = girada ? 1.75 : 1.45;
    const cup = ctx.createRadialGradient(dx + 0.55, dz - 0.45, 0.1, dx, dz, 1.8);
    cup.addColorStop(0, '#6E97C4'); cup.addColorStop(0.45, '#3A5F8A'); cup.addColorStop(1, '#22364F');
    ctx.fillStyle = cup; ctx.beginPath(); ctx.ellipse(dx, dz, rx, rz, 0, 0, DOIS_PI); ctx.fill();
    ctx.strokeStyle = 'rgba(15,30,50,.5)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.ellipse(dx, dz, rx * 0.62, rz * 0.62, 0, 0, DOIS_PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx - rx, dz); ctx.lineTo(dx + rx, dz); ctx.moveTo(dx, dz - rz); ctx.lineTo(dx, dz + rz); ctx.stroke();

    // Antena parabólica girando
    const [mx, mz] = this._daEstacao(e, 1.2, -0.6);
    const [bx, bz] = this._deslocar(mx, mz, 2.8), [ax, az] = this._deslocar(mx, mz, 4.1);
    ctx.strokeStyle = '#B5B8BE'; ctx.lineWidth = 0.08; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, bz); ctx.lineTo(ax, az); ctx.stroke();
    ctx.save(); ctx.translate(ax, az); ctx.rotate(this.reduzirMovimento ? 0.6 : t * 0.6);
    ctx.fillStyle = '#F2F2F0'; ctx.beginPath(); ctx.ellipse(0, 0, 0.44, 0.3, 0, 0, DOIS_PI); ctx.fill();
    ctx.fillStyle = '#C9CDD3'; ctx.beginPath(); ctx.ellipse(0.04, 0, 0.3, 0.2, 0, 0, DOIS_PI); ctx.fill();
    ctx.strokeStyle = '#6B7078'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.34, 0); ctx.stroke();
    ctx.fillStyle = '#D8553B'; ctx.beginPath(); ctx.arc(0.34, 0, 0.05, 0, DOIS_PI); ctx.fill();
    ctx.restore();
  }

  /** Placa de madeira do totem com o número (pintada uma vez por estado). */
  _placaTotem(numero, direcao, estado) {
    const chave = `t${numero}${direcao}${estado}`;
    let s = this._placas.get(chave);
    if (s) return s;
    const el = document.createElement('canvas'); el.width = el.height = Math.round(1.1 * PPU_PLACA);
    const g = el.getContext('2d'), meio = el.width / 2;
    g.translate(meio, meio); g.scale(PPU_PLACA, PPU_PLACA);
    const madeira = estado === 'fechado' ? '#8E7B62' : '#C89B5E', aro = estado === 'resolvido' ? '#2FA860' : estado === 'fechado' ? '#5E5140' : '#6B4526';
    g.fillStyle = aro; g.beginPath(); g.arc(0, 0, 0.42, 0, DOIS_PI); g.fill();
    const grad = g.createLinearGradient(0.3, -0.3, -0.3, 0.3);
    grad.addColorStop(0, clarear(madeira, 0.28)); grad.addColorStop(1, escurecer(madeira, 0.12));
    g.fillStyle = grad; g.beginPath(); g.arc(0, 0, 0.35, 0, DOIS_PI); g.fill();
    // Veios da madeira
    g.save(); g.beginPath(); g.arc(0, 0, 0.35, 0, DOIS_PI); g.clip();
    g.strokeStyle = 'rgba(90,55,25,.22)'; g.lineWidth = 0.014;
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(-0.4, i * 0.1); g.quadraticCurveTo(0, i * 0.1 + 0.05, 0.4, i * 0.1 - 0.02); g.stroke(); }
    g.restore();
    // Seta no aro: para onde a palavra segue
    g.fillStyle = estado === 'fechado' ? '#C9BC9C' : '#FFE9B0';
    g.save(); g.rotate(direcao === 'v' ? Math.PI / 2 : 0);
    g.beginPath(); g.moveTo(0.52, 0); g.lineTo(0.4, -0.09); g.lineTo(0.4, 0.09); g.closePath(); g.fill();
    g.restore();
    g.setTransform(1, 0, 0, 1, meio, meio);
    g.fillStyle = estado === 'fechado' ? '#4A3F30' : estado === 'resolvido' ? '#0E4A2A' : '#3A2410';
    g.font = `800 ${Math.round(PPU_PLACA * (numero > 9 ? 0.36 : 0.44))}px Inter, system-ui, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(numero), 0, PPU_PLACA * 0.03);
    s = { img: el, w: 1.1, h: 1.1 };
    this._placas.set(chave, s);
    return s;
  }

  _totem(ctx, tt, t) {
    const S = this.sprites;
    const alto = tt.pilar * ALTURA_PILAR;
    // Pilar de arenito (visto de cima: um disco talhado; a lateral aparece pelo efeito de altura)
    if (tt.pilar > 0.02) {
      const [px, pz] = this._deslocar(tt.x, tt.z, alto);
      ctx.strokeStyle = '#A2946F'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tt.x, tt.z); ctx.lineTo(px, pz); ctx.stroke();
      ctx.fillStyle = '#C9BC9C'; ctx.beginPath(); ctx.arc(px, pz, 0.66, 0, DOIS_PI); ctx.fill();
      ctx.strokeStyle = '#B09F78'; ctx.lineWidth = 0.07; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 0.03;
      ctx.beginPath(); ctx.arc(px, pz, 0.56, -2.2, -0.4); ctx.stroke();
    }
    // Anel de luz no chão quando o explorador chega
    if (tt.aceso > 0.03 && !tt.bloqueado) {
      const pulso = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.strokeStyle = tt.resolvido ? `rgba(91,240,154,${0.55 * tt.aceso})` : `rgba(255,200,96,${(0.5 + 0.3 * pulso) * tt.aceso})`;
      ctx.lineWidth = 0.07;
      ctx.beginPath(); ctx.arc(tt.x, tt.z, 0.72 + 0.06 * pulso, 0, DOIS_PI); ctx.stroke();
    }
    const [bx, bz] = this._deslocar(tt.x, tt.z, alto);
    // Base de pedras
    this._carimbo(S.pedra[tt.numero % 3], bx, bz, 0.82, tt.numero);
    // Placa com o número
    const estado = tt.resolvido ? 'resolvido' : tt.bloqueado ? 'fechado' : 'aberto';
    const [nx, nz] = this._deslocar(tt.x, tt.z, alto + 1.1);
    this._carimbo(this._placaTotem(tt.numero, tt.direcao, estado), nx, nz);
    // Lampião: apagado (fechado), dourado ao chegar, verde quando resolvido
    const [lx0, lz0] = this._deslocar(tt.x, tt.z, alto + 1.5);
    const lx = lx0 + 0.36, lz = lz0 - 0.36;
    ctx.strokeStyle = '#6B4526'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(nx + 0.22, nz - 0.22); ctx.lineTo(lx, lz); ctx.stroke();
    const forca = tt.resolvido ? 0.8 : tt.bloqueado ? 0 : 0.22 + 0.78 * tt.aceso;
    if (forca > 0) {
      const tremor = tt.resolvido ? 1 : 1 + 0.08 * Math.sin(t * 9 + tt.numero) * tt.aceso;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = forca;
      this._carimbo(tt.resolvido ? S.brilhoVerde : S.brilhoOuro, lx, lz, (0.42 + 0.3 * tt.aceso) * tremor);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    ctx.fillStyle = tt.resolvido ? '#B8FFD4' : tt.bloqueado ? '#8A939B' : '#FFE9B0';
    ctx.beginPath(); ctx.arc(lx, lz, 0.1, 0, DOIS_PI); ctx.fill();
    ctx.strokeStyle = '#4E3018'; ctx.lineWidth = 0.03; ctx.stroke();
    // Cadeado dourado quando fechado
    if (tt.bloqueado && !tt.resolvido) {
      const cx = nx - 0.3, cz = nz + 0.3;
      ctx.fillStyle = '#161F38'; ctx.beginPath(); ctx.arc(cx, cz, 0.2, 0, DOIS_PI); ctx.fill();
      ctx.strokeStyle = '#E0A537'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.arc(cx, cz - 0.03, 0.065, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#E0A537'; retArred(ctx, cx - 0.09, cz - 0.03, 0.18, 0.13, 0.03); ctx.fill();
    }
  }

  // ── Copas das árvores e folhas das palmeiras ────────────────
  _altos(ctx, t) {
    const S = this.sprites, I = this.ilha, vento = this.reduzirMovimento ? 0 : 1;
    for (const cp of this.copas) {
      const a = cp.a;
      if (!this._visivel(a.x, a.z, 3)) continue;
      const [x, z] = this._deslocar(a.x, a.z, cp.h);
      const balanco = vento * Math.sin(t * 0.9 + a.fase + cp.h) * 0.022 * cp.h;
      ctx.globalAlpha = a.alfa;
      this._carimbo(cp.sprite, x + balanco, z + balanco * 0.4, cp.esc * (1 + cp.h * 0.012), a.rot);
    }
    ctx.globalAlpha = 1;
    for (const p of I.palmeiras) {
      if (!this._visivel(p.x, p.z, 4)) continue;
      const [x, z] = this._topoPalmeira(p);
      this._carimbo(S.folhasPalmeira[Math.floor(p.rot * 3 / 6.3) % 3], x, z, p.esc, p.rot + vento * Math.sin(t * 0.8 + p.fase) * 0.07);
    }
  }

  _particulas(ctx, hMin, hMax) {
    for (const p of this.particulas) {
      if (p.h < hMin || p.h >= hMax) continue;
      const u = p.vida / p.dur, [x, z] = this._deslocar(p.x, p.z, p.h);
      ctx.globalAlpha = 1 - u * u;
      ctx.fillStyle = p.cor;
      ctx.beginPath(); ctx.arc(x, z, p.tam * (1 - u * 0.5), 0, DOIS_PI); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _aneis(ctx) {
    for (const a of this.aneis) {
      const u = a.t / a.dur;
      ctx.globalAlpha = (1 - u) * 0.85; ctx.strokeStyle = a.cor; ctx.lineWidth = a.larg * (1 - u * 0.5);
      ctx.beginPath(); ctx.arc(a.x, a.z, a.raio * (0.25 + 0.75 * (1 - Math.pow(1 - u, 2))), 0, DOIS_PI); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ── Sombras de nuvens, luz dourada e vinheta ────────────────
  _clima(ctx, v, W, H) {
    if (this.q.nuvens) {
      ctx.globalAlpha = 0.55;
      for (const n of this.ilha.nuvens) if (this._visivel(n.x, n.z, n.raio * 1.5)) this._carimbo(this.sprites.nuvem[n.forma], n.x, n.z, n.raio);
      ctx.globalAlpha = 1;
    }
    if (!this.q.luz) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Tom quente de fim de tarde
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = rgba(this.paleta.luz.sol || '#FFD9A3', 0.3);
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    // Vinheta suave nas bordas (nunca escurece o centro da ação)
    const r = Math.hypot(W, H) / 2;
    const vin = ctx.createRadialGradient(W / 2, H / 2, r * 0.55, W / 2, H / 2, r);
    vin.addColorStop(0, 'rgba(22,31,56,0)'); vin.addColorStop(1, 'rgba(22,31,56,.34)');
    ctx.fillStyle = vin; ctx.fillRect(0, 0, W, H);
  }
}
