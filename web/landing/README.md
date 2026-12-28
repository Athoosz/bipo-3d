# A página principal

O robô é um desenho 3D transparente por cima da página. Ao rolar, a página decide o que mostrar e o
robô vai até o lugar certo.

`main.ts` é o ponto de partida: liga as partes e, a cada quadro, atualiza o que está visível.

| Arquivo                    | O que faz                                                                 |
| -------------------------- | ------------------------------------------------------------------------- |
| `main.ts`                  | liga tudo e roda a animação                                               |
| `scrolling.ts`             | lê a rolagem e decide a seção atual                                       |
| `SceneSwitcher.ts`         | a troca de modelo: as letras fecham, o robô gira e volta com outras peças |
| `stage.ts`                 | o estúdio 3D e a posição da câmera                                        |
| `layout.ts`                | onde ficam a palavra gigante e o robô em cada tamanho de tela             |
| `state.ts`                 | valores que várias partes leem                                            |
| `backdrop.ts`              | a troca de cor do fundo                                                   |
| `pointer.ts`               | o mouse e o arrastar para girar                                           |
| `scrollbar.ts`             | a barra de rolagem redonda, que segue a cor da seção                      |
| `word/glyphs.ts`           | o alfabeto das letras gigantes, desenhado à mão em SVG                    |
| `word/GiantWord.ts`        | a palavra atrás do robô                                                   |
| `data/scenes.ts`           | os modelos mostrados e os capítulos do filme                              |
| `data/palettes.ts`         | as combinações de cor                                                     |
| `sections/faceWall.ts`     | a tela dos rostos                                                         |
| `sections/livePose.ts`     | as fotos da ficha que ganham vida com o mouse                             |
| `sections/filmPlayer.ts`   | o filme e os capítulos                                                    |
| `sections/builder.ts`      | "monte o seu"                                                             |
| `sections/posterStudio.ts` | a janela do pôster: pose, rosto, objeto, palavra e fundo                  |
| `styles/`                  | o visual, um arquivo por parte; `index.css` junta todos                   |

## O filme

`public/video/bipo-code.mp4` mostra o código sendo escrito e o robô nascendo. É um vídeo pronto: se
o código do robô mudar, o filme continua mostrando o código de quando foi gravado. Os capítulos têm
3,1 segundos cada e estão em `data/scenes.ts`.

## As fotos

As fotos em `public/photos/` são retratos fixos do robô. Se o visual dele mudar, elas não mudam
sozinhas.
