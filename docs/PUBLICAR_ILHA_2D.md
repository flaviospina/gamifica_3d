# Publicar a Ilha das Palavras 0.6.0 (vista de cima + 3D) pelo cPanel

Esta versão **substitui** a pasta `atividades/cruzadinha3d` do Gamifica. Não há SQL novo e nenhum arquivo do Gamifica muda.
O progresso e os resultados que os alunos já têm continuam valendo (as tabelas são as mesmas).

Faça fora do horário de aula: durante a troca, quem estiver jogando vê uma página de erro por alguns segundos.

## Situação A: a Cruzadinha 3D já está publicada (versão 0.5.x)

1. **Baixe o pacote.** No GitHub, abra a branch `feature/ilha-das-palavras-2d` → botão **Code** → **Download ZIP**.
   Descompacte no computador. A pasta que interessa é `atividades/cruzadinha3d`.
   Compacte só essa pasta em um arquivo `cruzadinha3d.zip` (botão direito → Enviar para → Pasta compactada).
2. **cPanel → Gerenciador de Arquivos** → `public_html/gamifica/atividades/`.
3. **Guarde a versão atual.** Clique em `cruzadinha3d` → **Renomear** → `cruzadinha3d_0.5.5`.
   Essa pasta é a cópia de segurança; não apague ainda.
4. **Envie a nova.** Botão **Carregar** → escolha `cruzadinha3d.zip`. Volte à pasta, clique no zip → **Extrair** → confirme.
   Deve aparecer a pasta `cruzadinha3d` de novo. Apague o `cruzadinha3d.zip` do servidor.
5. **Confira os arquivos.** Dentro de `cruzadinha3d` devem existir: `.htaccess`, `index.php`, `api.php`, `lib.php`, `editor.php`,
   `relatorio.php`, `diagnostico.php` e as pastas `css`, `js` (com `d2` e `temas` dentro), `data`, `img`, `sql`.
   Se o `.htaccess` não aparecer, ligue **Configurações → Mostrar arquivos ocultos**.
6. **Teste rápido** (roteiro abaixo). Se algo der errado, use "Voltar atrás".

## Situação B: primeira instalação

Siga a seção 5 de `docs/FASE5_INTEGRACAO.md` (importar `sql/cruzadinha3d.sql`, enviar a pasta, trocar os dois arquivos de
`integracao/`), usando a pasta `atividades/cruzadinha3d` desta branch. Depois faça o roteiro de teste abaixo.

## Voltar atrás (leva um minuto)

1. Gerenciador de Arquivos → `public_html/gamifica/atividades/`.
2. Renomeie `cruzadinha3d` para `cruzadinha3d_0.6.0`.
3. Renomeie `cruzadinha3d_0.5.5` para `cruzadinha3d`.

O progresso dos alunos não se perde em nenhum dos dois sentidos. Um detalhe: na 0.5.5, quem tiver jogado na vista de cima
aparece no relatório como "Mapa 2D".

## Roteiro de teste depois de publicar

Troque `SEU-DOMINIO` pelo endereço do Gamifica.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 1 | Abrir `https://SEU-DOMINIO/gamifica/atividades/cruzadinha3d/index.php?demo=1` | A ilha aparece vista de cima, com a tela "Monte seu explorador" |
| 2 | Começar, andar com as setas e clicar em um totem | O explorador vai até o totem e a dica abre |
| 3 | Responder uma palavra | As letras aparecem no tabuleiro, toca o som de acerto, sobem os pontos |
| 4 | Clicar no botão **3D** | A ilha abre em 3D com a mesma palavra já resolvida |
| 5 | Clicar no botão **2D** | Volta para a vista de cima, com o mesmo progresso |
| 6 | Abrir `.../diagnostico.php` logado como professor, coordenador ou administrador (qualquer um dos três serve) | Tudo com ✅ |
| 7 | Como **professor**, abrir uma atividade de cruzadinha → **Testar o jogo** | Abre em 2D; ao terminar, avisa que nada foi gravado |
| 8 | Como **aluno**, abrir a missão, resolver duas palavras, fechar a aba e abrir de novo | As duas palavras continuam resolvidas |
| 9 | Como aluno, terminar a cruzadinha | Festa com a placa do nome, tela de resultado com "+X XP novos creditados", XP aparece no Gamifica |
| 10 | Como professor, abrir o **Relatório por aluno** | O aluno aparece com palavras, estrelas, pontuação e modo "2D" ou "3D" |

Repita os passos 1 a 5 nos aparelhos que a escola usa:

- [ ] Computador ou Chromebook (Chrome)
- [ ] Celular Android (Chrome): joystick, toque no totem, botão "Ver"
- [ ] iPhone ou iPad (Safari)
- [ ] Um computador da rede da escola (para confirmar que o 2D abre mesmo se o 3D for bloqueado)

Se o botão 3D não abrir o 3D em algum aparelho, o jogo continua em 2D e mostra o motivo em **Menu › Por que o 3D não abriu?**
Isso é esperado em aparelhos sem placa de vídeo compatível ou em redes que bloqueiam `cdn.jsdelivr.net`.

## Depois de uma semana sem problemas

Apague a pasta `cruzadinha3d_0.5.5` do servidor.

## Endereços úteis

| Endereço | Para quê |
|---|---|
| `index.php?demo=1` | Demonstração (Ciências), nada é gravado |
| `index.php?demo=1&cruzadinha=portugues` | Demonstração (Português) |
| `index.php?demo=1&vista=3d` | Demonstração abrindo direto no 3D |
| `index.php?demo=1&debug=1` | Mostra os quadros por segundo no canto |
| `diagnostico.php` | Confere tabelas e integração (professor, coordenador ou administrador) |
| `diagnostico3d.html` | Confere se o aparelho consegue rodar o 3D |
