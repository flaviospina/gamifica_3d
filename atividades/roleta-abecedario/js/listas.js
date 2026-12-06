// ============================================================
//  Roleta do Abecedário — listas de escolha (ano, disciplina, matéria)
//  Lista visível, com itens grandes para toque na lousa.
//  Teclado: setas mudam o item em foco; Enter ou Espaço escolhe.
// ============================================================

export class ListBox {
  /**
   * @param {HTMLElement} host  elemento com role="listbox"
   * @param {{onChoose:(id:number)=>void, empty?:string}} o
   */
  constructor(host, { onChoose, empty = '' }) {
    this.host = host; this.onChoose = onChoose; this.empty = empty;
    this.selected = null; this.buttons = [];

    host.addEventListener('click', (ev) => {
      const b = ev.target.closest('[role="option"]');
      if (b && host.contains(b)) this.onChoose(Number(b.dataset.id));
    });
    host.addEventListener('keydown', (ev) => {
      const i = this.buttons.indexOf(document.activeElement);
      if (i < 0) return;
      let j = -1;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') j = Math.min(this.buttons.length - 1, i + 1);
      else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') j = Math.max(0, i - 1);
      else if (ev.key === 'Home') j = 0;
      else if (ev.key === 'End') j = this.buttons.length - 1;
      if (j < 0) return;
      ev.preventDefault();
      this._focusable(this.buttons[j]); this.buttons[j].focus();
    });
  }

  /**
   * Troca os itens da lista.
   * @param {Array<{id:number, label:string, icon?:string, note?:string, noteLabel?:string, done?:boolean}>} items
   * @param {number|null} selected
   * @param {string} [empty]  texto mostrado quando não há itens
   */
  setItems(items, selected = null, empty = this.empty) {
    this.host.innerHTML = ''; this.buttons = [];
    if (!items.length) {
      const p = document.createElement('p'); p.className = 'lista-vazia'; p.textContent = empty;
      this.host.appendChild(p); this.selected = null; return;
    }
    for (const item of items) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'item'; b.setAttribute('role', 'option'); b.dataset.id = String(item.id);
      if (item.icon) { const s = document.createElement('span'); s.className = 'item-icone'; s.setAttribute('aria-hidden', 'true'); s.textContent = item.icon; b.appendChild(s); }
      const name = document.createElement('span'); name.className = 'item-nome'; name.textContent = item.label; b.appendChild(name);
      if (item.note) {
        const n = document.createElement('span'); n.className = 'item-nota'; n.textContent = item.note;
        if (item.noteLabel) n.setAttribute('aria-label', item.noteLabel);
        if (item.done) n.classList.add('completa');
        b.appendChild(n);
      }
      this.host.appendChild(b); this.buttons.push(b);
    }
    this.select(selected);
  }

  /** Marca o item escolhido (ou nenhum). */
  select(id) {
    this.selected = id;
    let current = null;
    for (const b of this.buttons) {
      const on = id !== null && Number(b.dataset.id) === id;
      b.setAttribute('aria-selected', String(on));
      if (on) current = b;
    }
    this._focusable(current || this.buttons[0] || null);
  }

  /** Só um item fica na ordem do Tab; as setas andam pelos demais. */
  _focusable(button) { for (const b of this.buttons) b.tabIndex = b === button ? 0 : -1; }

  /** Leva o foco para a lista. */
  focus() { const b = this.buttons.find((x) => x.tabIndex === 0); if (b) b.focus(); }
}
