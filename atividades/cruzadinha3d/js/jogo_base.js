// ============================================================
//  js/jogo_base.js — O que é igual nas duas vistas do jogo
//  (de cima em 2D e 3D): regras da cruzadinha, pontuação,
//  progresso salvo, tela de resultado, menu e avisos.
//  Não usa Three.js. Cada vista estende esta classe e cuida
//  só do desenho e dos controles.
// ============================================================
import { ArmazenamentoLocal, ArmazenamentoServidor } from './progresso.js';
import { calcularPontuacao, formatarTempo } from './pontuacao.js';
import { mensagem } from './mensagens.js';
import { prefs } from './util.js';
import { Audio } from './audio.js';
import { trocarVista } from './vista.js';

export const $ = (id) => document.getElementById(id);

/** Dados injetados pela página (index.php). Em demo vêm do data/*.js. */
export async function obterDados() {
  const el = $('dadosJogo');
  const dados = el ? JSON.parse(el.textContent) : {};
  if (!dados.cruzadinha) {
    const qual = new URLSearchParams(location.search).get('cruzadinha') === 'portugues' ? 'portugues' : 'ciencias';
    const mod = await import(`../data/exemplo_${qual}.js`);
    dados.cruzadinha = mod.default;
  }
  dados.jogador ||= { nome: 'Visitante' };
  dados.modo ||= 'demo';
  return dados;
}

