// ============================================================
//  js/d2/jogo2d.js — Ilha das Palavras na vista de cima (2D)
//  É a vista que abre primeiro. Tem tudo o que o 3D tem (totens,
//  painel de respostas, zonas, festa final, progresso, pontuação),
//  mas é desenhada em 2D e não baixa o motor 3D.
//  As regras e a pontuação vêm de js/jogo_base.js, iguais às do 3D.
// ============================================================
import { CONFIG } from '../config.js';
import { carregamento } from '../carregamento.js';
import { montarLayout, EstadoCruzadinha } from '../cruzadinha.js';
import { Controles } from '../controles.js';
import { PainelDica } from '../painel.js';
import { Mapa2D } from '../mapa2d.js';
import { TelaAvatar } from '../avatar.js';
import { formatarTempo } from '../pontuacao.js';
import { mensagem } from '../mensagens.js';
import { prefs, ehToque } from '../util.js';
import { obterPaleta } from '../temas/paletas.js';
import { JogoBase, obterDados, $ } from '../jogo_base.js';
import { motivoSem3d } from '../vista.js';
import { Cena2D, QUALIDADE_2D } from './cena2d.js';

const parametros = new URLSearchParams(location.search);

/** Qualidade inicial da vista de cima: a escolha salva, o endereço ou uma estimativa pelo aparelho. */
function nivelInicial() {
  const salvo = prefs.ler('qualidade2d', null);
  if (QUALIDADE_2D[salvo]) return salvo;
  const pedido = parametros.get('qualidade');
  if (QUALIDADE_2D[pedido]) return pedido;
  const nucleos = navigator.hardwareConcurrency || 2, memoria = navigator.deviceMemory || 4;
  if (nucleos <= 2 || memoria <= 2) return 'baixa';
  return ehToque() || nucleos < 6 ? 'media' : 'alta';
}

class JogoDeCima extends JogoBase {
  constructor(dados) {
    super(dados);
    this.modo = '2d';
    this.destino = null;              // caminho que o explorador segue sozinho (toque no chão ou em um totem)
    this._lentos = 0;
  }

