// ============================================================
//  Roleta do Abecedário — o jogo completo (fase 4)
//  Liga as 4 áreas: painel da palavra, roleta com o botão GIRAR,
//  listas de ano e disciplina e lista de matérias.
//
//  Quem manda na partida é o servidor (api.php). Esta página só
//  mostra o que ele devolve; a resposta não fica guardada aqui.
// ============================================================
import { BUTTON, SPIN, PHYSICS, AUDIO, LETTERS } from './config.js';
import { Wheel } from './roleta.js';
import { SpinButton } from './botao.js';
import { GameAudio } from './audio.js';
import { Api, ApiError } from './api.js';
import { Panel } from './painel.js';
import { ListBox } from './listas.js';
import { confetti } from './confete.js';

const $ = (id) => document.getElementById(id);
const Swal = window.Swal;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DESKTOP = '(min-width: 1000px) and (min-height: 620px)';   // mesma regra do css/jogo.css
const SELECTION_KEY = 'roleta_selecao';

const data = JSON.parse($('rlDados').textContent);

// ── Calibração salva pelo professor (se houver) sobre os valores de config.js ──
(function applyCalibration(saved) {
  if (!saved || typeof saved !== 'object') return;
  const groups = { BUTTON, SPIN, PHYSICS, AUDIO };
  for (const [name, target] of Object.entries(groups)) {
    const source = saved[name];
    if (!source || typeof source !== 'object') continue;
    for (const key of Object.keys(target)) {
      if (typeof target[key] === 'number' && typeof source[key] === 'number' && Number.isFinite(source[key])) target[key] = source[key];
    }
  }
  const file = saved.AUDIO && saved.AUDIO.APPLAUSE_FILE;
  if (typeof file === 'string' && /^assets\/audio\/[\w.-]+\.(mp3|ogg|wav)$/.test(file)) AUDIO.APPLAUSE_FILE = file;
})(data.calibracao);

// ── Peças ────────────────────────────────────────────────────
const api = new Api(data.api, data.csrf);
const audio = new GameAudio();
const wheel = new Wheel($('roleta'), { audio });
const panel = new Panel($('painel'), $('painelLeitor'));
const catalog = data.catalogo;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Partida atual, como o servidor descreve (ou null). */
let game = data.partida || null;
let total = Number(data.total) || 0;
let busy = false;                       // uma ação de cada vez (giro, letra, troca de matéria)
const selection = { ano: null, disciplina: null, materia: null };

// ── Textos de incentivo ──────────────────────────────────────
const CHEERS = ['Quase!', 'Boa tentativa!', 'Continue assim!', 'Você está perto!', 'Valeu a tentativa!'];
const cheer = () => CHEERS[Math.floor(Math.random() * CHEERS.length)];
const times = (n) => (n === 1 ? '1 vez' : `${n} vezes`);
const points = (n) => (n === 1 ? '1 ponto' : `${n} pontos`);

/** Alerta padrão do jogo (SweetAlert2 com a identidade visual). */
function alerta(options) {
  return Swal.fire({
    buttonsStyling: false, heightAuto: false, reverseButtons: false,
    customClass: { popup: 'rl-alerta', confirmButton: 'botao dourado', denyButton: 'botao claro', cancelButton: 'botao claro' },
    ...options,
  });
}

/** Aviso curto ao lado do painel (não interrompe o jogo). */
function say(text, tone = 'info') {
  const el = $('aviso');
  el.dataset.tom = tone; el.textContent = text;
  el.classList.remove('novo'); void el.offsetWidth; el.classList.add('novo');
}

const isPlaying = () => !!game && game.etapa !== 'concluida';
const topicById = (id) => catalog.materias.find((m) => m.id === id) || null;

// ============================================================
//  Tela
// ============================================================

function showPoints() {
  $('ptsPalavra').textContent = String(game ? game.pontos : 0);
  const t = $('ptsTotal'); if (t) t.textContent = String(total);
}

