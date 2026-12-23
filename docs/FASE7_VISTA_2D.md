# Ilha das Palavras 2D — vista de cima

Branch: `feature/ilha-das-palavras-2d` (a branch `claude/vibrant-davinci-3ijp0m`, do jogo 3D, não foi alterada).
Versão do jogo nesta branch: **0.6.0**.

## Etapa 2: jogo completo na vista de cima (aprovada)

### O que mudou para o aluno

- O jogo **abre primeiro na vista de cima (2D)**. Ela não baixa o motor 3D: funciona mesmo se a rede da escola bloquear `cdn.jsdelivr.net`.
- Botão **"3D"** no alto da tela (e "Jogar em 3D" no menu) muda para o 3D. No 3D, o botão vira **"2D"** e volta para a vista de cima.
  O 3D só é baixado nesse momento. A escolha vale enquanto a aba estiver aberta; ao abrir o jogo de novo, começa em 2D.
- **O progresso é o mesmo nas duas vistas**: palavras, estrelas, dicas, tempo e explorador. A troca salva antes de mudar.
- Se o 3D não abrir (sem WebGL, CDN bloqueado, placa de vídeo reiniciou), o jogo **continua na vista de cima** e avisa o motivo
  (Menu › "Por que o 3D não abriu?").
- Tudo do jogo 3D existe na vista de cima: explorador montável, totens numerados, painel da dica (ouvir, revelar letra, responder),
  pilares com cadeado que descem conforme o progresso, letras que pousam e acendem, estrelas, desafio de tempo (se o professor ligou),
  festa final com a placa do nome do aluno, tela de resultado, grade tradicional (botão 🗺️ ou tecla M), menu completo, sons e música.
- **Andar**: W A S D / setas, joystick no toque, ou **clicar/tocar no chão ou em um totem**: o explorador acha o caminho sozinho,
  desviando de árvores, pedras e pilares, e abre a dica ao chegar.
- Sem punição, como antes: erro não muda nada, cair na água só devolve o explorador, tentativas ilimitadas.

### Como abrir

| Endereço | O que abre |
|---|---|
| `index.php?demo=1` | Demonstração na vista de cima (nada é gravado) |
| `index.php?demo=1&cruzadinha=portugues` | Demonstração da Ilha-Biblioteca (as ilhas de Geografia e Matemática aparecem nas atividades cadastradas com esses temas) |
| `index.php?id=N` | Aluno (igual a antes; grava progresso e XP) |
| `index.php?id=N&teste=1` | Professor testando (não grava) |
| `...&vista=3d` ou `...&vista=2d` | Força uma das vistas |
| `...&debug=1` | Mostra quadros por segundo |

Não há SQL novo. O servidor (`api.php`) não mudou: a vista de cima envia `modo = "2d"`, que as tabelas já aceitam.

### O que foi testado (navegador de teste, sem placa de vídeo)

Todos estes passaram, sem nenhum erro no console:

- **Fluxo completo em 2D** (1366×768): tela do explorador → clique em totem distante (caminho automático) → painel →
  resposta incompleta (mensagem amigável, nada perdido) → resposta certa (letras no tabuleiro, 14 pts) → clique em totem com cadeado
  (aviso "Resolva mais 5 palavras") → revelar letra → grade (M) → menu (Esc) → concluir → festa → resultado 9/9, 122 pts →
  "Continuar explorando" → recarregar a página (9 palavras de volta, placa no lugar).
- **Rede**: na vista de cima o jogo só acessou o próprio servidor e o Google Fonts (**nenhum pedido ao jsDelivr**).
- **Troca de vista**: 2 palavras em 2D → 3D mostra as mesmas 2 → mais 1 no 3D → volta ao 2D com as 3.
- **3D bloqueado**: com o jsDelivr bloqueado e `?vista=3d`, o jogo abriu na vista de cima com o aviso.
- **3D depois da reorganização**: abre, anda, painel responde, menu, grade, festa, resultado 9/9 (125 pts), "Jogar de novo".
- **Aluno com servidor simulado**: progresso enviado com `modo 2d` na vista de cima e `modo 3d` no 3D, token CSRF e id da atividade
  presentes; resultado final enviado uma vez; "+118 XP" e botão "Voltar ao Gamifica" na tela de resultado.
- **Celular (Pixel 7) e tablet (iPad)**: tela do explorador, toque em totem, painel, menu, qualidade "Baixa", "Reduzir movimento",
  festa, resultado, "Jogar de novo".

