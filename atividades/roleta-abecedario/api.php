<?php
// ============================================================
//  atividades/roleta-abecedario/api.php
//  Roleta do Abecedário: API da partida (JSON).
//
//  GET  ?acao=estado     partida em andamento e total de pontos
//  GET  ?acao=catalogo   anos, disciplinas e matérias com o progresso
//  POST ?acao=iniciar    { materia_id, trocar, repetir }  sorteia a palavra
//  POST ?acao=girar      sorteia a letra da roleta (giro válido)
//  POST ?acao=letra      { letra }    letra digitada pelo aluno
//  POST ?acao=arriscar   { palpite }  tenta a palavra inteira
//  POST ?acao=abandonar  deixa a palavra atual para depois
//
//  Quem joga: visitante anônimo deste navegador (acesso sem login)
//  ou o usuário logado, conforme RL_REQUIRE_LOGIN em lib.php.
//  Todo POST exige o token CSRF da sessão (cabeçalho X-CSRF-Token).
// ============================================================
require_once __DIR__ . '/lib.php';

/** Envia a resposta em JSON e termina. */
function rl_send(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Corpo do POST: JSON ou formulário. */
function rl_body(): array
{
    $raw = file_get_contents('php://input');
    if (is_string($raw) && $raw !== '' && strlen($raw) <= 4096) {
        $data = json_decode($raw, true);
        if (is_array($data)) return $data;
    }
    return $_POST;
}

try {
    rl_bootstrap();

    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $action = (string)($_GET['acao'] ?? '');
    $pdo    = rl_db();
    $player = rl_player($pdo);          // visitante anônimo ou usuário logado, conforme RL_REQUIRE_LOGIN
    $userId = $player['id'];
    $board  = $player['board'];

    if ($method === 'GET') {
        if ($action === 'estado')   rl_send(['ok' => true] + rl_state($pdo, $userId, $board));
        if ($action === 'catalogo') rl_send(['ok' => true, 'catalogo' => rl_catalog($pdo, $userId, $board)]);
        throw new RlError('Ação desconhecida.', 404);
    }
    if ($method !== 'POST') throw new RlError('Método não permitido.', 405);

    $body  = rl_body();
    $token = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($body['csrf'] ?? ''));
    if (!rl_csrf_valid($token)) throw new RlError('A página ficou aberta por muito tempo. Recarregue e tente de novo.', 403);

    switch ($action) {
        case 'iniciar':
            $out = rl_start_game($pdo, $userId, $board, (int)($body['materia_id'] ?? 0), !empty($body['trocar']), !empty($body['repetir']));
            rl_send(['ok' => true] + $out);
            // no break: rl_send termina a execução
        case 'girar':
            rl_send(['ok' => true] + rl_spin($pdo, $userId, $board));
        case 'letra':
            rl_send(['ok' => true] + rl_letter($pdo, $userId, $board, (string)($body['letra'] ?? '')));
        case 'arriscar':
            rl_send(['ok' => true] + rl_guess($pdo, $userId, $board, (string)($body['palpite'] ?? '')));
        case 'abandonar':
            rl_abandon($pdo, $userId, $board);
            rl_send(['ok' => true, 'partida' => null]);
        default:
            throw new RlError('Ação desconhecida.', 404);
    }
} catch (RlError $e) {
    rl_send(['ok' => false, 'erro' => $e->getMessage()] + $e->extra, $e->status);
} catch (Throwable $e) {
    // O detalhe fica só no registro de erros do servidor
    error_log('[roleta-abecedario] ' . get_class($e) . ': ' . $e->getMessage() . ' em ' . $e->getFile() . ':' . $e->getLine());
    rl_send(['ok' => false, 'erro' => 'Algo não funcionou no servidor. Tente de novo em instantes.'], 500);
}