/** Teclado A–Z na tela: também mostra as letras já usadas. */
function buildKeyboard() {
  const host = $('teclado');
  LETTERS.forEach((letter) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tecla'; b.dataset.letra = letter;
    const s = document.createElement('span'); s.className = 'tecla-letra'; s.textContent = letter;
    const m = document.createElement('span'); m.className = 'tecla-marca'; m.setAttribute('aria-hidden', 'true');
    b.append(s, m); host.appendChild(b);
  });
  host.addEventListener('click', (ev) => { const b = ev.target.closest('.tecla'); if (b) typeLetter(b.dataset.letra); });
}

function showKeyboard() {
  const used = game ? game.usadas : '', hits = game ? game.acertos : '', fromWheel = game ? game.da_roleta : '';
  const open = isPlaying() && game.etapa === 'aguardando_letra' && !busy;
  $('teclado').classList.toggle('ativo', open);
  document.querySelectorAll('#teclado .tecla').forEach((b) => {
    const letter = b.dataset.letra, isUsed = used.includes(letter), hit = hits.includes(letter), bonus = fromWheel.includes(letter);
    b.classList.toggle('usada', isUsed); b.classList.toggle('acerto', isUsed && hit); b.classList.toggle('erro', isUsed && !hit);
    b.classList.toggle('da-roleta', bonus);
    b.querySelector('.tecla-marca').textContent = isUsed ? (hit ? '✓' : '✕') : '';
    b.setAttribute('aria-disabled', String(isUsed || !open));
    let label = `Letra ${letter}`;
    if (isUsed) label += hit ? ': já usada, existe na palavra' : ': já usada, não existe na palavra';
    if (bonus) label += ' (veio da roleta)';
    b.setAttribute('aria-label', label);
  });
}

/** Libera ou trava o botão GIRAR e ajusta os textos da etapa. */
function showStage() {
  const canSpin = isPlaying() && game.etapa === 'aguardando_giro' && !busy;
  botao.setLocked(!canSpin);
  if (canSpin) botao.idle();
  else if (!busy) {                       // durante o giro fica o texto da força com que o botão foi solto
    botao.idle();
    $('medidorTexto').textContent = !isPlaying() ? 'Escolha uma matéria para liberar o botão' : 'Agora digite uma letra';
  }
  $('btnArriscar').disabled = !isPlaying() || busy;
  document.body.dataset.etapa = game ? game.etapa : 'sem_partida';
  document.body.classList.toggle('ocupado', busy);
  showKeyboard();
}

/** Redesenha tudo a partir da partida que o servidor devolveu. */
function showGame() {
  if (game) {
    panel.show(game.linhas);
    $('dica').textContent = game.dica;
    $('dica').classList.remove('vazia');
    wheel.setUsed([...game.usadas].map((l) => LETTERS.indexOf(l)));
    if (game.bonus) wheel.setLetter(LETTERS.indexOf(game.bonus));
    selection.ano = game.ano; selection.disciplina = game.disciplina_id; selection.materia = game.materia_id;
  } else {
    panel.clear();
    $('dica').textContent = 'A dica aparece aqui quando você escolher a matéria.';
    $('dica').classList.add('vazia');
    wheel.setUsed([]);
    selection.materia = null;
  }
  $('btnOuvir').hidden = !game || !('speechSynthesis' in window);
  showPoints(); showLists(); showStage();
}

function defaultMessage() {
  if (!game) {
    if (!selection.ano) say('Para começar, escolha o ano, a disciplina e a matéria.');
    else if (!selection.disciplina) say('Agora escolha a disciplina.');
    else say('Agora escolha a matéria.');
  } else if (game.etapa === 'aguardando_giro') say('Segure o botão GIRAR e solte para girar a roleta.');
  else if (game.etapa === 'aguardando_letra') say(`A roleta deu a letra ${game.bonus}. Agora é com você: digite uma letra!`, 'vez');
}

// ============================================================
//  Listas em cascata: ano > disciplina > matéria
// ============================================================

const listAno = new ListBox($('listaAno'), { onChoose: (id) => chooseYear(id) });
const listDisc = new ListBox($('listaDisc'), { onChoose: (id) => chooseSubject(id), empty: 'Escolha o ano primeiro.' });
const listMat = new ListBox($('listaMat'), { onChoose: (id) => chooseTopic(id), empty: 'Escolha a disciplina primeiro.' });

