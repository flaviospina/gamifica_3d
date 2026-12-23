// ============================================================
//  js/temas/paletas.js — Cores dos temas, sem Three.js
//  A vista 2D usa só este arquivo (não carrega o motor 3D).
//  Os valores são os mesmos de js/temas/*.js (vista 3D).
// ============================================================
const ciencias = {
  chave: 'ciencias',
  nome: 'Ilha da Ciência',
  disciplina: 'Ciências',
  marco: 'estacao',            // construção típica do tema
  pinheiros: 0.7,              // proporção de pinheiros entre as árvores da borda
  ceu: { topo: '#2F7BD6', horizonte: '#F7CFA2', sol: '#FFF0C4' },
  luz: { sol: '#FFD9A3', direcaoSol: [16, 11, -12] },
  cores: {
    grama: '#83C94C', gramaEscura: '#5FAA36', areia: '#F0DDA6', agua: '#35B3D9', aguaFunda: '#1F6FB8',
    ladrilho: '#FBF7EF', ladrilhoLateral: '#E6DBC2', ladrilhoBorda: '#CBBF9E',
    tronco: '#8A5A2B', copa: '#4FA43A', copaEscura: '#3D8A2E', arbusto: '#5CB048', pedra: '#9A9C9F',
    totem: '#286456', totemAceso: '#E0A537', casaResolvida: '#2ECC6A',
    flores: ['#FFD84D', '#FF7A9E', '#FFFFFF', '#9ED3FF'],
  },
};

const derivar = (base, extra) => ({ ...base, ...extra, cores: { ...base.cores, ...(extra.cores || {}) }, luz: { ...base.luz, ...(extra.luz || {}) } });

const geografia = derivar(ciencias, {
  chave: 'geografia', nome: 'Ilha dos Mapas', disciplina: 'Geografia', marco: null, pinheiros: 0.3,
  ceu: { topo: '#3F86C9', horizonte: '#E3EEF7', sol: '#FFF0C4' },
  cores: { grama: '#8CBF5A', gramaEscura: '#6FA544', areia: '#E7D3A3', agua: '#2F8FD0', copa: '#5E9E3C', copaEscura: '#4A8030', pedra: '#A08C78' },
});

const portugues = derivar(ciencias, {
  chave: 'portugues', nome: 'Ilha-Biblioteca', disciplina: 'Português', marco: null, pinheiros: 0.2,
  ceu: { topo: '#E8A95B', horizonte: '#FFF1D6', sol: '#FFF0C4' },
  luz: { sol: '#FFE2B8' },
  cores: { grama: '#A9C96A', gramaEscura: '#8FB252', areia: '#F0DDB0', agua: '#5BA8C8', copa: '#7FB457', copaEscura: '#6A9A48', tronco: '#7A4E22' },
});

const matematica = derivar(ciencias, {
  chave: 'matematica', nome: 'Ilha Geométrica', disciplina: 'Matemática', marco: null, pinheiros: 0.5,
  ceu: { topo: '#5B6EE0', horizonte: '#E2E9FF', sol: '#FFF0C4' },
  cores: { grama: '#7CC7B5', gramaEscura: '#5FAE9C', areia: '#EDE3C3', agua: '#4E86E6', copa: '#5AAE8E', copaEscura: '#46937A', pedra: '#B2B7C9' },
});

export const PALETAS = { ciencias, geografia, portugues, matematica };

/** Aceita a chave do tema ou o nome da disciplina (com ou sem acento). */
export function obterPaleta(chaveOuDisciplina = 'ciencias') {
  const k = String(chaveOuDisciplina).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (PALETAS[k]) return PALETAS[k];
  if (k.startsWith('cienc')) return ciencias;
  if (k.startsWith('geog')) return geografia;
  if (k.startsWith('port') || k.startsWith('lingua')) return portugues;
  if (k.startsWith('mat')) return matematica;
  return ciencias;
}
