// ============================================================
//  js/d2/ilha2d.js — Dados da ilha para a vista de cima (2D)
//  Sem Three.js e sem DOM: só calcula ONDE fica cada coisa.
//  Mesmas medidas e regras do 3D (js/mundo.js e js/temas/*):
//   · grade centralizada, totem uma casa antes do início da palavra;
//   · ponto inicial ao sul da grade, caminho de pedras e lampiões;
//   · árvores, arbustos, pedras, flores, cogumelos, palmeiras na areia,
//     rochas no mar e a estação de pesquisa (tema Ciências).
//  O desenho fica em js/d2/cena2d.js.
// ============================================================
import { CONFIG } from '../config.js';
import { Colisao } from '../colisao.js';
import { criarAleatorio, hashTexto } from '../util.js';

/**
 * @param layout   resultado de montarLayout() (js/cruzadinha.js)
 * @param paleta   tema de js/temas/paletas.js
 * @param semente  texto (título da cruzadinha): mesma semente = mesma ilha
 * @param opcoes   { densidade: 0..1, tufos: número de tufos de grama }
 */
export function gerarIlha(layout, paleta, semente = 'ilha', opcoes = {}) {
  const densidade = opcoes.densidade ?? 1;
  const nTufos = opcoes.tufos ?? 2200;
  const rnd = criarAleatorio(hashTexto(String(semente)));
  const colisao = new Colisao();
  const T = CONFIG.ladrilho.tamanho;
  const Ri = CONFIG.mundo.raioIlha, Ra = CONFIG.mundo.raioAreia;

  // ── Grade ───────────────────────────────────────────────────
  const origemX = -(layout.colunas - 1) / 2 * T;
  const origemZ = -(layout.linhas - 1) / 2 * T;
  const posicaoDe = (l, c) => ({ x: origemX + c * T, z: origemZ + l * T });
  const celulas = new Map();
  for (const cel of layout.celulas) {
    const { x, z } = posicaoDe(cel.l, cel.c);
    celulas.set(`${cel.l},${cel.c}`, { x, z, l: cel.l, c: cel.c, palavras: cel.palavras });
  }
  const limites = {
    minX: origemX - T * 1.5, maxX: origemX + (layout.colunas - 1) * T + T * 1.5,
    minZ: origemZ - T * 1.5, maxZ: origemZ + (layout.linhas - 1) * T + T * 1.5,
  };
  const margem = T * 0.5;
  const laje = {
    cx: origemX + (layout.colunas - 1) * T / 2, cz: origemZ + (layout.linhas - 1) * T / 2,
    larg: layout.colunas * T + margem * 2, prof: layout.linhas * T + margem * 2,
  };
  const grade = { T, origemX, origemZ, linhas: layout.linhas, colunas: layout.colunas, celulas, posicaoDe, limites, laje };

  // ── Totens: na casa anterior ao início da palavra ───────────
  const totens = (layout.totens || []).map((t) => {
    const { x, z } = posicaoDe(t.l, t.c);
    const tx = x + (t.direcao === 'h' ? -T : 0), tz = z + (t.direcao === 'v' ? -T : 0);
    colisao.solidoCentro(tx, tz, 0.5, 0.5, 2);
    return { x: tx, z: tz, numero: t.numero, direcao: t.direcao, palavra: t.palavra };
  });

  const inicio = { x: 0, z: limites.maxZ + 1.5 };

  // ── Onde é permitido decorar ────────────────────────────────
  const areaLivre = (x, z, raio) => {
    if (x > limites.minX - raio && x < limites.maxX + raio && z > limites.minZ - raio && z < limites.maxZ + raio) return false;
    if (Math.hypot(inicio.x - x, inicio.z - z) < raio + 3) return false;
    for (const t of totens) if (Math.hypot(t.x - x, t.z - z) < raio + 1) return false;
    return true;
  };
  // Coisas sólidas já colocadas (para não plantar árvore dentro de árvore)
  const ocupados = [];
  const semVizinho = (x, z, raio) => ocupados.every(o => Math.hypot(o.x - x, o.z - z) > o.r + raio);
  const ocupar = (x, z, r) => ocupados.push({ x, z, r });
  /** Sorteia até n pontos no anel [dMin, dMax] que passem no teste. */
  const espalhar = (n, dMin, dMax, raio, fn, { solido = true } = {}) => {
    let feitos = 0, tentativas = 0;
    while (feitos < n && tentativas++ < n * 25) {
      const a = rnd() * Math.PI * 2, d = rnd.entre(dMin, dMax);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (!areaLivre(x, z, raio)) continue;
      if (!semVizinho(x, z, solido ? raio * 0.75 : raio * 0.2)) continue;
      fn(x, z, a);
      feitos++;
    }
  };

  // ── Caminho de pedras e lampiões (iguais ao 3D) ─────────────
  const caminho = [];
  for (let z = inicio.z + 1.0; z > limites.maxZ - 0.8; z -= 0.95) {
    caminho.push({ x: inicio.x + Math.sin(z * 1.7) * 0.25, z, esc: rnd.entre(0.85, 1.15), rot: rnd() * 6.28, forma: rnd.inteiro(0, 2) });
  }
  const lampioes = [];
  const z0 = inicio.z + 0.6, z1 = limites.maxZ - 0.6;
  for (let k = 0; k < 2; k++) for (const lado of [-1, 1]) lampioes.push({ x: inicio.x + lado * 1.15, z: z0 + (z1 - z0) * (k === 0 ? 0.15 : 0.85), lado });
  lampioes.push({ x: limites.minX - 0.3, z: limites.minZ - 0.3, lado: -1 }, { x: limites.maxX + 0.3, z: limites.minZ - 0.3, lado: 1 });
  for (const l of lampioes) { colisao.solidoCentro(l.x, l.z, 0.2, 0.2, 1.6); ocupar(l.x, l.z, 0.5); l.fase = rnd() * 6.28; }

  // ── Estação de pesquisa (marco do tema Ciências) ────────────
  let estacao = null;
  if (paleta.marco === 'estacao') {
    let px = 0, pz = 0, achou = false;
    for (let t = 0; t < 80 && !achou; t++) {
      const a = rnd() * Math.PI * 2, d = rnd.entre(8, Ri - 6);
      px = Math.cos(a) * d; pz = Math.sin(a) * d;
      achou = areaLivre(px, pz, 4);
    }
    if (achou) {
      // Porta voltada para o centro, travada em múltiplos de 90° (colisor alinhado aos eixos)
      const quarto = Math.round(Math.atan2(-px, -pz) / (Math.PI / 2));
      const girada = Math.abs(quarto) % 2 === 1;
      estacao = { x: px, z: pz, quarto, larg: girada ? 3.2 : 4.0, prof: girada ? 4.0 : 3.2 };
      colisao.solidoCentro(px, pz, estacao.larg, estacao.prof, 3.2);
      ocupar(px, pz, 3.4);
    }
  }

  // ── Vegetação ───────────────────────────────────────────────
  const arvores = [], arbustos = [], pedras = [], flores = [], cogumelos = [], montinhos = [];
  const novaArvore = (x, z, tipo) => {
    const esc = rnd.entre(0.8, 1.3);
    const raio = (tipo === 'pinheiro' ? 0.85 : 0.95) * esc, altura = (tipo === 'pinheiro' ? 3 : 2.6) * esc;
    arvores.push({ x, z, tipo, esc, raio, altura, rot: rnd() * 6.28, forma: rnd.inteiro(0, 2), fase: rnd() * 6.28 });
    colisao.solidoCentro(x, z, raio * 0.8, raio * 0.8, altura);   // só o tronco bloqueia: dá para passar sob a copa
    ocupar(x, z, raio);
  };
  espalhar(Math.round(34 * densidade), Ri - 4.5, Ri - 1.2, 1.2, (x, z) => novaArvore(x, z, rnd() < (paleta.pinheiros ?? 0.5) ? 'pinheiro' : 'redonda'));
  espalhar(Math.round(10 * densidade), 6, Ri - 5, 1.2, (x, z) => novaArvore(x, z, 'redonda'));
  espalhar(Math.round(18 * densidade), 4, Ri - 2, 1.2, (x, z) => {
    const esc = rnd.entre(0.8, 1.25), raio = 0.62 * esc;
    arbustos.push({ x, z, esc, raio, rot: rnd() * 6.28, forma: rnd.inteiro(0, 2), fase: rnd() * 6.28 });
    colisao.solidoCentro(x, z, raio * 1.4, raio * 1.4, 0.8 * esc); ocupar(x, z, raio);
  });
  espalhar(Math.round(12 * densidade), 3, Ri - 1.5, 1.2, (x, z) => {
    const esc = rnd.entre(0.7, 1.3), raio = 0.5 * esc;
    pedras.push({ x, z, esc, raio, rot: rnd() * 6.28, forma: rnd.inteiro(0, 2) });
    colisao.solidoCentro(x, z, raio * 1.5, raio * 1.5, 0.6 * esc); ocupar(x, z, raio);
  });
  espalhar(Math.round(5 * densidade), 7, Ri - 5, 1.2, (x, z) => {
    const raio = rnd.entre(1.1, 1.8);
    montinhos.push({ x, z, raio });
  }, { solido: false });
  espalhar(Math.round(60 * densidade), 2, Ri - 1.5, 1.2, (x, z) => {
    flores.push({ x, z, cor: rnd.inteiro(0, paleta.cores.flores.length - 1), esc: rnd.entre(0.8, 1.25), rot: rnd() * 6.28, fase: rnd() * 6.28 });
  }, { solido: false });
  // Canteiros: grupos de flores da mesma cor
  espalhar(Math.round(10 * densidade), 3, Ri - 2, 1.2, (x, z) => {
    const cor = rnd.inteiro(0, paleta.cores.flores.length - 1);
    for (let k = 0; k < 7; k++) flores.push({ x: x + rnd.entre(-0.7, 0.7), z: z + rnd.entre(-0.7, 0.7), cor, esc: rnd.entre(0.8, 1.25), rot: rnd() * 6.28, fase: rnd() * 6.28 });
  }, { solido: false });
  espalhar(Math.round(14 * densidade), Ri - 6, Ri - 1.5, 1.2, (x, z) => {
    cogumelos.push({ x, z, esc: rnd.entre(0.8, 1.3), rot: rnd() * 6.28 });
  }, { solido: false });

  // ── Praia: palmeiras inclinadas para o mar ──────────────────
  const palmeiras = [];
  {
    const n = Math.round(9 * Math.max(0.5, densidade));
    let tent = 0;
    while (palmeiras.length < n && tent++ < 120) {
      const a = rnd() * Math.PI * 2, d = rnd.entre(Ri - 0.4, Ra - 1.4);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (Math.hypot(x - inicio.x, z - inicio.z) < 4 || !areaLivre(x, z, 1.4) || !semVizinho(x, z, 1.4)) continue;
      palmeiras.push({ x, z, ang: a, esc: rnd.entre(0.85, 1.25), rot: rnd() * 6.28, fase: rnd() * 6.28 });
      colisao.solidoCentro(x, z, 0.5, 0.5, 3); ocupar(x, z, 1.2);
    }
  }

  // ── Tufos de grama (só visual) ──────────────────────────────
  const tufos = [];
  {
    let tent = 0;
    while (tufos.length < nTufos && tent++ < nTufos * 4) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * (Ri - 0.6);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (x > limites.minX - 0.3 && x < limites.maxX + 0.3 && z > limites.minZ - 0.3 && z < limites.maxZ + 0.3) continue;
      if (Math.abs(x - inicio.x) < 0.7 && z > limites.maxZ && z < inicio.z + 1.5) continue;       // caminho de pedras
      if (estacao && Math.abs(x - estacao.x) < estacao.larg / 2 + 0.2 && Math.abs(z - estacao.z) < estacao.prof / 2 + 0.2) continue;
      tufos.push({ x, z, esc: rnd.entre(0.7, 1.3), rot: rnd() * 6.28, forma: rnd.inteiro(0, 2), tom: rnd.inteiro(0, 2), fase: x * 0.8 + z * 0.6 });
    }
    tufos.sort((p, q) => p.z - q.z);
  }

  // ── Rochas no mar, perto da praia ───────────────────────────
  const rochasMar = [];
  for (let i = 0; i < 11; i++) {
    const a = rnd() * Math.PI * 2, d = Ra + rnd.entre(0.9, 5.5);
    rochasMar.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, esc: rnd.entre(0.6, 1.9), rot: rnd() * 6.28, forma: rnd.inteiro(0, 2), fase: rnd() * 6.28 });
  }

  // ── Sombras de nuvens que cruzam a ilha ─────────────────────
  const nuvens = [];
  for (let i = 0; i < 5; i++) {
    nuvens.push({ x: rnd.entre(-40, 40), z: rnd.entre(-30, 30), raio: rnd.entre(5, 9), vel: rnd.entre(0.25, 0.5), forma: rnd.inteiro(0, 2) });
  }

  return { rnd, colisao, grade, totens, inicio, areaLivre, caminho, lampioes, estacao, arvores, arbustos, pedras, flores, cogumelos, montinhos, palmeiras, tufos, rochasMar, nuvens };
}
