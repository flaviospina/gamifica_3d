// ============================================================
//  js/d2/rota2d.js — Caminho automático na vista de cima.
//  Quando o aluno toca no chão ou em um totem, o explorador vai
//  até lá desviando de árvores, pedras, pilares e da água.
//  A ilha é dividida em quadradinhos; a busca (A*) acha o caminho
//  mais curto entre os quadradinhos livres.
// ============================================================
import { CONFIG } from '../config.js';

const PASSO = 0.5;                       // tamanho do quadradinho
const RAIZ2 = Math.SQRT2;

export class Rota2D {
  /** @param colisao  a mesma lista de sólidos usada para o explorador andar */
  constructor(colisao) {
    this.colisao = colisao;
    this.alcance = CONFIG.mundo.raioAreia - 0.7;          // nunca traça caminho por dentro da água
    this.n = Math.ceil((this.alcance * 2) / PASSO) + 1;
    this.origem = -((this.n - 1) * PASSO) / 2;
    this.livre = new Uint8Array(this.n * this.n);
    this.refazer();
  }

  /** Recalcula os quadradinhos livres (chamar quando um pilar desce). */
  refazer() {
    const { n, livre } = this, folga = CONFIG.personagem.raio + 0.1;
    const paredes = this.colisao.solidos.filter(s => s.maxY > 0.05 && s.minY < CONFIG.personagem.altura);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = this.origem + i * PASSO, z = this.origem + j * PASSO;
      let ok = Math.hypot(x, z) <= this.alcance;
      if (ok) for (const s of paredes) {
        if (x + folga > s.minX && x - folga < s.maxX && z + folga > s.minZ && z - folga < s.maxZ) { ok = false; break; }
      }
      livre[j * n + i] = ok ? 1 : 0;
    }
  }

  _celula(x, z) {
    const i = Math.round((x - this.origem) / PASSO), j = Math.round((z - this.origem) / PASSO);
    return (i < 0 || j < 0 || i >= this.n || j >= this.n) ? -1 : j * this.n + i;
  }
  _ponto(c) { return { x: this.origem + (c % this.n) * PASSO, z: this.origem + Math.floor(c / this.n) * PASSO }; }

  /** Quadradinho livre mais próximo de (x, z), procurando em anéis cada vez maiores. */
  _livreMaisProximo(x, z, raioMax = 4) {
    const i0 = Math.round((x - this.origem) / PASSO), j0 = Math.round((z - this.origem) / PASSO);
    let melhor = -1, dMin = Infinity;
    const R = Math.ceil(raioMax / PASSO);
    for (let r = 0; r <= R && melhor < 0; r++) {
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const i = i0 + di, j = j0 + dj;
        if (i < 0 || j < 0 || i >= this.n || j >= this.n || !this.livre[j * this.n + i]) continue;
        const d = Math.hypot(this.origem + i * PASSO - x, this.origem + j * PASSO - z);
        if (d < dMin) { dMin = d; melhor = j * this.n + i; }
      }
    }
    return melhor;
  }

  /** Dá para ir em linha reta de a até b sem esbarrar em nada? */
  _visada(a, b) {
    const d = Math.hypot(b.x - a.x, b.z - a.z), passos = Math.max(1, Math.ceil(d / (PASSO * 0.5)));
    for (let k = 0; k <= passos; k++) {
      const c = this._celula(a.x + (b.x - a.x) * k / passos, a.z + (b.z - a.z) * k / passos);
      if (c < 0 || !this.livre[c]) return false;
    }
    return true;
  }

  /**
   * Caminho de `de` até chegar a `raio` de distância de `para`.
   * @returns lista de pontos { x, z } (sem o ponto de partida) ou null se não há caminho.
   */
  caminho(de, para, raio = 0.3) {
    const { n, livre } = this;
    const ini = this._livreMaisProximo(de.x, de.z);
    if (ini < 0) return null;
    // Destino na água ou fora do mapa: puxa para a beira da ilha
    let alvo = { x: para.x, z: para.z };
    const dAlvo = Math.hypot(alvo.x, alvo.z);
    if (dAlvo > this.alcance) { alvo.x *= this.alcance / dAlvo; alvo.z *= this.alcance / dAlvo; }
    // Destino em cima de um obstáculo (sem raio de chegada): usa o quadradinho livre mais próximo
    if (raio <= PASSO) {
      const c = this._livreMaisProximo(alvo.x, alvo.z);
      if (c < 0) return null;
      alvo = this._ponto(c); raio = 0.01;
    }
    const chegou = (c) => { const p = this._ponto(c); return Math.hypot(p.x - alvo.x, p.z - alvo.z) <= raio; };
    const h = (c) => { const p = this._ponto(c); return Math.max(0, Math.hypot(p.x - alvo.x, p.z - alvo.z) - raio); };

    const g = new Float32Array(n * n).fill(Infinity);
    const veio = new Int32Array(n * n).fill(-1);
    const fechado = new Uint8Array(n * n);
    // Fila de prioridade (monte binário) com pares [custo, célula]
    const monte = [];
    const subir = (k) => { while (k > 0) { const pai = (k - 1) >> 1; if (monte[pai][0] <= monte[k][0]) break; [monte[pai], monte[k]] = [monte[k], monte[pai]]; k = pai; } };
    const descer = (k) => { for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < monte.length && monte[a][0] < monte[m][0]) m = a; if (b < monte.length && monte[b][0] < monte[m][0]) m = b; if (m === k) break; [monte[m], monte[k]] = [monte[k], monte[m]]; k = m; } };
    const por = (f, c) => { monte.push([f, c]); subir(monte.length - 1); };
    const tirar = () => { const topo = monte[0], ult = monte.pop(); if (monte.length) { monte[0] = ult; descer(0); } return topo; };

    g[ini] = 0; por(h(ini), ini);
    let fim = -1;
    while (monte.length) {
      const [, c] = tirar();
      if (fechado[c]) continue;
      fechado[c] = 1;
      if (chegou(c)) { fim = c; break; }
      const i = c % n, j = (c - i) / n;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= n || nj >= n) continue;
        const v = nj * n + ni;
        if (!livre[v] || fechado[v]) continue;
        // Na diagonal, não corta a quina de um obstáculo
        if (di && dj && (!livre[j * n + ni] || !livre[nj * n + i])) continue;
        const custo = g[c] + (di && dj ? RAIZ2 : 1) * PASSO;
        if (custo < g[v]) { g[v] = custo; veio[v] = c; por(custo + h(v), v); }
      }
    }
    if (fim < 0) return null;

    const pontos = [];
    for (let c = fim; c >= 0; c = veio[c]) pontos.push(this._ponto(c));
    pontos.reverse();
    // Encurta: pula os pontos intermediários sempre que há visada livre
    const curto = [];
    let atual = { x: de.x, z: de.z };
    if (!this._visada(atual, pontos[0])) { curto.push(pontos[0]); atual = pontos[0]; }
    let k = 0;
    while (k < pontos.length - 1) {
      let prox = pontos.length - 1;
      while (prox > k + 1 && !this._visada(atual, pontos[prox])) prox--;
      curto.push(pontos[prox]); atual = pontos[prox]; k = prox;
    }
    if (!curto.length) curto.push(pontos[pontos.length - 1]);
    return curto;
  }
}
