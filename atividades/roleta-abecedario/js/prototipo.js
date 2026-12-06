// ============================================================
//  Roleta do Abecedário — página de protótipo (fase 2)
//  Junta roleta, botão, sons e SweetAlert2, com um "servidor"
//  simulado que sorteia a letra, e controles de calibração.
// ============================================================
import { BUTTON, SPIN, PHYSICS, AUDIO, LETTERS } from './config.js';
import { planSpin, letterAt, nearestPin, DELTA } from './fisica.js';
import { Wheel } from './roleta.js';
import { SpinButton } from './botao.js';
import { GameAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const Swal = window.Swal;
const DEFAULTS = JSON.parse(JSON.stringify({ BUTTON, SPIN, PHYSICS, AUDIO }));
const num = (v, d = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

const audio = new GameAudio();
const wheel = new Wheel($('roleta'), { audio });
const used = new Set();
window.__roleta = { wheel, audio, used, BUTTON, SPIN, PHYSICS };   // para testes automatizados

/** Alerta padrão do jogo (SweetAlert2 com a identidade visual). */
function alerta(opcoes) {
  return Swal.fire({ buttonsStyling: false, heightAuto: false, customClass: { popup: 'rl-alerta', confirmButton: 'botao dourado' }, ...opcoes });
}

/** "Servidor" simulado: sorteio justo entre as letras ainda não usadas. */
function sortearLetra() {
  const livres = LETTERS.map((_, i) => i).filter((i) => !used.has(i));
  const sorteio = new Uint32Array(1); crypto.getRandomValues(sorteio);
  return livres[sorteio[0] % livres.length];
}

function mostrarUsadas() {
  $('usadas').innerHTML = [...used].sort((a, b) => a - b).map((i) => `<span>${LETTERS[i]}</span>`).join('') || '<em style="font-size:13px;opacity:.7">nenhuma</em>';
  wheel.setUsed(used);
}

const botao = new SpinButton($('btnGirar'), {
  meter: $('medidor'), label: $('medidorTexto'), audio,
  canUseKeyboard: () => !Swal.isVisible(),
  onRelease: async (segundos) => {
    botao.setLocked(true);
    if (segundos < BUTTON.WEAK_BELOW) {
      // Giro fraco: anda poucas letras, não sorteia nada e não conta
      await wheel.spinWeak();
      audio.weak();
      $('resDetalhe').innerHTML = `Giro fraco (${num(segundos, 2)} s segurado): não valeu.`;
      await alerta({ icon: 'info', title: 'Gire com mais força!', text: 'Segure o botão por mais tempo e solte para a roleta girar mais rápido.', confirmButtonText: 'Tentar de novo' });
    } else {
      if (used.size >= LETTERS.length) used.clear();
      const sorteada = sortearLetra(), forca = botao.forceFor(segundos);
      const r = await wheel.spin(sorteada, forca);
      const certo = r.letter === sorteada;
      used.add(sorteada); mostrarUsadas();
      audio.bonus();
      $('resLetra').textContent = LETTERS[r.letter];
      $('resDetalhe').innerHTML = `Letra sorteada: <b>${LETTERS[sorteada]}</b> <span class="${certo ? 'ok' : 'falha'}">${certo ? '✓ confere' : '✗ diferente'}</span><br>` +
        `Força ${Math.round(forca * 100)} % · ${num(r.duration)} s · ${num(r.turns)} voltas · ${r.pins} pinos<br>` +
        `Haste a ${Math.round(r.restGap * 100)} % da letra do pino mais próximo${r.fallback ? '<br><span class="falha">usou a trajetória de reserva</span>' : ''}`;
    }
    botao.setLocked(false);
  },
});

// ── Sons de teste e mudo ─────────────────────────────────────
document.querySelectorAll('[data-som]').forEach((b) => b.addEventListener('click', () => audio[b.dataset.som]()));
$('chkMudo').checked = audio.muted;
$('chkMudo').addEventListener('change', (e) => audio.setMuted(e.target.checked));
$('btnLimpar').addEventListener('click', () => { used.clear(); mostrarUsadas(); });
$('chkReduzido').checked = wheel.reduced;
$('chkReduzido').addEventListener('change', (e) => { wheel.reduced = e.target.checked; });

// ── Teste automático: 200 giros planejados em sequência ──────
$('btnTeste').addEventListener('click', async () => {
  const saida = $('saidaTeste'); saida.hidden = false; $('btnTeste').disabled = true;
  let theta = wheel.theta, falhas = 0, reservas = 0, min = 9, max = 0, menorFolga = 1, maiorMs = 0;
  const usadasTeste = new Set();
  for (let i = 0; i < 200; i++) {
    if (usadasTeste.size >= 26) usadasTeste.clear();
    const livres = LETTERS.map((_, k) => k).filter((k) => !usadasTeste.has(k));
    const alvo = livres[Math.floor(Math.random() * livres.length)];
    const t0 = performance.now(), p = planSpin(theta, alvo, Math.random(), { reduced: wheel.reduced });
    maiorMs = Math.max(maiorMs, performance.now() - t0);
    const fim = p.theta0 + p.theta[p.theta.length - 1], folga = Math.abs(nearestPin(fim)) / DELTA;
    const ok = letterAt(fim) === alvo && folga >= PHYSICS.REST_MARGIN - 1e-6 && Math.abs(p.rod[p.rod.length - 1]) < 0.004 &&
      (wheel.reduced || (p.duration >= SPIN.MIN_SECONDS && p.duration <= SPIN.MAX_SECONDS && p.turns >= SPIN.MIN_TURNS));
    if (!ok) falhas++;
    if (p.fallback) reservas++;
    min = Math.min(min, p.duration); max = Math.max(max, p.duration); menorFolga = Math.min(menorFolga, folga);
    usadasTeste.add(alvo); theta = fim;
    if (i % 10 === 9) { saida.textContent = `Simulando… ${i + 1}/200`; await new Promise((r) => setTimeout(r, 0)); }
  }
  saida.textContent = `${falhas === 0 ? '✓ APROVADO' : '✗ REPROVADO'}: 200 giros, ${falhas} com problema.\n` +
    `Letra indicada = letra sorteada em ${200 - falhas} de 200.\nDuração: ${num(min)} a ${num(max)} s.\n` +
    `Menor distância da haste a um pino: ${Math.round(menorFolga * 100)} % da letra.\nTrajetória de reserva: ${reservas} vez(es).\nPlanejamento mais lento: ${Math.round(maiorMs)} ms.`;
  $('btnTeste').disabled = false;
});

// ── Calibração ───────────────────────────────────────────────
const AJUSTES = [
  [BUTTON, 'WEAK_BELOW', 'Giro fraco abaixo de (s)', 0.2, 1.0, 0.05, 2],
  [BUTTON, 'MAX_AT', 'Força máxima a partir de (s)', 1.0, 4.0, 0.1, 1],
  [SPIN, 'WEAKEST_SECONDS', 'Duração com força mínima (s)', 4.2, 6.0, 0.1, 1],
  [SPIN, 'STRONGEST_SECONDS', 'Duração com força máxima (s)', 6.0, 7.9, 0.1, 1],
  [PHYSICS, 'ROD_STIFFNESS', 'Freio de cada pino', 25, 80, 1, 0],
  [PHYSICS, 'FRICTION', 'Atrito do eixo', 0.4, 1.0, 0.02, 2],
  [PHYSICS, 'ROD_RETURN', 'Recuo final', 0.4, 0.65, 0.01, 2],
  [PHYSICS, 'ROD_FREQUENCY', 'Vibração da haste (Hz)', 8, 24, 1, 0],
  [PHYSICS, 'ROD_DAMPING', 'Amortecimento da haste', 0.05, 0.5, 0.01, 2],
  [AUDIO, 'TICK_VOLUME', 'Volume do "tec"', 0, 1, 0.05, 2],
];
function montarAjustes() {
  $('ajustes').innerHTML = '';
  AJUSTES.forEach(([obj, chave, rotulo, min, max, passo, casas], i) => {
    const div = document.createElement('div'); div.className = 'ajuste';
    div.innerHTML = `<label for="aj${i}">${rotulo}</label><output id="ajv${i}"></output><input id="aj${i}" type="range" min="${min}" max="${max}" step="${passo}">`;
    $('ajustes').appendChild(div);
    const inp = div.querySelector('input'), out = div.querySelector('output');
    const mostrar = () => { out.textContent = num(obj[chave], casas); };
    inp.value = obj[chave]; mostrar();
    inp.addEventListener('input', () => { obj[chave] = Number(inp.value); mostrar(); });
  });
}
$('btnPadrao').addEventListener('click', () => { for (const [nome, obj] of Object.entries({ BUTTON, SPIN, PHYSICS, AUDIO })) Object.assign(obj, DEFAULTS[nome]); montarAjustes(); $('saidaValores').hidden = true; });
$('btnValores').addEventListener('click', () => {
  const s = $('saidaValores'); s.hidden = false;
  s.textContent = 'Valores para js/config.js:\n' + AJUSTES.map(([obj, chave]) => `${obj === BUTTON ? 'BUTTON' : obj === SPIN ? 'SPIN' : obj === PHYSICS ? 'PHYSICS' : 'AUDIO'}.${chave} = ${obj[chave]}`).join('\n');
});

montarAjustes();
mostrarUsadas();
