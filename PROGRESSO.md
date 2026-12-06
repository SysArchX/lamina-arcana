# LÂMINA ARCANA — progresso do projeto

> Documento completo (arquitetura, builds, checklist e troubleshooting):
> **`GUIA-COMPLETO.md`**. Este aqui é o resumo do estado real.

Jogo: **LÂMINA ARCANA — O Selo do Abismo**
RPG de ação 2D side-scroller no estilo *Magic Rampage*: hordas por sala, chefe no
fim de cada fase, portal, armas, níveis, ouro, baús e loja.
Arte e áudio 100% procedurais.

**Última atualização:** 06/12/2026 — bug de carregamento corrigido e publicado;
APK/IPA recompilados; plano de multiplayer e port nativo definidos.

## 0. Estado atual (06/12/2026)

### Publicado e funcionando
- Site: <https://sysarchx.github.io/lamina-arcana/> (Pages via Actions)
- Link curto: <https://is.gd/laminaarcana>
- Release `v1.0.0` com APK, IPA sem assinatura, `.deb` amd64/arm64 e `.exe`
- Smoke test headless: `node scripts/smoke.js` (4.705 frames, 0 erros)

### Corrigido nesta rodada — travava na tela "carregando..."
- **Causa:** a tela-título desenha o cenário de `G.STAGES[0]` antes de existir
  partida, mas `stage.groundY` só era definido em `GAME.loadStage()`. O valor
  `undefined` ia para `ctx.createLinearGradient(0, undefined, 0, 540)`
  (`js/art.js:1002`), lançava `TypeError` a cada frame e matava o loop antes de
  remover o overlay de carregamento.
- **Correção:** piso padrão definido em `js/data.js` para todas as fases;
  `A.groundY()` e `A.prop()` validam coordenadas com `isFinite`.
- **Teste:** o canvas falso do `scripts/smoke.js` agora recusa argumentos não
  finitos — revertendo a correção, o smoke falha na tela-título.
- **Impacto:** o mesmo erro existia no APK/IPA, então os dois foram recompilados
  a partir do commit `3cf56b9`.

### Adicionado nesta rodada
- **Tela HISTÓRIA** no menu inicial, com quatro capítulos (O Selo, A Queda,
  A Jornada e os Cinco Guardiões), navegável; texto em `G.STORY` (`js/data.js`).
- **Câmera com zoom 1.35** no gameplay: o herói ocupava 11% da altura da tela
  e agora ocupa ~15,5%, sem mudar a lógica nem a física.
- Prints reais em Chromium headless (`.tmp/shot.js`) para conferir o visual;
  carregamento sem erros de console.
- APK, IPA, `.deb` amd64 e `.exe` da release `v1.0.0` regerados no commit `1fc7a08`.

### Por que o APK tem ~4 MB e o Magic Rampage ~200 MB
Não é sinal de jogo menor: o APK não carrega **nenhum** arquivo de imagem, som ou
vídeo. `classes.dex` (~7 MB descomprimido) é o runtime do Capacitor, e o jogo
são ~107 KB de JavaScript; o resto são ícones do launcher. Todo sprite, cenário
e áudio é gerado por código em tempo real. Um jogo com arte pintada carrega
centenas de PNGs grandes + músicas em OGG/MP3 — é daí que vêm os 200 MB.

### Pendente
1. Playtest do APK/IPA novos no aparelho.
2. Multiplayer cooperativo (2–4) — servidor autoritativo na VPS, desenho em
   `COMECE-AQUI.md`/conversa; ainda não implementado.
3. Port para Godot 4 (nativo de verdade) — não iniciado, aguarda decisão.
4. Assinatura do `.ipa` exige conta Apple do dono do projeto.

> Nota: `magic.txt` foi sobrescrito com o relatório do erro; a especificação de
> design original foi restaurada a partir do git (commit `d985e2e`).

---

## 1. Verificação executada (de verdade)

| Verificação | Resultado |
|---|---|
| `node --check` em 9 arquivos JS | **OK** |
| `node scripts/smoke.js` (jogo headless) | **4.705 frames, 0 erros** |
| Menus (título, seleção, ajuda, créditos) | OK |
| 3 classes jogando (movimento, golpe, magia, dash) | OK |
| 5 fases carregando e desenhando | OK |
| Salas de horda (portão fecha, limpa, abre) | OK |
| 5 chefes: spawn, ataque especial, morte, portal | OK |
| Portal avança de fase | OK |
| Loja, mochila, pausa | OK |
| Game over e vitória | OK |
| Servidor local (`scripts/servir.js`) | HTTP 200 em `/`, CSS, JS, favicon, manifest |
| Build `.deb` | **gerado** (`dist/lamina-arcana_1.0.0_arm64.deb`, 80 MB) |
| Pacote Windows portátil | **gerado** (`dist/lamina-arcana_1.0.0_win-x64_portable.zip`, 103 MB, com `Lamina Arcana.exe`) |
| Projeto Android (Capacitor) | **gerado** (`android/`) |
| APK compilado | **não** (sem Android SDK; cmdline-tools oficiais são x86_64 e a máquina é aarch64) |
| IPA compilado | **não** (exige macOS + Xcode) |
| Deploy / push | **não** (sem `gh` nem credenciais GitHub nesta máquina) |
| Link no is.gd | **não** (depende da URL pública do deploy) |

