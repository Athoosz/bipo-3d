# O robô

Tudo o que é o Bipo está aqui. Para usar:

```ts
import { Robot } from "./Robot";

const robot = new Robot();
scene.add(robot.group); // qualquer cena Three.js

// a cada quadro, com o tempo passado em segundos
robot.update(dt);
```

| Comando                              | O que faz                                        |
| ------------------------------------ | ------------------------------------------------ |
| `robot.wear({ hands: "hook" })`      | troca peças                                      |
| `robot.paint({ helmet: "#d2343a" })` | pinta partes                                     |
| `robot.setFace("happy")`             | troca o rosto                                    |
| `robot.playGesture("wave")`          | faz um gesto                                     |
| `robot.hold("mug")`                  | põe um objeto na mão (`""` solta)                |
| `robot.aim.x`, `robot.aim.y`         | para onde ele olha, de -1 a 1                    |
| `robot.voice`                        | de 0 a 1, mexe a boca e o desenho de voz na tela |
| `robot.powered`                      | liga e desliga a tela                            |

Os nomes aceitos são as chaves das listas em cada arquivo (`HANDS`, `FACES`, `GESTURES`...).

## Como ele é montado

1. `shape/shapes.ts` guarda os contornos como listas de pontos: o corpo (um ovo, um quadrado...) e a
   tela.
2. `shape/Shell.ts` gira o contorno do corpo para virar um volume e sabe responder onde fica a
   superfície, para as outras peças se encaixarem.
3. `assemble.ts` é a montagem: corta o capacete, o corpo e a barriga, abre o buraco da tela e chama
   cada peça de `parts/`.
4. `appearance/` dá cor, material e desenha o rosto.
5. `animation/` move o que foi montado.
6. `Robot.ts` junta tudo num objeto só.

## Os arquivos

| Arquivo                    | O que tem                                                                     |
| -------------------------- | ----------------------------------------------------------------------------- |
| `Robot.ts`                 | o robô pronto e os comandos acima                                             |
| `assemble.ts`              | a montagem, a lista de encaixes (`SLOTS`) e o Bipo original (`DEFAULT_BUILD`) |
| `presets.ts`               | os modelos prontos: pirata, oficina, explorador, DJ, foguete                  |
| `types.ts`                 | os formatos de dados que as peças usam                                        |
| `geometry/shapes3d.ts`     | ferramentas de desenho 3D: tubo, peça torneada, recorte                       |
| `shape/`                   | o contorno e a casca do corpo                                                 |
| `parts/arms.ts`            | braços                                                                        |
| `parts/hands.ts`           | mãos                                                                          |
| `parts/legs.ts`            | pernas, rodas, esteira e flutuar                                              |
| `parts/tops.ts`            | o que vai na cabeça: antenas, luz, parabólica, fones, hélice                  |
| `parts/back.ts`            | costas: mochila e jato                                                        |
| `parts/props.ts`           | objetos de segurar                                                            |
| `parts/flame.ts`           | a chama do jato e do flutuar                                                  |
| `appearance/colors.ts`     | cores originais, partes pintáveis e temas                                     |
| `appearance/materials.ts`  | o acabamento de cada parte (plástico, metal, vidro)                           |
| `appearance/textures.ts`   | texturas geradas por código                                                   |
| `appearance/faces.ts`      | os dezesseis rostos, desenhados em 2D                                         |
| `appearance/FaceScreen.ts` | leva o desenho do rosto para a tela e faz piscar                              |
| `animation/gestures.ts`    | as poses de cada gesto                                                        |
| `animation/antennas.ts`    | o balanço de mola das antenas                                                 |
| `animation/Holograms.ts`   | os círculos que flutuam quando ele ouve ou pensa                              |

Os comentários `//# Título` ... `//#` marcam os trechos que aparecem no filme da página.