### Não testado

- Aparelhos reais (celular, tablet, Chromebook) e Safari/Firefox: os testes foram em Chromium automatizado.
- Servidor real (HostGator + banco): o modo aluno foi testado com o servidor simulado.
- Sons: os eventos disparam, mas não há como ouvir no ambiente de teste.
- Desempenho real: sem placa de vídeo, o teste marcou 25–60 quadros por segundo na vista de cima; em aparelhos reais deve ser maior.

### Correções feitas no caminho (valem para as duas vistas nesta branch)

- **"Jogar de novo" / "Recomeçar cruzadinha" não reiniciava**: ao recarregar, a saída da página regravava o progresso que tinha
  acabado de ser apagado. Esse defeito já existe na versão 0.5.5 (branch do 3D); aqui foi corrigido.
- **Esc com o painel aberto** fechava o painel e abria o menu ao mesmo tempo; agora só fecha o painel.

### Arquivos

Novos:
`js/jogo_base.js` (regras, resultado, menu: parte comum das duas vistas), `js/vista.js` (escolha da vista),
`js/avatar_opcoes.js`, `js/d2/jogo2d.js` (jogo na vista de cima), `js/d2/rota2d.js` (caminho automático).

Alterados (jogo 3D): `index.php` (versão, botões de vista e zoom, textos de ajuda das duas vistas), `js/boot.js` (abre 2D primeiro),
`js/main.js` (passa a usar a parte comum; mesma lógica), `js/progresso.js` (salvar e esperar antes da troca),
`js/controles.js` (Esc), `js/personagem.js`, `js/avatar.js`, `js/progressao.js` (só mudou de onde vêm as listas e o cálculo das zonas),
`css/d2.css`, `js/d2/cena2d.js`, `js/d2/explorador2d.js`.

Removidos: `prototipo2d.html` e `js/d2/prototipo2d.js` (a página de protótipo da etapa 1; `index.php?demo=1` a substitui).

### Capturas

`docs/capturas/2d_06_monte_seu_explorador.jpg`, `2d_07_painel_da_dica.jpg`, `2d_08_festa_final.jpg`,
`2d_09_celular_festa.jpg`, `2d_10_mesmo_progresso_no_3d.jpg` (e as da etapa 1: `2d_01` a `2d_05`).

## Etapa 3: testes finais e publicação (concluída)

Passo a passo de publicação e roteiro de teste em aparelhos reais: **`docs/PUBLICAR_ILHA_2D.md`**.

### Testes automatizados desta etapa (todos passaram, sem erros no console)

| Teste | Resultado |
|---|---|
| Regras de segurança do servidor (a mesma CSP do `.htaccess`, aplicada no teste) | 2D completo até o resultado; 3D abre |
| As quatro ilhas (Ciências, Geografia, Português, Matemática) | Tema certo, partida completa, 125 pts |
| Caminho automático | Do início até cada totem, de cada totem de volta e até a praia: sempre achou caminho, nas quatro ilhas |
| Seis tamanhos de tela (1366×768, 1920×1080, 1024×600, celular deitado 740×360, celular pequeno 360×640, tablet em pé) | Nada sobreposto; botões do explorador, do painel e do menu sempre ao alcance |
| Google Fonts bloqueado | Abre em 1,7 s com a fonte padrão do aparelho |
| Navegador sem WebGL | Joga em 2D; ao pedir o 3D, volta para a vista de cima com o aviso e o progresso |
| Desafio de tempo ligado | Relógio no alto, bônus +10, total 135, resultado enviado uma vez |
| Professor testando (`teste=1`) | Nada enviado ao servidor; aviso "nada foi gravado" |
| Atividade fora do prazo | Aviso ao abrir e na tela de resultado |
| Sessão longa (2 min andando, clicando, zoom, 8 quedas na água) | Sem erros; memória estável (10 MB → 10 MB) |

### Ajustes feitos nesta etapa

- Tela do explorador em celulares pequenos e celular deitado: os botões "Surpresa" e "Começar a explorar" ficam sempre à vista
  (antes era preciso rolar a lista).
- Relatório do professor: a coluna "Modo" mostra "🗺️ 2D" (vista de cima ou grade) e "🎮 3D".

### Continua não testado (depende de aparelhos e do servidor reais)

- Celular, tablet e Chromebook de verdade; Safari (iPhone/iPad) e Firefox.
- HostGator com o banco: gravação do progresso, crédito de XP e relatório. O roteiro em `docs/PUBLICAR_ILHA_2D.md` cobre esses pontos.
- Sons.

