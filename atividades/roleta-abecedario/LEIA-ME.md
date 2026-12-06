# Roleta do Abecedário (Gamifica)

Jogo novo e independente: o aluno gira uma roleta de A a Z e digita letras para descobrir a palavra
escondida. Tudo fica nesta pasta (`atividades/roleta-abecedario/`); nenhum arquivo do Gamifica ou
dos outros jogos é alterado.

Situação: **fase 4 de 6** (jogo completo: 4 áreas, API, rodada e pontuação). Plano completo em `docs/FASE1_ANALISE_E_PLANO.md`.

## Decisões registradas

- **Acesso sem login (demonstração):** nesta fase o jogo abre direto, sem login. Cada navegador é
  um visitante anônimo. A chave fica em `lib.php` (`RL_REQUIRE_LOGIN = false`); com `true`, o jogo
  volta a exigir o login do Gamifica (esse caminho continua pronto e testado).
- **Ano livre (demonstração):** nesta versão o aluno escolhe qualquer ano, do 1º ao 9º, na lista.
  O jogo não trava a escolha no ano da turma. Isso é proposital, para demonstração, e pode ser
  mudado depois.
- **Conteúdo:** quem cadastra matérias e palavras é o professor (fase 5). O conteúdo inicial desta
  fase serve de ponto de partida.
- **XP:** por enquanto os pontos ficam só nas tabelas `roleta_`. A ligação com o XP do Gamifica
  depende de aprovação (ver o plano).
- **Calibração:** os valores aprovados estão em `js/config.js`. A página de calibração
  (`prototipo.html`) fica guardada para o professor recalibrar se precisar; na fase 5 ela passa a
  exigir login de professor e a salvar os valores na tabela `roleta_config`.
- **Visual:** mesma identidade dos outros jogos (navy, papel, verde e dourado; Fraunces e Inter).

## Fase 4: o jogo completo

Endereço do jogo: `https://SEU-SITE/atividades/roleta-abecedario/` (abre `index.php`).
**Não precisa de login:** o endereço abre direto no jogo.

### Acesso sem login: como funciona

- Cada navegador recebe um **número de visitante** sorteado, guardado em um cookie do jogo
  (`roleta_visitante`, válido por 180 dias e só dentro da pasta do jogo). O cookie não tem nome,
  e-mail nem outro dado pessoal.
- O número vai com uma assinatura: trocar o número à mão não dá acesso à partida de outra pessoa.
  O segredo da assinatura é criado sozinho, na primeira visita, na tabela `roleta_config`
  (chave `segredo_visitante`). Não apague essa linha: os visitantes perderiam o progresso.
- O progresso e os pontos ficam ligados a esse número, nas tabelas `roleta_`. Em outro computador,
  em outro navegador ou depois de limpar os cookies, o visitante começa do zero.
- Os números de visitante começam em 2 bilhões, bem acima dos ids de usuário do Gamifica: um
  visitante nunca se confunde com um aluno.
- O servidor continua no comando: a resposta fica escondida e todo POST exige o token da sessão.
- Como não há login, qualquer pessoa com o endereço joga. Para a demonstração isso é o esperado;
  para uso com alunos e relatório por turma, o login volta (`RL_REQUIRE_LOGIN = true` em `lib.php`).
  Com login, aluno joga e pontua, e professor, coordenador e admin jogam no modo do professor
  (nada é gravado como pontuação de aluno).

### Como publicar (só cPanel e phpMyAdmin)

1. **Banco** (se ainda não fez na fase 3): importe `sql/roleta_tabelas.sql` e depois
   `sql/roleta_conteudo.sql` pelo phpMyAdmin, como explicado em "Fase 3", logo abaixo.
   A fase 4 não tem SQL novo.
2. **Arquivos**: no Gerenciador de Arquivos do cPanel, entre na pasta do Gamifica, depois em
   `atividades/`, e envie a pasta `roleta-abecedario` inteira (pode enviar um .zip e usar "Extrair").
   Se a pasta já existe das fases anteriores, substitua os arquivos.
