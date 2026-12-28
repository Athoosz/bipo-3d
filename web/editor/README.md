# O editor completo

Painel para mexer em tudo o que o robô tem. As escolhas ficam guardadas no navegador.

| Arquivo      | O que faz                                                |
| ------------ | -------------------------------------------------------- |
| `index.html` | a estrutura do painel e da barra                         |
| `main.ts`    | liga tudo e roda a animação                              |
| `panel.ts`   | as abas: peças, cores, rosto e gestos                    |
| `camera.ts`  | a câmera que gira e o olhar seguindo o mouse             |
| `idle.ts`    | ele dorme depois de 45 segundos parado e acorda surpreso |
| `state.ts`   | o robô, o estúdio e o que é salvo                        |
| `editor.css` | o visual                                                 |

Dica: no console do navegador, `robot.playGesture("listen")` ou `robot.voice = 0.4` testam o robô
direto.
