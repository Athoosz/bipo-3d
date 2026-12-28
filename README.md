<div align="center">

<img src="docs/icon.svg" alt="Ícone do Bipo" width="88" height="88">

# Bipo

**Um robô 3D feito inteiro com código, com um site para você montar o seu.**<br>
Sem programa de modelagem e sem arquivo 3D: cada peça é desenhada por uma função.

![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white)

### 🔗 [Abrir o Bipo](https://athoosz.github.io/bipo-3d/)

Código no GitHub: [Athoosz/bipo-3d](https://github.com/Athoosz/bipo-3d)

<br>

<img src="docs/bipo.gif" alt="O Bipo abre os olhos, vira código, troca de peças e tira fotos" width="420">

</div>

---

## O que dá para fazer

- **Conhecer o Bipo:** ele segue o mouse, troca de modelo e de cor conforme a página rola.
- **Montar o seu:** partir de um modelo pronto e mudar peças, cores, rosto e nome.
- **Baixar um pôster:** escolha pose, rosto, objeto na mão, giro, nome e fundo.
- **Mexer em tudo no editor:** em `/editor/`, com todas as peças, cores e gestos.
- **Ler em dois idiomas:** português e inglês, com um botão.

## Os modelos

| <img src="web/public/photos/models/original.webp" width="120" alt=""> | <img src="web/public/photos/models/pirate.webp" width="120" alt=""> | <img src="web/public/photos/models/workshop.webp" width="120" alt=""> | <img src="web/public/photos/models/explorer.webp" width="120" alt=""> | <img src="web/public/photos/models/dj.webp" width="120" alt=""> | <img src="web/public/photos/models/rocket.webp" width="120" alt=""> |
| :-------------------------------------------------------------------: | :-----------------------------------------------------------------: | :-------------------------------------------------------------------: | :-------------------------------------------------------------------: | :-------------------------------------------------------------: | :-----------------------------------------------------------------: |
|                                 Bipo                                  |                               Pirata                                |                                Oficina                                |                              Explorador                               |                               DJ                                |                               Foguete                               |

## As peças

São **18.000 combinações**, antes mesmo de escolher as cores.

| Encaixe | Opções                                    |
| ------- | ----------------------------------------- |
| Corpo   | ovo, quadrado, redondo, alto              |
| Tela    | original, TV, visor, olho único, ondulada |
| Cabeça  | antenas, luz, parabólica, fones, hélice   |
| Mãos    | redonda, gancho, garra, pinça, dedos      |
| Braços  | liso, sanfona, articulado                 |
| Pernas  | pernas, rodas, esteira, flutuar           |
| Costas  | nada, mochila, jato                       |

Além disso: **16 rostos** desenhados na tela, **7 gestos** (contando o parado; o joinha pede a mão com dedos) e **4 objetos** para segurar.

<p align="center">
  <img src="web/public/photos/front.webp" width="24%" alt="Bipo de frente">
  <img src="web/public/photos/wave.webp" width="24%" alt="Bipo acenando">
  <img src="web/public/photos/coffee.webp" width="24%" alt="Bipo com café">
  <img src="web/public/photos/thumbs-up.webp" width="24%" alt="Bipo fazendo joinha">
</p>

## Como foi feito

| Ferramenta                                         | Para quê                                      |
| -------------------------------------------------- | --------------------------------------------- |
| [Three.js](https://threejs.org)                    | desenhar o robô em 3D no navegador            |
| [TypeScript](https://www.typescriptlang.org)       | todo o código, sem framework                  |
| [Vite](https://vite.dev)                           | rodar e gerar o site                          |
| [Claude Code](https://claude.com/claude-code)      | assistente de programação usado na construção |
| [Figtree](https://github.com/erikdkennedy/figtree) | a fonte dos textos                            |

## Como rodar

Precisa do [Node.js](https://nodejs.org) 22.18 ou mais novo. Dentro desta pasta:

```powershell
npm install
```

```powershell
npm run dev
```

O terminal mostra o endereço (normalmente `http://localhost:5173`).

| Comando           | O que faz                                                |
| ----------------- | -------------------------------------------------------- |
| `npm run dev`     | abre o site e atualiza sozinho quando você muda o código |
| `npm run build`   | confere o código e gera a versão final na pasta `dist`   |
| `npm run preview` | mostra a versão final, como ficaria publicada            |
| `npm run format`  | arruma a formatação do código                            |

A versão final precisa de um servidor (o `preview` ou qualquer hospedagem de site estático). Abrir o
`index.html` com dois cliques não funciona.

## Organização

```
bipo/
├── robot/   o robô: a construção dele, e só isso
├── web/     a página e o editor
└── docs/    explicações que valem para o projeto todo
```

A regra é de mão única: `web/` usa o `robot/`, mas o `robot/` não sabe que ele existe. Por isso ele funciona sozinho em qualquer cena do Three.js:

```ts
import { Robot } from "./robot/Robot";

const bipo = new Robot();
scene.add(bipo.group); // uma cena do Three.js

bipo.wear({ hands: "hook", legs: "wheels" });
bipo.playGesture("wave");
bipo.hold("mug");

// a cada quadro, com o tempo que passou em segundos
bipo.update(dt);
```

## Para ir mais fundo

- [Como o robô é construído](robot/README.md)
- [Como a página funciona](web/README.md)
- [Como mudar as coisas](docs/como-mudar.md)

O código e os nomes dos arquivos estão em inglês; as explicações, em português.

## Créditos

Projeto de **Athoosz**: [GitHub](https://github.com/Athoosz) ·
[Behance](https://www.behance.net/Athooss)

O código é livre para reutilizar sob a [licença MIT](LICENSE), mantendo o crédito.

As licenças de terceiros estão em `web/public/THIRD-PARTY-LICENSES.txt` (Three.js) e
`web/public/fonts/LICENSE-figtree.txt` (fonte Figtree).