O teste headless (`scripts/smoke.js`) cria DOM, canvas 2D e WebAudio falsos e
executa o jogo de verdade em Node: `update` + `draw` de todas as telas, classes,
fases e chefes. Ele pega erro de runtime, não só de sintaxe.

---

## 2. Bugs corrigidos durante a verificação

| # | Bug | Correção |
|---|---|---|
| 1 | Portões com hitbox terminando acima do chão (não trancavam) | altura 540 |
| 2 | Última sala invadia a arena do chefe | limite `width - 1500` |
| 3 | Inimigos arremessados atravessavam o portão (softlock) | `arenaBounds()` |
| 4 | Pausa alternando várias vezes no mesmo frame | `justDown` consumido por passo |
| 5 | Música não voltava após o chefe | retoma tema da fase |
| 6 | Rastro do golpe atrás dos inimigos | desenhado na frente |
| 7 | Loot suspenso no ar | pickups caem |
| 8 | Game over instantâneo | só após 1,6 s de animação |
| 9 | Retrato do HUD fora do círculo | reposicionado |
| 10 | Teclas de poção inexistentes | `1`/`q` e `2`/`r` |

Também foram corrigidos dois problemas de build: e-mail de mantenedor ausente no
`.deb` e `fpm` x86 incompatível com host ARM64 (substituído por `dpkg-deb`).

---

## 3. Arquivos

Jogo: `index.html`, `styles.css`, `favicon.svg`, `manifest.webmanifest`,
`js/core.js`, `js/data.js`, `js/art.js`, `js/game.js`, `js/ui.js`, `js/main.js`.

Empacotamento: `package.json`, `electron/main.js`, `capacitor.config.json`,
`netlify.toml`, `.github/workflows/build.yml`, `.github/workflows/pages.yml`.

Scripts: `servir.js` (servidor local), `smoke.js` (teste headless),
`copy-web.js`, `build-deb.sh`, `build-win-portable.sh`, `deploy-site.sh`,
`encurtar.sh`, `publicar-github.sh`.

Docs: `README.md`, `PROGRESSO.md`, `GUIA-COMPLETO.md`, `LICENSE`.

Repositório git local: inicializado, branch `main`, primeiro commit feito.

---

## 4. O que falta (e por quê)

### 4.1 Publicar no GitHub

Falta `gh` (GitHub CLI) e autenticação. Não há token nesta máquina e eu não
invento credencial.

```bash
# instalar gh (Debian/Ubuntu)
sudo apt install gh        # ou baixar em https://cli.github.com
gh auth login
./scripts/deploy-site.sh   # cria repo, push, ativa Pages
```

Sem `gh`: crie o repositório no site, depois

```bash
git remote add origin https://github.com/SEU-USUARIO/lamina-arcana.git
git push -u origin main
```

Depois ative **Settings → Pages → Source: GitHub Actions**.

### 4.2 Encurtar no is.gd

Só depois de existir URL pública:

```bash
./scripts/encurtar.sh https://SEU-USUARIO.github.io/lamina-arcana/ laminaarcana
```

### 4.3 APK

Precisa de Android SDK (JDK 17 + build-tools). Nesta máquina:

- arquitetura `aarch64`;
- os *command-line tools* oficiais do Google são **x86_64**;
- não há SDK instalado nem emulador.

Caminhos possíveis:

1. rodar `npm run apk` numa máquina x86_64 com Android Studio; ou
2. usar o workflow `.github/workflows/build.yml` (runner Ubuntu x86_64) — ele
   compila e publica o APK como artefato; ou
3. `npx cap open android` no Android Studio e gerar por lá.

### 4.4 IPA

Exige macOS + Xcode. No CI sai um `.ipa` sem assinatura (não instala em iPhone
sem conta Apple Developer).

---

## 5. Artefatos já gerados

```
dist/lamina-arcana_1.0.0_arm64.deb              (80 MB)  instalável em ARM64
dist/lamina-arcana_1.0.0_win-x64_portable.zip   (103 MB) contém "Lamina Arcana.exe"
dist/linux-arm64-unpacked/                     árvore do app Electron
android/                                       projeto Android nativo gerado
```

Instalar o `.deb`:

```bash
sudo dpkg -i dist/lamina-arcana_1.0.0_arm64.deb
lamina-arcana
```

Windows: descompactar o zip e executar `Lamina Arcana.exe`.

> Observação honesta: Electron/Capacitor **embrulham** o jogo (Chromium/WebView).
> São executáveis nativos, sem navegador e sem servidor, mas a renderização é o
> canvas HTML. "100% nativo" (Kotlin/Swift/C++) exigiria reescrever o jogo em
> outra engine — veja a seção 14/16 do `GUIA-COMPLETO.md`.

---

## 6. Próximos passos

1. `gh auth login` → `./scripts/deploy-site.sh` → `./scripts/encurtar.sh`.
2. Rodar o workflow `builds` no GitHub para ter o APK (e o `.ipa` sem assinatura).
3. Playtest real no navegador (`node scripts/servir.js`) para ajustar dificuldade.
4. Opcional: ícone PNG 1024×1024 e splash para o APK.
