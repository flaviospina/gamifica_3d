// ============================================================
//  js/zonas.js — Regra das zonas (progressão por exploração)
//  Sem Three.js e sem DOM: usada pela vista 2D e pelos testes.
//  A regra é a mesma do 3D (js/progressao.js): as palavras são
//  divididas em até 3 zonas pela ordem dos números; resolver
//  palavras libera a zona seguinte. Nunca bloqueia por erro.
// ============================================================

/** Divide as palavras em zonas e define quantas resolvidas liberam cada uma. */
export function calcularZonas(totalPalavras) {
  const n = totalPalavras;
  if (n <= 3) return { tamanhos: [n], limiares: [0] };
  const z1 = Math.ceil(n / 3) + 1;
  const z2 = Math.min(n - z1, Math.ceil(n / 3));
  const z3 = n - z1 - z2;
  const tamanhos = z3 > 0 ? [z1, z2, z3] : [z1, z2];
  const limiares = tamanhos.map((_, k) => k === 0 ? 0 : Math.ceil(n * k / 3));
  return { tamanhos, limiares };
}

/**
 * Zona de cada palavra.
 * @param palavras  layout.palavras (cada uma com indice e numero)
 * @returns { zonaDaPalavra: Map(indice → zona), limiares: number[] }
 */
export function zonasDasPalavras(palavras) {
  const { tamanhos, limiares } = calcularZonas(palavras.length);
  const ordenadas = [...palavras].sort((a, b) => a.numero - b.numero || a.indice - b.indice);
  const zonaDaPalavra = new Map();
  let i = 0;
  tamanhos.forEach((tam, z) => { for (let k = 0; k < tam; k++) zonaDaPalavra.set(ordenadas[i++].indice, z); });
  return { zonaDaPalavra, limiares };
}