function showLists() {
  const years = Object.keys(catalog.anos).map(Number).filter((y) => catalog.anos[String(y)].length > 0).sort((a, b) => a - b);
  listAno.setItems(years.map((y) => ({ id: y, label: `${y}º ano` })), selection.ano, 'Ainda não há conteúdo cadastrado.');

  const ids = selection.ano ? (catalog.anos[String(selection.ano)] || []) : [];
  const subjects = ids.map((id) => catalog.disciplinas.find((d) => d.id === id)).filter(Boolean);
  listDisc.setItems(subjects.map((d) => ({ id: d.id, label: d.nome, icon: d.icone })), selection.disciplina, 'Escolha o ano primeiro.');

  const topics = (selection.ano && selection.disciplina)
    ? catalog.materias.filter((m) => m.ano === selection.ano && m.d === selection.disciplina) : [];
  listMat.setItems(topics.map((m) => {
    const done = m.total > 0 && m.feitas >= m.total;
    return {
      id: m.id, label: m.nome, done,
      note: data.professor ? `${m.total} palavras` : (done ? `★ ${m.feitas} de ${m.total}` : `${m.feitas} de ${m.total}`),
      noteLabel: data.professor ? `${m.total} palavras` : `${m.feitas} de ${m.total} palavras descobertas${done ? ': matéria completa' : ''}`,
    };
  }), selection.materia, selection.disciplina ? 'Ainda não há matérias com palavras aqui.' : 'Escolha a disciplina primeiro.');

  try { localStorage.setItem(SELECTION_KEY, JSON.stringify({ ano: selection.ano, disciplina: selection.disciplina })); } catch { /* modo privado */ }
}

/** Trocar a seleção no meio de uma palavra pede confirmação. */
async function confirmLeave() {
  if (!isPlaying() || game.usadas.length === 0) return true;
  const r = await alerta({
    icon: 'question', title: 'Trocar de palavra?',
    text: 'Você está no meio de uma palavra. Se trocar agora, ela fica guardada para outra vez e você começa uma nova.',
    showCancelButton: true, confirmButtonText: 'Trocar', cancelButtonText: 'Continuar nesta palavra', focusCancel: true,
  });
  return r.isConfirmed;
}

/** Deixa a palavra atual (se houver) antes de mudar de ano ou disciplina. */
async function leaveGame() {
  if (!isPlaying()) { game = null; return; }
  await api.post('abandonar');
  game = null;
}

function chooseYear(year) {
  return run(async () => {
    if (year === selection.ano) return;
    if (!(await confirmLeave())) return;
    await leaveGame();
    selection.ano = year; selection.disciplina = null; selection.materia = null;
    showGame(); defaultMessage();
  });
}

function chooseSubject(id) {
  return run(async () => {
    if (id === selection.disciplina) return;
    if (!(await confirmLeave())) return;
    await leaveGame();
    selection.disciplina = id; selection.materia = null;
    showGame(); defaultMessage();
  });
}

function chooseTopic(id) {
  return run(async () => {
    if (isPlaying() && game.materia_id === id) return;          // já está nesta matéria
    if (!(await confirmLeave())) return;
    await startWord(id, false);
  });
}

/**
 * Pede ao servidor uma palavra da matéria (ele sorteia entre as que o aluno ainda não descobriu).
 * @param {number} topicId
 * @param {boolean} replay  jogar de novo uma matéria já completa
 */
