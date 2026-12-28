# Compartilhado

| Arquivo            | O que faz                                       |
| ------------------ | ----------------------------------------------- |
| `Studio.ts`        | cena, câmera, luzes e sombra                    |
| `overlayStudio.ts` | estúdio sem fundo, desenhado por cima da página |
| `i18n.ts`          | português e inglês                              |
| `dom.ts`           | atalhos pequenos usados em toda parte           |

## Como funcionam os idiomas

O HTML é escrito em inglês. Cada texto tem uma chave (`data-i18n="heroLine"`), e o português dela
está em `PAGE`, no `i18n.ts`. Os nomes de peças vêm do robô em inglês e são traduzidos pela tabela
`NAMES`. Sem escolha salva, a página segue o idioma do navegador.
