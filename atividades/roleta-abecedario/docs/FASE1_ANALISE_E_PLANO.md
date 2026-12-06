# Roleta do Abecedário · Fase 1: análise e plano

Branch: `feature/roleta-abecedario`, criada a partir de `claude/vibrant-davinci-3ijp0m` (a branch
padrão do repositório no GitHub, já que não existe uma principal). Pasta do jogo:
`atividades/roleta-abecedario/`, no mesmo padrão de `atividades/cruzadinha3d/`.

## 1. De onde vem esta análise

O código do Gamifica (login, sessão, banco, XP, menu) **não está neste repositório** e, por decisão
sua, não foi ligado a esta sessão. O que está abaixo vem de duas fontes que já existem aqui:

- `docs/FASE1_DIAGNOSTICO.md`: leitura do repositório `gmificacao` feita em outubro;
- `atividades/cruzadinha3d/lib.php`: a camada de compatibilidade que já conversa com o Gamifica
  em produção (foi ela que gravou XP no seu site, com o diagnóstico mostrando "motor V2").

Marquei com **(não verificado)** tudo o que não consta nessas fontes.

## 2. Como o Gamifica funciona hoje

| Tema | Como é | Como a Roleta usa |
| --- | --- | --- |
| Login | Google OAuth 2.0 (`login.php`, `callback.php`, `config/google.php`) | não toca; só exige usuário logado |
| Sessão | gravada no MySQL; `includes/bootstrap.php` carrega tudo e inicia a sessão | `require_once` do bootstrap, sem alterar |
| Perfis | `admin`, `coordenador`, `professor`, `aluno`, `responsavel`; helpers `requer_perfil()`, `usuario_id()`, `usuario_perfil()`, `usuario_nome()` | checagem de perfil em cada endpoint, com reserva caso o helper não exista |
| CSRF | `csrf_token()` / `csrf_valido()` | token no HTML, enviado em todo POST |
| Banco | `db()` devolve um PDO único (utf8mb4) | usa `db()` com prepared statements |
| XP | **V2: sem triggers.** A função `gamifica_registrar_resultado($aluno, $atividade, $xp, 'missao', $titulo)` guarda o melhor resultado por aluno × atividade (`aluno_xp`, com `GREATEST`), lança no razão `xp_eventos` e recalcula o perfil. No V1 havia o trigger `tg_atualiza_xp_apos_tentativa` em `tentativas` | ver seção 6 |
| Turmas | `turmas`, `aluno_turma`, `professor_turma (professor_id, turma_id, disciplina, ativo)` | relatório por turma; modo lousa para o professor |
| Disciplina | texto livre em `professor_turma.disciplina` e `atividades.disciplina`; não há tabela de disciplinas | o jogo cria as suas (`roleta_disciplinas`) |
| Ano do aluno | **(não verificado)**: não sei se a turma guarda o ano/série | o aluno escolhe o ano na listbox; se der para descobrir pela turma, a lista já abre nele |
| Jogos existentes | no sistema: caça-palavras (dentro de `aluno/missao.php`), quiz, leitura, projeto, grupo. Neste repositório: Ilha das Palavras (`cruzadinha3d`) e Cidade do Saber (`percurso3d`, em outra branch) | nenhum é alterado |
| Menu | barra lateral em `includes/layout.php` **(estrutura não verificada)** | inclusão só na fase 6, depois do seu ok |
| Segurança da raiz | `.htaccess` com CSP `script-src 'self' 'unsafe-inline'` (bloqueia CDN) e 403 para `.json`, `.md`, `.sql` | tudo local, sem CDN; dados em `.php`/`.js`; o SQL é baixado e importado no phpMyAdmin |
| SweetAlert2 | **(não verificado)** se o Gamifica já tem | cópia local em `assets/vendor/` (licença MIT) |

**Diferença em relação ao seu briefing:** ele fala em "triggers de recálculo" de XP. Isso é do V1.
O seu site respondeu como V2 em outubro, então o XP entra por função PHP, não por trigger. O jogo
vai detectar a versão sozinho e incluirá um `diagnostico.php`, como a cruzadinha.

## 3. Estrutura de arquivos (todos novos)