---

## Etapa 1: protótipo visual (aprovada)

A etapa 1 entregou só a aparência da ilha vista de cima, em uma página de protótipo. O texto abaixo é o registro daquela etapa;
a página de protótipo foi removida na etapa 2.

### O que é

A mesma ilha da cruzadinha, vista de cima, desenhada em 2D. Não usa o motor 3D (Three.js) nem placa de vídeo: abre mesmo se a escola bloquear o endereço de onde o 3D é baixado.

Esta etapa serve para **aprovar a aparência**. Ainda não é o jogo completo.

### Como abria

`atividades/cruzadinha3d/prototipo2d.html`

- Não precisa de login nem de banco de dados, e não grava nada.
- Opções no endereço: `?debug=1` (mostra quadros por segundo), `?qualidade=baixa|media|alta`, `?tema=ciencias|geografia|portugues|matematica`, `?cruzadinha=portugues`.

### O que já aparecia

| Elemento do 3D | Na vista de cima |
|---|---|
| Ilha, praia e mar | Grama, areia e mar com ondas chegando à praia, espuma e brilhos |
| Cruzadinha | Laje de arenito com as casas; letras pousam com brilho e a palavra fica verde |
| Totens numerados | Placa de madeira com número e lampião (apagado, dourado ao chegar perto, verde quando resolvido) |
| Pilares das zonas | Disco de pedra com cadeado; desce com poeira quando a zona abre |
| Explorador | Anda com teclado, joystick ou tocando no chão; troca de visual |
| Animais | Gaivotas voando, coelhos, cervo e borboletas, fugindo do explorador |
| Árvores, palmeiras, arbustos, pedras, flores, cogumelos | Todos presentes; as copas ficam transparentes quando o explorador passa por baixo |
| Lampiões do caminho e estação de pesquisa | Presentes (a estação só na Ilha da Ciência, como no 3D) |
| Sons | Os mesmos: ondas, brisa, pássaros, passos, água, encaixe das letras, acerto, zona e festa |
| Cair na água | O explorador volta para a ilha, sem perder nada |
| Quatro ilhas (uma por disciplina) | Botão "Trocar de ilha" |

### O que ficou para a etapa 2

- Painel para responder (hoje o totem só mostra a dica em um aviso; o botão "Demonstrar um acerto" simula a resposta certa).
- Menu, ajuda, tela de resultado, desafio de tempo e escolha do avatar.
- Abrir em 2D por padrão dentro do jogo, com botão para mudar para 3D (o 3D só é baixado nesse momento) e progresso compartilhado.
- Gravação do progresso e da pontuação no Gamifica.
- Caminho automático que desvia de obstáculos ao tocar em um totem (hoje o explorador vai em linha reta e para se algo estiver na frente).
- O mapa em grade tradicional continua como terceira opção.

### Testes feitos (navegador de teste, sem placa de vídeo)

- Computador 1366×768 e celular (Pixel 7, em pé e deitado): abre sem erros.
- Nenhum arquivo é pedido ao endereço do motor 3D; só as fontes do Google.
- As 9 palavras do exemplo: letras, casas verdes, 3 zonas abrindo e festa final (9/9, 125 pontos, a mesma conta do 3D).
- Andar pelo teclado, pelo joystick de toque e tocando no chão; cair na água e voltar; zoom.
- Troca entre as quatro ilhas mantendo o que já foi resolvido.
- Desempenho sem placa de vídeo: 30 a 55 quadros por segundo; se ficar abaixo de 24, o jogo alivia o desenho sozinho.

### Não testado na etapa 1

- Aparelhos reais (computadores da escola, celulares e tablets de alunos).
- Os sons foram conferidos só quanto a erros; não foram ouvidos.
- Safari (iPhone/iPad) e Firefox.

### Arquivos novos (nenhum arquivo existente foi alterado)

- `prototipo2d.html`, `css/d2.css`
- `js/d2/`: `cena2d.js`, `ilha2d.js`, `sprites2d.js`, `mar2d.js`, `explorador2d.js`, `animais2d.js`, `prototipo2d.js`
- `js/zonas.js` e `js/temas/paletas.js`: regras de zonas e cores dos temas sem depender do 3D (na etapa 2 o 3D passa a usar estes mesmos arquivos)
- `docs/capturas/2d_*.jpg`