3. **Conferência**: abra `https://SEU-SITE/atividades/roleta-abecedario/diagnostico.php`.
   A página só lê: confere PHP, arquivos, conexão, tabelas e conteúdo, e diz o que falta.
4. **Jogar**: abra `https://SEU-SITE/atividades/roleta-abecedario/`.

### Conexão com o banco

- **Pasta dentro do Gamifica** (`atividades/roleta-abecedario/`): o jogo usa a sessão e a conexão
  do Gamifica (`includes/bootstrap.php`), sem alterar nenhum arquivo dele. Não há nada para
  configurar.
- **Pasta fora do Gamifica** (por exemplo, em um site só de demonstração): copie
  `config.exemplo.php` com o nome `config.local.php`, na mesma pasta, e preencha host, nome do
  banco, usuário e senha (os dados de "Bancos de dados MySQL" do cPanel). Importe os dois arquivos
  `.sql` nesse banco. O `config.local.php` não vai para o repositório e não abre pelo navegador.
  Esse modo só existe no acesso sem login.

O jogo ainda não aparece no menu do Gamifica (isso fica para a fase 6, com aprovação).

### Como se joga

1. Escolha **ano**, **disciplina** e **matéria**. O servidor sorteia uma palavra que o aluno ainda
   não descobriu e mostra os quadros fechados e a dica.
2. **Segure o botão GIRAR e solte.** Toque rápido (menos de 0,5 s) é giro fraco: não vale e nada é
   registrado.
3. A letra em que a roleta parar é a **letra bônus**: se existir na palavra, aparece em todas as
   posições e vale 5 pontos por posição.
4. O aluno **digita uma letra** (teclado do computador ou as letras da tela). Se existir, aparece em
   todas as posições (com acento e cedilha) e vale 10 pontos por posição. Se não existir, nada se
   perde: é só girar de novo. Letra já usada não gasta a jogada.
5. **Arriscar a palavra** pode ser usado a qualquer momento. Errar não custa nada. Acertar vale
   10 pontos por posição ainda fechada.
6. Concluir a palavra vale mais 50 pontos. Fica guardada a **melhor pontuação** do aluno em cada
   palavra: jogar de novo nunca diminui o que já foi conquistado.

Não existe perda de pontos, de vez ou de vidas, nem fim de jogo.

### Quem controla a partida

O servidor (`lib.php` e `api.php`). Ele sorteia a palavra e a letra da roleta, confere a letra
digitada, soma os pontos e guarda a etapa (aguardando giro ou aguardando letra). O navegador só
recebe as letras já descobertas: **a resposta completa não aparece no código da página nem na aba
Rede antes de a palavra ser descoberta**. Recarregar a página volta ao mesmo ponto, sem novo sorteio.

| Ação da API | Método | O que faz |
| --- | --- | --- |
| `api.php?acao=estado` | GET | partida em andamento e total de pontos |
| `api.php?acao=catalogo` | GET | anos, disciplinas e matérias com o progresso |
| `api.php?acao=iniciar` | POST | sorteia a palavra da matéria |
| `api.php?acao=girar` | POST | sorteia a letra da roleta (todas as letras ainda não usadas têm a mesma chance) |
| `api.php?acao=letra` | POST | confere a letra digitada |
| `api.php?acao=arriscar` | POST | confere o palpite, sem ligar para acento e maiúscula |
| `api.php?acao=abandonar` | POST | deixa a palavra para depois |

Cada ação vale para o visitante deste navegador (ou para o usuário logado, quando o login está
exigido). Todo POST exige o token CSRF da sessão. As consultas usam comandos preparados e a página
escapa tudo o que mostra.

### O que foi testado e o que não foi

Testado aqui, em navegador automatizado (Chromium) e em um banco MariaDB de teste, com uma
imitação mínima do Gamifica (sessão, perfil, CSRF e conexão):

