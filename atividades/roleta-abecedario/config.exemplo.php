<?php
// ============================================================
//  atividades/roleta-abecedario/config.exemplo.php
//  Modelo da conexão própria do jogo.
//
//  SÓ É NECESSÁRIO quando a pasta do jogo fica FORA do Gamifica.
//  Dentro do Gamifica (atividades/roleta-abecedario/) o jogo usa a
//  conexão dele e este arquivo é ignorado.
//
//  Como usar: copie este arquivo com o nome config.local.php, na
//  mesma pasta, e troque os quatro valores pelos do banco criado
//  no cPanel (Bancos de dados MySQL). O config.local.php não vai
//  para o repositório e não abre pelo navegador.
// ============================================================
return [
    'host'    => 'localhost',
    'banco'   => 'NOME_DO_BANCO',
    'usuario' => 'USUARIO_DO_BANCO',
    'senha'   => 'SENHA_DO_BANCO',
];