```
atividades/roleta-abecedario/
├── index.php            jogo do aluno (4 áreas)
├── lousa.php            modo lousa (professor, tela cheia, não grava pontos)
├── api.php              JSON: catálogo, iniciar, estado, girar, letra, arriscar
├── lib.php              integração com o Gamifica + regras + normalização de acentos
├── professor/           matérias e palavras, importação CSV, relatório por turma
├── diagnostico.php      confere tabelas, versão do motor e arquivos
├── prototipo.html       fase 2: roleta isolada para calibrar (sem login nem banco)
├── .htaccess            cache sem mistura de versões; nada de CDN
├── css/  js/            roleta.js (física e SVG), audio.js, painel.js, jogo.js
├── assets/vendor/       sweetalert2 (local) · assets/fonts/ · assets/audio/palmas.mp3
├── sql/                 roleta_tabelas.sql · roleta_piloto.sql
└── docs/  LEIA-ME.md
```

Nenhum arquivo existente é alterado até a fase 6 (menu).

## 4. Banco: só tabelas novas, prefixo `roleta_`

| Tabela | Conteúdo |
| --- | --- |
| `roleta_disciplinas` | nome, ícone, ordem, ativo |
| `roleta_ano_disciplina` | quais disciplinas aparecem em cada ano (1 a 9); é o que o professor edita |
| `roleta_materias` | ano, disciplina, nome do conteúdo, ordem, ativo, quem criou |
| `roleta_palavras` | matéria, resposta (grafia correta), resposta normalizada, dica, ativo |
| `roleta_partidas` | aluno, palavra, etapa (`aguardando_giro` / `aguardando_letra` / `concluida`), letras usadas, letra bônus, pontos, giros, datas. Uma partida ativa por aluno |
| `roleta_melhores` | melhor pontuação por aluno × palavra, vezes concluída, datas |
| `roleta_xp` | (só depois da sua aprovação) o que já foi convertido em XP por aluno × matéria |

- Scripts só com `CREATE TABLE IF NOT EXISTS` e `INSERT` em tabelas `roleta_`. Nenhum `DROP`,
  `ALTER`, `TRUNCATE`, `UPDATE` ou `DELETE` em tabela existente.
- Sem chave estrangeira para tabelas do Gamifica (`usuarios`, `turmas`): guardo só o `id` com índice.
  Assim o script não falha se o tipo da coluna for diferente entre V1 e V2, e nada existente ganha
  dependência nova.

## 5. Como o servidor controla a partida

- A resposta fica só no servidor. O navegador recebe o **molde** (quantos quadros, onde há espaço e
  hífen) e, a cada jogada, as posições e letras reveladas, já com acento.
- `girar`: o navegador só chama quando o botão foi segurado por 0,5 s ou mais. O servidor sorteia,
  com chances iguais, uma letra entre as ainda não usadas naquela palavra, aplica a letra bônus,
  soma 5 pontos por posição e muda a etapa para `aguardando_letra`. A resposta diz a letra; a
  animação termina nela. Giro fraco não chama o servidor.
- `letra`: valida a etapa, recusa letra repetida sem gastar a jogada, revela todas as posições
  (A revela Á, Â, Ã, À; C revela Ç), soma 10 por posição e volta para `aguardando_giro`.
- `arriscar`: compara sem acento e sem maiúsculas. Acertou: 10 por posição ainda fechada + 50.
  Errou: nada muda.
- Recarregar a página chama `estado` e retoma do mesmo ponto, sem novo sorteio.
- Sorteio da palavra: entre as da matéria que o aluno ainda não concluiu. Quando acabarem, parabéns
  e a opção de jogar de novo (aí valem todas, e só a melhor pontuação fica).

## 6. Proposta de XP (para você aprovar; até lá, pontos ficam só em `roleta_`)

O motor do Gamifica só credita XP **por atividade** (aluno × atividade, guardando o melhor). A
Roleta é de jogo livre, sem atividade criada pelo professor. Três caminhos:

| Opção | Como | Custo |
| --- | --- | --- |
| **A. Sem XP por enquanto** (recomendo para as fases 2 a 5) | pontos e progresso só nas tabelas `roleta_` | nenhum; não toca em nada existente |
| **B. Atividade da Roleta** | o professor cria uma atividade ligada a uma matéria; XP = XP da atividade × palavras **diferentes** concluídas ÷ total da matéria | exige `ALTER TABLE atividades MODIFY tipo ENUM(...,'roleta')`, como foi feito para a cruzadinha. É alteração de tabela existente, então depende do seu ok |
| C. Lançar direto em `xp_eventos` | crédito por matéria sem atividade | contorna o mecanismo oficial; não recomendo |