- 200 partidas simuladas direto nas regras do servidor: pontuação, etapas, letra repetida, palpite
  certo e errado, letra bônus que completa a palavra, melhor pontuação que não diminui, modo do
  professor sem gravação, e sorteio da roleta com as 26 letras em proporção parecida.
- Rodada inteira na tela: giro fraco com o alerta e sem registro; giro com mouse, toque e barra de
  espaço; letra com acento em várias posições; letra inexistente com tremida e incentivo; letra já
  usada; palpite; vitória com painel piscando, confete e alerta; próxima palavra; troca de matéria
  com confirmação; matéria completa e jogar de novo; recarregar no meio da rodada.
- A resposta não apareceu em nenhuma resposta do servidor antes da descoberta.
- Pedidos simultâneos: 20 giros ao mesmo tempo do mesmo aluno (só um vale) e 30 alunos começando
  juntos (uma partida para cada).
- Sem rolagem em 1920×1080, 1366×768, 1280×720 e 1024×768; áreas empilhadas no celular.
- Acesso sem login: o jogo abre direto; cookie adulterado vira visitante novo, sem entrar na
  partida de ninguém; dois navegadores são dois visitantes; POST sem token é recusado; `lib.php` e
  `config.local.php` não abrem pelo navegador. A rodada inteira foi repetida sem login.
- Com `RL_REQUIRE_LOGIN = true`: sem login o jogo manda para o login e a API responde 401; a
  rodada inteira foi repetida com login.
- Pasta fora do Gamifica: sem `config.local.php` aparece o aviso do que falta; com ele, o jogo roda.

Não foi possível testar aqui, e vale conferir no servidor de verdade:

- o **Gamifica real** (sessão em MySQL, conexão e, quando o login voltar, o login do Google): o
  código do Gamifica não está neste repositório. Em especial, se o `includes/bootstrap.php` de
  verdade mandar quem não está logado para o login, o acesso direto não abre: nesse caso me avise;
- **PHP 8.2 e MySQL 8.0** da HostGator (o teste usou PHP 8.3 e MariaDB 10.11);
- o **som de verdade** (o navegador de teste não tem saída de áudio), a leitura da dica em voz alta
  e a lousa digital da escola.

### Pontos de atenção

- **Respostas que aparecem no nome da matéria.** 20 palavras do conteúdo inicial ficam fáceis demais
  porque o nome da matéria, que fica na tela, traz a própria resposta (por exemplo, NOITE na matéria
  "Dia e noite"). A página `diagnostico.php` lista todas. A correção está proposta para antes da fase 5.
- **Palavra deixada no meio.** Ao trocar de matéria no meio de uma palavra (com confirmação), os
  pontos daquela tentativa não são guardados; a palavra volta a ser sorteada depois.
- **Modo do professor.** Para não repetir palavra na mesma aula, a palavra concluída só volta ao
  sorteio depois de 12 horas (`RL_BOARD_MEMORY_HOURS` em `lib.php`). O modo lousa em tela cheia é da fase 5.
- **Sem login não há turma.** O relatório por turma e o XP dependem de saber quem é o aluno. Com o
  acesso direto, os pontos pertencem ao visitante do navegador.
- **Uso aberto.** Sem login, cada visita cria registros nas tabelas `roleta_partidas` e
  `roleta_melhores`. Para uma demonstração isso é pouco; em um endereço muito divulgado, vale ligar
  o login.
- **Diagnóstico aberto.** No acesso sem login, `diagnostico.php` abre para qualquer pessoa, mas sem
  a versão do PHP e sem a lista de respostas.
- **Calibração.** `prototipo.html` continua aberta sem login nesta fase.

## Fase 3: banco e conteúdo

Dois arquivos, na pasta `sql/`, para importar pelo phpMyAdmin **nesta ordem**:

| Ordem | Arquivo | O que faz |
| --- | --- | --- |
| 1º | `sql/roleta_tabelas.sql` | cria 8 tabelas novas com o prefixo `roleta_` |
| 2º | `sql/roleta_conteudo.sql` | insere 8 disciplinas, 134 matérias e 670 palavras com dica |

