<?php
// ============================================================
//  atividades/roleta-abecedario/diagnostico.php
//  Roleta do Abecedário: conferência da instalação.
//
//  Apenas lê: não cria, não altera e não apaga nada.
//  Com login exigido (RL_REQUIRE_LOGIN), só professor, coordenador
//  e admin abrem esta página. No acesso sem login ela fica aberta,
//  mas sem detalhes do servidor nem a lista de respostas.
// ============================================================
require_once __DIR__ . '/lib.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$checks = [];
/** Registra uma linha do relatório. $state: ok | aviso | erro. */
function rl_check(array &$checks, string $state, string $title, string $detail = ''): void
{
    $checks[] = ['state' => $state, 'title' => $title, 'detail' => $detail];
}

$gamifica = rl_has_gamifica();
$ready = true;
try {
    rl_bootstrap();
} catch (RlError $e) {
    $ready = false;
    rl_check($checks, 'erro', 'Instalação', $e->getMessage());
}
if ($ready && RL_REQUIRE_LOGIN) rl_require(RL_STAFF_ROLES);
// Detalhes só para a equipe (quando há login no Gamifica)
$staff = $ready && $gamifica && rl_user_id() > 0 && in_array(rl_role(), RL_STAFF_ROLES, true);

if ($ready) {
    // ── Servidor ─────────────────────────────────────────────
    rl_check($checks, version_compare(PHP_VERSION, '8.0.0', '>=') ? 'ok' : 'erro', $staff ? 'PHP ' . PHP_VERSION : 'Versão do PHP', 'O jogo precisa do PHP 8.0 ou mais novo (o Gamifica usa o 8.2).');
    rl_check($checks, extension_loaded('mbstring') ? 'ok' : 'erro', 'Extensão mbstring', 'Necessária para as letras com acento.');
    rl_check($checks, extension_loaded('pdo_mysql') ? 'ok' : 'erro', 'Extensão pdo_mysql', 'Conexão com o banco.');

    // ── Acesso e conexão ─────────────────────────────────────
    rl_check($checks, 'aviso', 'Acesso ao jogo', RL_REQUIRE_LOGIN
        ? 'Com login no Gamifica: aluno joga e pontua; professor joga no modo do professor.'
        : 'Direto, sem login (demonstração). Cada navegador é um visitante anônimo, guardado em um cookie do jogo. Para exigir login, mude RL_REQUIRE_LOGIN para true em lib.php.');
    if ($gamifica) {
        $helpers = ['usuario_id', 'usuario_perfil', 'usuario_nome', 'csrf_token', 'csrf_valido', 'requer_perfil', 'db'];
        $missing = array_values(array_filter($helpers, static fn(string $f): bool => !function_exists($f)));
        if (in_array('db', $missing, true)) rl_check($checks, RL_REQUIRE_LOGIN ? 'erro' : 'aviso', 'Função db() do Gamifica', 'Não encontrada. No acesso sem login o jogo usa config.local.php no lugar dela.');
        elseif ($missing) rl_check($checks, 'aviso', 'Funções de apoio do Gamifica', 'Não encontradas: ' . implode(', ', $missing) . '. O jogo usa os dados da sessão no lugar delas.');
        else rl_check($checks, 'ok', 'Gamifica encontrado', 'Sessão e banco vêm do Gamifica (includes/bootstrap.php). Nenhum arquivo dele é alterado.');
    } else {
        rl_check($checks, 'aviso', 'Jogo fora do Gamifica', 'A pasta não está dentro do Gamifica: o jogo usa sessão própria e a conexão de config.local.php.');
    }

    // ── Arquivos ─────────────────────────────────────────────
    $files = ['index.php', 'api.php', 'lib.php', '.htaccess', 'css/base.css', 'css/roleta.css', 'css/jogo.css',
        'js/config.js', 'js/fisica.js', 'js/roleta.js', 'js/botao.js', 'js/audio.js', 'js/api.js', 'js/painel.js', 'js/listas.js', 'js/confete.js', 'js/jogo.js',
        'assets/vendor/sweetalert2/sweetalert2.min.js', 'assets/vendor/sweetalert2/sweetalert2.min.css',
        'assets/fonts/inter-latin-700-normal.woff2', 'assets/fonts/fraunces-latin-700-normal.woff2'];
    $absent = array_values(array_filter($files, static fn(string $f): bool => !is_file(__DIR__ . '/' . $f)));
    rl_check($checks, $absent ? 'erro' : 'ok', 'Arquivos do jogo', $absent ? 'Faltam: ' . implode(', ', $absent) : count($files) . ' arquivos conferidos.');
}

