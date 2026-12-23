// ============================================================
//  js/boot.js — Carregador do jogo. Fica fora do HTML para que
//  um bloqueio de segurança (CSP) ou falta de internet apareça
//  como mensagem amigável em vez de uma tela travada.
//
//  O jogo abre primeiro na vista de cima (2D), que não depende do
//  motor 3D. O 3D só é baixado quando o aluno escolhe mudar de vista.
//  Se o 3D não puder ser baixado, o jogo continua na vista de cima.
// ============================================================
import { vistaEscolhida, lembrarVista } from './vista.js';

const versao = new URL(import.meta.url).searchParams.get('v') || '';
const sufixo = versao ? '?v=' + versao : '';

function erro(msg) {
  const tela = document.getElementById('carregamento');
  const t = document.getElementById('carregamentoTexto');
  if (tela) tela.classList.add('erro');
  if (t) t.textContent = msg;
}
function texto(msg) { const t = document.getElementById('carregamentoTexto'); if (t) t.textContent = msg; }

// Aviso de segurança: se em 25 s nada aconteceu, provavelmente algo foi bloqueado.
const vigia = setTimeout(() => {
  const barra = document.getElementById('carregamentoBarra');
  if (barra && parseFloat(barra.style.width) < 30) {
    erro('O carregamento está demorando mais que o normal. Verifique a conexão com a internet ou recarregue a página.');
  }
}, 25000);

const abrirVistaDeCima = () => import('./d2/jogo2d.js' + sufixo);
const falhou = (err) => {
  clearTimeout(vigia);
  console.error(err);
  erro('Não foi possível iniciar o jogo. ' + String(err?.message || ''));
};

if (vistaEscolhida() === '3d') {
  texto('Baixando o motor 3D…');
  import('./main.js' + sufixo)
    .catch((err) => {
      // O 3D não pôde ser baixado (internet, bloqueio da rede da escola, CSP): segue na vista de cima.
      console.warn('[Ilha] O 3D não carregou, abrindo a vista de cima:', err?.message);
      const detalhe = String(err?.message || '');
      lembrarVista('2d', /three|importmap|resolve|specifier|fetch dynamically|network/i.test(detalhe)
        ? 'o motor 3D não pôde ser baixado de cdn.jsdelivr.net (internet ou bloqueio da rede)'
        : 'o 3D não iniciou (' + detalhe + ')');
      texto('O 3D não abriu. Preparando a vista de cima…');
      return abrirVistaDeCima();
    })
    .then(() => clearTimeout(vigia))
    .catch(falhou);
} else {
  abrirVistaDeCima().then(() => clearTimeout(vigia)).catch(falhou);
}
