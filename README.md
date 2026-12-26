# Mundo da Maria

Jogo 3D de faz de conta para celular: criar personagens e brincar em cinco lugares (casa, salão, feirinha, praia e palco).

- JavaScript puro com [Three.js](https://threejs.org) guardado na própria pasta. Sem etapa de build: basta hospedar a pasta em qualquer servidor de arquivos (abrir o `index.html` direto do disco não funciona, porque o navegador bloqueia módulos locais).
- Personagens, objetos, cenários, sons e música são originais, feitos em código.
- Sem login, anúncios, compras ou coleta de dados. Tudo fica salvo no próprio aparelho.
- Funciona sem internet depois da primeira vez e pode ser adicionado à tela de início.

| Arquivo | Conteúdo |
|---|---|
| `js/jogo.js` | liga tudo: telas, dedos, tamanho da tela e o laço do jogo |
| `js/mundo.js` | o lugar aberto: arrastar, sentar, comer, vestir, física, bichinhos e câmera |
| `js/lugares/` | os cinco cenários, com objetos iniciais e as três estrelas de cada um |
| `js/boneco.js`, `cabelos.js`, `roupas.js`, `adornos.js` | personagens e tudo o que vestem |
| `js/objetos.js` | brinquedos, comidas, instrumentos e bichos |
| `js/planeta.js`, `letras.js` | mapa em forma de planeta e letreiro |
| `js/tela.js`, `editor.js`, `icones.js` | botões, painéis e provador |
| `js/motor.js`, `efeitos.js`, `base.js` | luz, sombra, partículas e as peças que formam os modelos |
| `js/audio.js` | sons, vozinhas e música |
| `js/salvo.js` | o que fica guardado no aparelho |

Para andar: direcional no canto de baixo à esquerda (com a carinha de quem está brincando) e botão de pular à direita; no computador, setas ou WASD e espaço. Arrastar com o dedo continua funcionando (`anda()` e `pula()` em `js/mundo.js`).

O balão "Ô tiôôôô...😁" aparece quando as três estrelas de um lugar são completadas (`tio()` em `js/jogo.js`; o texto fica em `js/tela.js`).

Ao publicar uma mudança que crie ou renomeie arquivos, atualize a lista e o nome do cache em `sw.js`.

Licenças de terceiros: Three.js (MIT, `js/lib/three-LICENSE.txt`) e fonte Fredoka (OFL, `fonte/LICENCA-fredoka.txt`).
