-- ============================================================
--  Gamifica · Roleta do Abecedário
--  2º arquivo: CONTEÚDO do 1º ao 9º ano. Importe DEPOIS de roleta_tabelas.sql.
--
--  8 disciplinas, 134 matérias, 670 palavras com dica.
--  Só INSERT em tabelas roleta_. Pode ser importado mais de uma vez:
--  o que já existe é mantido (INSERT IGNORE), nada é apagado nem alterado.
--  Arquivo gerado por tools/gerar_sql.mjs a partir de sql/conteudo_fonte.txt.
-- ============================================================
SET NAMES utf8mb4;

-- Disciplinas
INSERT IGNORE INTO roleta_disciplinas (slug, nome, icone, ordem) VALUES
  ('lingua-portuguesa', 'Língua Portuguesa', '📖', 1),
  ('matematica', 'Matemática', '🔢', 2),
  ('ciencias', 'Ciências', '🔬', 3),
  ('historia', 'História', '🏛️', 4),
  ('geografia', 'Geografia', '🌎', 5),
  ('arte', 'Arte', '🎨', 6),
  ('educacao-fisica', 'Educação Física', '⚽', 7),
  ('lingua-inglesa', 'Língua Inglesa', '💬', 8);

-- Disciplinas de cada ano (Língua Inglesa do 6º ao 9º)
INSERT IGNORE INTO roleta_ano_disciplina (ano, disciplina_id)
SELECT a.ano, d.id FROM roleta_disciplinas d
JOIN (SELECT 1 AS ano UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
WHERE d.slug <> 'lingua-inglesa' OR a.ano >= 6;

-- ───────────── 1º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Alfabeto e sons das letras', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Alfabeto e sons das letras');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'VOGAL', 'VOGAL', 'A, E, I, O e U: cada uma é uma…'),
  (@m, 'LETRA', 'LETRA', 'O alfabeto tem 26 delas.'),
  (@m, 'SOM', 'SOM', 'O que a gente ouve quando alguém fala.'),
  (@m, 'RIMA', 'RIMA', 'Gato e pato combinam no final: isso é uma…'),
  (@m, 'NOME', 'NOME', 'Cada pessoa tem o seu e escreve no caderno.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Palavras do dia a dia', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Palavras do dia a dia');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'BOLA', 'BOLA', 'Brinquedo redondo que rola e pula.'),
  (@m, 'CASA', 'CASA', 'Lugar onde a gente mora.'),
  (@m, 'GATO', 'GATO', 'Bicho que faz miau.'),
  (@m, 'LIVRO', 'LIVRO', 'Tem páginas e histórias para ler.'),
  (@m, 'PATO', 'PATO', 'Ave que nada e faz quá-quá.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Números e contagem', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Números e contagem');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'DOIS', 'DOIS', 'Um mais um.'),
  (@m, 'CINCO', 'CINCO', 'Quantos dedos tem uma mão.'),
  (@m, 'DEZ', 'DEZ', 'Quantos dedos têm as duas mãos juntas.'),
  (@m, 'ZERO', 'ZERO', 'Número que mostra que não há nada.'),
  (@m, 'DÚZIA', 'DUZIA', 'Doze ovos formam uma…');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Figuras geométricas', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Figuras geométricas');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CUBO', 'CUBO', 'Tem seis faces quadradas, como um dado.'),
  (@m, 'CONE', 'CONE', 'Forma da casquinha de sorvete.'),
  (@m, 'LADO', 'LADO', 'O quadrado tem quatro iguais.'),
  (@m, 'RETA', 'RETA', 'Linha que não faz curva.'),
  (@m, 'CANTO', 'CANTO', 'Ponta onde dois lados se encontram.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Corpo humano', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Corpo humano');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MÃO', 'MAO', 'Tem cinco dedos e serve para pegar.'),
  (@m, 'OLHO', 'OLHO', 'Com ele a gente enxerga.'),
  (@m, 'NARIZ', 'NARIZ', 'Serve para respirar e sentir cheiros.'),
  (@m, 'DENTE', 'DENTE', 'A gente escova depois de comer.'),
  (@m, 'PELE', 'PELE', 'Cobre o corpo inteiro.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Dia e noite', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Dia e noite');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SOL', 'SOL', 'Estrela que ilumina o dia.'),
  (@m, 'LUA', 'LUA', 'Aparece no céu escuro e muda de forma.'),
  (@m, 'NOITE', 'NOITE', 'Hora em que o céu fica escuro.'),
  (@m, 'MANHÃ', 'MANHA', 'Começo do dia, quando acordamos.'),
  (@m, 'TARDE', 'TARDE', 'Vem depois do almoço.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Minha família', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Minha família');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MÃE', 'MAE', 'Mulher que tem filhos.'),
  (@m, 'PAI', 'PAI', 'Homem que tem filhos.'),
  (@m, 'AVÓ', 'AVO', 'Mãe da sua mãe ou do seu pai.'),
  (@m, 'IRMÃO', 'IRMAO', 'Filho dos mesmos pais que você.'),
  (@m, 'PRIMO', 'PRIMO', 'Filho do tio ou da tia.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'A escola', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'A escola');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SALA', 'SALA', 'Lugar da escola onde a turma estuda.'),
  (@m, 'AULA', 'AULA', 'Tempo em que a professora ensina.'),
  (@m, 'LÁPIS', 'LAPIS', 'Serve para escrever e pode ser apontado.'),
  (@m, 'PÁTIO', 'PATIO', 'Espaço da escola para brincar no intervalo.'),
  (@m, 'TURMA', 'TURMA', 'Grupo de alunos que estuda junto.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'O lugar onde moro', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'O lugar onde moro');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'RUA', 'RUA', 'Caminho por onde passam carros e pessoas.'),
  (@m, 'BAIRRO', 'BAIRRO', 'Parte da cidade onde ficam as casas vizinhas.'),
  (@m, 'PRAÇA', 'PRACA', 'Lugar aberto com bancos e árvores.'),
  (@m, 'PONTE', 'PONTE', 'Passagem construída sobre um rio.'),
  (@m, 'CIDADE', 'CIDADE', 'Lugar com muitas ruas, casas e lojas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Paisagens e tempo', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Paisagens e tempo');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'RIO', 'RIO', 'Água doce que corre até o mar.'),
  (@m, 'MAR', 'MAR', 'Água salgada que banha a praia.'),
  (@m, 'CHUVA', 'CHUVA', 'Água que cai das nuvens.'),
  (@m, 'VENTO', 'VENTO', 'Ar em movimento que balança as árvores.'),
  (@m, 'MORRO', 'MORRO', 'Elevação de terra, menor que a montanha.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Cores e formas', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Cores e formas');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'AZUL', 'AZUL', 'Cor do céu em dia claro.'),
  (@m, 'VERDE', 'VERDE', 'Cor das folhas das árvores.'),
  (@m, 'TINTA', 'TINTA', 'Líquido colorido usado para pintar.'),
  (@m, 'PINCEL', 'PINCEL', 'Tem cabo e pelos e espalha a cor no papel.'),
  (@m, 'LINHA', 'LINHA', 'Risco comprido feito com o lápis.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Sons e música', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Sons e música');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'VOZ', 'VOZ', 'Com ela a gente fala e canta.'),
  (@m, 'RITMO', 'RITMO', 'Batida que se repete na música.'),
  (@m, 'PALMA', 'PALMA', 'Som de bater uma mão na outra.'),
  (@m, 'TAMBOR', 'TAMBOR', 'Instrumento que se toca batendo.'),
  (@m, 'FLAUTA', 'FLAUTA', 'Instrumento de sopro com furinhos.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Brincadeiras e jogos', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Brincadeiras e jogos');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PIPA', 'PIPA', 'Brinquedo de papel que voa preso a uma linha.'),
  (@m, 'PIÃO', 'PIAO', 'Brinquedo que gira na ponta.'),
  (@m, 'CORDA', 'CORDA', 'Serve para pular ou brincar de cabo de guerra.'),
  (@m, 'PIQUE', 'PIQUE', 'Brincadeira de correr para pegar o colega.'),
  (@m, 'RODA', 'RODA', 'Brincadeira de mãos dadas em círculo, cantando.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (1, @d, 'Movimentos do corpo', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 1 AND disciplina_id = @d AND nome = 'Movimentos do corpo');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PULAR', 'PULAR', 'Tirar os dois pés do chão.'),
  (@m, 'CORRER', 'CORRER', 'Ir bem depressa com as pernas.'),
  (@m, 'ANDAR', 'ANDAR', 'Ir de um lugar a outro dando passos.'),
  (@m, 'GIRAR', 'GIRAR', 'Dar voltas no mesmo lugar.'),
  (@m, 'ROLAR', 'ROLAR', 'Virar o corpo deitado pelo chão.');

-- ───────────── 2º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Sílabas, frases e textos', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Sílabas, frases e textos');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SÍLABA', 'SILABA', 'Pedacinho da palavra: bo-la tem duas.'),
  (@m, 'FRASE', 'FRASE', 'Conjunto de palavras com sentido completo.'),
  (@m, 'PONTO', 'PONTO', 'Sinal que encerra o que foi escrito.'),
  (@m, 'TEXTO', 'TEXTO', 'Várias frases sobre um mesmo assunto.'),
  (@m, 'TÍTULO', 'TITULO', 'Nome que vem no começo da história.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Histórias e leitura', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Histórias e leitura');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CONTO', 'CONTO', 'História curta inventada.'),
  (@m, 'FADA', 'FADA', 'Personagem com varinha mágica.'),
  (@m, 'REI', 'REI', 'Usa coroa e mora no castelo.'),
  (@m, 'LOBO', 'LOBO', 'Animal que assusta os três porquinhos.'),
  (@m, 'FIM', 'FIM', 'Palavra que aparece quando a história acaba.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Somar e subtrair', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Somar e subtrair');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SOMA', 'SOMA', 'Resultado de juntar quantidades.'),
  (@m, 'MAIS', 'MAIS', 'Nome do sinal +.'),
  (@m, 'MENOS', 'MENOS', 'Nome do sinal −.'),
  (@m, 'DOBRO', 'DOBRO', 'Duas vezes a mesma quantidade.'),
  (@m, 'METADE', 'METADE', 'Uma das duas partes iguais de um inteiro.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Medidas e tempo', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Medidas e tempo');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'HORA', 'HORA', 'Tem sessenta minutos.'),
  (@m, 'DIA', 'DIA', 'Tem vinte e quatro horas.'),
  (@m, 'MÊS', 'MES', 'Janeiro é o primeiro do ano.'),
  (@m, 'METRO', 'METRO', 'Unidade para medir comprimento.'),
  (@m, 'LITRO', 'LITRO', 'Unidade para medir líquidos.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Plantas', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Plantas');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'RAIZ', 'RAIZ', 'Parte da planta que fica dentro da terra.'),
  (@m, 'FOLHA', 'FOLHA', 'Parte verde e fina da planta.'),
  (@m, 'FLOR', 'FLOR', 'Parte colorida e perfumada da planta.'),
  (@m, 'FRUTO', 'FRUTO', 'Guarda as sementes da planta.'),
  (@m, 'CAULE', 'CAULE', 'Sustenta a planta; na árvore é o tronco.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Animais', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Animais');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'AVE', 'AVE', 'Animal com penas e bico.'),
  (@m, 'PEIXE', 'PEIXE', 'Vive na água e tem escamas.'),
  (@m, 'SAPO', 'SAPO', 'Anfíbio que pula e coaxa.'),
  (@m, 'COBRA', 'COBRA', 'Réptil sem pernas que rasteja.'),
  (@m, 'INSETO', 'INSETO', 'Animal pequeno com seis patas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'O tempo passa', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'O tempo passa');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ONTEM', 'ONTEM', 'O dia antes de hoje.'),
  (@m, 'HOJE', 'HOJE', 'O dia em que estamos.'),
  (@m, 'ANO', 'ANO', 'Tem doze meses.'),
  (@m, 'IDADE', 'IDADE', 'Quanto tempo de vida uma pessoa tem.'),
  (@m, 'ANTIGO', 'ANTIGO', 'Que existe há muito tempo.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Vida em comunidade', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Vida em comunidade');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'REGRA', 'REGRA', 'Combinado que todos devem seguir.'),
  (@m, 'AMIGO', 'AMIGO', 'Pessoa de quem a gente gosta e em quem confia.'),
  (@m, 'FESTA', 'FESTA', 'Reunião para comemorar.'),
  (@m, 'GRUPO', 'GRUPO', 'Várias pessoas reunidas.'),
  (@m, 'AJUDA', 'AJUDA', 'O que oferecemos a quem precisa.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Meios de transporte', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Meios de transporte');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'TREM', 'TREM', 'Anda sobre trilhos.'),
  (@m, 'BARCO', 'BARCO', 'Transporte que navega na água.'),
  (@m, 'AVIÃO', 'AVIAO', 'Transporte que voa.'),
  (@m, 'ÔNIBUS', 'ONIBUS', 'Leva muitos passageiros pelas ruas.'),
  (@m, 'METRÔ', 'METRO', 'Transporte rápido da cidade, muitas vezes debaixo da terra.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Orientação e localização', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Orientação e localização');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MAPA', 'MAPA', 'Desenho que representa um lugar visto de cima.'),
  (@m, 'NORTE', 'NORTE', 'Direção para onde aponta a bússola.'),
  (@m, 'SUL', 'SUL', 'Direção oposta à que a bússola aponta.'),
  (@m, 'LESTE', 'LESTE', 'Lado onde o Sol nasce.'),
  (@m, 'OESTE', 'OESTE', 'Lado onde o Sol se põe.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Dança e teatro', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Dança e teatro');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'DANÇA', 'DANCA', 'Arte de mover o corpo no ritmo da música.'),
  (@m, 'PALCO', 'PALCO', 'Lugar onde os artistas se apresentam.'),
  (@m, 'TEATRO', 'TEATRO', 'Arte de representar histórias para o público.'),
  (@m, 'ATOR', 'ATOR', 'Pessoa que representa um personagem.'),
  (@m, 'PASSO', 'PASSO', 'Cada movimento dos pés ao dançar.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Desenho e pintura', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Desenho e pintura');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PAPEL', 'PAPEL', 'Folha onde a gente desenha.'),
  (@m, 'TELA', 'TELA', 'Tecido esticado onde o pintor trabalha.'),
  (@m, 'GIZ', 'GIZ', 'Bastão para riscar a lousa ou o chão.'),
  (@m, 'COR', 'COR', 'Vermelho, azul e amarelo: cada um é uma…'),
  (@m, 'FORMA', 'FORMA', 'Círculo e quadrado: cada um é uma…');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Jogos com bola', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Jogos com bola');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'GOL', 'GOL', 'Ponto do futebol.'),
  (@m, 'CHUTE', 'CHUTE', 'Bater na bola com o pé.'),
  (@m, 'PASSE', 'PASSE', 'Mandar a bola para um colega.'),
  (@m, 'REDE', 'REDE', 'Fica presa na trave ou no meio da quadra.'),
  (@m, 'TIME', 'TIME', 'Grupo que joga junto.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (2, @d, 'Ginástica', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 2 AND disciplina_id = @d AND nome = 'Ginástica');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SALTO', 'SALTO', 'Pulo dado na ginástica.'),
  (@m, 'PONTE', 'PONTE', 'Posição com mãos e pés no chão e barriga para cima.'),
  (@m, 'ARCO', 'ARCO', 'Aro que a ginasta gira e lança.'),
  (@m, 'FITA', 'FITA', 'Tira comprida que a ginasta balança no ar.'),
  (@m, 'PARADA', 'PARADA', 'Ficar de cabeça para baixo, apoiado nas mãos.');

-- ───────────── 3º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Classes de palavras', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Classes de palavras');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SINGULAR', 'SINGULAR', 'Indica um só: casa, e não casas.'),
  (@m, 'PLURAL', 'PLURAL', 'Indica mais de um: casas, livros.'),
  (@m, 'ADJETIVO', 'ADJETIVO', 'Palavra que dá qualidade ao nome: bonito, alto.'),
  (@m, 'FEMININO', 'FEMININO', 'Gênero de menina, gata e professora.'),
  (@m, 'MASCULINO', 'MASCULINO', 'Gênero de menino, gato e professor.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Gêneros textuais', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Gêneros textuais');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CARTA', 'CARTA', 'Texto enviado a alguém, com saudação e despedida.'),
  (@m, 'BILHETE', 'BILHETE', 'Recado curto escrito.'),
  (@m, 'RECEITA', 'RECEITA', 'Texto que ensina a preparar um prato.'),
  (@m, 'FÁBULA', 'FABULA', 'História em que animais falam e que traz uma moral.'),
  (@m, 'POEMA', 'POEMA', 'Texto em versos e estrofes.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Multiplicação e divisão', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Multiplicação e divisão');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'VEZES', 'VEZES', 'Nome do sinal ×.'),
  (@m, 'PRODUTO', 'PRODUTO', 'Resultado da multiplicação.'),
  (@m, 'TABUADA', 'TABUADA', 'Lista das multiplicações de um número.'),
  (@m, 'DIVISÃO', 'DIVISAO', 'Operação de repartir em partes iguais.'),
  (@m, 'RESTO', 'RESTO', 'O que sobra quando a conta de repartir não é exata.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Sistema de numeração', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Sistema de numeração');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'UNIDADE', 'UNIDADE', 'Primeira ordem dos números.'),
  (@m, 'DEZENA', 'DEZENA', 'Grupo de dez.'),
  (@m, 'CENTENA', 'CENTENA', 'Grupo de cem.'),
  (@m, 'MILHAR', 'MILHAR', 'Grupo de mil.'),
  (@m, 'ALGARISMO', 'ALGARISMO', 'Cada símbolo de 0 a 9 usado para escrever números.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Animais vertebrados', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Animais vertebrados');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MAMÍFERO', 'MAMIFERO', 'Animal que mama quando filhote.'),
  (@m, 'RÉPTIL', 'REPTIL', 'Jacaré e tartaruga pertencem a este grupo.'),
  (@m, 'ANFÍBIO', 'ANFIBIO', 'Sapo e rã pertencem a este grupo.'),
  (@m, 'ESQUELETO', 'ESQUELETO', 'Conjunto dos ossos do corpo.'),
  (@m, 'VÉRTEBRA', 'VERTEBRA', 'Cada osso da coluna.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Luz e som', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Luz e som');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SOMBRA', 'SOMBRA', 'Parte escura formada quando um objeto barra a luz.'),
  (@m, 'ESPELHO', 'ESPELHO', 'Superfície que reflete a imagem.'),
  (@m, 'ECO', 'ECO', 'Som que bate e volta.'),
  (@m, 'VIBRAÇÃO', 'VIBRACAO', 'Movimento rápido de vai e vem que produz som.'),
  (@m, 'OUVIDO', 'OUVIDO', 'Órgão da audição.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Patrimônio e memória', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Patrimônio e memória');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MUSEU', 'MUSEU', 'Lugar que guarda objetos antigos e obras de arte.'),
  (@m, 'MEMÓRIA', 'MEMORIA', 'Lembrança do que aconteceu.'),
  (@m, 'MONUMENTO', 'MONUMENTO', 'Construção feita para lembrar pessoas ou fatos.'),
  (@m, 'TRADIÇÃO', 'TRADICAO', 'Costume passado de geração em geração.'),
  (@m, 'FOTO', 'FOTO', 'Imagem que registra um momento.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'O município', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'O município');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PREFEITO', 'PREFEITO', 'Quem governa a cidade.'),
  (@m, 'MUNICÍPIO', 'MUNICIPIO', 'Cidade junto com a sua zona rural.'),
  (@m, 'CÂMARA', 'CAMARA', 'Onde são feitas as leis da cidade.'),
  (@m, 'VEREADOR', 'VEREADOR', 'Quem faz as leis da cidade.'),
  (@m, 'IMIGRANTE', 'IMIGRANTE', 'Pessoa que vem morar em outro país.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Campo e cidade', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Campo e cidade');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'RURAL', 'RURAL', 'Zona do campo.'),
  (@m, 'URBANO', 'URBANO', 'Relativo à cidade.'),
  (@m, 'FAZENDA', 'FAZENDA', 'Grande propriedade no campo.'),
  (@m, 'INDÚSTRIA', 'INDUSTRIA', 'Lugar onde se fabricam produtos.'),
  (@m, 'COMÉRCIO', 'COMERCIO', 'Atividade de comprar e vender.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Água e ambiente', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Água e ambiente');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'NASCENTE', 'NASCENTE', 'Lugar onde o rio começa.'),
  (@m, 'POLUIÇÃO', 'POLUICAO', 'Sujeira que estraga a água, o ar e o solo.'),
  (@m, 'LIXO', 'LIXO', 'O que jogamos fora.'),
  (@m, 'RECICLAR', 'RECICLAR', 'Transformar material usado em produto novo.'),
  (@m, 'ESGOTO', 'ESGOTO', 'Água suja que sai das casas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Artes visuais', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Artes visuais');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ESCULTURA', 'ESCULTURA', 'Obra de arte em três dimensões.'),
  (@m, 'MOSAICO', 'MOSAICO', 'Imagem feita com pedacinhos coloridos.'),
  (@m, 'COLAGEM', 'COLAGEM', 'Técnica de colar papéis e figuras.'),
  (@m, 'RETRATO', 'RETRATO', 'Imagem do rosto de uma pessoa.'),
  (@m, 'ARGILA', 'ARGILA', 'Barro usado para modelar.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Música', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Música');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MELODIA', 'MELODIA', 'Sequência de notas que a gente canta.'),
  (@m, 'VIOLÃO', 'VIOLAO', 'Instrumento de seis cordas.'),
  (@m, 'PIANO', 'PIANO', 'Instrumento de teclas pretas e brancas.'),
  (@m, 'CORAL', 'CORAL', 'Grupo de pessoas que cantam juntas.'),
  (@m, 'PANDEIRO', 'PANDEIRO', 'Instrumento redondo com platinelas, usado no samba.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Jogos e brincadeiras populares', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Jogos e brincadeiras populares');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'AMARELINHA', 'AMARELINHA', 'Brincadeira de pular casas riscadas no chão.'),
  (@m, 'PETECA', 'PETECA', 'Brinquedo de origem indígena rebatido com a mão.'),
  (@m, 'QUEIMADA', 'QUEIMADA', 'Jogo de acertar o adversário com a bola.'),
  (@m, 'BAMBOLÊ', 'BAMBOLE', 'Aro que se gira na cintura.'),
  (@m, 'CABRA-CEGA', 'CABRA-CEGA', 'Brincadeira de procurar os colegas de olhos vendados.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (3, @d, 'Esportes', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 3 AND disciplina_id = @d AND nome = 'Esportes');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'VÔLEI', 'VOLEI', 'Esporte em que a bola passa por cima da rede.'),
  (@m, 'BASQUETE', 'BASQUETE', 'Esporte em que se faz cesta.'),
  (@m, 'HANDEBOL', 'HANDEBOL', 'Esporte de gol jogado com as mãos.'),
  (@m, 'NATAÇÃO', 'NATACAO', 'Esporte praticado na piscina.'),
  (@m, 'ATLETISMO', 'ATLETISMO', 'Reúne corridas, saltos e lançamentos.');

-- ───────────── 4º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Pontuação e acentuação', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Pontuação e acentuação');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'VÍRGULA', 'VIRGULA', 'Sinal que marca uma pequena pausa.'),
  (@m, 'ACENTO', 'ACENTO', 'Sinal gráfico que aparece em café e avô.'),
  (@m, 'PARÁGRAFO', 'PARAGRAFO', 'Bloco de texto que começa com recuo.'),
  (@m, 'TRAVESSÃO', 'TRAVESSAO', 'Sinal que marca a fala do personagem.'),
  (@m, 'TÔNICA', 'TONICA', 'Sílaba pronunciada com mais força.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Classes de palavras', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Classes de palavras');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'VERBO', 'VERBO', 'Palavra que indica ação, como correr.'),
  (@m, 'PRONOME', 'PRONOME', 'Palavra que fica no lugar do nome: ele, nós.'),
  (@m, 'SINÔNIMO', 'SINONIMO', 'Palavra de sentido parecido.'),
  (@m, 'ANTÔNIMO', 'ANTONIMO', 'Palavra de sentido contrário.'),
  (@m, 'ARTIGO', 'ARTIGO', 'O, a, um, uma.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Frações e decimais', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Frações e decimais');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'FRAÇÃO', 'FRACAO', 'Número que representa partes de um inteiro.'),
  (@m, 'TERÇO', 'TERCO', 'Uma de três partes iguais.'),
  (@m, 'DECIMAL', 'DECIMAL', 'Número escrito com vírgula.'),
  (@m, 'NUMERADOR', 'NUMERADOR', 'Termo de cima, que indica as partes tomadas.'),
  (@m, 'INTEIRO', 'INTEIRO', 'O todo, antes de ser repartido.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Geometria e medidas', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Geometria e medidas');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ÂNGULO', 'ANGULO', 'Abertura entre duas linhas que se encontram.'),
  (@m, 'PERÍMETRO', 'PERIMETRO', 'Soma dos lados de uma figura.'),
  (@m, 'ÁREA', 'AREA', 'Medida da superfície.'),
  (@m, 'SIMETRIA', 'SIMETRIA', 'Quando um lado é igual ao outro, como no espelho.'),
  (@m, 'VÉRTICE', 'VERTICE', 'Ponto de encontro de dois lados.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Cadeia alimentar e microrganismos', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Cadeia alimentar e microrganismos');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PRODUTOR', 'PRODUTOR', 'Ser vivo que fabrica o próprio alimento.'),
  (@m, 'CONSUMIDOR', 'CONSUMIDOR', 'Ser vivo que se alimenta de outros.'),
  (@m, 'FUNGO', 'FUNGO', 'Cogumelo e bolor pertencem a este grupo.'),
  (@m, 'BACTÉRIA', 'BACTERIA', 'Ser microscópico de uma só célula.'),
  (@m, 'PREDADOR', 'PREDADOR', 'Animal que caça outros para comer.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Misturas e transformações', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Misturas e transformações');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MISTURA', 'MISTURA', 'Junção de duas ou mais substâncias.'),
  (@m, 'FILTRAÇÃO', 'FILTRACAO', 'Separa o sólido do líquido com um coador.'),
  (@m, 'SÓLIDO', 'SOLIDO', 'Estado físico do gelo.'),
  (@m, 'LÍQUIDO', 'LIQUIDO', 'Estado físico da água da torneira.'),
  (@m, 'VAPOR', 'VAPOR', 'Água no estado gasoso.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Primeiros povos do Brasil', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Primeiros povos do Brasil');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'INDÍGENA', 'INDIGENA', 'Povo que já vivia no Brasil antes de 1500.'),
  (@m, 'ALDEIA', 'ALDEIA', 'Conjunto de moradias de um povo originário.'),
  (@m, 'OCA', 'OCA', 'Moradia tradicional dos povos originários.'),
  (@m, 'CACIQUE', 'CACIQUE', 'Líder da comunidade.'),
  (@m, 'PAJÉ', 'PAJE', 'Responsável pelas curas e pelos rituais.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Chegada dos portugueses', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Chegada dos portugueses');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CARAVELA', 'CARAVELA', 'Embarcação usada nas Grandes Navegações.'),
  (@m, 'COLÔNIA', 'COLONIA', 'Território dominado por outro país.'),
  (@m, 'PAU-BRASIL', 'PAU-BRASIL', 'Árvore de madeira vermelha que deu nome ao país.'),
  (@m, 'ESCAMBO', 'ESCAMBO', 'Troca de produtos sem usar dinheiro.'),
  (@m, 'ENGENHO', 'ENGENHO', 'Lugar onde se produzia açúcar.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Território brasileiro', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Território brasileiro');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ESTADO', 'ESTADO', 'O Brasil tem vinte e seis, além do Distrito Federal.'),
  (@m, 'CAPITAL', 'CAPITAL', 'Cidade onde fica o governo.'),
  (@m, 'REGIÃO', 'REGIAO', 'O Brasil tem cinco: Norte, Nordeste, Sul, Sudeste e Centro-Oeste.'),
  (@m, 'FRONTEIRA', 'FRONTEIRA', 'Linha que separa dois países.'),
  (@m, 'LITORAL', 'LITORAL', 'Faixa de terra banhada pelo mar.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Relevo e hidrografia', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Relevo e hidrografia');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PLANALTO', 'PLANALTO', 'Terreno alto e mais ou menos plano.'),
  (@m, 'PLANÍCIE', 'PLANICIE', 'Terreno baixo e plano.'),
  (@m, 'MONTANHA', 'MONTANHA', 'Grande elevação do terreno.'),
  (@m, 'AFLUENTE', 'AFLUENTE', 'Rio que deságua em outro rio.'),
  (@m, 'FOZ', 'FOZ', 'Lugar onde o rio termina.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Cultura popular', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Cultura popular');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'FOLCLORE', 'FOLCLORE', 'Conjunto de lendas, festas e costumes de um povo.'),
  (@m, 'CARNAVAL', 'CARNAVAL', 'Festa popular com fantasias e desfiles.'),
  (@m, 'FREVO', 'FREVO', 'Dança de Pernambuco com sombrinha colorida.'),
  (@m, 'CORDEL', 'CORDEL', 'Poesia popular vendida em folhetos.'),
  (@m, 'MÁSCARA', 'MASCARA', 'Cobre o rosto em festas e peças.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Linguagem visual', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Linguagem visual');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'TEXTURA', 'TEXTURA', 'Aspecto da superfície: lisa, áspera, macia.'),
  (@m, 'CONTORNO', 'CONTORNO', 'Linha que marca a borda de uma figura.'),
  (@m, 'PRIMÁRIA', 'PRIMARIA', 'Cor que não se obtém misturando outras.'),
  (@m, 'PAISAGEM', 'PAISAGEM', 'Pintura que mostra um lugar ao ar livre.'),
  (@m, 'GRAVURA', 'GRAVURA', 'Imagem impressa a partir de uma matriz.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Lutas e danças do Brasil', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Lutas e danças do Brasil');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CAPOEIRA', 'CAPOEIRA', 'Mistura de luta, dança e música.'),
  (@m, 'JUDÔ', 'JUDO', 'Luta japonesa de quimono e faixa.'),
  (@m, 'QUADRILHA', 'QUADRILHA', 'Dança típica das festas juninas.'),
  (@m, 'BERIMBAU', 'BERIMBAU', 'Instrumento de uma corda que comanda a roda.'),
  (@m, 'SAMBA', 'SAMBA', 'Ritmo e dança símbolo do Carnaval.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (4, @d, 'Esportes de rede e de taco', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 4 AND disciplina_id = @d AND nome = 'Esportes de rede e de taco');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'TÊNIS', 'TENIS', 'Esporte jogado com bolinha amarela.'),
  (@m, 'RAQUETE', 'RAQUETE', 'Instrumento para rebater a bola.'),
  (@m, 'SAQUE', 'SAQUE', 'Jogada que coloca a bola em jogo.'),
  (@m, 'BEISEBOL', 'BEISEBOL', 'Esporte de taco, luva e bases.'),
  (@m, 'QUADRA', 'QUADRA', 'Lugar onde se joga vôlei e basquete.');

-- ───────────── 5º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Gêneros e leitura', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Gêneros e leitura');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'NOTÍCIA', 'NOTICIA', 'Texto de jornal que informa um fato.'),
  (@m, 'MANCHETE', 'MANCHETE', 'Título principal da primeira página do jornal.'),
  (@m, 'OPINIÃO', 'OPINIAO', 'O que cada um pensa sobre um assunto.'),
  (@m, 'RESUMO', 'RESUMO', 'Texto curto com as ideias principais.'),
  (@m, 'ENTREVISTA', 'ENTREVISTA', 'Conversa com perguntas e respostas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Gramática', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Gramática');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SUJEITO', 'SUJEITO', 'De quem se fala na oração.'),
  (@m, 'PREDICADO', 'PREDICADO', 'O que se diz sobre quem pratica a ação.'),
  (@m, 'ADVÉRBIO', 'ADVERBIO', 'Indica tempo, modo ou lugar: hoje, bem, aqui.'),
  (@m, 'CONJUNÇÃO', 'CONJUNCAO', 'Liga orações: e, mas, porque.'),
  (@m, 'PRETÉRITO', 'PRETERITO', 'Tempo verbal do que já aconteceu.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Números e operações', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Números e operações');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MÚLTIPLO', 'MULTIPLO', 'Resultado de multiplicar um número por outro natural.'),
  (@m, 'DIVISOR', 'DIVISOR', 'Número que divide outro sem deixar resto.'),
  (@m, 'PRIMO', 'PRIMO', 'Número que só se divide por um e por ele mesmo.'),
  (@m, 'POTÊNCIA', 'POTENCIA', 'Multiplicação de fatores iguais.'),
  (@m, 'EXPRESSÃO', 'EXPRESSAO', 'Conta com várias operações e parênteses.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Grandezas e medidas', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Grandezas e medidas');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'VOLUME', 'VOLUME', 'Espaço ocupado por um corpo.'),
  (@m, 'MASSA', 'MASSA', 'Medida em gramas e quilogramas.'),
  (@m, 'QUILÔMETRO', 'QUILOMETRO', 'Mil metros.'),
  (@m, 'CAPACIDADE', 'CAPACIDADE', 'Quanto cabe em um recipiente.'),
  (@m, 'GRAU', 'GRAU', 'Unidade de medida de ângulos e de temperatura.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Corpo humano', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Corpo humano');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CORAÇÃO', 'CORACAO', 'Órgão que bombeia o sangue.'),
  (@m, 'PULMÃO', 'PULMAO', 'Órgão da respiração.'),
  (@m, 'ESTÔMAGO', 'ESTOMAGO', 'Órgão que recebe o alimento engolido.'),
  (@m, 'NUTRIENTE', 'NUTRIENTE', 'Substância do alimento que o corpo aproveita.'),
  (@m, 'DIGESTÃO', 'DIGESTAO', 'Transformação dos alimentos no corpo.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Ciclo da água', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Ciclo da água');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'EVAPORAÇÃO', 'EVAPORACAO', 'Passagem da água do estado líquido para o gasoso.'),
  (@m, 'NUVEM', 'NUVEM', 'Conjunto de gotinhas de água no céu.'),
  (@m, 'GEADA', 'GEADA', 'Camada fina de gelo que cobre as plantas no frio.'),
  (@m, 'GELEIRA', 'GELEIRA', 'Grande massa de gelo.'),
  (@m, 'AQUÍFERO', 'AQUIFERO', 'Reserva de água debaixo da terra.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Cidadania e direitos', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Cidadania e direitos');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CIDADÃO', 'CIDADAO', 'Pessoa com direitos e deveres.'),
  (@m, 'DIREITO', 'DIREITO', 'O que a lei garante a cada pessoa.'),
  (@m, 'DEVER', 'DEVER', 'Obrigação de cada um.'),
  (@m, 'ELEIÇÃO', 'ELEICAO', 'Escolha dos governantes pelo voto.'),
  (@m, 'DEMOCRACIA', 'DEMOCRACIA', 'Governo em que o povo escolhe quem decide.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Registros da história', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Registros da história');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ESCRITA', 'ESCRITA', 'Invenção que permitiu registrar a fala.'),
  (@m, 'CALENDÁRIO', 'CALENDARIO', 'Sistema que organiza dias, meses e anos.'),
  (@m, 'SÉCULO', 'SECULO', 'Período de cem anos.'),
  (@m, 'DOCUMENTO', 'DOCUMENTO', 'Registro que serve de prova do passado.'),
  (@m, 'ORAL', 'ORAL', 'Tradição passada pela fala.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'População brasileira', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'População brasileira');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MIGRAÇÃO', 'MIGRACAO', 'Mudança de pessoas de um lugar para outro.'),
  (@m, 'CENSO', 'CENSO', 'Pesquisa que conta a população.'),
  (@m, 'HABITANTE', 'HABITANTE', 'Pessoa que mora em um lugar.'),
  (@m, 'DENSIDADE', 'DENSIDADE', 'Número de pessoas por área.'),
  (@m, 'ÊXODO', 'EXODO', 'Saída em massa do campo para a cidade.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Energia e tecnologia', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Energia e tecnologia');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PETRÓLEO', 'PETROLEO', 'Óleo escuro de onde vêm a gasolina e o diesel.'),
  (@m, 'USINA', 'USINA', 'Lugar onde se gera energia elétrica.'),
  (@m, 'SOLAR', 'SOLAR', 'Energia captada por painéis nos telhados.'),
  (@m, 'EÓLICA', 'EOLICA', 'Energia produzida pelo vento.'),
  (@m, 'SATÉLITE', 'SATELITE', 'Aparelho em órbita que transmite sinais.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Teatro e circo', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Teatro e circo');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PALHAÇO', 'PALHACO', 'Artista de nariz vermelho que faz rir.'),
  (@m, 'MALABARES', 'MALABARES', 'Arte de jogar e pegar objetos no ar.'),
  (@m, 'CENÁRIO', 'CENARIO', 'Ambiente montado no palco.'),
  (@m, 'FIGURINO', 'FIGURINO', 'Roupas usadas pelos atores.'),
  (@m, 'PLATEIA', 'PLATEIA', 'Público que assiste ao espetáculo.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Patrimônio e matrizes culturais', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Patrimônio e matrizes culturais');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ARTESANATO', 'ARTESANATO', 'Objetos feitos à mão.'),
  (@m, 'CERÂMICA', 'CERAMICA', 'Peças de barro cozido.'),
  (@m, 'GRAFISMO', 'GRAFISMO', 'Desenhos geométricos da pintura corporal indígena.'),
  (@m, 'MARACATU', 'MARACATU', 'Manifestação de Pernambuco com tambores e cortejo.'),
  (@m, 'CESTARIA', 'CESTARIA', 'Arte de trançar fibras.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Ginástica e saúde', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Ginástica e saúde');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'EQUILÍBRIO', 'EQUILIBRIO', 'Capacidade de não cair.'),
  (@m, 'ALONGAR', 'ALONGAR', 'Esticar os músculos.'),
  (@m, 'POSTURA', 'POSTURA', 'Jeito de manter o corpo ao sentar e andar.'),
  (@m, 'CAMBALHOTA', 'CAMBALHOTA', 'Rolamento para a frente.'),
  (@m, 'FLEXÃO', 'FLEXAO', 'Exercício de dobrar e esticar os braços no chão.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (5, @d, 'Esportes coletivos', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 5 AND disciplina_id = @d AND nome = 'Esportes coletivos');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'FUTSAL', 'FUTSAL', 'Futebol de quadra, com cinco jogadores.'),
  (@m, 'GOLEIRO', 'GOLEIRO', 'Jogador que defende a trave.'),
  (@m, 'ÁRBITRO', 'ARBITRO', 'Quem aplica as regras do jogo.'),
  (@m, 'DRIBLE', 'DRIBLE', 'Passar pelo adversário com a bola.'),
  (@m, 'ZAGUEIRO', 'ZAGUEIRO', 'Jogador de defesa.');

-- ───────────── 6º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Estudo da narrativa', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Estudo da narrativa');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'NARRADOR', 'NARRADOR', 'Quem conta a história.'),
  (@m, 'PERSONAGEM', 'PERSONAGEM', 'Quem vive os acontecimentos da história.'),
  (@m, 'ENREDO', 'ENREDO', 'Sequência dos fatos da narrativa.'),
  (@m, 'CLÍMAX', 'CLIMAX', 'Momento de maior tensão.'),
  (@m, 'DESFECHO', 'DESFECHO', 'Final da narrativa.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Morfologia', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Morfologia');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SUBSTANTIVO', 'SUBSTANTIVO', 'Palavra que dá nome a seres e coisas.'),
  (@m, 'NUMERAL', 'NUMERAL', 'Indica quantidade ou ordem.'),
  (@m, 'INTERJEIÇÃO', 'INTERJEICAO', 'Exprime emoção: ah!, oba!'),
  (@m, 'PREPOSIÇÃO', 'PREPOSICAO', 'Liga palavras: de, com, para.'),
  (@m, 'LOCUÇÃO VERBAL', 'LOCUCAO VERBAL', 'Dois verbos que valem por um: vou estudar.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Divisibilidade', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Divisibilidade');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'NÚMERO PRIMO', 'NUMERO PRIMO', 'Só é divisível por um e por ele mesmo.'),
  (@m, 'FATORAÇÃO', 'FATORACAO', 'Escrever um valor como produto de primos.'),
  (@m, 'MÚLTIPLO COMUM', 'MULTIPLO COMUM', 'Aparece na tabuada de dois números ao mesmo tempo.'),
  (@m, 'NÚMERO PAR', 'NUMERO PAR', 'Termina em 0, 2, 4, 6 ou 8.'),
  (@m, 'QUOCIENTE', 'QUOCIENTE', 'Resultado da divisão.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Geometria', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Geometria');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'POLÍGONO', 'POLIGONO', 'Figura plana fechada formada por segmentos.'),
  (@m, 'TRIÂNGULO', 'TRIANGULO', 'Tem três lados.'),
  (@m, 'ÂNGULO RETO', 'ANGULO RETO', 'Mede noventa graus.'),
  (@m, 'PARALELAS', 'PARALELAS', 'Retas que nunca se encontram.'),
  (@m, 'PLANO CARTESIANO', 'PLANO CARTESIANO', 'Formado por dois eixos numerados.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'A célula', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'A célula');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CÉLULA', 'CELULA', 'Menor unidade dos seres vivos.'),
  (@m, 'NÚCLEO', 'NUCLEO', 'Parte que guarda o material genético.'),
  (@m, 'MEMBRANA', 'MEMBRANA', 'Envoltório que controla o que entra e sai.'),
  (@m, 'CITOPLASMA', 'CITOPLASMA', 'Material gelatinoso que preenche o interior.'),
  (@m, 'MICROSCÓPIO', 'MICROSCOPIO', 'Aparelho que amplia o que é muito pequeno.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Planeta Terra', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Planeta Terra');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ROTAÇÃO', 'ROTACAO', 'Giro da Terra em torno de si mesma.'),
  (@m, 'TRANSLAÇÃO', 'TRANSLACAO', 'Volta da Terra ao redor do Sol.'),
  (@m, 'CROSTA TERRESTRE', 'CROSTA TERRESTRE', 'Camada sólida mais externa do planeta.'),
  (@m, 'MANTO', 'MANTO', 'Camada da Terra entre a crosta e o núcleo.'),
  (@m, 'FÓSSIL', 'FOSSIL', 'Resto ou marca de ser vivo muito antigo preservado na rocha.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Primeiros seres humanos', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Primeiros seres humanos');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'NÔMADE', 'NOMADE', 'Quem não tem moradia fixa.'),
  (@m, 'SEDENTÁRIO', 'SEDENTARIO', 'Quem passou a viver em um só lugar.'),
  (@m, 'ARQUEOLOGIA', 'ARQUEOLOGIA', 'Ciência que estuda vestígios de povos antigos.'),
  (@m, 'PINTURA RUPESTRE', 'PINTURA RUPESTRE', 'Desenho feito nas paredes das cavernas.'),
  (@m, 'AGRICULTURA', 'AGRICULTURA', 'Cultivo da terra, que permitiu fixar moradia.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Antiguidade', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Antiguidade');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'FARAÓ', 'FARAO', 'Rei do Egito Antigo.'),
  (@m, 'PIRÂMIDE', 'PIRAMIDE', 'Túmulo monumental dos reis egípcios.'),
  (@m, 'MESOPOTÂMIA', 'MESOPOTAMIA', 'Região entre os rios Tigre e Eufrates.'),
  (@m, 'PÓLIS', 'POLIS', 'Cidade-Estado da Grécia Antiga.'),
  (@m, 'IMPÉRIO ROMANO', 'IMPERIO ROMANO', 'Dominou o Mediterrâneo a partir da Península Itálica.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Cartografia', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Cartografia');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ESCALA', 'ESCALA', 'Relação entre o tamanho no mapa e o tamanho real.'),
  (@m, 'LEGENDA', 'LEGENDA', 'Explica os símbolos do mapa.'),
  (@m, 'LATITUDE', 'LATITUDE', 'Distância em graus até a linha do Equador.'),
  (@m, 'LONGITUDE', 'LONGITUDE', 'Distância em graus até o meridiano de Greenwich.'),
  (@m, 'ROSA DOS VENTOS', 'ROSA DOS VENTOS', 'Desenho que indica os pontos cardeais.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Clima e ambiente', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Clima e ambiente');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CLIMA', 'CLIMA', 'Padrão do tempo em um lugar ao longo dos anos.'),
  (@m, 'ATMOSFERA', 'ATMOSFERA', 'Camada de gases que envolve a Terra.'),
  (@m, 'EROSÃO', 'EROSAO', 'Desgaste do solo pela água e pelo vento.'),
  (@m, 'BIOMA', 'BIOMA', 'Grande conjunto de ecossistemas, como a Caatinga.'),
  (@m, 'EFEITO ESTUFA', 'EFEITO ESTUFA', 'Retenção de calor pelos gases do ar.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Artes visuais', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Artes visuais');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PERSPECTIVA', 'PERSPECTIVA', 'Técnica que dá ideia de profundidade.'),
  (@m, 'AQUARELA', 'AQUARELA', 'Tinta diluída em água.'),
  (@m, 'ARTE RUPESTRE', 'ARTE RUPESTRE', 'Primeiras pinturas feitas pela humanidade.'),
  (@m, 'COMPOSIÇÃO', 'COMPOSICAO', 'Organização dos elementos na obra.'),
  (@m, 'AUTORRETRATO', 'AUTORRETRATO', 'Imagem que o artista faz de si mesmo.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Música', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Música');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PARTITURA', 'PARTITURA', 'Registro escrito da música.'),
  (@m, 'COMPASSO', 'COMPASSO', 'Divisão da música em tempos iguais.'),
  (@m, 'TIMBRE', 'TIMBRE', 'Qualidade que diferencia um som de outro.'),
  (@m, 'ORQUESTRA', 'ORQUESTRA', 'Grande conjunto de instrumentos.'),
  (@m, 'PERCUSSÃO', 'PERCUSSAO', 'Instrumentos tocados com batidas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Esportes de marca e precisão', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Esportes de marca e precisão');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SALTO EM ALTURA', 'SALTO EM ALTURA', 'Prova em que se passa por cima de um sarrafo.'),
  (@m, 'REVEZAMENTO', 'REVEZAMENTO', 'Corrida em que se passa o bastão.'),
  (@m, 'ARREMESSO', 'ARREMESSO', 'Lançar o peso o mais longe possível.'),
  (@m, 'BOCHA', 'BOCHA', 'Jogo de aproximar bolas de uma bola menor.'),
  (@m, 'TIRO COM ARCO', 'TIRO COM ARCO', 'Esporte de acertar o alvo com flechas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Aventura e danças urbanas', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Aventura e danças urbanas');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SKATE', 'SKATE', 'Prancha com quatro rodas.'),
  (@m, 'PARKOUR', 'PARKOUR', 'Prática de superar obstáculos da cidade com o corpo.'),
  (@m, 'HIP-HOP', 'HIP-HOP', 'Cultura que reúne rap, grafite e dança de rua.'),
  (@m, 'PATINS', 'PATINS', 'Calçado com rodas.'),
  (@m, 'CAPACETE', 'CAPACETE', 'Protege a cabeça em quedas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-inglesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'Greetings (cumprimentos)', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'Greetings (cumprimentos)');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'HELLO', 'HELLO', 'Cumprimento usado ao encontrar alguém.'),
  (@m, 'GOOD MORNING', 'GOOD MORNING', 'Saudação usada pela manhã.'),
  (@m, 'THANK YOU', 'THANK YOU', 'Expressão para agradecer.'),
  (@m, 'FRIEND', 'FRIEND', 'Amigo, em inglês.'),
  (@m, 'TEACHER', 'TEACHER', 'Professor, em inglês.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-inglesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (6, @d, 'School and colors (escola e cores)', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 6 AND disciplina_id = @d AND nome = 'School and colors (escola e cores)');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PENCIL', 'PENCIL', 'Lápis, em inglês.'),
  (@m, 'BOOK', 'BOOK', 'Livro, em inglês.'),
  (@m, 'YELLOW', 'YELLOW', 'Amarelo, em inglês.'),
  (@m, 'TWELVE', 'TWELVE', 'Doze, em inglês.'),
  (@m, 'CLASSROOM', 'CLASSROOM', 'Sala de aula, em inglês.');

-- ───────────── 7º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Sintaxe', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Sintaxe');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SUJEITO OCULTO', 'SUJEITO OCULTO', 'Não aparece na oração, mas a terminação do verbo o revela.'),
  (@m, 'OBJETO DIRETO', 'OBJETO DIRETO', 'Complemento que se liga ao verbo sem preposição.'),
  (@m, 'VERBO DE LIGAÇÃO', 'VERBO DE LIGACAO', 'Une o sujeito a uma característica: ser, estar.'),
  (@m, 'ADJUNTO ADNOMINAL', 'ADJUNTO ADNOMINAL', 'Termo que acompanha e caracteriza o substantivo.'),
  (@m, 'ORAÇÃO', 'ORACAO', 'Enunciado organizado em torno de um verbo.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Gêneros e recursos', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Gêneros e recursos');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CRÔNICA', 'CRONICA', 'Texto curto sobre fatos do cotidiano.'),
  (@m, 'METÁFORA', 'METAFORA', 'Comparação sem usar a palavra "como".'),
  (@m, 'REPORTAGEM', 'REPORTAGEM', 'Texto jornalístico mais longo e aprofundado.'),
  (@m, 'ARGUMENTO', 'ARGUMENTO', 'Razão usada para defender uma ideia.'),
  (@m, 'ROTEIRO', 'ROTEIRO', 'Texto que orienta a gravação de um filme.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Números inteiros e racionais', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Números inteiros e racionais');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'NÚMERO NEGATIVO', 'NUMERO NEGATIVO', 'Menor que zero.'),
  (@m, 'OPOSTO', 'OPOSTO', 'Mesmo valor com sinal trocado.'),
  (@m, 'MÓDULO', 'MODULO', 'Distância de um valor até o zero.'),
  (@m, 'RACIONAL', 'RACIONAL', 'Pode ser escrito como fração.'),
  (@m, 'RETA NUMÉRICA', 'RETA NUMERICA', 'Linha onde os valores são representados em ordem.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Álgebra e proporção', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Álgebra e proporção');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'EQUAÇÃO', 'EQUACAO', 'Igualdade com um valor desconhecido.'),
  (@m, 'INCÓGNITA', 'INCOGNITA', 'Letra que representa o valor desconhecido.'),
  (@m, 'PROPORÇÃO', 'PROPORCAO', 'Igualdade entre duas razões.'),
  (@m, 'REGRA DE TRÊS', 'REGRA DE TRES', 'Método para achar o quarto valor proporcional.'),
  (@m, 'PORCENTAGEM', 'PORCENTAGEM', 'Razão com denominador cem.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Ecossistemas', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Ecossistemas');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ECOSSISTEMA', 'ECOSSISTEMA', 'Conjunto de seres vivos e do ambiente em que vivem.'),
  (@m, 'CADEIA ALIMENTAR', 'CADEIA ALIMENTAR', 'Sequência de quem se alimenta de quem.'),
  (@m, 'DECOMPOSITOR', 'DECOMPOSITOR', 'Ser que transforma restos em nutrientes.'),
  (@m, 'HABITAT', 'HABITAT', 'Lugar onde uma espécie vive.'),
  (@m, 'BIODIVERSIDADE', 'BIODIVERSIDADE', 'Variedade de seres vivos de um lugar.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Calor e máquinas simples', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Calor e máquinas simples');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ALAVANCA', 'ALAVANCA', 'Barra rígida que gira em torno de um apoio.'),
  (@m, 'TEMPERATURA', 'TEMPERATURA', 'Medida do grau de agitação das partículas.'),
  (@m, 'CONDUÇÃO', 'CONDUCAO', 'Passagem de calor por contato.'),
  (@m, 'ROLDANA', 'ROLDANA', 'Roda com sulco por onde passa uma corda.'),
  (@m, 'PLANO INCLINADO', 'PLANO INCLINADO', 'Rampa que facilita subir cargas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Mundo moderno', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Mundo moderno');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'RENASCIMENTO', 'RENASCIMENTO', 'Movimento que valorizou a arte e a razão a partir do século XIV.'),
  (@m, 'HUMANISMO', 'HUMANISMO', 'Pensamento que coloca o ser humano no centro.'),
  (@m, 'REFORMA PROTESTANTE', 'REFORMA PROTESTANTE', 'Movimento religioso iniciado por Lutero.'),
  (@m, 'MERCANTILISMO', 'MERCANTILISMO', 'Política econômica de acumular metais preciosos.'),
  (@m, 'ABSOLUTISMO', 'ABSOLUTISMO', 'Poder concentrado nas mãos do rei.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'América e colonização', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'América e colonização');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'GRANDES NAVEGAÇÕES', 'GRANDES NAVEGACOES', 'Viagens marítimas europeias dos séculos XV e XVI.'),
  (@m, 'ASTECAS', 'ASTECAS', 'Povo que construiu Tenochtitlán.'),
  (@m, 'INCAS', 'INCAS', 'Povo dos Andes com capital em Cusco.'),
  (@m, 'QUILOMBO', 'QUILOMBO', 'Comunidade formada por pessoas que fugiam da escravidão.'),
  (@m, 'CAPITANIAS HEREDITÁRIAS', 'CAPITANIAS HEREDITARIAS', 'Faixas de terra doadas pelo rei a donatários.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Território e população do Brasil', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Território e população do Brasil');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'URBANIZAÇÃO', 'URBANIZACAO', 'Crescimento das cidades.'),
  (@m, 'MIGRAÇÃO INTERNA', 'MIGRACAO INTERNA', 'Mudança de pessoas dentro do próprio país.'),
  (@m, 'AGRONEGÓCIO', 'AGRONEGOCIO', 'Produção agropecuária em grande escala.'),
  (@m, 'REGIÃO SUDESTE', 'REGIAO SUDESTE', 'Concentra a maior população do país.'),
  (@m, 'TERRAS INDÍGENAS', 'TERRAS INDIGENAS', 'Áreas reservadas aos povos originários.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Biomas brasileiros', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Biomas brasileiros');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'AMAZÔNIA', 'AMAZONIA', 'Maior floresta tropical do mundo.'),
  (@m, 'CERRADO', 'CERRADO', 'Savana do Brasil central.'),
  (@m, 'CAATINGA', 'CAATINGA', 'Bioma do semiárido nordestino.'),
  (@m, 'PANTANAL', 'PANTANAL', 'Maior planície alagável do planeta.'),
  (@m, 'MATA ATLÂNTICA', 'MATA ATLANTICA', 'Floresta da faixa litorânea, hoje muito reduzida.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Teatro e dança', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Teatro e dança');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'IMPROVISAÇÃO', 'IMPROVISACAO', 'Criar a cena na hora, sem texto decorado.'),
  (@m, 'COREOGRAFIA', 'COREOGRAFIA', 'Sequência de movimentos de uma dança.'),
  (@m, 'DRAMATURGIA', 'DRAMATURGIA', 'Arte de escrever peças.'),
  (@m, 'EXPRESSÃO CORPORAL', 'EXPRESSAO CORPORAL', 'Comunicar ideias com gestos e movimentos.'),
  (@m, 'MONÓLOGO', 'MONOLOGO', 'Cena com um só ator falando.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Arte brasileira', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Arte brasileira');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'MODERNISMO', 'MODERNISMO', 'Movimento marcado pela Semana de 1922.'),
  (@m, 'BARROCO', 'BARROCO', 'Estilo das igrejas de Ouro Preto.'),
  (@m, 'XILOGRAVURA', 'XILOGRAVURA', 'Imagem impressa a partir de uma matriz de madeira.'),
  (@m, 'GRAFITE', 'GRAFITE', 'Arte feita com spray nos muros.'),
  (@m, 'ARTE INDÍGENA', 'ARTE INDIGENA', 'Pinturas corporais, cestos e cerâmicas dos povos originários.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Ginástica e saúde', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Ginástica e saúde');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'RESISTÊNCIA', 'RESISTENCIA', 'Capacidade de manter o esforço por muito tempo.'),
  (@m, 'FLEXIBILIDADE', 'FLEXIBILIDADE', 'Capacidade de alongar os músculos.'),
  (@m, 'FREQUÊNCIA CARDÍACA', 'FREQUENCIA CARDIACA', 'Número de batimentos do coração por minuto.'),
  (@m, 'AQUECIMENTO', 'AQUECIMENTO', 'Preparação do corpo antes do exercício.'),
  (@m, 'HIDRATAÇÃO', 'HIDRATACAO', 'Reposição de água no corpo.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Lutas e esportes', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Lutas e esportes');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'HUKA-HUKA', 'HUKA-HUKA', 'Luta tradicional de povos do Xingu.'),
  (@m, 'ESGRIMA', 'ESGRIMA', 'Luta com espada, florete ou sabre.'),
  (@m, 'TATAME', 'TATAME', 'Piso onde se pratica judô.'),
  (@m, 'FAIR PLAY', 'FAIR PLAY', 'Jogo limpo, com respeito às regras e ao adversário.'),
  (@m, 'ESPORTE DE INVASÃO', 'ESPORTE DE INVASAO', 'Categoria do futebol e do handebol.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-inglesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Daily routine (rotina)', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Daily routine (rotina)');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'BREAKFAST', 'BREAKFAST', 'Café da manhã, em inglês.'),
  (@m, 'WAKE UP', 'WAKE UP', 'Acordar, em inglês.'),
  (@m, 'HOMEWORK', 'HOMEWORK', 'Lição de casa, em inglês.'),
  (@m, 'ALWAYS', 'ALWAYS', 'Sempre, em inglês.'),
  (@m, 'WEEKEND', 'WEEKEND', 'Fim de semana, em inglês.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-inglesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (7, @d, 'Food and family (comida e família)', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 7 AND disciplina_id = @d AND nome = 'Food and family (comida e família)');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'BROTHER', 'BROTHER', 'Irmão, em inglês.'),
  (@m, 'GRANDMOTHER', 'GRANDMOTHER', 'Avó, em inglês.'),
  (@m, 'CHICKEN', 'CHICKEN', 'Frango, em inglês.'),
  (@m, 'ORANGE JUICE', 'ORANGE JUICE', 'Suco de laranja, em inglês.'),
  (@m, 'VEGETABLES', 'VEGETABLES', 'Legumes e verduras, em inglês.');

-- ───────────── 8º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Sintaxe do período', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Sintaxe do período');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ORAÇÃO SUBORDINADA', 'ORACAO SUBORDINADA', 'Depende de outra para ter sentido completo.'),
  (@m, 'CONCORDÂNCIA', 'CONCORDANCIA', 'Ajuste entre verbo e sujeito ou entre nome e adjetivo.'),
  (@m, 'REGÊNCIA VERBAL', 'REGENCIA VERBAL', 'Relação entre o verbo e seus complementos.'),
  (@m, 'VOZ PASSIVA', 'VOZ PASSIVA', 'O sujeito sofre a ação.'),
  (@m, 'APOSTO', 'APOSTO', 'Termo que explica outro, entre vírgulas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Gêneros argumentativos', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Gêneros argumentativos');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ARTIGO DE OPINIÃO', 'ARTIGO DE OPINIAO', 'Texto em que o autor defende um ponto de vista.'),
  (@m, 'EDITORIAL', 'EDITORIAL', 'Texto que expressa a posição do jornal.'),
  (@m, 'TESE', 'TESE', 'Ideia central defendida.'),
  (@m, 'IRONIA', 'IRONIA', 'Dizer o contrário do que se pensa.'),
  (@m, 'CARTA ABERTA', 'CARTA ABERTA', 'Texto público dirigido a uma autoridade.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Álgebra', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Álgebra');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'POLINÔMIO', 'POLINOMIO', 'Soma de monômios.'),
  (@m, 'MONÔMIO', 'MONOMIO', 'Expressão algébrica com um só termo.'),
  (@m, 'SISTEMA DE EQUAÇÕES', 'SISTEMA DE EQUACOES', 'Conjunto de igualdades com as mesmas incógnitas.'),
  (@m, 'FATOR COMUM', 'FATOR COMUM', 'Termo que se põe em evidência.'),
  (@m, 'POTENCIAÇÃO', 'POTENCIACAO', 'Operação de base e expoente.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Geometria e estatística', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Geometria e estatística');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CIRCUNFERÊNCIA', 'CIRCUNFERENCIA', 'Linha curva fechada com todos os pontos à mesma distância do centro.'),
  (@m, 'DIÂMETRO', 'DIAMETRO', 'Segmento que passa pelo centro e liga dois pontos da curva.'),
  (@m, 'MÉDIA ARITMÉTICA', 'MEDIA ARITMETICA', 'Soma dos valores dividida pela quantidade deles.'),
  (@m, 'PROBABILIDADE', 'PROBABILIDADE', 'Chance de um evento acontecer.'),
  (@m, 'CONGRUÊNCIA', 'CONGRUENCIA', 'Quando duas figuras têm mesma forma e mesmo tamanho.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Energia e eletricidade', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Energia e eletricidade');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'CIRCUITO ELÉTRICO', 'CIRCUITO ELETRICO', 'Caminho fechado por onde passa a corrente.'),
  (@m, 'CONDUTOR', 'CONDUTOR', 'Material que deixa a eletricidade passar.'),
  (@m, 'ENERGIA RENOVÁVEL', 'ENERGIA RENOVAVEL', 'Vem de fontes que não se esgotam.'),
  (@m, 'RESISTOR', 'RESISTOR', 'Componente que dificulta a passagem da corrente.'),
  (@m, 'HIDRELÉTRICA', 'HIDRELETRICA', 'Usina movida pela força da água.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Sol, Terra e Lua', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Sol, Terra e Lua');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ECLIPSE', 'ECLIPSE', 'Quando um astro encobre outro.'),
  (@m, 'FASES DA LUA', 'FASES DA LUA', 'Nova, crescente, cheia e minguante.'),
  (@m, 'ESTAÇÕES DO ANO', 'ESTACOES DO ANO', 'Primavera, verão, outono e inverno.'),
  (@m, 'MARÉ', 'MARE', 'Subida e descida do nível do mar.'),
  (@m, 'SOLSTÍCIO', 'SOLSTICIO', 'Dia mais longo ou mais curto do ano.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Revoluções e independências', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Revoluções e independências');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ILUMINISMO', 'ILUMINISMO', 'Movimento que defendia a razão e a liberdade no século XVIII.'),
  (@m, 'REVOLUÇÃO FRANCESA', 'REVOLUCAO FRANCESA', 'Derrubou a monarquia em 1789.'),
  (@m, 'REVOLUÇÃO INDUSTRIAL', 'REVOLUCAO INDUSTRIAL', 'Trouxe as fábricas e a máquina a vapor.'),
  (@m, 'INDEPENDÊNCIA', 'INDEPENDENCIA', 'Proclamada no Brasil em 1822.'),
  (@m, 'INCONFIDÊNCIA MINEIRA', 'INCONFIDENCIA MINEIRA', 'Revolta de 1789 em Minas Gerais.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Brasil Império', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Brasil Império');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SEGUNDO REINADO', 'SEGUNDO REINADO', 'Período do governo de Dom Pedro II.'),
  (@m, 'ABOLIÇÃO', 'ABOLICAO', 'Fim legal da escravidão, em 1888.'),
  (@m, 'LEI ÁUREA', 'LEI AUREA', 'Assinada pela princesa Isabel.'),
  (@m, 'CAFÉ', 'CAFE', 'Principal produto de exportação do Império.'),
  (@m, 'GUERRA DO PARAGUAI', 'GUERRA DO PARAGUAI', 'Maior conflito armado da América do Sul.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'População e economia mundial', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'População e economia mundial');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'GLOBALIZAÇÃO', 'GLOBALIZACAO', 'Integração econômica e cultural entre os países.'),
  (@m, 'MULTINACIONAL', 'MULTINACIONAL', 'Empresa que atua em vários países.'),
  (@m, 'REFUGIADO', 'REFUGIADO', 'Pessoa que deixa seu país para fugir de guerra ou perseguição.'),
  (@m, 'BLOCO ECONÔMICO', 'BLOCO ECONOMICO', 'Grupo de países com acordos comerciais.'),
  (@m, 'DESIGUALDADE', 'DESIGUALDADE', 'Diferença de renda e de oportunidades.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'América e África', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'América e África');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'AMÉRICA LATINA', 'AMERICA LATINA', 'Países do continente de língua espanhola, portuguesa e francesa.'),
  (@m, 'SAARA', 'SAARA', 'Maior deserto quente do mundo.'),
  (@m, 'ANDES', 'ANDES', 'Cordilheira da América do Sul.'),
  (@m, 'COLONIALISMO', 'COLONIALISMO', 'Dominação de territórios por potências estrangeiras.'),
  (@m, 'SAVANA', 'SAVANA', 'Vegetação de gramíneas e árvores esparsas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Arte e tecnologia', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Arte e tecnologia');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'FOTOGRAFIA', 'FOTOGRAFIA', 'Imagem registrada pela luz.'),
  (@m, 'CINEMA', 'CINEMA', 'Arte das imagens em movimento.'),
  (@m, 'ANIMAÇÃO', 'ANIMACAO', 'Técnica que dá movimento a desenhos.'),
  (@m, 'INSTALAÇÃO', 'INSTALACAO', 'Obra que ocupa e transforma um espaço.'),
  (@m, 'ARTE DIGITAL', 'ARTE DIGITAL', 'Criada com computadores e programas.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Música e cultura', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Música e cultura');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'BOSSA NOVA', 'BOSSA NOVA', 'Estilo brasileiro surgido no Rio de Janeiro nos anos 1950.'),
  (@m, 'TROPICÁLIA', 'TROPICALIA', 'Movimento musical de Caetano Veloso e Gilberto Gil.'),
  (@m, 'HARMONIA', 'HARMONIA', 'Combinação de sons simultâneos.'),
  (@m, 'SAMBA-ENREDO', 'SAMBA-ENREDO', 'Canção dos desfiles das escolas.'),
  (@m, 'IMPROVISO', 'IMPROVISO', 'Criação musical feita na hora.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Lutas e danças', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Lutas e danças');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'TAEKWONDO', 'TAEKWONDO', 'Luta coreana conhecida pelos chutes.'),
  (@m, 'CARATÊ', 'CARATE', 'Luta japonesa de golpes com mãos e pés.'),
  (@m, 'DANÇA DE SALÃO', 'DANCA DE SALAO', 'Praticada em pares, como o forró.'),
  (@m, 'FORRÓ', 'FORRO', 'Ritmo nordestino dançado ao som de sanfona.'),
  (@m, 'SUMÔ', 'SUMO', 'Luta japonesa em que se empurra o adversário para fora do círculo.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Aventura na natureza', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Aventura na natureza');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ESCALADA', 'ESCALADA', 'Subir paredes de rocha.'),
  (@m, 'TRILHA', 'TRILHA', 'Caminhada por caminhos na natureza.'),
  (@m, 'RAPEL', 'RAPEL', 'Descida por corda em paredões.'),
  (@m, 'CANOAGEM', 'CANOAGEM', 'Remar em caiaque ou canoa.'),
  (@m, 'CORRIDA DE ORIENTAÇÃO', 'CORRIDA DE ORIENTACAO', 'Prova com mapa e bússola.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-inglesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Travel and places (viagens e lugares)', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Travel and places (viagens e lugares)');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'AIRPORT', 'AIRPORT', 'Aeroporto, em inglês.'),
  (@m, 'TICKET', 'TICKET', 'Passagem ou ingresso, em inglês.'),
  (@m, 'YESTERDAY', 'YESTERDAY', 'Ontem, em inglês.'),
  (@m, 'MUSEUM', 'MUSEUM', 'Museu, em inglês.'),
  (@m, 'TOMORROW', 'TOMORROW', 'Amanhã, em inglês.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-inglesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (8, @d, 'Technology (tecnologia)', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 8 AND disciplina_id = @d AND nome = 'Technology (tecnologia)');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'KEYBOARD', 'KEYBOARD', 'Teclado, em inglês.'),
  (@m, 'PASSWORD', 'PASSWORD', 'Senha, em inglês.'),
  (@m, 'SOCIAL MEDIA', 'SOCIAL MEDIA', 'Redes sociais, em inglês.'),
  (@m, 'DOWNLOAD', 'DOWNLOAD', 'Baixar um arquivo, em inglês.'),
  (@m, 'SCREEN', 'SCREEN', 'Tela, em inglês.');

-- ───────────── 9º ano ─────────────

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Coesão e argumentação', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Coesão e argumentação');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'COESÃO', 'COESAO', 'Ligação entre as partes do texto.'),
  (@m, 'COERÊNCIA', 'COERENCIA', 'Lógica entre as ideias do texto.'),
  (@m, 'REFUTAÇÃO', 'REFUTACAO', 'Resposta que derruba a ideia contrária.'),
  (@m, 'CONECTIVO', 'CONECTIVO', 'Palavra que liga orações: portanto, porém.'),
  (@m, 'DISSERTAÇÃO', 'DISSERTACAO', 'Texto que defende uma tese com argumentos.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-portuguesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Literatura e linguagem', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Literatura e linguagem');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'FIGURA DE LINGUAGEM', 'FIGURA DE LINGUAGEM', 'Recurso que dá expressividade ao texto.'),
  (@m, 'HIPÉRBOLE', 'HIPERBOLE', 'Exagero intencional.'),
  (@m, 'ROMANCE', 'ROMANCE', 'Narrativa longa em prosa.'),
  (@m, 'ESTROFE', 'ESTROFE', 'Conjunto de versos.'),
  (@m, 'PARÓDIA', 'PARODIA', 'Recriação de um texto com humor ou crítica.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Funções e equações', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Funções e equações');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'FUNÇÃO', 'FUNCAO', 'Relação em que cada valor de x tem um único y.'),
  (@m, 'EQUAÇÃO DO SEGUNDO GRAU', 'EQUACAO DO SEGUNDO GRAU', 'Tem a incógnita elevada ao quadrado.'),
  (@m, 'PARÁBOLA', 'PARABOLA', 'Gráfico da função quadrática.'),
  (@m, 'RAIZ QUADRADA', 'RAIZ QUADRADA', 'Operação inversa de elevar à segunda potência.'),
  (@m, 'NOTAÇÃO CIENTÍFICA', 'NOTACAO CIENTIFICA', 'Escrita de números com potências de dez.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'matematica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Geometria', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Geometria');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'TEOREMA DE PITÁGORAS', 'TEOREMA DE PITAGORAS', 'Relaciona os lados do triângulo retângulo.'),
  (@m, 'HIPOTENUSA', 'HIPOTENUSA', 'Maior lado do triângulo retângulo.'),
  (@m, 'CATETO', 'CATETO', 'Lado que forma o ângulo reto.'),
  (@m, 'SEMELHANÇA', 'SEMELHANCA', 'Mesma forma, com tamanhos proporcionais.'),
  (@m, 'TRIGONOMETRIA', 'TRIGONOMETRIA', 'Estuda seno, cosseno e tangente.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Matéria e radiações', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Matéria e radiações');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ÁTOMO', 'ATOMO', 'Partícula que forma toda a matéria.'),
  (@m, 'ELÉTRON', 'ELETRON', 'Partícula de carga negativa.'),
  (@m, 'TABELA PERIÓDICA', 'TABELA PERIODICA', 'Organiza os elementos químicos.'),
  (@m, 'REAÇÃO QUÍMICA', 'REACAO QUIMICA', 'Transformação que forma novas substâncias.'),
  (@m, 'RADIAÇÃO', 'RADIACAO', 'Energia que se propaga em ondas, como a luz e os raios X.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'ciencias');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Genética e evolução', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Genética e evolução');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'GENE', 'GENE', 'Trecho do DNA que determina uma característica.'),
  (@m, 'HERANÇA GENÉTICA', 'HERANCA GENETICA', 'Características passadas de pais para filhos.'),
  (@m, 'SELEÇÃO NATURAL', 'SELECAO NATURAL', 'Sobrevivem mais os seres mais adaptados ao ambiente.'),
  (@m, 'CROMOSSOMO', 'CROMOSSOMO', 'Estrutura que carrega o DNA.'),
  (@m, 'MUTAÇÃO', 'MUTACAO', 'Alteração no DNA.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'República brasileira', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'República brasileira');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PROCLAMAÇÃO DA REPÚBLICA', 'PROCLAMACAO DA REPUBLICA', 'Aconteceu em 15 de novembro de 1889.'),
  (@m, 'ERA VARGAS', 'ERA VARGAS', 'Período de 1930 a 1945 no Brasil.'),
  (@m, 'DITADURA MILITAR', 'DITADURA MILITAR', 'Regime que governou o Brasil de 1964 a 1985.'),
  (@m, 'CONSTITUIÇÃO', 'CONSTITUICAO', 'Lei maior do país; a atual é de 1988.'),
  (@m, 'DIRETAS JÁ', 'DIRETAS JA', 'Campanha pelo voto para presidente em 1984.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'historia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Mundo contemporâneo', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Mundo contemporâneo');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PRIMEIRA GUERRA MUNDIAL', 'PRIMEIRA GUERRA MUNDIAL', 'Conflito de 1914 a 1918.'),
  (@m, 'GUERRA FRIA', 'GUERRA FRIA', 'Disputa entre Estados Unidos e União Soviética.'),
  (@m, 'NAZISMO', 'NAZISMO', 'Regime de Hitler na Alemanha.'),
  (@m, 'HOLOCAUSTO', 'HOLOCAUSTO', 'Genocídio de judeus durante o conflito de 1939 a 1945.'),
  (@m, 'DIREITOS HUMANOS', 'DIREITOS HUMANOS', 'Declaração universal aprovada pela ONU em 1948.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Mundo globalizado', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Mundo globalizado');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'UNIÃO EUROPEIA', 'UNIAO EUROPEIA', 'Bloco que adotou o euro.'),
  (@m, 'TIGRES ASIÁTICOS', 'TIGRES ASIATICOS', 'Países da Ásia de rápida industrialização.'),
  (@m, 'FUSO HORÁRIO', 'FUSO HORARIO', 'Faixa do planeta com a mesma hora.'),
  (@m, 'COMÉRCIO EXTERIOR', 'COMERCIO EXTERIOR', 'Compra e venda entre países.'),
  (@m, 'PAÍS EMERGENTE', 'PAIS EMERGENTE', 'Economia em rápido crescimento, como Índia e Brasil.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'geografia');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Ambiente e sustentabilidade', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Ambiente e sustentabilidade');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'AQUECIMENTO GLOBAL', 'AQUECIMENTO GLOBAL', 'Aumento da temperatura média do planeta.'),
  (@m, 'DESMATAMENTO', 'DESMATAMENTO', 'Derrubada de florestas.'),
  (@m, 'CONSUMO CONSCIENTE', 'CONSUMO CONSCIENTE', 'Comprar só o necessário, pensando no ambiente.'),
  (@m, 'MATRIZ ENERGÉTICA', 'MATRIZ ENERGETICA', 'Conjunto das fontes de energia de um país.'),
  (@m, 'CAMADA DE OZÔNIO', 'CAMADA DE OZONIO', 'Protege a Terra dos raios ultravioleta.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Arte contemporânea', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Arte contemporânea');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'PERFORMANCE', 'PERFORMANCE', 'Obra em que o corpo do artista é a ação.'),
  (@m, 'ARTE CONCEITUAL', 'ARTE CONCEITUAL', 'A ideia vale mais que o objeto.'),
  (@m, 'CURADORIA', 'CURADORIA', 'Escolha e organização das obras de uma exposição.'),
  (@m, 'INTERVENÇÃO URBANA', 'INTERVENCAO URBANA', 'Obra feita no espaço da cidade.'),
  (@m, 'VIDEOARTE', 'VIDEOARTE', 'Obra feita com imagens gravadas em movimento.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'arte');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Música e cena', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Música e cena');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ÓPERA', 'OPERA', 'Teatro cantado com orquestra.'),
  (@m, 'TRILHA SONORA', 'TRILHA SONORA', 'Música que acompanha um filme.'),
  (@m, 'SONOPLASTIA', 'SONOPLASTIA', 'Sons e ruídos criados para a cena.'),
  (@m, 'RAP', 'RAP', 'Ritmo e poesia falada sobre uma batida.'),
  (@m, 'MUSICAL', 'MUSICAL', 'Peça que mistura canto, dança e atuação.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Esporte e sociedade', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Esporte e sociedade');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'OLIMPÍADAS', 'OLIMPIADAS', 'Maior evento esportivo, a cada quatro anos.'),
  (@m, 'PARALIMPÍADAS', 'PARALIMPIADAS', 'Jogos disputados por atletas com deficiência.'),
  (@m, 'DOPING', 'DOPING', 'Uso de substâncias proibidas para melhorar o desempenho.'),
  (@m, 'ESPORTE ADAPTADO', 'ESPORTE ADAPTADO', 'Modalidade ajustada para pessoas com deficiência.'),
  (@m, 'GOALBALL', 'GOALBALL', 'Jogo para pessoas com deficiência visual, com bola de guizos.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'educacao-fisica');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Corpo e saúde', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Corpo e saúde');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'SEDENTARISMO', 'SEDENTARISMO', 'Falta de movimento no dia a dia.'),
  (@m, 'ALONGAMENTO', 'ALONGAMENTO', 'Exercício que estica os músculos.'),
  (@m, 'IOGA', 'IOGA', 'Prática indiana de posturas e respiração.'),
  (@m, 'ATIVIDADE AERÓBICA', 'ATIVIDADE AEROBICA', 'Exercício longo que usa oxigênio, como correr.'),
  (@m, 'PILATES', 'PILATES', 'Método de exercícios para fortalecer o centro do corpo.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-inglesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Work and future (trabalho e futuro)', 1);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Work and future (trabalho e futuro)');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'ENGINEER', 'ENGINEER', 'Engenheiro, em inglês.'),
  (@m, 'JOB INTERVIEW', 'JOB INTERVIEW', 'Entrevista de emprego, em inglês.'),
  (@m, 'UNIVERSITY', 'UNIVERSITY', 'Universidade, em inglês.'),
  (@m, 'SKILLS', 'SKILLS', 'Habilidades, em inglês.'),
  (@m, 'VOLUNTEER', 'VOLUNTEER', 'Voluntário, em inglês.');

SET @d := (SELECT id FROM roleta_disciplinas WHERE slug = 'lingua-inglesa');
INSERT IGNORE INTO roleta_materias (ano, disciplina_id, nome, ordem) VALUES (9, @d, 'Environment (meio ambiente)', 2);
SET @m := (SELECT id FROM roleta_materias WHERE ano = 9 AND disciplina_id = @d AND nome = 'Environment (meio ambiente)');
INSERT IGNORE INTO roleta_palavras (materia_id, resposta, resposta_norm, dica) VALUES
  (@m, 'RECYCLE', 'RECYCLE', 'Reciclar, em inglês.'),
  (@m, 'CLIMATE CHANGE', 'CLIMATE CHANGE', 'Mudança climática, em inglês.'),
  (@m, 'RAINFOREST', 'RAINFOREST', 'Floresta tropical, em inglês.'),
  (@m, 'POLLUTION', 'POLLUTION', 'Poluição, em inglês.'),
  (@m, 'ENDANGERED', 'ENDANGERED', 'Ameaçado de extinção, em inglês.');

-- FIM.
