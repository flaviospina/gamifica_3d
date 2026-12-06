// ============================================================
//  Roleta do Abecedário — painel da palavra
//  4 linhas de 14 quadros iguais. A palavra fica centralizada e
//  nunca é quebrada (quem distribui as linhas é o servidor).
//  Quadro fechado não guarda letra nenhuma: ela só chega quando
//  o servidor revela.
// ============================================================

export const COLS = 14;
export const ROWS = 4;
const FLIP_GAP_MS = 240;      // intervalo entre um quadro e o próximo ao revelar
const FLIP_MS = 520;          // duração da virada (igual à do CSS)

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export class Panel {
  /**
   * @param {HTMLElement} host    onde os quadros são desenhados
   * @param {HTMLElement} reader  texto para leitor de tela
   */
  constructor(host, reader) {
    this.host = host; this.reader = reader;
    this.tiles = new Map();     // índice na resposta -> elemento do quadro
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.clear();
  }

  /** Painel vazio (sem palavra). */
  clear() { this.show([]); }

  /**
   * Desenha a palavra recebida do servidor.
   * @param {Array<Array<{k:string,i?:number,c?:string|null}>>} lines
   */
  show(lines) {
    this.tiles.clear();
    this.host.classList.remove('vitoria', 'tremer');
    this.host.innerHTML = '';
    const firstRow = Math.max(0, Math.floor((ROWS - lines.length) / 2));
    for (let r = 0; r < ROWS; r++) {
      const row = document.createElement('div'); row.className = 'painel-linha';
      const line = lines[r - firstRow] || null;
      if (!line) row.classList.add('sem-palavra');
      const start = line ? Math.floor((COLS - line.length) / 2) : 0;
      for (let c = 0; c < COLS; c++) {
        const cell = line ? line[c - start] : null;
        row.appendChild(this._tile(cell));
      }
      this.host.appendChild(row);
    }
    this._describe();
  }

  _tile(cell) {
    const tile = document.createElement('div'); tile.className = 'quadro';
    if (!cell || cell.k === 's') { tile.classList.add('vazio'); return tile; }
    const core = document.createElement('span'); core.className = 'quadro-miolo';
    const front = document.createElement('span'); front.className = 'face frente';
    const back = document.createElement('span'); back.className = 'face verso';
    core.append(front, back); tile.appendChild(core);
    if (cell.k === 'o') {                       // hífen e outros sinais ficam sempre à mostra
      tile.classList.add('sinal', 'aberto', 'sem-animacao'); back.textContent = cell.c;
    } else {
      tile.classList.add('letra');
      if (cell.c) { tile.classList.add('aberto', 'sem-animacao'); back.textContent = cell.c; }
      this.tiles.set(cell.i, tile);
    }
    return tile;
  }

  /**
   * Acende e vira os quadros, um de cada vez.
   * @param {Array<{i:number,c:string}>} list
   * @param {{audio?:object, fast?:boolean}} [o]
   */
  async reveal(list, { audio = null, fast = false } = {}) {
    const gap = this.reduced ? 0 : (fast ? 110 : FLIP_GAP_MS);
    for (const { i, c } of list) {
      const tile = this.tiles.get(i);
      if (!tile || tile.classList.contains('aberto')) continue;
      tile.classList.remove('sem-animacao');
      tile.querySelector('.verso').textContent = c;
      tile.classList.add('aceso');
      void tile.offsetWidth;                    // garante que a virada seja animada
      tile.classList.add('aberto');
      audio?.flip();
      if (gap) await wait(gap);
    }
    if (!this.reduced && list.length) await wait(FLIP_MS - gap > 0 ? FLIP_MS - gap : 0);
    this.host.querySelectorAll('.aceso').forEach((t) => t.classList.remove('aceso'));
    this._describe();
  }

  /** Leve tremida do painel (letra que não existe). */
  shake() {
    if (this.reduced) return;
    this.host.classList.remove('tremer'); void this.host.offsetWidth; this.host.classList.add('tremer');
  }

  /** Painel piscando na vitória. */
  celebrate(on) { this.host.classList.toggle('vitoria', !!on); }

  /** Descrição em texto para leitor de tela. */
  _describe() {
    if (!this.reader) return;
    if (!this.tiles.size) { this.reader.textContent = 'Painel vazio.'; return; }
    let open = 0; const parts = [];
    [...this.tiles.keys()].sort((a, b) => a - b).forEach((i) => {
      const tile = this.tiles.get(i), isOpen = tile.classList.contains('aberto');
      if (isOpen) open++;
      parts.push(isOpen ? tile.querySelector('.verso').textContent : 'fechado');
    });
    this.reader.textContent = `Palavra com ${this.tiles.size} letras, ${open} descobertas: ${parts.join(', ')}.`;
  }
}
