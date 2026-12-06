-- ============================================================
--  Gamifica · Roleta do Abecedário
--  1º arquivo: TABELAS. Importe pelo phpMyAdmin (aba "Importar").
--  Depois importe roleta_conteudo.sql.
--
--  O QUE ESTE SCRIPT FAZ
--   Cria 8 tabelas novas, todas com o prefixo roleta_.
--   Não usa DROP, ALTER, TRUNCATE, UPDATE nem DELETE.
--   Não toca em nenhuma tabela, view ou trigger que já existe.
--   Não cria chave estrangeira para tabelas do Gamifica: guarda só o
--   número (id) do usuário, com índice.
--  Pode ser executado mais de uma vez (CREATE TABLE IF NOT EXISTS).
-- ============================================================
SET NAMES utf8mb4;

-- 1. Disciplinas do jogo ---------------------------------------------------
CREATE TABLE IF NOT EXISTS roleta_disciplinas (
    id        SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug      VARCHAR(40)  NOT NULL COMMENT 'Identificador fixo, ex.: ciencias',
    nome      VARCHAR(60)  NOT NULL,
    icone     VARCHAR(16)  NOT NULL DEFAULT '' COMMENT 'Emoji mostrado junto do nome',
    ordem     SMALLINT     NOT NULL DEFAULT 0,
    ativo     TINYINT(1)   NOT NULL DEFAULT 1,
    UNIQUE KEY uq_roleta_disc_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Quais disciplinas aparecem em cada ano (o professor pode mudar) --------
CREATE TABLE IF NOT EXISTS roleta_ano_disciplina (
    ano           TINYINT UNSIGNED  NOT NULL COMMENT '1 a 9 (Ensino Fundamental)',
    disciplina_id SMALLINT UNSIGNED NOT NULL,
    ativo         TINYINT(1)        NOT NULL DEFAULT 1,
    PRIMARY KEY (ano, disciplina_id),
    CONSTRAINT fk_roleta_anodisc_disc FOREIGN KEY (disciplina_id) REFERENCES roleta_disciplinas(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Matérias (conteúdos) de cada disciplina em cada ano --------------------
CREATE TABLE IF NOT EXISTS roleta_materias (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ano           TINYINT UNSIGNED  NOT NULL,
    disciplina_id SMALLINT UNSIGNED NOT NULL,
    nome          VARCHAR(80)       NOT NULL,
    ordem         SMALLINT          NOT NULL DEFAULT 0,
    ativo         TINYINT(1)        NOT NULL DEFAULT 1,
    criado_por    INT UNSIGNED      NULL COMMENT 'id do usuário do Gamifica; NULL = conteúdo inicial',
    criado_em     DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_roleta_materia (ano, disciplina_id, nome),
    CONSTRAINT fk_roleta_materia_disc FOREIGN KEY (disciplina_id) REFERENCES roleta_disciplinas(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Palavras de cada matéria ------------------------------------------------
CREATE TABLE IF NOT EXISTS roleta_palavras (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    materia_id    INT UNSIGNED NOT NULL,
    resposta      VARCHAR(60)  NOT NULL COMMENT 'Grafia correta, com acentos',
    resposta_norm VARCHAR(60)  NOT NULL COMMENT 'Sem acentos, maiúscula: só A-Z, espaço e hífen',
    dica          VARCHAR(160) NOT NULL,
    ativo         TINYINT(1)   NOT NULL DEFAULT 1,
    criado_por    INT UNSIGNED NULL,
    criado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_roleta_palavra (materia_id, resposta_norm),
    CONSTRAINT fk_roleta_palavra_materia FOREIGN KEY (materia_id) REFERENCES roleta_materias(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Partidas: o servidor guarda a etapa e as letras de cada rodada ---------
CREATE TABLE IF NOT EXISTS roleta_partidas (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    aluno_id      INT UNSIGNED NOT NULL COMMENT 'id do usuário do Gamifica (sem chave estrangeira)',
    palavra_id    INT UNSIGNED NOT NULL,
    lousa         TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '1 = modo lousa do professor (não pontua alunos)',
    etapa         ENUM('aguardando_giro','aguardando_letra','concluida') NOT NULL DEFAULT 'aguardando_giro',
    letras_usadas VARCHAR(26)  NOT NULL DEFAULT '' COMMENT 'Letras já sorteadas ou digitadas, na ordem',
    letras_roleta VARCHAR(26)  NOT NULL DEFAULT '' COMMENT 'As que vieram da roleta (letra bônus)',
    letra_bonus   CHAR(1)      NULL COMMENT 'Última letra sorteada pela roleta',
    pontos        INT UNSIGNED NOT NULL DEFAULT 0,
    giros         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    erros         SMALLINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Letras digitadas que não existiam (só estatística)',
    palpites      SMALLINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Vezes que arriscou a palavra',
    ativa         TINYINT(1)   NULL DEFAULT 1 COMMENT '1 = em andamento; NULL = encerrada',
    iniciada_em   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizada_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    concluida_em  DATETIME     NULL,
    UNIQUE KEY uq_roleta_partida_ativa (aluno_id, lousa, ativa) COMMENT 'No máximo uma partida em andamento por pessoa',
    KEY idx_roleta_partida_aluno (aluno_id, palavra_id),
    CONSTRAINT fk_roleta_partida_palavra FOREIGN KEY (palavra_id) REFERENCES roleta_palavras(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Melhor pontuação de cada aluno em cada palavra --------------------------
CREATE TABLE IF NOT EXISTS roleta_melhores (
    aluno_id        INT UNSIGNED NOT NULL,
    palavra_id      INT UNSIGNED NOT NULL,
    melhor_pontos   INT UNSIGNED NOT NULL DEFAULT 0,
    vezes_concluida SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    primeira_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ultima_em       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (aluno_id, palavra_id),
    KEY idx_roleta_melhor_palavra (palavra_id),
    CONSTRAINT fk_roleta_melhor_palavra FOREIGN KEY (palavra_id) REFERENCES roleta_palavras(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Configuração do jogo (calibração da roleta feita pelo professor) -------
CREATE TABLE IF NOT EXISTS roleta_config (
    chave          VARCHAR(40)  NOT NULL PRIMARY KEY COMMENT 'ex.: calibracao',
    valor          TEXT         NOT NULL COMMENT 'Texto em JSON',
    atualizado_por INT UNSIGNED NULL,
    atualizado_em  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Registro das importações de palavras por CSV (fase 5) -------------------
CREATE TABLE IF NOT EXISTS roleta_importacoes (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id  INT UNSIGNED NOT NULL,
    arquivo     VARCHAR(120) NOT NULL,
    linhas_ok   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    linhas_erro SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    criado_em   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_roleta_import_usuario (usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- FIM. Nenhuma tabela existente foi alterada.