Em qualquer opção, **repetir a mesma palavra não gera XP**: só conta a primeira vez que cada palavra
é concluída, e o motor guarda o melhor resultado, nunca soma de novo.

## 7. Decisões técnicas

- **Roleta em SVG**, animada com `requestAnimationFrame` e tempo real. Sem Three.js.
- **Física simples e determinística**: a animação é calculada para terminar na letra sorteada, com
  o freio pino a pino e o recuo final. A força muda duração (4 a 8 s) e voltas (mínimo 2), nunca a
  letra. Um teste automático roda 200 giros e confere letra e posição da haste.
- **Haste** desenhada como curva (não só rotação), com mola amortecida; "tec" na Web Audio a cada
  escape, com limite de sons simultâneos.
- **Sem CDN**: SweetAlert2 e fontes ficam em arquivos locais.
- **Visual**: a mesma identidade dos dois jogos deste repositório (navy `#161F38`, papel `#FBF7EF`,
  verde `#286456`, dourado `#E0A537`, Fraunces + Inter), com clima de auditório próprio.
- **Painel**: 4 linhas de 14 quadros; palavras nunca quebram; o cadastro recusa resposta que não cabe.
- **Palmas**: tento um arquivo de licença livre; se a rede daqui não deixar baixar, sintetizo e deixo
  pronto para você trocar por `assets/audio/palmas.mp3`.

## 8. Como vou testar e o que não consigo testar

- Consigo: a roleta e o botão em navegador automatizado (mouse, toque simulado e barra de espaço), os
  200 giros, o jogo completo e a API contra um MySQL local, e a checagem de que a resposta não aparece
  na aba Rede.
- Não consigo: o login Google e o motor de XP reais. Como o código do Gamifica não está aqui, testo
  com um **substituto local mínimo** (sessão, `db()`, perfis) escrito só para os testes, que não vai
  para o repositório. A prova final é no seu servidor, com o `diagnostico.php`.
- Lousa digital de verdade e som em aparelho físico também ficam para o seu teste.

## 9. Dúvidas

1. **XP**: sigo com a opção A até a fase 5 e decidimos B depois?
2. **Ano**: a lista de ano fica livre para o aluno, ou deve travar no ano da turma dele?
3. **Visual**: mantenho a identidade navy/dourado dos outros dois jogos, ou a Roleta deve seguir o
   roxo do painel do Gamifica?
4. **Quem cadastra conteúdo**: qualquer professor pode criar matérias e palavras para todos, ou cada
   professor vê só as dele?

## 9.1 Respostas e mudanças aprovadas

1. XP: opção A até a fase 5 (pontos só nas tabelas `roleta_`).
2. Ano: livre para o aluno nesta versão de demonstração.
3. Visual: identidade navy e dourado dos outros jogos.
4. Conteúdo: cadastrado pelo professor.
5. Fase 3 ampliada: conteúdo do 1º ao 9º ano, em vez do piloto de 3º e 7º.
6. A página de calibração fica guardada para o professor; os valores passam a ser salvos em
   `roleta_config` (tabela criada na fase 3, tela restrita na fase 5).
7. `roleta_xp` não foi criada: só entra se a ligação com o XP for aprovada.
8. Fase 4, acesso sem login: nesta fase o jogo abre direto. Cada navegador é um visitante anônimo
   (cookie assinado, número acima de 2 bilhões). A chave `RL_REQUIRE_LOGIN` em `lib.php` liga o
   login de novo. Fora do Gamifica, a conexão vem de `config.local.php`.

## 10. Fases

| Fase | Entrega | Situação |
| --- | --- | --- |
| 1 | esta análise | aprovada |
| 2 | `prototipo.html`: botão, força, pinos, haste, sons, SweetAlert2 | aprovada |
| 3 | SQL das tabelas e conteúdo do 1º ao 9º ano | aprovada |
| 4 | jogo completo: 4 áreas, API, rodada, pontuação | aguardando o seu ok |
| 5 | professor, CSV, relatório, modo lousa | |
| 6 | revisão de segurança, menu (com o seu ok) e Pull Request | |