### Como importar (só cPanel e phpMyAdmin)

1. Baixe os dois arquivos `.sql` deste repositório para o seu computador.
2. No cPanel, abra o **phpMyAdmin** e clique no banco de dados do Gamifica, na coluna da esquerda.
3. Aba **Importar** > **Escolher arquivo** > selecione `roleta_tabelas.sql` > conjunto de caracteres
   `utf-8` > **Executar**. Deve aparecer a mensagem verde de sucesso.
4. Repita o passo 3 com `roleta_conteudo.sql`.
5. Para conferir, abra a aba **SQL** e rode:
   `SELECT ano, COUNT(*) FROM roleta_materias GROUP BY ano;`
   Devem aparecer 14 matérias do 1º ao 5º ano e 16 do 6º ao 9º.

Segurança dos scripts: só `CREATE TABLE IF NOT EXISTS` e `INSERT IGNORE` em tabelas `roleta_`.
Não há `DROP`, `ALTER`, `TRUNCATE`, `UPDATE` nem `DELETE`, e nenhuma tabela existente é tocada.
Importar de novo não duplica nem apaga nada.

Não é preciso enviar as pastas `sql/`, `tools/` e `docs/` para o servidor. Se forem enviadas, o
`.htaccess` desta pasta impede que sejam abertas pelo navegador.

### Tabelas

| Tabela | Conteúdo |
| --- | --- |
| `roleta_disciplinas` | as 8 disciplinas, com ícone e ordem |
| `roleta_ano_disciplina` | quais disciplinas aparecem em cada ano (Língua Inglesa do 6º ao 9º) |
| `roleta_materias` | conteúdos de cada disciplina em cada ano |
| `roleta_palavras` | resposta com acentos, resposta sem acentos e dica |
| `roleta_partidas` | etapa, letras usadas e pontos de cada partida; uma em andamento por pessoa |
| `roleta_melhores` | melhor pontuação de cada aluno em cada palavra |
| `roleta_config` | calibração salva pelo professor |
| `roleta_importacoes` | registro das importações por CSV (fase 5) |

### Conteúdo

- Do 1º ao 5º ano: 7 disciplinas, 2 matérias cada, 5 palavras por matéria (70 por ano).
- Do 6º ao 9º ano: as mesmas 7 e mais Língua Inglesa (80 por ano).
- 1º e 2º ano: uma palavra de 3 a 6 letras, dica de até 60 caracteres.
- 3º ao 5º ano: até 10 letras.
- 6º ao 9º ano: termos da disciplina e expressões curtas que cabem no painel (4 linhas de 14).
- Os temas seguem as unidades temáticas e os objetos de conhecimento da BNCC. Nenhum código de
  habilidade foi citado.

O texto de origem é `sql/conteudo_fonte.txt`. O script `tools/gerar_sql.mjs` confere as regras
(tamanho por faixa, dica que não contém a resposta, resposta que cabe no painel, 5 palavras por
matéria, 2 matérias por disciplina e ano) e gera o SQL. **Vale revisar o conteúdo com os
professores de cada área antes de usar em aula.**

## Fase 2: protótipo da roleta

`prototipo.html` é uma página isolada, sem login e sem banco, para calibrar a sensação do giro.
O sorteio da letra é simulado no navegador (no jogo real, quem sorteia é o servidor).

### Como publicar para testar (só cPanel)

1. No Gerenciador de Arquivos do cPanel, abra a pasta do Gamifica e entre em `atividades/`.
2. Envie a pasta `roleta-abecedario` inteira (pode enviar um .zip e usar "Extrair").
3. Abra no navegador: `https://SEU-SITE/atividades/roleta-abecedario/prototipo.html`.

Não há nada para importar no phpMyAdmin nesta fase.

### O que testar

- **Toque rápido** no botão GIRAR: a roleta anda poucas letras, para, e aparece "Gire com mais força!".
  Nenhuma letra é sorteada.