  async iniciar() {
    carregamento.progresso(45, 'Preparando a ilha…');
    const canvas = $('cena');
    canvas.setAttribute('aria-label', 'Ilha da cruzadinha vista de cima');
    document.body.classList.add('vista-2d');

    const tema = obterPaleta(this.cruzadinha.tema || this.cruzadinha.disciplina);
    this.tema = tema;
    this.layout = montarLayout(this.cruzadinha);
    this.estado = new EstadoCruzadinha(this.layout);
    await this._respirar();

    carregamento.progresso(65, 'Desenhando a ilha…');
    // As placas das letras são pintadas uma única vez: espera a fonte chegar (ou segue com a padrão)
    try { await Promise.race([document.fonts.load('800 40px Inter'), new Promise(r => setTimeout(r, 1500))]); } catch { /* fonte padrão */ }
    const avatarSalvo = this.dados.avatar || TelaAvatar.carregarSalvo() || {};
    this.cena = new Cena2D(canvas, {
      layout: this.layout, estado: this.estado, paleta: tema, semente: this.cruzadinha.titulo || 'ilha',
      nivel: nivelInicial(), audio: this.audio, visual: avatarSalvo, reduzirMovimento: this.reduzirMovimento,
    });
    const cena = this.cena, ex = cena.explorador;
    await this._respirar();

    carregamento.progresso(82, 'Chamando o explorador…');
    ex.on('passo', () => this.audio.passo());
    ex.on('agua', () => { this.destino = null; this._aviso(mensagem('agua')); this.audio.agua(); });
    let kEncaixe = 0;
    cena.on('pousou', ({ x, z }) => { cena.explodir(x, z, { quantidade: 12, forca: 2.2, cores: ['#E0A537', '#FBF7EF', tema.cores.copa] }); this.audio.encaixe(kEncaixe++); });
    cena.on('zonaAberta', ({ totens }) => {
      this._aviso(mensagem('zonaAberta') + ' (' + totens.map(t => t.numero).join(', ') + ')', 3800);
      this.audio.zona();
      for (const t of totens) cena.explodir(t.x, t.z, { quantidade: 24, forca: 3, cores: ['#E0A537', '#FBF7EF'], altura: 1.2 });
    });

    // Controles: teclado, joystick e toque no chão (na vista de cima não há pulo nem giro de câmera)
    this.controles = new Controles(canvas, { joystick: $('joystick'), joystickPino: $('joystickPino'), btnPular: null, btnInteragir: $('btnInteragir') });
    this.controles.on('zoom', (d) => cena.darZoom(d));
    this.controles.on('menu', () => {
      if (this.painel.aberto) this.painel.fechar();
      else if (this.mapa.aberto) this.mapa.fechar();
      else if (!$('ajuda').hidden) this._fecharAjuda();
      else if (this.telaAvatar.aberta) this.telaAvatar.confirmar();
      else this._alternarMenu();
    });
    this.controles.on('interagir', () => { if (this._livre()) this._interagir(); });
    window.addEventListener('keydown', (ev) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target?.tagName || '')) return;
      if (ev.code === 'KeyM' && !this.painel.aberto && !this.telaAvatar.aberta && !cena.festaAtiva) { ev.preventDefault(); this.mapa.aberto ? this.mapa.fechar() : this._abrirMapa(); }
      if (ev.key === '+' || ev.key === '=') cena.darZoom(-1);
      if (ev.key === '-' || ev.key === '_') cena.darZoom(1);
    });
    this._toqueNoChao(canvas);

    // Painel da dica (o mesmo do 3D)
    this.painel = new PainelDica({
      raiz: $('painelDica'), numero: $('dicaNumero'), texto: $('dicaTexto'), casinhas: $('casinhas'), entrada: $('entradaResposta'),
      mensagem: $('dicaMensagem'), btnResponder: $('btnResponder'), btnDica: $('btnRevelar'), btnFechar: $('btnFecharDica'), btnOuvir: $('btnOuvir'),
    }, this.estado, {
      aoResponder: (i, letras) => this._responder(i, letras),
      aoDica: (i) => this._revelar(i),
      aoFechar: () => { this.audio.fecharPainel(); if (this.mapa.aberto) { this.mapa.atualizar(); $('btnFecharMapa').focus(); } else { this.controles.ativo = true; canvas.focus({ preventScroll: true }); } },
      aoOuvir: (txt) => this._falar(txt),
    });
    $('entradaResposta').addEventListener('input', () => this.audio.tecla());

    // Mapa em grade (cruzadinha tradicional): mesma lógica e pontuação
    this.mapa = new Mapa2D({
      raiz: $('mapa2d'), grade: $('grade2d'), pistasH: $('pistasH'), pistasV: $('pistasV'), btnFechar: $('btnFecharMapa'), status: $('mapaStatus'),
    }, this.estado, this.layout, {
      aoAbrirPalavra: (i) => { this.audio.abrirPainel(); this.painel.abrir(i); },
      faltam: (i) => { const t = cena.totens.find(tt => tt.palavra === i); return t ? cena.faltam(t) : 0; },
      aoFechar: () => { this.controles.ativo = true; canvas.focus({ preventScroll: true }); },
    });

    // Personalização do explorador
    this.telaAvatar = new TelaAvatar({ raiz: $('telaAvatar'), opcoes: $('avatarOpcoes'), btnComecar: $('btnAvatarComecar'), btnAleatorio: $('btnAvatarAleatorio') }, avatarSalvo, {
      aoMudar: (v) => { ex.aplicarVisual(v); this.audio.clique(); },
      aoConfirmar: (v) => { ex.aplicarVisual(v); cena.enquadrar(null); document.body.classList.remove('avatar-aberto'); this.controles.ativo = true; this.armazenamento.salvarAvatar?.(v); canvas.focus({ preventScroll: true }); },
    });

    // Regras da cruzadinha → ilha
    this.estado.on('palavraResolvida', ({ indice, origem, novas }) => this._aoResolver(indice, origem, novas));
    this.estado.on('letraRevelada', ({ l, c, letra }) => { cena.mostrarLetra(l, c, letra, { atraso: 0 }); this._salvarProgresso(); });
    this.estado.on('concluida', () => setTimeout(() => this._concluir(), 1400));
    this.estado.on('palavraResolvida', () => { if (this.mapa.aberto) this.mapa.atualizar(); });
    this.estado.on('letraRevelada', () => { if (this.mapa.aberto) this.mapa.atualizar(); });

    // Progresso parcial: servidor (aluno) ou navegador (demo/teste). É o mesmo do 3D.
    this.armazenamento = this._criarArmazenamento();
    this._restaurarProgresso();
    window.addEventListener('pagehide', () => this._aoSair());
    if (this.dados.encerrada) setTimeout(() => this._aviso('Esta atividade está fora do prazo: você pode jogar, mas o resultado não será gravado.', 6000), 1500);

    this._hud(tema);
    window.addEventListener('resize', () => cena.redimensionar());
    document.addEventListener('visibilitychange', () => { this.pausado = document.hidden; this.ultimo = performance.now(); if (document.hidden) this._salvarProgresso(); });

    carregamento.concluir();
    this._tInicio = performance.now();
    requestAnimationFrame(() => this._quadro());

    const motivo = motivoSem3d();
    if (motivo) {
      $('btnDiag3d').hidden = false;
      setTimeout(() => this._aviso('O 3D não abriu neste aparelho, então você continua na vista de cima, com a mesma pontuação. Veja o motivo em Menu › Por que estou sem 3D?', 9000), 800);
    }
    if (!prefs.ler('avatarConfirmado', false) && !this.estado.concluida) this._abrirAvatar();
  }

  /** O aluno pode andar e interagir agora? (nenhum painel aberto, sem festa) */
  _livre() {
    return $('menu').hidden && !this.painel.aberto && !this.cena.festaAtiva && !this.mapa.aberto && !this.telaAvatar.aberta && $('ajuda').hidden;
  }

  _abrirAvatar() {
    const cena = this.cena, ex = cena.explorador;
    this.controles.ativo = false;
    this.destino = null;
    ex.angulo = Math.PI / 2;          // de frente para quem joga
    // No computador o explorador fica à esquerda (painel à direita); no celular fica em cima (painel embaixo)
    const estreito = matchMedia('(max-width: 640px)').matches;
    cena.enquadrar(estreito ? { x: ex.x, z: ex.z, zoom: 2.6, dy: -0.24 } : { x: ex.x, z: ex.z, zoom: 3.2, dx: -0.17 });
    document.body.classList.add('avatar-aberto');
    this.telaAvatar.abrir();
  }

  _abrirMapa() {
    if (this.cena.festaAtiva) return;
    this.controles.ativo = false;
    this.destino = null;
    this.mapa.abrir();
  }

  // ── Toque ou clique: ir até o lugar ou até o totem ──────────
  _toqueNoChao(canvas) {
    let inicio = null;
    canvas.addEventListener('pointerdown', (ev) => { inicio = { x: ev.clientX, y: ev.clientY, t: performance.now(), id: ev.pointerId }; });
    canvas.addEventListener('pointerup', (ev) => {
      if (!inicio || inicio.id !== ev.pointerId) return;
      const curto = Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) < 12 && performance.now() - inicio.t < 600;
      inicio = null;
      if (!curto || !this._livre() || !this.controles.ativo) return;
      const cena = this.cena;
      const p = cena.telaParaMundo(ev.clientX, ev.clientY);
      // Tocou em um totem? (a placa aparece um pouco deslocada quando ele está no alto do pilar)
      const totem = cena.totens.find((t) => {
        const [px, pz] = cena._deslocar(t.x, t.z, t.pilar * 2.3 + 1.1);
        return Math.hypot(t.x - p.x, t.z - p.z) < 0.85 || Math.hypot(px - p.x, pz - p.z) < 0.7;
      });
      this._irPara(totem ? { x: totem.x, z: totem.z } : p, totem || null);
    });
  }

  /** Traça o caminho (desviando dos obstáculos) e põe o explorador a caminho. */
  _irPara(ponto, totem = null) {
    const cena = this.cena, ex = cena.explorador;
    if (totem && Math.hypot(totem.x - ex.x, totem.z - ex.z) < 1.5) { this.destino = null; this._interagir(totem); return; }
    const pontos = this._tracar(ponto, totem);
    if (!pontos) { this._aviso('Não achei um caminho até lá. Tente andar um pouco mais perto. 🧭', 2600); return; }
    this.destino = { pontos, k: 0, totem, ponto, parado: 0, ultima: Infinity, refeito: false };
    const fim = pontos[pontos.length - 1];
    cena.anel(fim.x, fim.z, { raio: 0.45, dur: 0.5, cor: '#FBF7EF', larg: 0.06 });
  }

  /** Caminho até o ponto; para um totem, basta chegar perto dele (o pilar ocupa mais espaço que o totem solto). */
  _tracar(ponto, totem) {
    if (!totem) return this.cena.caminho(ponto, 0.3);
    return this.cena.caminho(ponto, totem.bloqueado ? 1.6 : 1.2) || this.cena.caminho(ponto, CONFIG.interacao.raio - 0.1);
  }

  /** Direção do movimento neste quadro: teclado/joystick ou o caminho traçado. */
  _eixo(dt) {
    const e = this.controles.eixo;
    if (Math.hypot(e.x, e.y) > 0.05) { this.destino = null; return { x: e.x, z: -e.y }; }
    const d = this.destino;
    if (!d) return { x: 0, z: 0 };
    const ex = this.cena.explorador;
    let alvo = d.pontos[d.k];
    let dist = Math.hypot(alvo.x - ex.x, alvo.z - ex.z);
    const ultimo = d.k === d.pontos.length - 1;
    if (dist < (ultimo ? 0.16 : 0.3)) {
      if (ultimo) { this.destino = null; if (d.totem) this._interagir(d.totem); return { x: 0, z: 0 }; }
      d.k++; d.ultima = Infinity; d.parado = 0;
      alvo = d.pontos[d.k]; dist = Math.hypot(alvo.x - ex.x, alvo.z - ex.z);
    }
    // Sem avançar por um tempo (algo no caminho): tenta um novo caminho uma vez; depois para
    d.parado = dist > d.ultima - 0.4 * dt ? d.parado + dt : 0;
    d.ultima = dist;
    if (d.parado > 0.6) {
      if (d.refeito) { this.destino = null; return { x: 0, z: 0 }; }
      const pontos = this._tracar(d.ponto, d.totem);
      if (!pontos) { this.destino = null; return { x: 0, z: 0 }; }
      Object.assign(d, { pontos, k: 0, parado: 0, ultima: Infinity, refeito: true });
      return { x: 0, z: 0 };
    }
    const forca = ultimo ? Math.min(1, dist / 0.6 + 0.35) : 1;
    return { x: (alvo.x - ex.x) / dist * forca, z: (alvo.z - ex.z) / dist * forca };
  }

  // ── Mecânica ────────────────────────────────────────────────
  _interagir(totem = this.cena.totemProximo()) {
    if (this.painel.aberto || this.cena.festaAtiva) return;
    const t = totem;
    if (!t) return;
    if (t.bloqueado) { this._aviso(mensagem('totemFechado', this.cena.faltam(t)), 3200); return; }
    const indice = t.palavra;
    if (this.estado.resolvidas.has(indice)) { this._aviso('Essa palavra já está no lugar! ✅ Procure outro totem.', 2600); return; }
    this.controles.ativo = false;
    this.destino = null;
    this.audio.abrirPainel();
    this.painel.abrir(indice);
  }

  _aoResolver(indice, origem, novas) {
    const cena = this.cena, p = this.layout.palavras[indice];
    // As letras pousam em sequência, do início para o fim da palavra
    const ordem = new Map(p.celulas.map((ch, k) => [ch, k]));
    for (const cel of novas) cena.mostrarLetra(cel.l, cel.c, cel.letra, { atraso: 0.12 * (ordem.get(`${cel.l},${cel.c}`) ?? 0) + 0.1 });
    cena.marcarResolvido(indice);
    // As casas da palavra ficam verdes (com um pequeno atraso, para acompanhar as letras)
    p.celulas.forEach((ch, k) => { const cel = this.estado.celulas.get(ch); setTimeout(() => cena.resolverCasa(cel.l, cel.c), 900 + 120 * k); });
    if (origem === 'automatica') this._aviso(mensagem('automatica'));
    cena.verificarZonas(true);
    this._totemMostrado = undefined;
    this._atualizarHud();
    this._salvarProgresso();
    if (this.painel.aberto && this.painel.indice !== indice) this.painel.atualizarFixas();
  }

  _dicaDoTotem() {
    const t = this.cena.totemAtivo, el = $('dicaInteracao');
    if (t === this._totemMostrado) return;
    this._totemMostrado = t;
    el.hidden = !t;
    if (!t) return;
    const acao = document.body.classList.contains('toque') ? 'toque em <b>Ver</b>' : '<kbd>E</kbd>';
    el.innerHTML = t.bloqueado ? `🔒 Totem ${t.numero} ainda fechado: ${acao} para saber como abrir`
      : this.estado.resolvidas.has(t.palavra) ? `✅ Palavra ${t.numero} já resolvida`
      : `Totem ${t.numero}! ${acao} para ver a dica`;
  }

  _concluir() {
    if (this.terminada) return;
    this.terminada = true;
    this.painel.fechar();
    this.mapa.fechar();
    this.telaAvatar.aberta && this.telaAvatar.confirmar();
    $('menu').hidden = true;
    this.controles.ativo = false;
    this.destino = null;
    this.audio.celebracao();
    $('dicaInteracao').hidden = true;
    this._salvarProgresso();
    this._aviso(mensagem('final', this.dados.jogador.nome), 5000);
    this.cena.celebrar({ nome: this.dados.jogador.nome, titulo: this.cruzadinha.titulo || '', aoTerminar: () => this._mostrarResultado() });
  }

  _restaurarProgresso() {
    const cena = this.cena;
    const dados = this.armazenamento.carregar();
    if (!dados?.estado) { cena.verificarZonas(false); return; }
    this.estado.restaurar(dados.estado);
    this.tempoJogo = Number(dados.tempoSeg) || 0;
    // Recoloca as letras já reveladas, sem animação
    for (const ch of this.estado.reveladas) { const cel = this.estado.celulas.get(ch); cena.mostrarLetra(cel.l, cel.c, cel.letra, { queda: false }); }
    for (const i of this.estado.resolvidas) {
      cena.marcarResolvido(i);
      for (const ch of this.layout.palavras[i].celulas) { const cel = this.estado.celulas.get(ch); cena.resolverCasa(cel.l, cel.c); }
    }
    cena.verificarZonas(false);
    if (this.estado.resolvidas.size > 0) this._aviso(`Bem-vindo(a) de volta! ${this.estado.resolvidas.size} palavra(s) já no lugar. 🧭`, 3600);
    if (this.estado.concluida) { this.terminada = true; cena.celebrar({ nome: this.dados.jogador.nome, titulo: this.cruzadinha.titulo || '', fixa: true }); }
  }

  // ── HUD e menu ──────────────────────────────────────────────
  _hud(tema) {
    const cena = this.cena;
    this._hudComum(tema);
    document.body.classList.toggle('toque', ehToque());

    // Troca de vista: abre a mesma ilha em 3D, com o mesmo progresso
    for (const id of ['btnVista', 'btnTrocarVista']) $(id).addEventListener('click', () => this._mudarVista('3d'));
    $('btnZoomMais').addEventListener('click', () => cena.darZoom(-1.5));
    $('btnZoomMenos').addEventListener('click', () => cena.darZoom(1.5));

    const sel = $('selQualidade');
    sel.value = cena.nivel;
    sel.addEventListener('change', () => { prefs.gravar('qualidade2d', sel.value); this._salvarProgresso(); location.reload(); });
    $('chkMovimento').checked = this.reduzirMovimento;
    $('chkMovimento').addEventListener('change', (ev) => {
      this.reduzirMovimento = cena.reduzirMovimento = ev.target.checked;
      prefs.gravar('reduzirMovimento', this.reduzirMovimento);
    });
    $('btnMapa').addEventListener('click', () => { this._alternarMenu(false); this._abrirMapa(); });
    $('btnMenuMapa').addEventListener('click', () => { this._alternarMenu(false); this._abrirMapa(); });
    $('btnMenuAvatar').addEventListener('click', () => { this._alternarMenu(false); this._abrirAvatar(); });
    $('chkToque').checked = ehToque();
    $('chkToque').addEventListener('change', (ev) => { document.body.classList.toggle('toque', ev.target.checked); this._totemMostrado = undefined; });
    $('btnVoltarInicio').addEventListener('click', () => { this.destino = null; cena.explorador.colocarEm(cena.ilha.inicio); this._alternarMenu(false); });
    $('btnContinuarExplorando').addEventListener('click', () => { $('resultado').hidden = true; cena.encerrarFesta(); this.controles.ativo = true; });
  }

  /** Muito lento no primeiro minuto: alivia o desenho e já deixa a próxima abertura mais leve. */
  _aliviar() {
    if (!this.cena.aliviar()) return;
    const abaixo = { alta: 'media', media: 'baixa', baixa: 'baixa' }[this.cena.nivel];
    prefs.gravar('qualidade2d', abaixo);
    $('selQualidade').value = abaixo;
    this._aviso('Deixamos o visual mais leve para rodar melhor neste aparelho. Você pode mudar em Menu › Qualidade. ⚙️', 6000);
  }

  // ── Laço principal ──────────────────────────────────────────
  _quadro() {
    requestAnimationFrame(() => this._quadro());
    const agora = performance.now();
    const dtReal = (agora - this.ultimo) / 1000;
    this.ultimo = agora;
    if (this.pausado) return;
    const dt = Math.min(dtReal, 0.05);     // evita "saltos" quando a aba fica lenta
    const cena = this.cena;

    const livre = this._livre();
    if (livre && !this.terminada) {
      this.tempoJogo += dt;
      if (this.desafio.ativo) $('hudTempo').textContent = `⏱ ${formatarTempo(Math.max(0, this.desafio.segundos - this.tempoJogo))}`;
    }
    this.controles.iniciarFrame();
    const podeAndar = livre && this.controles.ativo;
    cena.atualizar(dt, podeAndar ? this._eixo(dt) : { x: 0, z: 0 }, !podeAndar);
    if (!this.mapa.aberto) cena.desenhar();       // com o mapa em grade aberto, poupa o processador
    if (!cena.festaAtiva) this._dicaDoTotem();

    const f = this.fps;
    f.quadros++; f.tempo += dtReal;
    if (f.tempo >= 0.5) {
      f.valor = Math.round(f.quadros / f.tempo); f.quadros = 0; f.tempo = 0;
      if (!$('hudFps').hidden) $('hudFps').textContent = `${f.valor} fps · vista de cima · ${cena.nivel}${cena._aliviado ? ' (leve)' : ''} · ${cena.canvas.width}×${cena.canvas.height}`;
      // Guarda de desempenho: só no primeiro minuto, com a ilha visível
      if (agora - this._tInicio < 60000 && !this.mapa.aberto && !this.telaAvatar.aberta && !document.hidden) {
        this._lentos = f.valor < 24 ? this._lentos + 1 : 0;
        if (this._lentos >= 6) this._aliviar();
      }
    }
  }
}

// ── Inicialização ─────────────────────────────────────────────
(async () => {
  try {
    carregamento.progresso(30, 'Lendo a cruzadinha…');
    const dados = await obterDados();
    const jogo = new JogoDeCima(dados);
    window.__jogo = jogo;             // facilita depuração no console
    await jogo.iniciar();
  } catch (err) {
    console.error(err);
    carregamento.erro('Não foi possível iniciar o jogo. ' + (err?.message || ''));
  }
})();