async function startWord(topicId, replay) {
  const r = await api.post('iniciar', { materia_id: topicId, trocar: 1, repetir: replay ? 1 : 0 });
  if (r.partida) {
    game = r.partida;
    showGame();
    say('Palavra nova no painel! Segure o botão GIRAR e solte para girar a roleta.', 'vez');
    if (!matchMedia(DESKTOP).matches) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    return;
  }
  game = null;
  const topic = topicById(topicId);
  if (r.progresso && topic) { topic.total = r.progresso.total; topic.feitas = r.progresso.feitas; }
  selection.materia = null;
  showGame();
  if (r.vazia) {
    await alerta({ icon: 'info', title: 'Sem palavras por aqui', text: 'Esta matéria ainda não tem palavras. Escolha outra.', confirmButtonText: 'Escolher outra' });
    defaultMessage(); return;
  }
  // Todas as palavras desta matéria já foram descobertas
  const again = await alerta({
    icon: 'success', title: 'Matéria completa!',
    text: `Parabéns! Você já descobriu todas as palavras de "${topic ? topic.nome : 'esta matéria'}". Quer jogar de novo?`,
    showCancelButton: true, confirmButtonText: 'Jogar de novo', cancelButtonText: 'Escolher outra matéria',
  });
  if (again.isConfirmed) await startWord(topicId, true);
  else defaultMessage();
}

// ============================================================
//  Rodada
// ============================================================

/** Executa uma ação por vez e trata os erros em um só lugar. */
async function run(action) {
  if (busy) return;
  busy = true; showStage();
  try { await action(); }
  catch (e) { await handleError(e); }
  finally { busy = false; showStage(); }
}

async function handleError(e) {
  if (!(e instanceof ApiError)) { console.error(e); await alerta({ icon: 'info', title: 'Algo não funcionou', text: 'Recarregue a página e tente de novo.', confirmButtonText: 'Entendi' }); return; }
  if (e.status === 401) {
    await alerta({ icon: 'info', title: 'Sua sessão terminou', text: 'Entre de novo no Gamifica para continuar. Seu progresso está guardado.', confirmButtonText: 'Entrar de novo', allowOutsideClick: false });
    if (data.voltar) window.location.href = data.voltar; else window.location.reload();
    return;
  }
  if (e.status === 409 && 'partida' in e.data) {              // a tela estava atrasada: acerta pelo servidor
    game = e.data.partida; showGame(); say(e.message); return;
  }
  if (e.status === 0) {
    await alerta({ icon: 'info', title: 'Sem conexão', text: 'Não consegui falar com o servidor. Confira a internet e tente de novo. Nada foi perdido.', confirmButtonText: 'Tentar de novo' });
    try { const s = await api.get('estado'); game = s.partida; total = s.total; showGame(); defaultMessage(); } catch { /* continua sem conexão */ }
    return;
  }
  await alerta({ icon: 'info', title: 'Ops', text: e.message, confirmButtonText: 'Entendi' });
}

/** Soltou o botão GIRAR: giro fraco (não vale) ou giro válido. */
function onRelease(seconds) {
  return run(async () => {
    if (!isPlaying() || game.etapa !== 'aguardando_giro') return;
    if (seconds < BUTTON.WEAK_BELOW) {
      // Giro fraco: a roleta anda poucas letras; nada é sorteado nem registrado
      await wheel.spinWeak();
      audio.weak();
      await alerta({ icon: 'info', title: 'Gire com mais força!', text: 'Segure o botão por mais tempo e solte para a roleta girar mais rápido.', confirmButtonText: 'Tentar de novo' });
      return;
    }
    const force = botao.forceFor(seconds);
    say('Girando…');
    const r = await api.post('girar');                          // o servidor sorteia a letra
    const stop = await wheel.spin(r.indice, force);             // a animação termina nela
    if (stop.letter !== r.indice) wheel.setLetter(r.indice);    // garantia: vale sempre a letra do servidor
    game = r.partida;
    wheel.setUsed([...game.usadas].map((l) => LETTERS.indexOf(l)));
    showKeyboard();
    const n = r.reveladas.length;
    if (n > 0) {
      audio.bonus();
      say(`A roleta deu a letra ${r.letra}, que aparece ${times(n)}: +${points(n * data.pontos.roleta)}!`, 'acerto');
      await panel.reveal(r.reveladas, { audio });
    }
    showPoints();
    if (r.vitoria) { await victory(r.vitoria); return; }
    say(n > 0
      ? `A letra ${r.letra} da roleta valeu +${points(n * data.pontos.roleta)}. Agora é com você: digite uma letra!`
      : `A roleta deu a letra ${r.letra}, que não está nesta palavra. Agora é com você: digite uma letra!`, 'vez');
  });
}

