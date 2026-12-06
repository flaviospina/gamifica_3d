<?php
// ============================================================
//  atividades/roleta-abecedario/lib.php
//  Roleta do Abecedário: regras da partida, do lado do servidor.
//
//  O servidor controla tudo: sorteia a palavra e a letra da roleta,
//  confere a letra digitada, soma os pontos e guarda a etapa.
//  A resposta completa nunca vai para o navegador antes de a
//  palavra ser descoberta: só as letras já reveladas.
//
//  Acesso: ver RL_REQUIRE_LOGIN logo abaixo. Nesta fase o jogo abre
//  direto, sem login. Usa a sessão e a conexão do Gamifica sem
//  alterá-las e grava somente em tabelas com o prefixo roleta_.
// ============================================================

const RL_VERSION = '0.4.1';          // mude para invalidar o cache dos arquivos js/css

// ── Acesso ───────────────────────────────────────────────────
// false = acesso direto, sem login (fase de demonstração): cada navegador é um visitante anônimo.
// true  = exige login no Gamifica: aluno joga e pontua; professor joga no modo do professor.
const RL_REQUIRE_LOGIN = false;

// Visitante anônimo: um número sorteado, guardado em um cookie assinado. Não guarda nome nem dado pessoal.
const RL_VISITOR_COOKIE = 'roleta_visitante';
const RL_VISITOR_MIN    = 2000000000;    // acima de qualquer id de usuário do Gamifica: nunca se confundem
const RL_VISITOR_MAX    = 4294967295;    // limite da coluna aluno_id (INT UNSIGNED)
const RL_VISITOR_DAYS   = 180;

// ── Pontuação: só existe ganho, nunca perda ──────────────────
const RL_POINTS_TYPED  = 10;         // por posição revelada pela letra que o aluno digitou
const RL_POINTS_WHEEL  = 5;          // por posição revelada pela letra bônus da roleta
const RL_POINTS_CLOSED = 10;         // por posição ainda fechada ao acertar o palpite
const RL_POINTS_FINISH = 50;         // por concluir a palavra

// ── Painel: até 4 linhas de 14 quadros ───────────────────────
const RL_PANEL_COLS = 14;
const RL_PANEL_ROWS = 4;

// ── Perfis ───────────────────────────────────────────────────
const RL_PLAY_ROLES  = ['aluno', 'professor', 'coordenador', 'admin'];
const RL_STAFF_ROLES = ['professor', 'coordenador', 'admin'];

// No modo do professor a palavra concluída não volta a ser sorteada durante este período
const RL_BOARD_MEMORY_HOURS = 12;

const RL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Erro de regra do jogo: vira resposta JSON com o código HTTP indicado. */
class RlError extends RuntimeException
{
    public int $status;
    /** @var array<string,mixed> */
    public array $extra;

    public function __construct(string $message, int $status = 400, array $extra = [])
    {
        parent::__construct($message);
        $this->status = $status;
        $this->extra  = $extra;
    }
}

// ============================================================
//  Sessão, usuário, CSRF e banco (do Gamifica, quando ele está presente)
// ============================================================

/** Raiz do Gamifica: duas pastas acima desta. */
function rl_root(): string { return dirname(__DIR__, 2); }

/** O Gamifica está instalado onde se espera? */
function rl_has_gamifica(): bool { return is_file(rl_root() . '/includes/bootstrap.php'); }

/**
 * Prepara sessão e banco.
 * Dentro do Gamifica, usa o bootstrap dele (sem alterar nada). Fora dele, só funciona no
 * acesso sem login: abre uma sessão própria e a conexão vem de config.local.php.
 */
function rl_bootstrap(): void
{
    if (rl_has_gamifica()) {
        require_once rl_root() . '/includes/bootstrap.php';
    } elseif (RL_REQUIRE_LOGIN) {
        throw new RlError('O Gamifica não foi encontrado. Esta pasta deve ficar em atividades/roleta-abecedario/, dentro da pasta do Gamifica.', 500);
    }
    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_name('roleta_sessao');
        session_set_cookie_params(['lifetime' => 0, 'path' => rl_cookie_path(), 'secure' => rl_is_https(), 'httponly' => true, 'samesite' => 'Lax']);
        session_start();
    }
}

