<div align="center">

<img src="icone-192.png" alt="Ícone do Mundo da Maria" width="112" height="112" />

# Mundo da Maria

**Um mundo 3D de faz de conta que cabe no navegador.**

Crie personagens e brinque em cinco lugares: casa, salão, feirinha, praia e palco.<br />
Sem anúncios, sem compras, sem login. Funciona até sem internet.

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black) ![Three.js](https://img.shields.io/badge/Three.js-r170-000000?logo=threedotjs&logoColor=white) ![PWA](https://img.shields.io/badge/PWA-offline-5A0FC8?logo=pwa&logoColor=white) ![Build](https://img.shields.io/badge/Build-nenhum-2EA44F) ![Modelos 3D](https://img.shields.io/badge/Modelos%203D-100%25%20c%C3%B3digo-FF5F8F)

[**Brincar agora**](https://joaocronemberger10.github.io/mundodamaria/) · [Lugares](#os-cinco-lugares) · [Recursos](#recursos) · [Como foi feito](#como-foi-feito) · [Rodar localmente](#rodar-localmente)

</div>

---

![Tela inicial do Mundo da Maria](docs/screenshots/capa.jpg)

## Em movimento

<p align="center"><img src="docs/screenshots/demo.gif" alt="Mapa em forma de planeta, provador, carrossel, castelo de areia e baile no palco" width="100%" /></p>

## Sobre

Mundo da Maria é uma casinha de bonecas digital. Não há fases para perder nem tempo correndo: a criança escolhe um personagem, gira o planetinha do mapa e inventa a própria história.

Personagens, cenários, objetos, sons e música são criados por código. O projeto não usa nenhum arquivo de modelo 3D, textura ou áudio.

> **In English:** a 3D pretend-play browser game for kids, with a character creator and five places to explore. Every model, texture, sound and song is generated in code. Plain JavaScript and Three.js, no build step, no ads, no tracking, playable offline.

## Os cinco lugares

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/casa.jpg" alt="Casa com quarto e sala" /><br /><b>Casa</b>: dormir, assar um bolo, trocar o dia pela noite na janela.</td>
    <td width="50%"><img src="docs/screenshots/salao.jpg" alt="Salão com a Máquina Maluca de cabelo" /><br /><b>Salão</b>: lavar, colorir e arriscar a Máquina Maluca de cabelo.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/feirinha.jpg" alt="Feirinha com carrossel" /><br /><b>Feirinha</b>: suco de fruta, balanço, pipoca e carrossel.</td>
    <td width="50%"><img src="docs/screenshots/praia.jpg" alt="Praia com castelo de areia" /><br /><b>Praia</b>: nadar, derrubar coco e erguer um castelo de areia.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/palco.jpg" alt="Palco com a turma dançando sob o globo de luz" /><br /><b>Palco</b>: abrir a cortina, tocar piano com os pés e ligar o globo.</td>
    <td width="50%"><img src="docs/screenshots/provador.jpg" alt="Provador de personagens" /><br /><b>Provador</b>: rosto, cabelo, roupas, enfeites, óculos e asas.</td>
  </tr>
</table>

## Recursos

- **Criador de personagens:** 14 cabelos, 16 cores de cabelo, 9 blusas, chapéus, óculos, asas e até a voz, com um dado que sorteia o visual.
- **Mais de 80 objetos:** comidas, brinquedos, instrumentos e bichinhos para pegar, vestir, comer, tocar e guardar na mochila.
- **15 estrelas para descobrir:** três pequenas missões por lugar, com um prêmio surpresa no final.
- **Mapa em forma de planeta:** gira com o dedo enquanto o personagem corre por cima.
- **Toque, teclado ou arrastar:** direcional na tela no celular; setas ou WASD no computador.
- **Tela sempre deitada:** com o celular em pé, o próprio jogo gira a cena.
- **Tudo fica no aparelho:** personagens, objetos, estrelas e fotos são salvos só no navegador, sem coleta de dados.
- **Instalável:** vai para a tela de início e abre sem internet depois da primeira vez.

## Controles

| Ação | Celular | Computador |
| --- | --- | --- |
| Andar | Direcional na tela | Setas ou WASD |
| Pular | Botão verde | Espaço |
| Pegar e mover | Arrastar | Arrastar com o mouse |
| Interagir | Tocar | Clicar |

## Como foi feito

JavaScript puro com módulos ES e Three.js guardado no repositório. Não há framework, empacotador nem dependência para instalar.

| Caminho | Função |
| --- | --- |
| `js/jogo.js` | Liga telas, toques, tamanho da tela e o laço do jogo |
| `js/mundo.js` | Física, câmera e interações: arrastar, sentar, comer, vestir |
| `js/lugares/` | Os cinco cenários e suas missões |
| `js/boneco.js`, `cabelos.js`, `roupas.js`, `adornos.js` | Personagens e tudo o que vestem |
| `js/objetos.js` | Brinquedos, comidas, instrumentos e bichos |
| `js/planeta.js`, `letras.js` | Mapa em forma de planeta e letreiro 3D |
| `js/tela.js`, `editor.js`, `icones.js` | Botões, painéis e provador |
| `js/motor.js`, `efeitos.js`, `base.js` | Luz, sombra, partículas e as peças dos modelos |
| `js/audio.js` | Sons, vozes e música sintetizados |
| `js/salvo.js` | O que fica guardado no aparelho |

## Rodar localmente

```bash
git clone https://github.com/joaocronemberger10/mundodamaria.git
cd mundodamaria
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Abrir o `index.html` direto do disco não funciona, porque módulos ES exigem um servidor.

<details>
<summary>Notas para quem for mexer no código</summary>

- Ao criar ou renomear arquivos, atualize a lista e o nome do cache em `sw.js`.
- Andar e pular ficam em `anda()` e `pula()`, em `js/mundo.js`.
- O balão "Ô tiôôôô...😁" aparece quando as três estrelas de um lugar são completadas: `tio()` em `js/jogo.js`, com o texto em `js/tela.js`.

</details>

## Autor

**João Cronemberger**, engenheiro civil, pós-graduado em IA e Machine Learning e fundador da [StudioUIX](https://studiouix.com).

[Site](https://joaocronemberger.app) · [GitHub](https://github.com/joaocronemberger10) · [Instagram @joao_cronemberger](https://instagram.com/joao_cronemberger) · [Instagram @studiouix_](https://instagram.com/studiouix_) · [contato@studiouix.com](mailto:contato@studiouix.com)

## Licença

© 2026 João Cronemberger. Todos os direitos reservados. O código está público para fins de portfólio; uso, cópia ou redistribuição dependem de autorização.

Three.js (MIT) e a fonte Fredoka (OFL) mantêm suas próprias licenças, incluídas no repositório.
