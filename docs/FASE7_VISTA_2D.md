# Ilha das Palavras 2D — Etapa 1: protótipo visual da vista de cima

Branch: `feature/ilha-das-palavras-2d` (criada a partir da versão 0.5.5 do jogo 3D, que continua intacta na branch original).

## O que é

A mesma ilha da cruzadinha, vista de cima, desenhada em 2D. Não usa o motor 3D (Three.js) nem placa de vídeo: abre mesmo se a escola bloquear o endereço de onde o 3D é baixado.

Esta etapa serve para **aprovar a aparência**. Ainda não é o jogo completo.

## Como abrir

`atividades/cruzadinha3d/prototipo2d.html`

- Não precisa de login nem de banco de dados, e não grava nada.
- Opções no endereço: `?debug=1` (mostra quadros por segundo), `?qualidade=baixa|media|alta`, `?tema=ciencias|geografia|portugues|matematica`, `?cruzadinha=portugues`.

## O que já aparece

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

## O que fica para a etapa 2

- Painel para responder (hoje o totem só mostra a dica em um aviso; o botão "Demonstrar um acerto" simula a resposta certa).
- Menu, ajuda, tela de resultado, desafio de tempo e escolha do avatar.
- Abrir em 2D por padrão dentro do jogo, com botão para mudar para 3D (o 3D só é baixado nesse momento) e progresso compartilhado.
- Gravação do progresso e da pontuação no Gamifica.
- Caminho automático que desvia de obstáculos ao tocar em um totem (hoje o explorador vai em linha reta e para se algo estiver na frente).
- O mapa em grade tradicional continua como terceira opção.

## Testes feitos (navegador de teste, sem placa de vídeo)

- Computador 1366×768 e celular (Pixel 7, em pé e deitado): abre sem erros.
- Nenhum arquivo é pedido ao endereço do motor 3D; só as fontes do Google.
- As 9 palavras do exemplo: letras, casas verdes, 3 zonas abrindo e festa final (9/9, 125 pontos, a mesma conta do 3D).
- Andar pelo teclado, pelo joystick de toque e tocando no chão; cair na água e voltar; zoom.
- Troca entre as quatro ilhas mantendo o que já foi resolvido.
- Desempenho sem placa de vídeo: 30 a 55 quadros por segundo; se ficar abaixo de 24, o jogo alivia o desenho sozinho.

## Não testado

- Aparelhos reais (computadores da escola, celulares e tablets de alunos).
- Os sons foram conferidos só quanto a erros; não foram ouvidos.
- Safari (iPhone/iPad) e Firefox.

## Arquivos novos (nenhum arquivo existente foi alterado)

- `prototipo2d.html`, `css/d2.css`
- `js/d2/`: `cena2d.js`, `ilha2d.js`, `sprites2d.js`, `mar2d.js`, `explorador2d.js`, `animais2d.js`, `prototipo2d.js`
- `js/zonas.js` e `js/temas/paletas.js`: regras de zonas e cores dos temas sem depender do 3D (na etapa 2 o 3D passa a usar estes mesmos arquivos)
- `docs/capturas/2d_*.jpg`