/** Letra digitada (teclado físico ou teclado da tela). */
function typeLetter(letter) {
  if (busy || !isPlaying()) return;
  if (game.etapa !== 'aguardando_letra') { say('Primeiro gire a roleta: segure o botão GIRAR e solte.', 'atencao'); return; }
  if (game.usadas.includes(letter)) { say(`A letra ${letter} já foi usada. Escolha outra.`, 'atencao'); return; }
  return run(async () => {
    const r = await api.post('letra', { letra: letter });
    game = r.partida;
    wheel.setUsed([...game.usadas].map((l) => LETTERS.indexOf(l)));
    if (r.repetida) { say(`A letra ${r.letra} já foi usada. Escolha outra.`, 'atencao'); return; }
    showKeyboard();
    if (r.existe) {
      const n = r.reveladas.length;
      audio.hit();
      say(`Isso! A letra ${r.letra} aparece ${times(n)}: +${points(n * data.pontos.digitada)}!`, 'acerto');
      await panel.reveal(r.reveladas, { audio });
      showPoints();
      if (r.vitoria) { await victory(r.vitoria); return; }
      say(`Boa! +${points(n * data.pontos.digitada)} com a letra ${r.letra}. Gire de novo!`, 'acerto');
    } else {
      audio.miss(); panel.shake();
      say(`${cheer()} A letra ${r.letra} não está nesta palavra. Gire de novo!`, 'atencao');
    }
  });
}

