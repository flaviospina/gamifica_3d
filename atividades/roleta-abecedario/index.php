<?php
// ============================================================
//  atividades/roleta-abecedario/index.php
//  Roleta do Abecedário: página do jogo (4 áreas).
//
//  Acesso (RL_REQUIRE_LOGIN em lib.php):
//   · sem login (fase de demonstração): o jogo abre direto e cada
//     navegador é um visitante anônimo;
//   · com login: aluno joga e pontua; professor, coordenador e
//     admin jogam no modo do professor.
//
//  A página recebe só o que já pode aparecer na tela: a resposta
//  fica no servidor até a palavra ser descoberta.
// ============================================================
require_once __DIR__ . '/lib.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

/** Página simples de aviso, usada quando o jogo não pode abrir. */
function rl_notice_page(string $title, string $message, int $status): void
{
    http_response_code($status);
    ?><!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Roleta do Abecedário</title>
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="css/base.css?v=<?= rl_e(RL_VERSION) ?>">
<link rel="stylesheet" href="css/jogo.css?v=<?= rl_e(RL_VERSION) ?>">
</head>
<body>
<main class="pagina-aviso">
  <div class="cartao">
    <h1><?= rl_e($title) ?></h1>
    <p><?= rl_e($message) ?></p>
  </div>
</main>
</body>
</html><?php
    exit;
}

try {
    rl_bootstrap();
} catch (RlError $e) {
    rl_notice_page('O jogo ainda não está instalado', $e->getMessage(), 500);
}
if (RL_REQUIRE_LOGIN) rl_require(RL_PLAY_ROLES);

try {
    $pdo    = rl_db();
    $player = rl_player($pdo);           // sem login: cria o cookie do visitante (antes de enviar a página)
    $userId = $player['id'];
    $board  = $player['board'];
    $state  = rl_state($pdo, $userId, $board);
    $data   = [
        'versao'     => RL_VERSION,
        'api'        => 'api.php',
        'csrf'       => rl_csrf_token(),
        'jogador'    => $player['name'],
        'professor'  => $board,
        'visitante'  => $player['visitor'],
        'voltar'     => $player['visitor'] ? null : rl_base_url() . '/',
        'catalogo'   => rl_catalog($pdo, $userId, $board),
        'partida'    => $state['partida'],
        'total'      => $state['total'],
        'calibracao' => rl_calibration($pdo),
        'pontos'     => ['digitada' => RL_POINTS_TYPED, 'roleta' => RL_POINTS_WHEEL, 'fechada' => RL_POINTS_CLOSED, 'concluir' => RL_POINTS_FINISH],
    ];
} catch (RlError $e) {
    if ($e->status === 401 || $e->status === 403) rl_require(RL_PLAY_ROLES);
    rl_notice_page('O jogo ainda não está pronto', $e->getMessage(), 500);
} catch (Throwable $e) {
    error_log('[roleta-abecedario] ' . get_class($e) . ': ' . $e->getMessage());
    rl_notice_page('O jogo ainda não está pronto',
        'Não foi possível abrir o banco do jogo. Confira a conexão e se os arquivos sql/roleta_tabelas.sql e sql/roleta_conteudo.sql foram importados pelo phpMyAdmin. A página diagnostico.php mostra o que falta.', 500);
}

$v = rl_e(RL_VERSION);
?><!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Roleta do Abecedário</title>
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="assets/vendor/sweetalert2/sweetalert2.min.css">
<link rel="stylesheet" href="css/base.css?v=<?= $v ?>">
<link rel="stylesheet" href="css/roleta.css?v=<?= $v ?>">
<link rel="stylesheet" href="css/jogo.css?v=<?= $v ?>">
</head>
<body class="pagina-jogo">

<header class="topo">
<?php if ($data['voltar'] !== null): ?>
  <a class="topo-voltar" href="<?= rl_e($data['voltar']) ?>"><span aria-hidden="true">←</span> Gamifica</a>
<?php endif; ?>
  <h1 class="topo-titulo">Roleta do Abecedário</h1>
<?php if ($player['visitor']): ?>
  <span class="topo-modo">Demonstração: acesso sem login</span>
