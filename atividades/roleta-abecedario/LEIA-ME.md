# Roleta do Abecedário (Gamifica)

Jogo novo e independente: o aluno gira uma roleta de A a Z e digita letras para descobrir a palavra
escondida. Tudo fica nesta pasta (`atividades/roleta-abecedario/`); nenhum arquivo do Gamifica ou
dos outros jogos é alterado.

Situação: **fase 2 de 6** (protótipo da roleta). Plano completo em `docs/FASE1_ANALISE_E_PLANO.md`.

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
prototipo.html      página de calibração (fase 2)
.htaccess           política de segurança só desta pasta (tudo local) e cache
css/                base.css (fontes, cores, botões) · roleta.css · prototipo.css
js/config.js        constantes de calibração
js/fisica.js        simulação da roleta e planejamento do giro
js/roleta.js        roleta em SVG, pinos e haste
js/botao.js         botão GIRAR (mouse, toque e barra de espaço)
js/audio.js         sons
js/prototipo.js     página de calibração
assets/             sweetalert2, fontes, áudio
tools/              teste dos giros
docs/               análise e plano
```
