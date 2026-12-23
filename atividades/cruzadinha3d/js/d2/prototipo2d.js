// ============================================================
//  js/d2/prototipo2d.js — Protótipo da vista de cima (fase 1 do 2D)
//  Serve para aprovar a APARÊNCIA: ilha, mar com ondas, explorador,
//  animais e sons. Usa a cruzadinha de exemplo, não grava nada e
//  não carrega o motor 3D. O painel de respostas, o menu e a troca
//  2D/3D entram na fase 2.
// ============================================================
import { carregamento } from '../carregamento.js';
import { montarLayout, EstadoCruzadinha } from '../cruzadinha.js';
import { Controles } from '../controles.js';
import { Audio } from '../audio.js';
import { mensagem } from '../mensagens.js';
import { calcularPontuacao } from '../pontuacao.js';
import { prefs, ehToque } from '../util.js';
import { obterPaleta, PALETAS } from '../temas/paletas.js';
import { Cena2D } from './cena2d.js';

const $ = (id) => document.getElementById(id);
const parametros = new URLSearchParams(location.search);

/** Visuais do explorador (as mesmas opções do 3D). */
const OPCOES_VISUAL = {
  roupa: ['#E0A537', '#286456', '#3B7DD8', '#D8553B', '#8E5BD8', '#2BB5A0'],
  cabelo: ['#2B1A0E', '#6B3E1E', '#C98A3C', '#E8D27A', '#8A8A8A', '#D84B8E'],
  pele: ['#F6D3B5', '#E8B894', '#C68E63', '#8D5A3B', '#5C3A25'],
  acessorio: ['nenhum', 'chapeu', 'oculos', 'mochila'],
};

/** Qualidade inicial: celular começa na média; o guarda de desempenho alivia se precisar. */
function nivelInicial() {
  const pedido = parametros.get('qualidade');
  if (['baixa', 'media', 'alta'].includes(pedido)) return pedido;
  const nucleos = navigator.hardwareConcurrency || 2, memoria = navigator.deviceMemory || 4;
  if (nucleos <= 2 || memoria <= 2) return 'baixa';
  return ehToque() || nucleos < 6 ? 'media' : 'alta';
}