// ── Banco ────────────────────────────────────────────────────
$tables = ['roleta_disciplinas', 'roleta_ano_disciplina', 'roleta_materias', 'roleta_palavras', 'roleta_partidas', 'roleta_melhores', 'roleta_config', 'roleta_importacoes'];
$pdo = null;
if ($ready) {
    try {
        $pdo = rl_db();
        rl_check($checks, 'ok', 'Conexão com o banco', rl_db_source() === 'gamifica' ? 'Pela conexão do Gamifica.' : 'Pela conexão própria (config.local.php).');
    } catch (RlError $e) {
        rl_check($checks, 'erro', 'Conexão com o banco', $e->getMessage());
    } catch (Throwable $e) {
        rl_check($checks, 'erro', 'Conexão com o banco', 'Não foi possível conectar. Confira host, nome do banco, usuário e senha.');
    }
}
if ($pdo) {
    $counts = []; $lost = [];
    foreach ($tables as $t) {
        try { $counts[$t] = (int)$pdo->query('SELECT COUNT(*) FROM ' . $t)->fetchColumn(); }
        catch (Throwable $e) { $lost[] = $t; }
    }
    rl_check($checks, $lost ? 'erro' : 'ok', 'Tabelas roleta_',
        $lost ? 'Não encontradas: ' . implode(', ', $lost) . '. Importe sql/roleta_tabelas.sql pelo phpMyAdmin.' : 'As 8 tabelas existem.');

    if (!$lost) {
        $hasContent = $counts['roleta_palavras'] > 0;
        rl_check($checks, $hasContent ? 'ok' : 'erro', 'Conteúdo',
            $counts['roleta_disciplinas'] . ' disciplinas, ' . $counts['roleta_materias'] . ' matérias e ' . $counts['roleta_palavras'] . ' palavras.'
            . ($hasContent ? '' : ' Importe sql/roleta_conteudo.sql pelo phpMyAdmin.'));

        if ($hasContent) {
            // Palavras ativas que não cabem no painel ou que aparecem no nome da própria matéria
            $unfit = []; $given = [];
            $q = $pdo->query('SELECT p.resposta, m.nome AS materia, m.ano FROM roleta_palavras p JOIN roleta_materias m ON m.id = p.materia_id WHERE p.ativo = 1 AND m.ativo = 1');
            foreach ($q as $r) {
                if (!rl_fits((string)$r['resposta'])) $unfit[] = (string)$r['resposta'];
                $answer = rl_letters_only((string)$r['resposta']);
                foreach (preg_split('/[ \-]+/', rl_normalize((string)$r['materia'])) ?: [] as $word) {
                    if (strlen($word) < 4 || strlen($answer) < 4) continue;
                    $short = strlen($word) <= strlen($answer) ? $word : $answer; $long = $short === $word ? $answer : $word;
                    if (strpos($long, $short) === 0 && strlen($long) - strlen($short) <= 2) { $given[] = $r['resposta'] . ' (' . (int)$r['ano'] . 'º ano, ' . $r['materia'] . ')'; break; }
                }
            }
            rl_check($checks, $unfit ? 'aviso' : 'ok', 'Palavras que cabem no painel (4 linhas de 14)',
                $unfit ? 'Não cabem e ficam fora do sorteio: ' . implode(', ', array_slice($unfit, 0, 20)) : 'Todas cabem.');
            rl_check($checks, $given ? 'aviso' : 'ok', 'Resposta que aparece no nome da matéria',
                $given ? count($given) . ' palavra(s) ficam fáceis demais, porque o nome da matéria está na tela'
                           . ($staff ? ': ' . implode('; ', array_slice($given, 0, 30)) . '.' : '. A lista aparece para o professor logado.')
                       : 'Nenhuma resposta é entregue pelo nome da matéria.');
        }
        $done = (int)$pdo->query("SELECT COUNT(*) FROM roleta_partidas WHERE etapa = 'concluida' AND lousa = 0")->fetchColumn();
        rl_check($checks, 'ok', 'Partidas', $counts['roleta_partidas'] . ' partidas registradas, ' . $done . ' palavras concluídas por alunos, ' . $counts['roleta_melhores'] . ' melhores pontuações guardadas.');
        rl_check($checks, 'ok', 'Calibração da roleta', rl_calibration($pdo) ? 'Há uma calibração salva na tabela roleta_config.' : 'Usando os valores aprovados de js/config.js.');
    }
}
if ($ready) {
    rl_check($checks, 'aviso', 'XP do Gamifica', 'Ainda não ligado: os pontos ficam só nas tabelas roleta_, até a proposta de XP ser aprovada.');
    rl_check($checks, 'aviso', 'Escolha do ano', 'Livre, para demonstração: qualquer ano, do 1º ao 9º, pode ser jogado.');
}

$labels = ['ok' => 'OK', 'aviso' => 'Aviso', 'erro' => 'Erro'];
$errors = count(array_filter($checks, static fn(array $c): bool => $c['state'] === 'erro'));
$v = rl_e(RL_VERSION);
?><!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Roleta do Abecedário · diagnóstico</title>
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="css/base.css?v=<?= $v ?>">
<link rel="stylesheet" href="css/jogo.css?v=<?= $v ?>">
</head>
<body>
<main class="pagina-diagnostico">
  <div class="cartao">
    <h1>Roleta do Abecedário: diagnóstico</h1>
    <p class="diag-resumo <?= $errors ? 'erro' : 'ok' ?>">
      <?= $errors ? rl_e($errors . ' item(ns) com erro. Corrija e recarregue esta página.') : 'Tudo certo para jogar.' ?>
      Versão <?= $v ?>.
    </p>
    <ul class="diag-lista">
<?php foreach ($checks as $c): ?>
      <li class="<?= rl_e($c['state']) ?>">
        <span class="diag-estado"><?= rl_e($labels[$c['state']]) ?></span>
        <div><strong><?= rl_e($c['title']) ?></strong><?php if ($c['detail'] !== ''): ?><br><?= rl_e($c['detail']) ?><?php endif; ?></div>
      </li>
<?php endforeach; ?>
    </ul>
    <p><a class="botao" href="index.php">Abrir o jogo</a> <a class="botao claro" href="prototipo.html">Calibração da roleta</a></p>
  </div>
</main>
</body>
</html>