- **Segurar e soltar**: o botão afunda e fica afundado; o medidor enche; a roleta só gira ao soltar.
  Quanto mais tempo segurado (até 2 s), mais rápido e mais longo o giro.
- **Barra de espaço**: funciona igual ao botão.
- **Haste**: enverga a cada pino, escapa com um "tec" e volta vibrando. No fim, a roleta encosta no
  pino seguinte, não passa e recua um pouco.
- **Teste automático**: o botão "Simular 200 giros" confere que a letra indicada é sempre a sorteada
  e que a haste nunca para perto de um pino.
- **Calibração**: os controles mudam a sensação na hora. "Mostrar valores" lista os números para
  copiar em `js/config.js`. Me diga os valores de que você gostou.

### Onde ficam os tempos e a física

Todas as constantes estão no início de `js/config.js`:
`BUTTON` (tempo de giro fraco e de força máxima), `SPIN` (duração e voltas), `PHYSICS` (freio dos
pinos, atrito, recuo, vibração da haste) e `AUDIO` (volumes e arquivo de palmas).

### Como o giro funciona

O giro inteiro é simulado antes de começar (`js/fisica.js`): cada pino empurra a haste, que tira
energia da roleta até ela não conseguir passar o pino seguinte e recuar. O programa procura a
velocidade inicial cuja simulação termina na letra sorteada. Por isso a força muda velocidade,
duração e voltas, mas nunca a letra. A animação usa o relógio real, então dura o mesmo em qualquer tela.

Teste pela linha de comando (opcional, para quem tem Node): `node tools/teste_giros.mjs 200`.

## Palmas

As palmas são sintetizadas (Web Audio), sem arquivo. Para usar uma gravação, envie o arquivo para
`assets/audio/palmas.mp3` e defina `AUDIO.APPLAUSE_FILE = 'assets/audio/palmas.mp3'` em `js/config.js`.
Use apenas áudio de licença livre e registre a origem aqui.

## Bibliotecas e fontes (arquivos locais, sem CDN)

| Item | Versão | Licença | Origem |
| --- | --- | --- | --- |
| SweetAlert2 | 11.4.8 | MIT | pacote npm `sweetalert2`; licença em `assets/vendor/sweetalert2/LICENSE.txt` |
| Inter (400, 600, 700, 800) | Fontsource 5.3.1 | SIL OFL 1.1 | pacote npm `@fontsource/inter` |
| Fraunces (600, 700) | Fontsource 5.3.1 | SIL OFL 1.1 | pacote npm `@fontsource/fraunces` |

O SweetAlert2 está fixo na 11.4.8 de propósito: versões mais novas incluem um trecho que toca áudio
em sites de certos países. Não atualize sem revisar.

## Arquivos

```
index.php           página do jogo (4 áreas)
api.php             API da partida (JSON)
lib.php             regras da partida no servidor, acesso (com ou sem login) e conexão
config.exemplo.php  modelo da conexão própria (só para pasta fora do Gamifica)
diagnostico.php     conferência da instalação (professor)
prototipo.html      página de calibração (guardada para o professor)
sql/                roleta_tabelas.sql · roleta_conteudo.sql · conteudo_fonte.txt
.htaccess           política de segurança só desta pasta (tudo local) e cache
css/                base.css (fontes, cores, botões) · roleta.css · jogo.css · prototipo.css
js/config.js        constantes de calibração
js/fisica.js        simulação da roleta e planejamento do giro
js/roleta.js        roleta em SVG, pinos e haste
js/botao.js         botão GIRAR (mouse, toque e barra de espaço)
js/audio.js         sons
js/api.js           conversa com o servidor
js/painel.js        painel da palavra (4 linhas de 14 quadros)
js/listas.js        listas de ano, disciplina e matéria
js/confete.js       confete da vitória
js/jogo.js          a rodada: liga as 4 áreas
js/prototipo.js     página de calibração
assets/             sweetalert2, fontes, áudio
tools/              teste dos giros · gerador e validador do SQL de conteúdo
docs/               análise e plano
```