class Prototipo {
  constructor(cruzadinha) {
    this.cruzadinha = cruzadinha;
    this.layout = montarLayout(cruzadinha);
    this.estado = new EstadoCruzadinha(this.layout);
    this.audio = new Audio();
    this.reduzirMovimento = prefs.ler('reduzirMovimento', matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.temas = Object.keys(PALETAS);
    this.tema = obterPaleta(parametros.get('tema') || cruzadinha.tema || cruzadinha.disciplina).chave;
    this.destino = null;              // ponto para onde o explorador vai sozinho (clique/toque)
    this.fps = { quadros: 0, tempo: 0, valor: 60, lentos: 0 };
    this.ultimo = performance.now();
    this.pausado = false;
  }

  iniciar() {
    const canvas = $('cena');
    this.cena = new Cena2D(canvas, {
      layout: this.layout, estado: this.estado, paleta: PALETAS[this.tema], semente: this.cruzadinha.titulo || 'ilha',
      nivel: nivelInicial(), audio: this.audio, visual: prefs.ler('avatar', null) || {}, reduzirMovimento: this.reduzirMovimento,
    });
    const cena = this.cena, ex = cena.explorador;

    this.controles = new Controles(canvas, { joystick: $('joystick'), joystickPino: $('joystickPino'), btnPular: null, btnInteragir: $('btnInteragir') });
    this.controles.on('zoom', (d) => cena.darZoom(d));
    this.controles.on('interagir', () => this.interagir());
    window.addEventListener('keydown', (ev) => {
      if (ev.key === '+' || ev.key === '=') cena.darZoom(-1);
      if (ev.key === '-' || ev.key === '_') cena.darZoom(1);
    });
    $('btnZoomMais').addEventListener('click', () => cena.darZoom(-1.5));
    $('btnZoomMenos').addEventListener('click', () => cena.darZoom(1.5));
    this._toqueNoChao(canvas);

    // Sons e avisos (os mesmos do 3D)
    ex.on('passo', () => this.audio.passo());
    ex.on('agua', () => { this.destino = null; this.aviso(mensagem('agua')); this.audio.agua(); });
    let kEncaixe = 0;
    cena.on('pousou', ({ x, z }) => { cena.explodir(x, z, { quantidade: 12, forca: 2.2, cores: ['#E0A537', '#FBF7EF', PALETAS[this.tema].cores.copa] }); this.audio.encaixe(kEncaixe++); });
    cena.on('zonaAberta', ({ totens }) => {
      this.aviso(mensagem('zonaAberta') + ' (' + totens.map(t => t.numero).join(', ') + ')', 3800);
      this.audio.zona();
      for (const t of totens) cena.explodir(t.x, t.z, { quantidade: 24, forca: 3, cores: ['#E0A537', '#FBF7EF'], altura: 1.2 });
    });

    // Regras da cruzadinha → cena
    this.estado.on('palavraResolvida', ({ indice, origem, novas }) => this._aoResolver(indice, origem, novas));
    this.estado.on('concluida', () => setTimeout(() => this._concluir(), 1500));

    // Botões do protótipo
    $('btnDemonstrar').addEventListener('click', () => this.demonstrar());
    $('btnTema').addEventListener('click', () => this.trocarTema());
    $('btnVisual').addEventListener('click', () => this.trocarVisual());
    const refletirSom = () => { $('btnSom').textContent = this.audio.somLigado ? '🔊' : '🔇'; $('btnSom').setAttribute('aria-pressed', String(this.audio.somLigado)); };
    refletirSom();
    $('btnSom').addEventListener('click', () => { this.audio.ligarSom(!this.audio.somLigado); refletirSom(); this.audio.clique(); });

    document.body.classList.toggle('toque', ehToque());
    if (parametros.has('debug')) $('hudFps').hidden = false;
    window.addEventListener('resize', () => cena.redimensionar());
    document.addEventListener('visibilitychange', () => { this.pausado = document.hidden; this.ultimo = performance.now(); });
    this._hud();
    carregamento.concluir();
    this._tInicio = performance.now();
    requestAnimationFrame(() => this._quadro());
    setTimeout(() => this.aviso('Vista de cima! Ande até um totem numerado e aperte E (ou toque em "Ver").', 5000), 900);
  }

  // ── Clique ou toque no chão: o explorador vai até lá ────────
  _toqueNoChao(canvas) {
    let inicio = null;
    canvas.addEventListener('pointerdown', (ev) => { inicio = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
    canvas.addEventListener('pointerup', (ev) => {
      if (!inicio) return;
      const curto = Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) < 12 && performance.now() - inicio.t < 500;
      inicio = null;
      if (!curto) return;
      const cena = this.cena, ex = cena.explorador;
      const x = cena.cam.x + (ev.clientX - cena.largura / 2) / cena.escala;
      const z = cena.cam.z + (ev.clientY - cena.altura / 2) / cena.escala;
      // Tocou em um totem: vai até a frente dele e mostra a dica ao chegar
      const totem = cena.totens.find(t => Math.hypot(t.x - x, t.z - z) < 1);
      if (totem) {
        const d = Math.hypot(ex.x - totem.x, ex.z - totem.z) || 1;
        this.destino = { x: totem.x + (ex.x - totem.x) / d * 1.15, z: totem.z + (ex.z - totem.z) / d * 1.15, totem, parado: 0, ultima: Infinity };
      } else {
        this.destino = { x, z, totem: null, parado: 0, ultima: Infinity };
      }
      cena.anel(this.destino.x, this.destino.z, { raio: 0.45, dur: 0.5, cor: '#FBF7EF', larg: 0.06 });
    });
  }

  /** Direção do movimento neste quadro: teclado/joystick ou o destino tocado. */
  _eixo(dt) {
    const e = this.controles.eixo;
    if (Math.hypot(e.x, e.y) > 0.05) { this.destino = null; return { x: e.x, z: -e.y }; }
    const d = this.destino;
    if (!d) return { x: 0, z: 0 };
    const ex = this.cena.explorador;
    const dx = d.x - ex.x, dz = d.z - ex.z, dist = Math.hypot(dx, dz);
    const perto = d.totem ? Math.hypot(d.totem.x - ex.x, d.totem.z - ex.z) < 1.5 : dist < 0.18;
    // Sem progresso por meio segundo (obstáculo no caminho): para ali mesmo
    d.parado = dist > d.ultima - 0.4 * dt ? d.parado + dt : 0;
    d.ultima = dist;
    if (perto || d.parado > 0.5) {
      this.destino = null;
      if (perto && d.totem) this.interagir();
      return { x: 0, z: 0 };
    }
    const forca = Math.min(1, dist / 0.6 + 0.35);
    return { x: dx / dist * forca, z: dz / dist * forca };
  }

  // ── Interação com o totem ───────────────────────────────────
  interagir() {
    const t = this.cena.totemProximo();
    if (!t) return;
    if (t.bloqueado) { this.aviso(mensagem('totemFechado', this.cena.faltam(t)), 3200); return; }
    if (this.estado.resolvidas.has(t.palavra)) { this.aviso('Essa palavra já está no lugar! ✅ Procure outro totem.', 2600); return; }
    const p = this.layout.palavras[t.palavra];
    this.audio.abrirPainel();
    this.aviso(`Totem ${t.numero} ${t.direcao === 'h' ? '→' : '↓'} ${p.dica} (${p.letras.length} letras). No jogo completo, aqui abre o painel para responder.`, 6500);
  }

  _dicaDoTotem() {
    const t = this.cena.totemAtivo, el = $('dicaInteracao');
    if (t === this._totemMostrado) return;
    this._totemMostrado = t;
    el.hidden = !t;
    if (!t) return;
    const tecla = ehToque() ? 'toque em <b>Ver</b>' : '<kbd>E</kbd>';
    el.innerHTML = t.bloqueado ? `🔒 Totem ${t.numero} ainda fechado: ${tecla} para saber como abrir`
      : this.estado.resolvidas.has(t.palavra) ? `✅ Palavra ${t.numero} já resolvida`
      : `Totem ${t.numero}! ${tecla} para ver a dica`;
  }

  // ── Demonstração de um acerto (só no protótipo) ─────────────
  demonstrar() {
    if (this.estado.concluida) { location.reload(); return; }
    const livres = this.cena.totens
      .filter(t => !t.bloqueado && !t.descendo && !this.estado.resolvidas.has(t.palavra))
      .sort((a, b) => a.numero - b.numero);
    if (!livres.length) { this.aviso('Os próximos totens estão abrindo. Tente de novo em um instante.', 2400); return; }
    this.audio.acerto();
    this.aviso(mensagem('acerto'));
    this.estado.resolver(livres[0].palavra);
  }

  _aoResolver(indice, origem, novas) {
    const cena = this.cena, p = this.layout.palavras[indice];
    const ordem = new Map(p.celulas.map((ch, k) => [ch, k]));
    for (const cel of novas) cena.mostrarLetra(cel.l, cel.c, cel.letra, { atraso: 0.12 * (ordem.get(`${cel.l},${cel.c}`) ?? 0) + 0.1 });
    cena.marcarResolvido(indice);
    p.celulas.forEach((ch, k) => { const cel = this.estado.celulas.get(ch); setTimeout(() => cena.resolverCasa(cel.l, cel.c), 900 + 120 * k); });
    if (origem === 'automatica') this.aviso(mensagem('automatica'));
    cena.verificarZonas(true);
    this._totemMostrado = undefined;
    this._hud();
  }

  _concluir() {
    const cena = this.cena, ex = cena.explorador;
    this.audio.celebracao();
    this.aviso(mensagem('final', 'explorador(a)'), 6000);
    ex.comemorar(2.4);
    for (let k = 0; k < 6; k++) setTimeout(() => cena.explodir(ex.x + (Math.random() - 0.5) * 6, ex.z + (Math.random() - 0.5) * 4, { quantidade: 26, forca: 3.4, cores: ['#E0A537', '#FBF7EF', '#2ECC6A', '#FF7A9E'], altura: 1.5 }), k * 380);
    $('btnDemonstrar').textContent = '🔄 Recomeçar a demonstração';
  }

  /** Recoloca na cena o que já foi resolvido (usado ao trocar de ilha). */
  _sincronizar() {
    const cena = this.cena;
    for (const ch of this.estado.reveladas) { const cel = this.estado.celulas.get(ch); cena.mostrarLetra(cel.l, cel.c, cel.letra, { queda: false }); }
    for (const i of this.estado.resolvidas) {
      cena.marcarResolvido(i);
      for (const ch of this.layout.palavras[i].celulas) { const cel = this.estado.celulas.get(ch); cena.resolverCasa(cel.l, cel.c); }
    }
    cena.verificarZonas(false);
  }

  trocarTema() {
    this.tema = this.temas[(this.temas.indexOf(this.tema) + 1) % this.temas.length];
    this.destino = null;
    this.cena.montar(PALETAS[this.tema]);
    this._sincronizar();
    this._totemMostrado = undefined;
    this._hud();
    this.audio.clique();
    this.aviso(`${PALETAS[this.tema].nome}: as cores mudam conforme a disciplina.`, 3000);
  }

  trocarVisual() {
    const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];
    const v = { roupa: sortear(OPCOES_VISUAL.roupa), cabelo: sortear(OPCOES_VISUAL.cabelo), pele: sortear(OPCOES_VISUAL.pele), acessorio: sortear(OPCOES_VISUAL.acessorio) };
    this.cena.explorador.aplicarVisual(v);
    this.audio.clique();
  }

  // ── HUD ─────────────────────────────────────────────────────
  _hud() {
    const e = this.estado, tema = PALETAS[this.tema];
    $('hudTitulo').textContent = this.cruzadinha.titulo || 'Ilha das Palavras';
    $('hudTema').textContent = `${tema.nome} · ${this.cruzadinha.disciplina || ''} ${this.cruzadinha.ano ? '· ' + this.cruzadinha.ano : ''}`;
    $('hudPalavras').textContent = `${e.resolvidas.size}/${e.total} palavras`;
    $('hudBarra').style.width = `${Math.round(100 * e.resolvidas.size / Math.max(1, e.total))}%`;
    $('hudEstrelas').textContent = `⭐ ${e.estrelas}`;
    $('hudPontos').textContent = `${calcularPontuacao({ total: e.total, resolvidas: e.resolvidas.size, estrelas: e.estrelas, xp: Number(this.cruzadinha.xp) || 100 }).total} pts`;
  }

  aviso(texto, ms = 2600) {
    const el = $('aviso');
    el.textContent = texto;
    el.hidden = false;
    el.classList.remove('mostrar');
    void el.offsetWidth;
    el.classList.add('mostrar');
    clearTimeout(this._tAviso);
    this._tAviso = setTimeout(() => { el.hidden = true; }, ms);
  }

  // ── Laço principal ──────────────────────────────────────────
  _quadro() {
    requestAnimationFrame(() => this._quadro());
    const agora = performance.now();
    const dtReal = (agora - this.ultimo) / 1000;
    this.ultimo = agora;
    if (this.pausado) return;
    const dt = Math.min(dtReal, 0.05);
    this.controles.iniciarFrame();
    this.cena.atualizar(dt, this._eixo(dt), false);
    this.cena.desenhar();
    this._dicaDoTotem();

    const f = this.fps;
    f.quadros++; f.tempo += dtReal;
    if (f.tempo >= 0.5) {
      f.valor = Math.round(f.quadros / f.tempo); f.quadros = 0; f.tempo = 0;
      if (!$('hudFps').hidden) $('hudFps').textContent = `${f.valor} fps · ${this.cena.nivel}${this.cena._aliviado ? ' (leve)' : ''} · ${this.cena.canvas.width}×${this.cena.canvas.height}`;
      // Guarda de desempenho: no primeiro minuto, abaixo de 24 fps por 3 s seguidos, alivia o desenho
      if (agora - this._tInicio < 60000 && !document.hidden) {
        f.lentos = f.valor < 24 ? f.lentos + 1 : 0;
        if (f.lentos >= 6 && this.cena.aliviar()) this.aviso('Deixamos o visual mais leve para rodar melhor neste aparelho. ⚙️', 5000);
      }
    }
  }
}

// ── Inicialização ─────────────────────────────────────────────
(async () => {
  try {
    carregamento.progresso(40, 'Lendo a cruzadinha de exemplo…');
    const qual = parametros.get('cruzadinha') === 'portugues' ? 'portugues' : 'ciencias';
    const mod = await import(`../../data/exemplo_${qual}.js`);
    carregamento.progresso(70, 'Desenhando a ilha…');
    // Espera a fonte das letras (as placas são pintadas uma única vez)
    try { await Promise.race([document.fonts.load('800 40px Inter'), new Promise(r => setTimeout(r, 1500))]); } catch { /* segue com a fonte padrão */ }
    const jogo = new Prototipo(mod.default);
    window.__prototipo2d = jogo;      // facilita testes e depuração
    jogo.iniciar();
  } catch (err) {
    console.error(err);
    carregamento.erro('Não foi possível abrir o protótipo. ' + (err?.message || ''));
  }
})();
