# LÂMINA ARCANA — O Selo do Abismo

RPG de ação 2D em side-scrolling no estilo *Magic Rampage*: salas de horda,
chefe no fim de cada fase, portal, armas lendárias, níveis e loot.

Arte **100% procedural** (sprites, animações, cenários, efeitos) e áudio
sintetizado em tempo real — nenhuma imagem ou som externo, então o site é leve,
funciona offline e instala no celular.

## Conteúdo

- **3 classes**: Guerreiro (Impacto Sísmico), Mago (Orbe Ígneo), Ladino (Chuva de Facas, pulo duplo).
- **5 fases**: Cemitério Esquecido, Salões de Gelo, Floresta Corrompida, Catacumbas de Osso, Fortaleza do Abismo.
- **5 chefes** com ataques telegrafados, duas fases e invocação de lacaios.
- **11 inimigos** (corpo a corpo, voadores, à distância, saltadores, elites).
- **14 armas** em 4 raridades, com alcance, elemento e estilo de golpe.
- **Progressão**: XP, níveis, atributos, ouro, poções, mochila, baús, loja entre fases.
- **Animações**: idle, corrida, pulo, queda, combo de 3, magia, dano, morte, esquiva.
- **Controles de toque** + teclado, save automático, tela cheia.

## Controles

| Ação | Teclado |
|---|---|
| Mover | `A` / `D` ou setas |
| Pular | `Espaço`, `W` ou `Z` (Ladino pula 2×) |
| Golpe | `J` ou `X` (segure para o combo) |
| Magia | `K` ou `C` |
| Esquiva | `L` ou `Shift` |
| Poção de vida / mana | `1` / `2` |
| Mochila | `I` ou `Tab` |
| Pausa | `Esc` ou `P` |

## Rodar localmente

```bash
node scripts/servir.js      # http://localhost:8080
# ou simplesmente abrir index.html
```

## Deploy do site

### Opção 1 — GitHub Pages (automático)

```bash
./scripts/deploy-site.sh
```

O script cria o repositório, faz commit/push e ativa o Pages. O workflow
`.github/workflows/pages.yml` publica a cada push na `main`. URL final:

```
https://SEU-USUARIO.github.io/lamina-arcana/
```

### Opção 2 — Netlify

Já existe `netlify.toml` (publica a raiz, sem build):

```bash
npx netlify-cli deploy --prod --dir .
# ou conecte o repositório no painel da Netlify
```

### Opção 3 — Vercel

```bash
npx vercel --prod
```

## Encurtar o link com is.gd

Depois do deploy:

```bash
chmod +x scripts/encurtar.sh
./scripts/encurtar.sh https://SEU-USUARIO.github.io/lamina-arcana/ laminaarcana
```

Saída esperada: `https://is.gd/laminaarcana`. O script usa a API pública
`https://is.gd/create.php` (precisa de `curl` e internet).

## Builds nativos

| Alvo | Ferramenta | Comando | Saída |
|---|---|---|---|
| Windows `.exe` | Electron Builder | `npm run dist:win` | `dist/*.exe` |
| Linux `.deb` | Electron Builder | `npm run dist:deb` | `dist/*.deb` |
| Android `.apk` | Capacitor + Gradle | `npm run apk` | `android/app/build/outputs/apk/debug/*.apk` |
| iOS `.ipa` | Capacitor + Xcode | `npm run ios` | archive no Xcode (macOS) |

```bash
npm install
npm run dist:deb      # Linux
npm run dist:win      # Windows
npm run cap:add:android && npm run apk
```

**iOS:** o `.ipa` não pode ser gerado em Linux/Windows — exige macOS + Xcode e,
para instalar em aparelho, assinatura Apple. O CI gera um `.ipa` **sem
assinatura** para inspeção.

## Builds automáticos

Depois do push: **Actions → builds → Run workflow**. Artefatos:

- `lamina-arcana-apk`
- `lamina-arcana-deb`
- `lamina-arcana-exe`
- `lamina-arcana-ipa-unsigned`

E **Actions → deploy-site** publica o site no Pages.

## Estrutura

```
index.html               página/jogo (metatags, manifest, favicon)
favicon.svg              ícone
manifest.webmanifest     instalação como app
styles.css               layout, letterbox, controles touch
js/core.js               utilidades, entrada, áudio, save
js/data.js               classes, armas, inimigos, chefes, fases, loja
js/art.js                sprites procedurais, animações, cenários, efeitos
js/game.js               física, combate, IA, chefes, fases, câmera
js/ui.js                 menus, HUD, mochila, loja, telas finais
js/main.js               loop principal e escala do canvas
electron/main.js         janela nativa para .exe/.deb
capacitor.config.json    projeto Android/iOS
scripts/servir.js        servidor local sem dependências
scripts/deploy-site.sh   publica no GitHub Pages
scripts/encurtar.sh      encurta a URL no is.gd
scripts/copy-web.js      copia assets para www/ antes do build mobile
scripts/publicar-github.sh  só o repositório/push
.github/workflows/       deploy-site e builds
netlify.toml             deploy alternativo
```

## Verificação e artefatos

- `node --check` nos 9 arquivos JS: **OK**.
- `node scripts/smoke.js`: **4.705 frames sem erro** (menus, 3 classes, 5 fases,
  hordas, 5 chefes, portal, loja, mochila, game over e vitória).
- `dist/lamina-arcana_1.0.0_arm64.deb` (80 MB) gerado com `dpkg-deb`.
- `dist/lamina-arcana_1.0.0_win-x64_portable.zip` (103 MB) com `Lamina Arcana.exe`.
- Projeto Android nativo gerado em `android/`.

## Limitações conhecidas

- **APK**: sem Android SDK nesta máquina (aarch64; as tools oficiais são x86_64).
  Use o workflow `builds` ou uma máquina com Android Studio.
- **IPA**: exige macOS + Xcode e assinatura Apple.
- **Deploy**: falta `gh auth login` (não há token aqui); depois rode
  `./scripts/deploy-site.sh`.
- Electron/Capacitor são executáveis nativos, mas renderizam o canvas HTML
  dentro de Chromium/WebView (não é UI nativa do sistema).
- Áudio só inicia após a primeira interação (regra dos navegadores).

## Licença

MIT.