export class JogoBase {
  constructor(dados) {
    this.dados = dados;
    this.cruzadinha = dados.cruzadinha;
    this.pausado = false;
    this.ultimo = performance.now();
    this.fps = { quadros: 0, tempo: 0, valor: 0 };
    this.totemAtivo = null;
    this.tempoJogo = 0;              // segundos jogando (pausa quando a aba some)
    this.reduzirMovimento = prefs.ler('reduzirMovimento', matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.xp = Number(this.cruzadinha.xp) || 100;
    this.desafio = this.cruzadinha.desafioTempo || { ativo: false, segundos: 0 };
    this.terminada = false;
    this.modo = '3d';                 // '3d' ou '2d' (para estatística)
    this.resultadoEnviado = false;
    this.audio = new Audio();
  }

  _respirar() { return new Promise(r => setTimeout(r, 30)); }

  /** Progresso parcial: servidor (aluno) ou navegador (demo/teste). */
  _criarArmazenamento() {
    if (this.dados.modo === 'aluno') {
      return new ArmazenamentoServidor({ api: this.dados.api, csrf: this.dados.csrf, atividadeId: this.cruzadinha.id, progressoInicial: this.dados.progresso });
    }
    return new ArmazenamentoLocal((this.dados.modo === 'teste' ? 'teste_' : '') + (this.cruzadinha.id || this.cruzadinha.titulo || 'demo').toString().replace(/\W+/g, '_'));
  }

  /** Ao fechar a aba (ou trocar de vista): salva e, se houver progresso, envia o resultado parcial. */
  _aoSair() {
    if (this._reiniciando) return;
    this.armazenamento.salvarAgora({ estado: this.estado.serializar(), tempoSeg: Math.round(this.tempoJogo), modo: this.modo });
    // Saiu no meio com progresso: envia resultado parcial (o servidor só grava se melhorar o melhor).
    // Na troca de vista não envia: o aluno continua jogando, só mudou o jeito de ver a ilha.
    if (this.dados.modo === 'aluno' && !this.terminada && !this.resultadoEnviado && !this._trocando && this.estado.resolvidas.size > 0) {
      this.armazenamento.enviarResultado(this._resumo(), { parcial: true, beacon: true });
    }
  }

  /** Troca entre a vista de cima (2D) e o 3D: salva o progresso e recarrega na outra vista. */
  async _mudarVista(vista) {
    if (this._trocando) return;
    this._trocando = true;
    this._aviso(vista === '3d' ? 'Abrindo a ilha em 3D…' : 'Abrindo a ilha vista de cima…', 8000);
    await this.armazenamento.salvarEEsperar({ estado: this.estado.serializar(), tempoSeg: Math.round(this.tempoJogo), modo: this.modo });
    trocarVista(vista);
  }

  // ── Mecânica ────────────────────────────────────────────────
  _responder(indice, letras) {
    const antesEstrelas = this.estado.estrelas;
    const r = this.estado.verificar(indice, letras);
    if (r.certa) {
      const ganhouEstrela = this.estado.estrelas > antesEstrelas;
      r.mensagem = ganhouEstrela ? mensagem('acertoEstrela') : mensagem('acerto');
      this.audio.acerto();
      if (ganhouEstrela) this.audio.estrela();
    } else this.audio.quase();
    this._salvarProgresso();
    return r;
  }

  _revelar(indice) {
    const r = this.estado.revelarLetra(indice);
    if (r) this.audio.dica();
    this._salvarProgresso();
    return r;
  }

  _mostrarResultado() {
    const pts = this._pontuacao();
    $('resNome').textContent = `Parabéns, ${this.dados.jogador.nome}!`;
    $('resPalavras').textContent = `${this.estado.resolvidas.size}/${this.estado.total}`;
    $('resEstrelas').textContent = `${this.estado.estrelas}`;
    $('resDicas').textContent = `${this.estado.totalDicas}`;
    $('resTempo').textContent = formatarTempo(this.tempoJogo);
    $('resBase').textContent = `${pts.base}`;
    $('resBonusEstrelas').textContent = `+${pts.estrelas}`;
    $('resBonusTempo').textContent = `+${pts.tempo}`;
    $('resBonusTempoLinha').hidden = !this.desafio.ativo;
    $('resTotal').textContent = `${pts.total}`;
    $('resDemo').hidden = this.dados.modo !== 'demo';
    const xp = $('resXp');
    xp.hidden = true;
    if (this.dados.modo === 'teste') { xp.hidden = false; xp.textContent = 'Modo de teste do professor: nada foi gravado.'; }
    if (this.dados.voltar) { $('btnVoltarGamifica').href = this.dados.voltar; $('btnVoltarGamifica').hidden = false; }
    $('resultado').hidden = false;
    $('btnContinuarExplorando').focus();
    this.resultadoEnviado = true;
    this.armazenamento.enviarResultado(this._resumo()).then((r) => {
      if (!r || this.dados.modo !== 'aluno') return;
      xp.hidden = false;
      if (r.encerrada) xp.textContent = 'Atividade fora do prazo: o resultado não foi gravado, mas você completou a ilha! 🏝️';
      else if (!r.gravado) xp.textContent = 'Resultado registrado.';
      else if (r.delta > 0) xp.textContent = `+${r.delta} XP novos creditados no Gamifica! 🚀`;
      else xp.textContent = `Seu melhor resultado (${r.melhor} XP) continua valendo. Nada se perde! 😉`;
    }).catch((e) => { xp.hidden = false; xp.textContent = 'Não foi possível enviar o resultado agora (' + e.message + '). Seu progresso está salvo; tente de novo pelo menu.'; });
  }

  _resumo() {
    return { ...this.estado.serializar(), tempoSeg: Math.round(this.tempoJogo), pontuacao: this._pontuacao(), modo: this.modo };
  }

  _pontuacao() {
    return calcularPontuacao({
      total: this.estado.total, resolvidas: this.estado.resolvidas.size, estrelas: this.estado.estrelas, xp: this.xp,
      desafioTempo: !!this.desafio.ativo, tempoSeg: this.tempoJogo, tempoAlvoSeg: Number(this.desafio.segundos) || 0,
    });
  }

  _salvarProgresso() {
    if (this._reiniciando) return;
    this.armazenamento.salvar({ estado: this.estado.serializar(), tempoSeg: Math.round(this.tempoJogo), modo: this.modo, salvoEm: Date.now() });
  }

  async _reiniciar() {
    // A partir daqui nada mais é salvo: sem isso, a saída da página regravava o progresso que acabou de ser apagado.
    this._reiniciando = true;
    await this.armazenamento.limpar();
    location.reload();
  }

  _falar(texto) {
    if (!('speechSynthesis' in window)) { this._aviso('Este navegador não tem leitura em voz alta.'); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR'; u.rate = 0.95;
    const voz = speechSynthesis.getVoices().find(v => v.lang?.toLowerCase().startsWith('pt-br')) || speechSynthesis.getVoices().find(v => v.lang?.toLowerCase().startsWith('pt'));
    if (voz) u.voice = voz;
    speechSynthesis.speak(u);
  }

  // ── HUD e menu (parte comum) ────────────────────────────────
  _hudComum(tema) {
    $('hudTitulo').textContent = this.cruzadinha.titulo || 'Ilha das Palavras';
    $('hudTema').textContent = `${tema.nome} · ${this.cruzadinha.disciplina || ''} ${this.cruzadinha.ano ? '· ' + this.cruzadinha.ano : ''}`;
    $('hudTempo').hidden = !this.desafio.ativo;
    this._atualizarHud();

    const textoGrande = prefs.ler('textoGrande', false);
    document.body.classList.toggle('texto-grande', textoGrande);
    $('chkTextoGrande').checked = textoGrande;
    $('chkTextoGrande').addEventListener('change', (ev) => { document.body.classList.toggle('texto-grande', ev.target.checked); prefs.gravar('textoGrande', ev.target.checked); });
    const refletirSom = () => { $('btnSom').textContent = this.audio.somLigado ? '🔊' : '🔇'; $('btnSom').setAttribute('aria-pressed', String(this.audio.somLigado)); $('chkSom').checked = this.audio.somLigado; };
    refletirSom();
    $('btnSom').addEventListener('click', () => { this.audio.ligarSom(!this.audio.somLigado); refletirSom(); this.audio.clique(); });
    $('chkSom').addEventListener('change', (ev) => { this.audio.ligarSom(ev.target.checked); refletirSom(); });
    $('chkMusica').checked = this.audio.musicaLigada;
    $('chkMusica').addEventListener('change', (ev) => this.audio.ligarMusica(ev.target.checked));
    $('btnComoJogar').addEventListener('click', () => { $('ajuda').hidden = false; $('btnFecharAjuda').focus(); });
    $('btnFecharAjuda').addEventListener('click', () => this._fecharAjuda());
    $('btnMenu').addEventListener('click', () => this._alternarMenu());
    $('btnFecharMenu').addEventListener('click', () => this._alternarMenu(false));
    $('btnReiniciar').addEventListener('click', () => { if (confirm('Começar esta cruzadinha do zero? Seu melhor resultado já salvo não muda.')) this._reiniciar(); });
    $('btnJogarDeNovo').addEventListener('click', () => this._reiniciar());
    if (this.dados.voltar) { const b = $('btnSair'); b.hidden = false; b.href = this.dados.voltar; b.addEventListener('click', () => { this._salvarProgresso(); }); }
    if (new URLSearchParams(location.search).has('debug')) $('hudFps').hidden = false;
  }

  _atualizarHud() {
    $('hudPalavras').textContent = `${this.estado.resolvidas.size}/${this.estado.total} palavras`;
    $('hudBarra').style.width = `${Math.round(100 * this.estado.resolvidas.size / Math.max(1, this.estado.total))}%`;
    $('hudEstrelas').textContent = `⭐ ${this.estado.estrelas}`;
    $('hudPontos').textContent = `${this._pontuacao().total} pts`;
  }

  _fecharAjuda() { $('ajuda').hidden = true; if ($('menu').hidden) { if (this.controles) this.controles.ativo = true; } else $('btnComoJogar').focus(); }

  _alternarMenu(forcar) {
    const menu = $('menu');
    const abrir = forcar ?? menu.hidden;
    menu.hidden = !abrir;
    if (this.controles) this.controles.ativo = !abrir && !this.painel.aberto && !this.mapa.aberto && !this.telaAvatar.aberta;
    if (abrir) { this.audio.clique(); $('btnFecharMenu').focus(); }
  }

  _aviso(texto, ms = 2600) {
    const el = $('aviso');
    el.textContent = texto;
    el.hidden = false;
    el.classList.remove('mostrar');
    void el.offsetWidth;
    el.classList.add('mostrar');
    clearTimeout(this._tAviso);
    this._tAviso = setTimeout(() => { el.hidden = true; }, ms);
  }
}
