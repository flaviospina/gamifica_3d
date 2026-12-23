// ============================================================
//  js/vista.js — Qual vista do jogo abrir: de cima (2D) ou 3D.
//  O jogo sempre abre primeiro na vista de cima, que é leve e não
//  depende do motor 3D. O aluno pode mudar para o 3D quando quiser;
//  a escolha vale enquanto a aba estiver aberta. O progresso é o
//  mesmo nas duas vistas.
// ============================================================
const CHAVE = 'cruz3d_vista';
const CHAVE_MOTIVO = 'cruz3d_motivo_sem3d';

function ler(chave) { try { return sessionStorage.getItem(chave); } catch { return null; } }
function gravar(chave, valor) { try { valor == null ? sessionStorage.removeItem(chave) : sessionStorage.setItem(chave, valor); } catch { /* modo privado */ } }

/** '2d' (padrão) ou '3d'. O endereço pode forçar com ?vista=3d ou ?vista=2d. */
export function vistaEscolhida() {
  const p = new URLSearchParams(location.search);
  const pedido = p.get('vista');
  if (pedido === '3d' || pedido === '2d') return pedido;
  if (p.has('semwebgl')) return '3d';        // diagnóstico: mapa em grade, sem ilha
  return ler(CHAVE) === '3d' ? '3d' : '2d';
}

/** Guarda a escolha e recarrega a página na outra vista. */
export function trocarVista(vista, motivo = '') {
  gravar(CHAVE, vista === '3d' ? '3d' : '2d');
  gravar(CHAVE_MOTIVO, motivo || null);
  const u = new URL(location.href);
  u.searchParams.delete('vista');
  u.searchParams.delete('semwebgl');
  if (u.toString() === location.href) location.reload(); else location.replace(u.toString());
}

/** Guarda a vista sem recarregar (usado quando o 3D nem chegou a ser baixado). */
export function lembrarVista(vista, motivo = '') { gravar(CHAVE, vista); gravar(CHAVE_MOTIVO, motivo || null); }

/** Se o 3D falhou e o jogo voltou para a vista de cima, devolve o motivo (uma única vez). */
export function motivoSem3d() { const m = ler(CHAVE_MOTIVO); gravar(CHAVE_MOTIVO, null); return m || ''; }
