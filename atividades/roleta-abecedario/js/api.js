// ============================================================
//  Roleta do Abecedário — conversa com o servidor (api.php)
//  O servidor decide tudo: palavra, letra da roleta, pontos e etapa.
// ============================================================

/** Erro devolvido pela API: traz o código HTTP e os dados da resposta. */
export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} status  código HTTP (0 = sem conexão)
   * @param {object} [data]
   */
  constructor(message, status, data = {}) { super(message); this.name = 'ApiError'; this.status = status; this.data = data; }
}

const TIMEOUT_MS = 15000;

export class Api {
  /**
   * @param {string} url   endereço do api.php
   * @param {string} csrf  token da sessão, enviado em todo POST
   */
  constructor(url, csrf) { this.url = url; this.csrf = csrf; }

  get(action) { return this._call('GET', action); }
  post(action, body = {}) { return this._call('POST', action, body); }

  async _call(method, action, body) {
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    const options = { method, credentials: 'same-origin', cache: 'no-store', signal: ctrl.signal, headers: { Accept: 'application/json' } };
    if (method === 'POST') {
      options.headers['Content-Type'] = 'application/json';
      options.headers['X-CSRF-Token'] = this.csrf;
      options.body = JSON.stringify(body);
    }
    let response;
    try {
      response = await fetch(`${this.url}?acao=${encodeURIComponent(action)}`, options);
    } catch {
      throw new ApiError('Sem conexão com o servidor. Confira a internet e tente de novo.', 0);
    } finally { clearTimeout(timer); }
    let data = null;
    try { data = await response.json(); } catch { /* resposta que não é JSON */ }
    if (!response.ok || !data || data.ok !== true) {
      throw new ApiError((data && data.erro) || 'Algo não funcionou. Tente de novo em instantes.', response.status, data || {});
    }
    return data;
  }
}