/** Arriscar a palavra inteira: errar não custa nada. */
function guessWord() {
  return run(async () => {
    if (!isPlaying()) return;
    const answer = await alerta({
      title: 'Arriscar a palavra', text: 'Se não for, tudo bem: você continua jogando e não perde nada.',
      input: 'text', inputPlaceholder: 'Escreva aqui',
      inputAttributes: { maxlength: '60', autocapitalize: 'characters', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Sua resposta' },
      showCancelButton: true, confirmButtonText: 'Arriscar', cancelButtonText: 'Voltar',
      inputValidator: (value) => (value && value.trim() ? undefined : 'Escreva a palavra.'),
    });
    if (!answer.isConfirmed) return;
    const r = await api.post('arriscar', { palpite: answer.value });
    game = r.partida;
    if (!r.certa) {
      audio.miss(); panel.shake();
      say(`${cheer()} Ainda não é essa palavra. Continue descobrindo as letras.`, 'atencao');
      return;
    }
    audio.hit();
    say('É isso mesmo!', 'acerto');
    await panel.reveal(r.reveladas, { audio, fast: true });
    showPoints();
    await victory(r.vitoria);
  });
}

/** Palavra completa: som de vitória com palmas, painel piscando, confete e pontos. */
async function victory(v) {
  const topicId = game.materia_id, word = game.resposta || '';
  total = Number(v.total) || total;
  const topic = topicById(topicId);
  if (topic && v.progresso) { topic.total = v.progresso.total; topic.feitas = v.progresso.feitas; }
  showPoints(); showLists(); showKeyboard();
  audio.win(); panel.celebrate(true); confetti($('confete'));
  say(`Parabéns! A palavra é ${word}.`, 'vitoria');
  await wait(reduced ? 400 : 1700);

  const box = document.createElement('div'); box.className = 'vitoria-caixa';
  const w = document.createElement('p'); w.className = 'vitoria-palavra'; w.textContent = word; box.appendChild(w);
  const p = document.createElement('p'); p.className = 'vitoria-pontos'; p.textContent = `Você fez ${points(v.pontos)} nesta palavra.`; box.appendChild(p);
  const extra = document.createElement('p'); extra.className = 'vitoria-extra';
  if (!v.gravado) extra.textContent = 'Modo do professor: os pontos não são gravados.';
  else if (v.primeira) extra.textContent = `Palavra nova na sua coleção! Total: ${points(v.total)}.`;
  else if (v.recorde) extra.textContent = `Novo recorde nesta palavra! Total: ${points(v.total)}.`;
  else extra.textContent = `Sua melhor pontuação nesta palavra continua valendo: ${points(v.melhor)}.`;
  box.appendChild(extra);
  if (v.progresso && v.gravado) {
    const g = document.createElement('p'); g.className = 'vitoria-extra';
    g.textContent = `Matéria: ${v.progresso.feitas} de ${v.progresso.total} palavras descobertas.`; box.appendChild(g);
  }
  const r = await alerta({
    icon: 'success', title: 'Parabéns!', html: box, allowOutsideClick: false, allowEscapeKey: false,
    showDenyButton: true, confirmButtonText: 'Próxima palavra', denyButtonText: 'Trocar matéria',
  });
  panel.celebrate(false);
  game = null;
  if (r.isConfirmed) { await startWord(topicId, false); return; }
  selection.materia = null;
  showGame();
  say('Escolha outra matéria na lista.');
  listMat.focus();
}

// ============================================================
//  Botão GIRAR, teclado físico, som e dica falada
// ============================================================

const botao = new SpinButton($('btnGirar'), {
  meter: $('medidor'), label: $('medidorTexto'), audio,
  canUseKeyboard: () => !Swal.isVisible(),
  onRelease,
});

/** Letra de A a Z a partir da tecla (Á, Â, Ã e À valem A; Ç vale C). */
function baseLetter(key) {
  if (typeof key !== 'string' || key.length !== 1) return null;
  const l = key.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  return /^[A-Z]$/.test(l) ? l : null;
}

window.addEventListener('keydown', (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
  if (Swal.isVisible()) return;                                 // alerta aberto: o teclado é dele
  const t = ev.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
  const letter = baseLetter(ev.key);
  if (!letter) return;
  ev.preventDefault();
  typeLetter(letter);
});

$('btnArriscar').addEventListener('click', () => guessWord());

function showMute() {
  const b = $('btnSom');
  b.setAttribute('aria-pressed', String(audio.muted));
  b.textContent = audio.muted ? '🔇 Som desligado' : '🔊 Som ligado';
}
$('btnSom').addEventListener('click', () => { audio.setMuted(!audio.muted); showMute(); });

/** Lê a dica em voz alta (ajuda quem está começando a ler). */
$('btnOuvir').addEventListener('click', () => {
  const synth = window.speechSynthesis;
  if (!synth || !game) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(game.dica);
  u.lang = 'pt-BR'; u.rate = 0.92;
  const voices = synth.getVoices();
  const voice = voices.find((x) => /^pt[-_]BR/i.test(x.lang)) || voices.find((x) => /^pt/i.test(x.lang));
  if (voice) u.voice = voice;
  synth.speak(u);
});

// ── Tamanho da roleta: o maior quadrado que cabe na área 1 ───
const slot = $('roletaVaga');
function fitWheel() {
  const host = $('roleta');
  if (!matchMedia(DESKTOP).matches) { host.style.width = ''; return; }   // no celular quem define é o CSS
  const size = Math.floor(Math.min(slot.clientWidth, slot.clientHeight));
  if (size > 0) host.style.width = `${size}px`;
}
if ('ResizeObserver' in window) new ResizeObserver(fitWheel).observe(slot);
window.addEventListener('resize', fitWheel);

// ============================================================
//  Início: retoma a partida em andamento, sem novo sorteio
// ============================================================

buildKeyboard();
if (!game) {
  try {
    const saved = JSON.parse(localStorage.getItem(SELECTION_KEY) || 'null');
    if (saved && catalog.anos[String(saved.ano)] && catalog.anos[String(saved.ano)].length) {
      selection.ano = Number(saved.ano);
      if (catalog.anos[String(saved.ano)].includes(saved.disciplina)) selection.disciplina = Number(saved.disciplina);
    }
  } catch { /* sem seleção guardada */ }
}
showMute();
showGame();
defaultMessage();
fitWheel();

window.__roletaJogo = { wheel, audio, panel, botao, get game() { return game; }, get busy() { return busy; } };   // para testes automatizados