function rl_is_https(): bool { return !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'; }

/** Caminho da pasta do jogo no site: os cookies do jogo valem só dentro dela. */
function rl_cookie_path(): string
{
    return rtrim(str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/'))), '/') . '/';
}

// As funções abaixo usam as do Gamifica quando existem; senão, leem a sessão.
function rl_user_id(): int { return function_exists('usuario_id') ? (int)usuario_id() : (int)($_SESSION['usuario_id'] ?? 0); }
function rl_role(): string { return function_exists('usuario_perfil') ? (string)usuario_perfil() : (string)($_SESSION['perfil'] ?? ''); }
function rl_name(): string { return function_exists('usuario_nome') ? (string)usuario_nome() : (string)($_SESSION['nome'] ?? ''); }

function rl_csrf_token(): string
{
    if (function_exists('csrf_token')) return (string)csrf_token();
    if (empty($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    return (string)$_SESSION['csrf_token'];
}

function rl_csrf_valid(string $token): bool
{
    if ($token === '') return false;
    if (function_exists('csrf_valido')) return (bool)csrf_valido($token);
    return hash_equals((string)($_SESSION['csrf_token'] ?? ''), $token);
}

function rl_base_url(): string
{
    if (defined('BASE_URL')) return rtrim((string)BASE_URL, '/');
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    $folder = rtrim(str_replace('\\', '/', dirname(dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/')))), '/');
    return ($https ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . $folder;
}

/** Página: exige login com um dos perfis; sem isso, manda para o login do Gamifica. */
function rl_require(array $roles): void
{
    if (function_exists('requer_perfil')) { requer_perfil($roles); return; }
    if (rl_user_id() <= 0 || !in_array(rl_role(), $roles, true)) {
        header('Location: ' . rl_base_url() . '/login.php?msg=acesso_negado');
        exit;
    }
}

/** Quem não é aluno joga no modo do professor: nada é gravado como pontuação de aluno. */
function rl_is_board(): bool { return rl_role() !== 'aluno'; }

/** Primeiro nome: a única informação pessoal que vai para a tela do jogo. */
function rl_first_name(string $name): string
{
    $parts = preg_split('/\s+/u', trim($name)) ?: [];
    $first = (string)($parts[0] ?? '');
    return $first !== '' ? mb_convert_case($first, MB_CASE_TITLE, 'UTF-8') : 'Jogador(a)';
}

/**
 * Conexão com o banco (PDO).
 * Dentro do Gamifica usa a conexão dele. Fora, lê config.local.php (copie de config.exemplo.php).
 */
function rl_db(): PDO
{
    static $own = null;
    if (function_exists('db')) {
        $pdo = db();
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $pdo;
    }
    if ($own) return $own;
    if (RL_REQUIRE_LOGIN) throw new RlError('A conexão com o banco do Gamifica não está disponível.', 500);
    $file = __DIR__ . '/config.local.php';
    if (!is_file($file)) {
        throw new RlError('Falta a conexão com o banco. Copie config.exemplo.php para config.local.php e preencha os dados do banco.', 500);
    }
    $c = require $file;
    if (!is_array($c) || empty($c['banco']) || !isset($c['usuario'])) throw new RlError('O arquivo config.local.php está incompleto.', 500);
    $dsn = 'mysql:host=' . ($c['host'] ?? 'localhost') . ';dbname=' . $c['banco'] . ';charset=utf8mb4';
    if (!empty($c['porta'])) $dsn .= ';port=' . (int)$c['porta'];
    $own = new PDO($dsn, (string)$c['usuario'], (string)($c['senha'] ?? ''), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $own;
}

/** De onde vem a conexão: 'gamifica' ou 'propria'. */
function rl_db_source(): string { return function_exists('db') ? 'gamifica' : 'propria'; }

/** Segredo que assina o cookie do visitante. É criado sozinho, uma vez, na tabela roleta_config. */
function rl_visitor_secret(PDO $pdo): string
{
    $read = $pdo->prepare('SELECT valor FROM roleta_config WHERE chave = ?');
    $read->execute(['segredo_visitante']);
    $raw = $read->fetchColumn();
    if ($raw === false) {
        $st = $pdo->prepare('INSERT IGNORE INTO roleta_config (chave, valor) VALUES (?, ?)');
        $st->execute(['segredo_visitante', json_encode(bin2hex(random_bytes(32)))]);
        $read->execute(['segredo_visitante']);
        $raw = $read->fetchColumn();
    }
    $secret = json_decode((string)$raw, true);
    if (!is_string($secret) || strlen($secret) < 32) throw new RlError('Não foi possível preparar o acesso de visitante.', 500);
    return $secret;
}

/**
 * Número do visitante anônimo deste navegador.
 * O cookie leva o número e uma assinatura: trocar o número à mão não dá acesso à partida de outra pessoa.
 * Deve ser chamada antes de a página enviar qualquer conteúdo (pode criar o cookie).
 */
function rl_visitor_id(PDO $pdo): int
{
    static $id = 0;
    if ($id > 0) return $id;
    $secret = rl_visitor_secret($pdo);
    $raw = (string)($_COOKIE[RL_VISITOR_COOKIE] ?? '');
    if (preg_match('/^(\d{10})\.([a-f0-9]{64})$/', $raw, $m)
        && (int)$m[1] >= RL_VISITOR_MIN && (int)$m[1] <= RL_VISITOR_MAX
        && hash_equals(hash_hmac('sha256', $m[1], $secret), $m[2])) {
        return $id = (int)$m[1];
    }
    $id = random_int(RL_VISITOR_MIN, RL_VISITOR_MAX);
    $value = $id . '.' . hash_hmac('sha256', (string)$id, $secret);
    if (!headers_sent()) {
        setcookie(RL_VISITOR_COOKIE, $value, [
            'expires' => time() + RL_VISITOR_DAYS * 86400, 'path' => rl_cookie_path(),
            'secure' => rl_is_https(), 'httponly' => true, 'samesite' => 'Lax',
        ]);
    }
    $_COOKIE[RL_VISITOR_COOKIE] = $value;
    return $id;
}

/**
 * Quem está jogando.
 * Sem login: visitante anônimo deste navegador. Com login: o usuário do Gamifica
 * (erro 401 sem sessão, 403 com perfil não permitido).
 * @return array{id:int,board:bool,name:string,visitor:bool}
 */
function rl_player(PDO $pdo): array
{
    if (!RL_REQUIRE_LOGIN) {
        return ['id' => rl_visitor_id($pdo), 'board' => false, 'name' => 'Visitante', 'visitor' => true];
    }
    if (rl_user_id() <= 0) throw new RlError('Sua sessão terminou. Entre de novo no Gamifica.', 401);
    if (!in_array(rl_role(), RL_PLAY_ROLES, true)) throw new RlError('Seu perfil não tem acesso a este jogo.', 403);
    return ['id' => rl_user_id(), 'board' => rl_is_board(), 'name' => rl_first_name(rl_name()), 'visitor' => false];
}

/** Escapa texto para HTML. */
function rl_e(?string $text): string { return htmlspecialchars((string)$text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/** JSON seguro para colocar dentro de uma página HTML. */
function rl_json_html($data): string
{
    return json_encode($data, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
}

// ============================================================
//  Texto: letras, acentos e distribuição no painel
// ============================================================

/**
 * Letra de A a Z que corresponde a um caractere (Á, Â, Ã e À valem A; Ç vale C).
 * Devolve null se o caractere não for letra.
 */
function rl_base_letter(string $char): ?string
{
    static $map = [
        'Á' => 'A', 'À' => 'A', 'Â' => 'A', 'Ã' => 'A', 'Ä' => 'A', 'Å' => 'A',
        'É' => 'E', 'È' => 'E', 'Ê' => 'E', 'Ë' => 'E',
        'Í' => 'I', 'Ì' => 'I', 'Î' => 'I', 'Ï' => 'I',
        'Ó' => 'O', 'Ò' => 'O', 'Ô' => 'O', 'Õ' => 'O', 'Ö' => 'O',
        'Ú' => 'U', 'Ù' => 'U', 'Û' => 'U', 'Ü' => 'U',
        'Ç' => 'C', 'Ñ' => 'N', 'Ý' => 'Y',
    ];
    $c = mb_strtoupper($char, 'UTF-8');
    $c = $map[$c] ?? $c;
    return (strlen($c) === 1 && $c >= 'A' && $c <= 'Z') ? $c : null;
}

/** Maiúsculas, sem acento, só A-Z, espaço e hífen (a mesma regra de tools/gerar_sql.mjs). */
function rl_normalize(string $text): string
{
    $out = '';
    foreach (mb_str_split(mb_strtoupper($text, 'UTF-8'), 1, 'UTF-8') as $ch) {
        $base = rl_base_letter($ch);
        if ($base !== null) $out .= $base;
        elseif ($ch === '-' || preg_match('/^\s$/u', $ch)) $out .= ($ch === '-' ? '-' : ' ');
    }
    return trim((string)preg_replace('/ +/', ' ', $out));
}

/** Só as letras, para comparar o palpite: ignora acento, maiúscula, espaço e hífen. */
function rl_letters_only(string $text): string
{
    return str_replace([' ', '-'], '', rl_normalize($text));
}

/**
 * Quadros da resposta, um por caractere.
 * kind: 'l' = letra (fica fechada até ser descoberta), 's' = espaço, 'o' = outro sinal (hífen), sempre à mostra.
 * @return array<int,array{ch:string,kind:string,base:?string}>
 */
function rl_cells(string $answer): array
{
    $clean = trim((string)preg_replace('/\s+/u', ' ', mb_strtoupper($answer, 'UTF-8')));
    $cells = [];
    foreach (mb_str_split($clean, 1, 'UTF-8') as $ch) {
        if ($ch === ' ') { $cells[] = ['ch' => ' ', 'kind' => 's', 'base' => null]; continue; }
        $base = rl_base_letter($ch);
        $cells[] = ['ch' => $ch, 'kind' => $base !== null ? 'l' : 'o', 'base' => $base];
    }
    return $cells;
}

/**
 * Distribui a resposta no painel sem quebrar palavra.
 * Devolve as linhas (cada uma com os índices dos quadros) ou null se não couber.
 * @return array<int,array<int,int>>|null
 */
function rl_layout(array $cells): ?array
{
    $words = []; $current = [];
    foreach ($cells as $i => $cell) {
        if ($cell['kind'] === 's') { if ($current) { $words[] = $current; $current = []; } continue; }
        $current[] = $i;
    }
    if ($current) $words[] = $current;
    if (!$words) return null;

    $lines = []; $line = [];
    foreach ($words as $word) {
        if (count($word) > RL_PANEL_COLS) return null;
        if (!$line) { $line = $word; continue; }
        if (count($line) + 1 + count($word) <= RL_PANEL_COLS) {
            $line[] = $word[0] - 1;                 // o espaço entre as duas palavras
            foreach ($word as $i) $line[] = $i;
        } else { $lines[] = $line; $line = $word; }
    }
    $lines[] = $line;
    return count($lines) <= RL_PANEL_ROWS ? $lines : null;
}

/** A resposta cabe no painel e tem pelo menos uma letra? */
function rl_fits(string $answer): bool
{
    $cells = rl_cells($answer);
    foreach ($cells as $c) if ($c['kind'] === 'l') return rl_layout($cells) !== null;
    return false;
}

/** Índices dos quadros de uma letra (A-Z) na resposta. */
function rl_positions(array $cells, string $letter): array
{
    $found = [];
    foreach ($cells as $i => $c) if ($c['kind'] === 'l' && $c['base'] === $letter) $found[] = $i;
    return $found;
}

/** Quantas letras ainda estão fechadas. */
function rl_closed_count(array $cells, string $used): int
{
    $n = 0;
    foreach ($cells as $c) if ($c['kind'] === 'l' && strpos($used, (string)$c['base']) === false) $n++;
    return $n;
}

/** Lista para o navegador animar: índice do quadro e o caractere com a grafia correta. */
function rl_reveal_list(array $cells, array $positions): array
{
    return array_map(static fn(int $i): array => ['i' => $i, 'c' => $cells[$i]['ch']], $positions);
}

// ============================================================
//  Catálogo: ano > disciplina > matéria
// ============================================================

/**
 * Tudo o que as três listas precisam, com o progresso da pessoa em cada matéria.
 * Só entram disciplinas e matérias ativas; matéria sem palavra não aparece.
 */
function rl_catalog(PDO $pdo, int $userId, bool $board): array
{
    $subjects = [];
    foreach ($pdo->query('SELECT id, nome, icone FROM roleta_disciplinas WHERE ativo = 1 ORDER BY ordem, nome') as $r) {
        $subjects[] = ['id' => (int)$r['id'], 'nome' => (string)$r['nome'], 'icone' => (string)$r['icone']];
    }

    $years = [];
    for ($y = 1; $y <= 9; $y++) $years[(string)$y] = [];
    $q = $pdo->query(
        'SELECT ad.ano, ad.disciplina_id
           FROM roleta_ano_disciplina ad
           JOIN roleta_disciplinas d ON d.id = ad.disciplina_id AND d.ativo = 1
          WHERE ad.ativo = 1
          ORDER BY ad.ano, d.ordem, d.nome'
    );
    foreach ($q as $r) {
        $y = (string)(int)$r['ano'];
        if (isset($years[$y])) $years[$y][] = (int)$r['disciplina_id'];
    }

    // No modo do professor não há progresso guardado: o contador fica em zero
    $st = $pdo->prepare(
        'SELECT m.id, m.ano, m.disciplina_id, m.nome,
                (SELECT COUNT(*) FROM roleta_palavras p WHERE p.materia_id = m.id AND p.ativo = 1) AS total,
                (SELECT COUNT(*) FROM roleta_palavras p
                   JOIN roleta_melhores b ON b.palavra_id = p.id AND b.aluno_id = ?
                  WHERE p.materia_id = m.id AND p.ativo = 1) AS feitas
           FROM roleta_materias m
           JOIN roleta_disciplinas d ON d.id = m.disciplina_id AND d.ativo = 1
           JOIN roleta_ano_disciplina ad ON ad.ano = m.ano AND ad.disciplina_id = m.disciplina_id AND ad.ativo = 1
          WHERE m.ativo = 1
          ORDER BY m.ano, d.ordem, m.ordem, m.nome'
    );
    $st->execute([$board ? 0 : $userId]);
    $topics = [];
    foreach ($st as $r) {
        if ((int)$r['total'] === 0) continue;
        $topics[] = [
            'id' => (int)$r['id'], 'ano' => (int)$r['ano'], 'd' => (int)$r['disciplina_id'], 'nome' => (string)$r['nome'],
            'total' => (int)$r['total'], 'feitas' => min((int)$r['feitas'], (int)$r['total']),
        ];
    }
    return ['disciplinas' => $subjects, 'anos' => $years, 'materias' => $topics];
}

/** Matéria ativa, de disciplina ativa naquele ano. Devolve null se não puder ser jogada. */
function rl_topic(PDO $pdo, int $topicId): ?array
{
    $st = $pdo->prepare(
        'SELECT m.id, m.ano, m.disciplina_id, m.nome, d.nome AS disciplina
           FROM roleta_materias m
           JOIN roleta_disciplinas d ON d.id = m.disciplina_id AND d.ativo = 1
           JOIN roleta_ano_disciplina ad ON ad.ano = m.ano AND ad.disciplina_id = m.disciplina_id AND ad.ativo = 1
          WHERE m.id = ? AND m.ativo = 1'
    );
    $st->execute([$topicId]);
    $row = $st->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

/** Progresso da pessoa na matéria: quantas palavras existem e quantas já descobriu. */
function rl_topic_progress(PDO $pdo, int $userId, bool $board, int $topicId): array
{
    $st = $pdo->prepare('SELECT COUNT(*) FROM roleta_palavras WHERE materia_id = ? AND ativo = 1');
    $st->execute([$topicId]);
    $total = (int)$st->fetchColumn();
    $done = 0;
    if (!$board) {
        $st = $pdo->prepare(
            'SELECT COUNT(*) FROM roleta_palavras p
               JOIN roleta_melhores b ON b.palavra_id = p.id AND b.aluno_id = ?
              WHERE p.materia_id = ? AND p.ativo = 1'
        );
        $st->execute([$userId, $topicId]);
        $done = (int)$st->fetchColumn();
    }
    return ['materia_id' => $topicId, 'total' => $total, 'feitas' => min($done, $total)];
}

/** Soma das melhores pontuações do aluno em todas as palavras. */
function rl_total_points(PDO $pdo, int $userId, bool $board): int
{
    if ($board) return 0;
    $st = $pdo->prepare('SELECT COALESCE(SUM(melhor_pontos), 0) FROM roleta_melhores WHERE aluno_id = ?');
    $st->execute([$userId]);
    return (int)$st->fetchColumn();
}

/** Calibração salva pelo professor (fase 5). Sem registro, valem os valores de js/config.js. */
function rl_calibration(PDO $pdo): ?array
{
    $st = $pdo->prepare('SELECT valor FROM roleta_config WHERE chave = ?');
    $st->execute(['calibracao']);
    $raw = $st->fetchColumn();
    if ($raw === false) return null;
    $data = json_decode((string)$raw, true);
    return is_array($data) ? $data : null;
}

// ============================================================
//  Partida
// ============================================================

/** Id da partida em andamento da pessoa (no máximo uma), ou 0. Leitura simples, sem trava. */
function rl_active_id(PDO $pdo, int $userId, bool $board): int
{
    $st = $pdo->prepare('SELECT id FROM roleta_partidas WHERE aluno_id = ? AND lousa = ? AND ativa = 1');
    $st->execute([$userId, $board ? 1 : 0]);
    return (int)$st->fetchColumn();
}

/**
 * Carrega uma partida com a palavra, a matéria e a disciplina.
 * Com $lock, trava só a linha da partida até o fim da transação: dois pedidos
 * ao mesmo tempo (clique duplo, duas abas) são atendidos um depois do outro,
 * e a partida de um aluno nunca faz a de outro esperar.
 */
function rl_load_game(PDO $pdo, int $gameId, bool $lock = false): ?array
{
    $st = $pdo->prepare('SELECT * FROM roleta_partidas WHERE id = ?' . ($lock ? ' FOR UPDATE' : ''));
    $st->execute([$gameId]);
    $game = $st->fetch(PDO::FETCH_ASSOC);
    if (!$game) return null;
    $st = $pdo->prepare(
        'SELECT p.resposta, p.dica, p.materia_id, m.nome AS materia, m.ano, m.disciplina_id, d.nome AS disciplina
           FROM roleta_palavras p
           JOIN roleta_materias m ON m.id = p.materia_id
           JOIN roleta_disciplinas d ON d.id = m.disciplina_id
          WHERE p.id = ?'
    );
    $st->execute([$game['palavra_id']]);
    $word = $st->fetch(PDO::FETCH_ASSOC);
    return $word ? $game + $word : null;
}

/** Partida em andamento da pessoa, com a palavra (ou null). */
function rl_active_game(PDO $pdo, int $userId, bool $board): ?array
{
    $id = rl_active_id($pdo, $userId, $board);
    return $id > 0 ? rl_load_game($pdo, $id) : null;
}

/**
 * O que o navegador pode saber da partida.
 * Quadro de letra fechado vai sem caractere; a resposta inteira só vai quando a palavra foi concluída.
 */
function rl_public_game(array $game): array
{
    $cells = rl_cells((string)$game['resposta']);
    $used  = (string)$game['letras_usadas'];
    $done  = $game['etapa'] === 'concluida';
    $lines = [];
    foreach ((rl_layout($cells) ?? []) as $line) {
        $out = [];
        foreach ($line as $i) {
            $c = $cells[$i];
            if ($c['kind'] === 's') { $out[] = ['k' => 's']; continue; }
            if ($c['kind'] === 'o') { $out[] = ['k' => 'o', 'i' => $i, 'c' => $c['ch']]; continue; }
            $open = $done || strpos($used, (string)$c['base']) !== false;
            $out[] = ['k' => 'l', 'i' => $i, 'c' => $open ? $c['ch'] : null];
        }
        $lines[] = $out;
    }
    $hits = '';
    foreach (str_split($used) as $letter) if ($letter !== '' && rl_positions($cells, $letter)) $hits .= $letter;

    $public = [
        'id'            => (int)$game['id'],
        'etapa'         => (string)$game['etapa'],
        'materia_id'    => (int)$game['materia_id'],
        'materia'       => (string)$game['materia'],
        'ano'           => (int)$game['ano'],
        'disciplina_id' => (int)$game['disciplina_id'],
        'disciplina'    => (string)$game['disciplina'],
        'dica'          => (string)$game['dica'],
        'linhas'        => $lines,
        'usadas'        => $used,
        'acertos'       => $hits,
        'da_roleta'     => (string)$game['letras_roleta'],
        'bonus'         => $game['letra_bonus'] !== null ? (string)$game['letra_bonus'] : null,
        'pontos'        => (int)$game['pontos'],
        'giros'         => (int)$game['giros'],
        'lousa'         => (int)$game['lousa'] === 1,
    ];
    if ($done) $public['resposta'] = mb_strtoupper((string)$game['resposta'], 'UTF-8');
    return $public;
}

/** Palavras da matéria que a pessoa ainda não descobriu (e que cabem no painel). */
function rl_pending_words(PDO $pdo, int $userId, bool $board, int $topicId): array
{
    if ($board) {
        $st = $pdo->prepare(
            'SELECT p.id, p.resposta FROM roleta_palavras p
              WHERE p.materia_id = ? AND p.ativo = 1
                AND NOT EXISTS (SELECT 1 FROM roleta_partidas x
                                 WHERE x.aluno_id = ? AND x.lousa = 1 AND x.palavra_id = p.id AND x.etapa = ?
                                   AND x.concluida_em > (NOW() - INTERVAL ' . RL_BOARD_MEMORY_HOURS . ' HOUR))'
        );
        $st->execute([$topicId, $userId, 'concluida']);
    } else {
        $st = $pdo->prepare(
            'SELECT p.id, p.resposta FROM roleta_palavras p
              WHERE p.materia_id = ? AND p.ativo = 1
                AND NOT EXISTS (SELECT 1 FROM roleta_melhores b WHERE b.aluno_id = ? AND b.palavra_id = p.id)'
        );
        $st->execute([$topicId, $userId]);
    }
    $ids = [];
    foreach ($st as $r) if (rl_fits((string)$r['resposta'])) $ids[] = (int)$r['id'];
    return $ids;
}

/** Todas as palavras ativas da matéria que cabem no painel (para jogar de novo). */
function rl_all_words(PDO $pdo, int $topicId): array
{
    $st = $pdo->prepare('SELECT id, resposta FROM roleta_palavras WHERE materia_id = ? AND ativo = 1');
    $st->execute([$topicId]);
    $ids = [];
    foreach ($st as $r) if (rl_fits((string)$r['resposta'])) $ids[] = (int)$r['id'];
    return $ids;
}

/** Encerra a partida em andamento sem concluir (a palavra volta a ser sorteada depois). */
function rl_abandon(PDO $pdo, int $userId, bool $board): void
{
    $st = $pdo->prepare('UPDATE roleta_partidas SET ativa = NULL WHERE aluno_id = ? AND lousa = ? AND ativa = 1');
    $st->execute([$userId, $board ? 1 : 0]);
}

/**
 * Começa uma palavra da matéria, sorteada no servidor entre as que a pessoa ainda não descobriu.
 * - Se já existe partida em andamento e $switch é falso, devolve a mesma (recarregar não sorteia de novo).
 * - $replay: quando todas já foram descobertas, sorteia entre todas.
 * @return array{partida:?array,todas?:bool,vazia?:bool,retomada?:bool,progresso?:array}
 */
function rl_start_game(PDO $pdo, int $userId, bool $board, int $topicId, bool $switch, bool $replay): array
{
    $topic = rl_topic($pdo, $topicId);
    if (!$topic) throw new RlError('Esta matéria não está disponível.', 404);

    $currentId = rl_active_id($pdo, $userId, $board);
    $pdo->beginTransaction();
    try {
        $current = $currentId > 0 ? rl_load_game($pdo, $currentId, true) : null;
        if ($current && $current['ativa'] === null) $current = null;      // foi encerrada por outro pedido
        if ($current && !$switch) {
            $pdo->commit();
            return ['partida' => rl_public_game($current), 'retomada' => true];
        }
        $lastWord = $current ? (int)$current['palavra_id'] : 0;
        if ($current) {
            $st = $pdo->prepare('UPDATE roleta_partidas SET ativa = NULL WHERE id = ?');
            $st->execute([$current['id']]);
        }

        $ids = rl_pending_words($pdo, $userId, $board, $topicId);
        if (!$ids) {
            $all = rl_all_words($pdo, $topicId);
            if (!$all) { $pdo->commit(); return ['partida' => null, 'vazia' => true]; }
            if (!$replay) {
                $pdo->commit();
                return ['partida' => null, 'todas' => true, 'progresso' => rl_topic_progress($pdo, $userId, $board, $topicId)];
            }
            $ids = $all;
        }
        // Evita repetir a palavra que acabou de sair, quando há outra
        if (count($ids) > 1 && $lastWord > 0) $ids = array_values(array_diff($ids, [$lastWord]));
        $wordId = $ids[random_int(0, count($ids) - 1)];

        $st = $pdo->prepare('INSERT INTO roleta_partidas (aluno_id, palavra_id, lousa) VALUES (?, ?, ?)');
        $st->execute([$userId, $wordId, $board ? 1 : 0]);
        $pdo->commit();
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        // Duas abas ao mesmo tempo: a chave única garante uma só partida; devolve a que ficou
        if (in_array((string)$e->getCode(), ['23000', '40001'], true)) {
            $game = rl_active_game($pdo, $userId, $board);
            if ($game) return ['partida' => rl_public_game($game), 'retomada' => true];
        }
        throw $e;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
    $game = rl_active_game($pdo, $userId, $board);
    if (!$game) throw new RlError('Não foi possível começar a palavra. Tente de novo.', 500);
    return ['partida' => rl_public_game($game)];
}

/**
 * Conclui a palavra: soma o bônus, encerra a partida e guarda a melhor pontuação do aluno.
 * Deve ser chamada dentro de uma transação, com a partida travada.
 */
function rl_finish(PDO $pdo, array &$game): array
{
    $game['pontos'] = (int)$game['pontos'] + RL_POINTS_FINISH;
    $game['etapa']  = 'concluida';
    $st = $pdo->prepare(
        'UPDATE roleta_partidas
            SET etapa = ?, pontos = ?, letras_usadas = ?, letras_roleta = ?, letra_bonus = ?, giros = ?, erros = ?, palpites = ?,
                ativa = NULL, concluida_em = NOW()
          WHERE id = ?'
    );
    $st->execute(['concluida', $game['pontos'], $game['letras_usadas'], $game['letras_roleta'], $game['letra_bonus'],
        $game['giros'], $game['erros'], $game['palpites'], $game['id']]);

    $userId = (int)$game['aluno_id']; $board = (int)$game['lousa'] === 1;
    $best = (int)$game['pontos']; $record = false; $first = false;
    if (!$board) {
        $st = $pdo->prepare('SELECT melhor_pontos FROM roleta_melhores WHERE aluno_id = ? AND palavra_id = ? FOR UPDATE');
        $st->execute([$userId, $game['palavra_id']]);
        $previous = $st->fetchColumn();
        $first  = ($previous === false);
        $record = $first || (int)$game['pontos'] > (int)$previous;
        $best   = $first ? (int)$game['pontos'] : max((int)$previous, (int)$game['pontos']);
        // Só a melhor pontuação conta: jogar de novo nunca diminui o que já foi conquistado
        $st = $pdo->prepare(
            'INSERT INTO roleta_melhores (aluno_id, palavra_id, melhor_pontos, vezes_concluida)
             VALUES (?, ?, ?, 1)
             ON DUPLICATE KEY UPDATE melhor_pontos = GREATEST(melhor_pontos, ?), vezes_concluida = vezes_concluida + 1, ultima_em = NOW()'
        );
        $st->execute([$userId, $game['palavra_id'], $game['pontos'], $game['pontos']]);
    }
    return [
        'pontos'    => (int)$game['pontos'],
        'melhor'    => $best,
        'recorde'   => $record,
        'primeira'  => $first,
        'total'     => rl_total_points($pdo, $userId, $board),
        'progresso' => rl_topic_progress($pdo, $userId, $board, (int)$game['materia_id']),
        'gravado'   => !$board,
    ];
}

/** Grava a partida em andamento depois de uma jogada. */
function rl_save(PDO $pdo, array $game): void
{
    $st = $pdo->prepare(
        'UPDATE roleta_partidas
            SET etapa = ?, pontos = ?, letras_usadas = ?, letras_roleta = ?, letra_bonus = ?, giros = ?, erros = ?, palpites = ?
          WHERE id = ?'
    );
    $st->execute([$game['etapa'], $game['pontos'], $game['letras_usadas'], $game['letras_roleta'], $game['letra_bonus'],
        $game['giros'], $game['erros'], $game['palpites'], $game['id']]);
}

/**
 * Executa uma jogada dentro de uma transação, com a partida travada.
 * $move recebe a partida por referência e devolve os dados da resposta.
 */
function rl_play(PDO $pdo, int $userId, bool $board, callable $move): array
{
    $gameId = rl_active_id($pdo, $userId, $board);
    if ($gameId <= 0) throw new RlError('Não há palavra em andamento. Escolha uma matéria.', 409, ['partida' => null]);
    $pdo->beginTransaction();
    try {
        // A primeira leitura da transação já é com trava: enxerga o que o pedido anterior gravou
        $game = rl_load_game($pdo, $gameId, true);
        if (!$game || $game['ativa'] === null) {
            throw new RlError('Esta palavra já foi encerrada.', 409, ['partida' => null]);
        }
        $out = $move($game);
        $pdo->commit();
        $out['partida'] = rl_public_game($game);
        return $out;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

/**
 * Giro válido: o servidor sorteia, com a mesma chance, uma das letras ainda não usadas nesta palavra.
 * A letra da roleta é bônus: se existir na palavra, vale 5 pontos por posição.
 */
function rl_spin(PDO $pdo, int $userId, bool $board): array
{
    return rl_play($pdo, $userId, $board, static function (array &$game) use ($pdo): array {
        if ($game['etapa'] !== 'aguardando_giro') {
            throw new RlError('Agora é a vez de digitar uma letra.', 409, ['partida' => rl_public_game($game)]);
        }
        $used = (string)$game['letras_usadas'];
        $free = array_values(array_filter(str_split(RL_ALPHABET), static fn(string $l): bool => strpos($used, $l) === false));
        if (!$free) throw new RlError('Todas as letras já foram usadas.', 409, ['partida' => rl_public_game($game)]);
        $letter = $free[random_int(0, count($free) - 1)];

        $cells = rl_cells((string)$game['resposta']);
        $positions = rl_positions($cells, $letter);
        $gain = count($positions) * RL_POINTS_WHEEL;

        $game['letras_usadas'] = $used . $letter;
        $game['letras_roleta'] = (string)$game['letras_roleta'] . $letter;
        $game['letra_bonus']   = $letter;
        $game['giros']         = (int)$game['giros'] + 1;
        $game['pontos']        = (int)$game['pontos'] + $gain;
        $game['etapa']         = 'aguardando_letra';

        $out = ['letra' => $letter, 'indice' => strpos(RL_ALPHABET, $letter), 'reveladas' => rl_reveal_list($cells, $positions), 'ganhou' => $gain];
        if (rl_closed_count($cells, $game['letras_usadas']) === 0) {
            $out['vitoria'] = rl_finish($pdo, $game);       // a letra bônus completou a palavra
            $out['ganhou'] += RL_POINTS_FINISH;
        } else {
            rl_save($pdo, $game);
        }
        return $out;
    });
}

/**
 * Letra digitada pelo aluno.
 * Existe: 10 pontos por posição. Não existe: nada se perde. Já usada: não gasta a jogada.
 */
function rl_letter(PDO $pdo, int $userId, bool $board, string $typed): array
{
    $letter = rl_base_letter(mb_substr(trim($typed), 0, 1, 'UTF-8'));
    if ($letter === null) throw new RlError('Digite uma letra de A a Z.', 422);

    return rl_play($pdo, $userId, $board, static function (array &$game) use ($pdo, $letter): array {
        if ($game['etapa'] !== 'aguardando_letra') {
            throw new RlError('Gire a roleta antes de digitar a letra.', 409, ['partida' => rl_public_game($game)]);
        }
        $used = (string)$game['letras_usadas'];
        if (strpos($used, $letter) !== false) {
            return ['letra' => $letter, 'repetida' => true, 'existe' => false, 'reveladas' => [], 'ganhou' => 0];
        }
        $cells = rl_cells((string)$game['resposta']);
        $positions = rl_positions($cells, $letter);
        $gain = count($positions) * RL_POINTS_TYPED;

        $game['letras_usadas'] = $used . $letter;
        $game['pontos']        = (int)$game['pontos'] + $gain;
        if (!$positions) $game['erros'] = (int)$game['erros'] + 1;      // só estatística: não tira nada
        $game['etapa']         = 'aguardando_giro';

        $out = ['letra' => $letter, 'repetida' => false, 'existe' => (bool)$positions, 'reveladas' => rl_reveal_list($cells, $positions), 'ganhou' => $gain];
        if (rl_closed_count($cells, $game['letras_usadas']) === 0) {
            $out['vitoria'] = rl_finish($pdo, $game);
            $out['ganhou'] += RL_POINTS_FINISH;
        } else {
            rl_save($pdo, $game);
        }
        return $out;
    });
}

/**
 * Arriscar a palavra, a qualquer momento. Errar não custa nada.
 * Acertar: 10 pontos por posição ainda fechada, mais o bônus de conclusão.
 */
function rl_guess(PDO $pdo, int $userId, bool $board, string $guess): array
{
    $guess = mb_substr(trim($guess), 0, 80, 'UTF-8');
    if (rl_letters_only($guess) === '') throw new RlError('Escreva a palavra que você acha que é.', 422);

    return rl_play($pdo, $userId, $board, static function (array &$game) use ($pdo, $guess): array {
        $cells = rl_cells((string)$game['resposta']);
        $used  = (string)$game['letras_usadas'];
        $game['palpites'] = (int)$game['palpites'] + 1;

        if (rl_letters_only($guess) !== rl_letters_only((string)$game['resposta'])) {
            rl_save($pdo, $game);
            return ['certa' => false, 'reveladas' => [], 'ganhou' => 0];
        }
        $closed = [];
        foreach ($cells as $i => $c) if ($c['kind'] === 'l' && strpos($used, (string)$c['base']) === false) $closed[] = $i;
        $gain = count($closed) * RL_POINTS_CLOSED;
        $game['pontos'] = (int)$game['pontos'] + $gain;

        $out = ['certa' => true, 'reveladas' => rl_reveal_list($cells, $closed), 'ganhou' => $gain + RL_POINTS_FINISH];
        $out['vitoria'] = rl_finish($pdo, $game);
        return $out;
    });
}

/** Estado para a página abrir ou recarregar no mesmo ponto, sem novo sorteio. */
function rl_state(PDO $pdo, int $userId, bool $board): array
{
    $game = rl_active_game($pdo, $userId, $board);
    return ['partida' => $game ? rl_public_game($game) : null, 'total' => rl_total_points($pdo, $userId, $board)];
}