<?php elseif ($board): ?>
  <span class="topo-modo">Modo do professor: os pontos não são gravados</span>
<?php endif; ?>
  <div class="topo-placar">
    <span class="placar"><small>Esta palavra</small><b id="ptsPalavra">0</b></span>
<?php if (!$board): ?>
    <span class="placar"><small>Seus pontos</small><b id="ptsTotal"><?= (int)$data['total'] ?></b></span>
<?php endif; ?>
  </div>
<?php if (!$player['visitor']): ?>
  <span class="topo-nome">Olá, <?= rl_e($data['jogador']) ?>!</span>
<?php endif; ?>
  <button id="btnSom" class="botao mini claro" type="button" aria-pressed="false">Som ligado</button>
</header>

<main class="jogo" id="jogo">

  <!-- Área 4: painel da palavra (quadros, dica e letras já usadas) -->
  <section class="area-painel" aria-labelledby="tituloPainel">
    <h2 id="tituloPainel" class="so-leitor">Painel da palavra</h2>
    <div class="painel-moldura">
      <div id="painel" class="painel" aria-hidden="true"></div>
      <p id="painelLeitor" class="so-leitor" role="status" aria-live="polite"></p>
    </div>
    <div class="painel-lado">
      <div class="dica-linha">
        <div class="dica">
          <span class="dica-rotulo">Dica</span>
          <p id="dica" class="dica-texto">A dica aparece aqui quando você escolher a matéria.</p>
        </div>
        <div class="dica-botoes">
          <button id="btnOuvir" class="botao mini claro" type="button" hidden>Ouvir a dica</button>
          <button id="btnArriscar" class="botao mini dourado" type="button" disabled>Arriscar a palavra</button>
        </div>
      </div>
      <p id="aviso" class="aviso" role="status" aria-live="polite" data-tom="info"></p>
      <div id="teclado" class="teclado" role="group" aria-label="Letras de A a Z: as marcadas já foram usadas"></div>
    </div>
  </section>

  <!-- Área 1: roleta e botão GIRAR -->
  <section class="area-roleta" aria-labelledby="tituloRoleta">
    <h2 id="tituloRoleta" class="so-leitor">Roleta</h2>
    <div class="roleta-vaga" id="roletaVaga"><div id="roleta"></div></div>
    <div class="girar-coluna">
      <div class="girar-base">
        <button id="btnGirar" class="btn-girar" type="button" aria-describedby="medidorTexto"><span>GIRAR</span></button>
      </div>
      <div class="medidor-caixa">
        <div id="medidorTexto" class="medidor-texto" role="status" aria-live="polite"></div>
        <div id="medidor" class="medidor" role="progressbar" aria-label="Força do giro" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>
        <div class="medidor-legenda"><span>fraco</span><span>válido</span><span>máximo</span></div>
      </div>
    </div>
  </section>

  <!-- Área 2: ano e disciplina -->
  <section class="area-escolha cartao" aria-label="Ano e disciplina">
    <div class="bloco-lista">
      <h2 id="tituloAno"><span class="passo">1</span> Ano</h2>
      <p class="nota-demo">Demonstração: a escolha do ano está livre.</p>
      <div id="listaAno" class="lista lista-anos" role="listbox" aria-labelledby="tituloAno"></div>
    </div>
    <div class="bloco-lista cresce">
      <h2 id="tituloDisc"><span class="passo">2</span> Disciplina</h2>
      <div id="listaDisc" class="lista lista-disc" role="listbox" aria-labelledby="tituloDisc"></div>
    </div>
  </section>

  <!-- Área 3: matérias -->
  <section class="area-materias cartao" aria-label="Matérias">
    <div class="bloco-lista cresce">
      <h2 id="tituloMat"><span class="passo">3</span> Matéria</h2>
      <div id="listaMat" class="lista lista-mat" role="listbox" aria-labelledby="tituloMat"></div>
    </div>
  </section>

</main>

<canvas id="confete" class="confete" aria-hidden="true"></canvas>

<script type="application/json" id="rlDados"><?= rl_json_html($data) ?></script>
<script src="assets/vendor/sweetalert2/sweetalert2.min.js"></script>
<script type="module" src="js/jogo.js?v=<?= $v ?>"></script>
</body>
</html>
