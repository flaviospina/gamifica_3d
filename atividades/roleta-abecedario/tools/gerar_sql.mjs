// ============================================================
//  Gera sql/roleta_conteudo.sql a partir de sql/conteudo_fonte.txt,
//  conferindo as regras de conteúdo.  Uso: node tools/gerar_sql.mjs
// ============================================================
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PANEL_COLS = 14, PANEL_ROWS = 4;

const SUBJECTS = [
  ['lingua-portuguesa', 'Língua Portuguesa', '📖', [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['matematica', 'Matemática', '🔢', [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['ciencias', 'Ciências', '🔬', [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['historia', 'História', '🏛️', [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['geografia', 'Geografia', '🌎', [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['arte', 'Arte', '🎨', [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['educacao-fisica', 'Educação Física', '⚽', [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['lingua-inglesa', 'Língua Inglesa', '💬', [6, 7, 8, 9]],
];

/** Mesma regra do servidor: maiúscula, sem acento, só A-Z, espaço e hífen. */
export function normalize(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z \-]/g, '').replace(/\s+/g, ' ').trim();
}
/** Distribui as palavras em linhas do painel sem quebrar nenhuma. Devolve null se não couber. */
export function panelLines(norm) {
  const lines = []; let cur = '';
  for (const w of norm.split(' ')) {
    if (w.length > PANEL_COLS) return null;
    if (!cur) cur = w; else if (cur.length + 1 + w.length <= PANEL_COLS) cur += ' ' + w; else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.length <= PANEL_ROWS ? lines : null;
}

const errors = [], topics = [];
let topic = null;
readFileSync(join(root, 'sql/conteudo_fonte.txt'), 'utf8').split('\n').forEach((raw, i) => {
  const line = raw.trim(), where = `linha ${i + 1}`;
  if (!line || (line.startsWith('#') && !line.startsWith('##'))) return;
  if (line.startsWith('##')) {
    const [year, slug, name] = line.slice(2).split('|').map((s) => s.trim());
    const subj = SUBJECTS.find((s) => s[0] === slug);
    if (!subj) errors.push(`${where}: disciplina desconhecida "${slug}"`);
    else if (!subj[3].includes(Number(year))) errors.push(`${where}: ${subj[1]} não existe no ${year}º ano`);
    if (!name || name.length > 80) errors.push(`${where}: nome da matéria inválido`);
    topic = { year: Number(year), slug, name, words: [] }; topics.push(topic);
    return;
  }
  const cut = line.indexOf('|');
  if (cut < 0 || !topic) { errors.push(`${where}: formato inválido`); return; }
  const answer = line.slice(0, cut).trim(), hint = line.slice(cut + 1).trim(), norm = normalize(answer);
  const letters = norm.replace(/[^A-Z]/g, '').length, y = topic.year;
  if (answer !== answer.toUpperCase()) errors.push(`${where}: resposta deve estar em maiúsculas (${answer})`);
  if (!hint) errors.push(`${where}: dica vazia`);
  if (hint.length > 160) errors.push(`${where}: dica com mais de 160 caracteres`);
  if (y <= 2) {
    if (/[ \-]/.test(norm) || letters < 3 || letters > 6) errors.push(`${where}: ${answer} — no ${y}º ano a resposta tem uma palavra de 3 a 6 letras`);
    if (hint.length > 60) errors.push(`${where}: ${answer} — no ${y}º ano a dica tem até 60 caracteres (tem ${hint.length})`);
  } else if (y <= 5) {
    if (/ /.test(norm) || letters > 10) errors.push(`${where}: ${answer} — do 3º ao 5º ano a resposta tem até 10 letras, sem espaço`);
    if (hint.length > 90) errors.push(`${where}: ${answer} — dica longa demais para o ${y}º ano (${hint.length})`);
  }
  if (!panelLines(norm)) errors.push(`${where}: ${answer} não cabe no painel (${PANEL_ROWS} linhas de ${PANEL_COLS})`);
  // A dica não pode entregar a resposta
  const hintNorm = ' ' + normalize(hint).replace(/-/g, ' ') + ' ';
  if (hintNorm.includes(' ' + norm.replace(/-/g, ' ') + ' ')) errors.push(`${where}: a dica contém a resposta (${answer})`);
  for (const w of norm.split(/[ \-]/)) if (w.length >= 4 && hintNorm.includes(' ' + w + ' ')) errors.push(`${where}: a dica contém a palavra "${w}" da resposta ${answer}`);
  if (topic.words.some((x) => x.norm === norm)) errors.push(`${where}: ${answer} repetida na mesma matéria`);
  topic.words.push({ answer, norm, hint });
});

for (const t of topics) if (t.words.length !== 5) errors.push(`${t.year}º ${t.slug} "${t.name}": tem ${t.words.length} palavras (esperado 5)`);
for (const [slug, name, , years] of SUBJECTS) for (const y of years) {
  const n = topics.filter((t) => t.slug === slug && t.year === y).length;
  if (n !== 2) errors.push(`${y}º ano, ${name}: ${n} matérias (esperado 2)`);
}
if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problema(s). Nada foi gerado.`); process.exit(1); }

const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";
const total = topics.reduce((s, t) => s + t.words.length, 0);
let sql = `-- ============================================================
--  Gamifica · Roleta do Abecedário
--  2º arquivo: CONTEÚDO do 1º ao 9º ano. Importe DEPOIS de roleta_tabelas.sql.
--
--  ${SUBJECTS.length} disciplinas, ${topics.length} matérias, ${total} palavras com dica.
--  Só INSERT em tabelas roleta_. Pode ser importado mais de uma vez:
--  o que já existe é mantido (INSERT IGNORE), nada é apagado nem alterado.
--  Arquivo gerado por tools/gerar_sql.mjs a partir de sql/conteudo_fonte.txt.
-- ============================================================
SET NAMES utf8mb4;

-- Disciplinas
INSERT IGNORE INTO roleta_disciplinas (slug, nome, icone, ordem) VALUES
${SUBJECTS.map(([slug, name, icon], i) => `  (${q(slug)}, ${q(name)}, ${q(icon)}, ${i + 1})`).join(',\n')};

-- Disciplinas de cada ano (Língua Inglesa do 6º ao 9º)
INSERT IGNORE INTO roleta_ano_disciplina (ano, disciplina_id)
SELECT a.ano, d.id FROM roleta_disciplinas d
JOIN (SELECT 1 AS ano UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
WHERE d.slug <> 'lingua-inglesa' OR a.ano >= 6;
`;
let year = 0; const order = {};
for (const t of topics) {
  if (t.year !== year) { year = t.year; sql += `\n-- ───────────── ${year}º ano ─────────────\n`; }
  const k = `${t.year}|${t.slug}`; order[k] = (order[k] || 0) + 1;
  sql += `\nSET @d := (SELECT id FROM roleta_disciplinas WHERE slug = ${q(t.slug)});\n`;
  sql += `INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (${t.year}, @d, ${q(t.name)}, ${order[k]});\n`;
  sql += `SET @m := (SELECT id FROM roleta_materias WHERE ano = ${t.year} AND disciplina_id = @d AND nome = ${q(t.name)});\n`;
  sql += `INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES\n` + t.words.map((w) => `  (@m, ${q(w.answer)}, ${q(w.norm)}, ${q(w.hint)})`).join(',\n') + ';\n';
}
sql += '\n-- FIM.\n';
writeFileSync(join(root, 'sql/roleta_conteudo.sql'), sql);
const byYear = {}; for (const t of topics) byYear[t.year] = (byYear[t.year] || 0) + t.words.length;
console.log(`sql/roleta_conteudo.sql gerado: ${topics.length} matérias, ${total} palavras.`);
console.log('Palavras por ano:', Object.entries(byYear).map(([y, n]) => `${y}º: ${n}`).join(' · '));
const longest = topics.flatMap((t) => t.words).sort((a, b) => b.norm.length - a.norm.length)[0];
console.log(`Resposta mais longa: ${longest.answer} (${panelLines(longest.norm).length} linhas no painel).`);
