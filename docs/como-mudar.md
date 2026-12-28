# Como mudar as coisas

**Trocar uma cor original** — `robot/appearance/colors.ts`, em `ORIGINAL_COLORS`.

**Criar um rosto** — acrescente uma entrada em `FACES` (`robot/appearance/faces.ts`), com o nome e a
função que desenha. Ele aparece sozinho na página e no editor.

**Criar um gesto** — acrescente uma entrada em `GESTURES` (`robot/animation/gestures.ts`). Aparece
sozinho no editor e na janela do pôster. Traduza o nome na tabela `NAMES` (veja abaixo).

**Criar uma peça** (uma mão nova, por exemplo) — escreva a função em `robot/parts/hands.ts`, no
molde das que já existem, e acrescente na lista `HANDS`. Ela aparece no editor, no "monte o seu" e
no sorteio.

**Criar um modelo pronto** — `robot/presets.ts`. Para ele ganhar uma seção na página, acrescente a
cena em `web/landing/data/scenes.ts`, uma seção em `web/index.html` e uma foto em
`web/public/photos/models/` (ela também aparece nos botões de modelos da página e do editor).
Traduza o nome na tabela `NAMES` em `web/shared/i18n.ts` e ajuste o número de colunas de `#presets`
em `web/landing/styles/builder.css`.

**Mudar um texto da página** — o inglês fica no `web/index.html` e o português em
`web/shared/i18n.ts`, na mesma chave.

**Traduzir o nome novo de uma peça, rosto ou gesto** — tabela `NAMES` em `web/shared/i18n.ts`. Sem isso ele
aparece em inglês.

Depois de mudar, rode `npm run build`: ele avisa se algo ficou quebrado.
