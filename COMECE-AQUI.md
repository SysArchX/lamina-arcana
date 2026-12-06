# LÂMINA ARCANA — LEIA ISTO AO CHEGAR EM CASA

**Projeto:** `/home/lazaro/rpg-project`
**Jogo:** LÂMINA ARCANA — O Selo do Abismo
**Repositório:** https://github.com/SysArchX/lamina-arcana (público, conta `SysArchX`)
**Site:** https://sysarchx.github.io/lamina-arcana/
**Link curto:** https://is.gd/laminaarcana
**Downloads:** https://github.com/SysArchX/lamina-arcana/releases/tag/v1.0.0
**Estado:** publicado, com builds de Android, iOS, Linux e Windows gerados e anexados à release.

---

## 0. Resumo em 10 segundos

| Item | Estado |
|---|---|
| Jogo (código) | ✅ completo, `smoke` com 4.705 frames e 0 erros |
| Site no GitHub Pages | ✅ no ar (HTTP 200) |
| Link curto is.gd | ✅ `https://is.gd/laminaarcana` |
| `.apk` (Android) | ✅ na release (`Lamina-Arcana-1.0.0-android.apk`, 3,7 MB) |
| `.ipa` (iOS) | ✅ na release, **sem assinatura** |
| `.deb` (Linux) | ✅ amd64 (CI) e arm64 (local) |
| `.exe` (Windows) | ✅ instalador NSIS + versão portátil |
| Builds automáticos | ✅ `.github/workflows/builds` com 4 jobs verdes |

---

## 1. Como instalar em cada aparelho

### Android

1. Baixe `Lamina-Arcana-1.0.0-android.apk` pela release.
2. Toque no arquivo → "Instalar mesmo assim" (é APK **debug**, sem assinatura de loja).
3. Precisa permitir "instalar de fontes desconhecidas" para o navegador/gerenciador.

Por cabo, com ADB:

```bash
adb install -r Lamina-Arcana-1.0.0-android.apk
```

### iOS

O `.ipa` da release é **não assinado**. Ele não instala em iPhone comum: o iOS exige
assinatura (certificado + provisioning). Opções, da mais barata à mais definitiva:

- **AltStore / SideStore** — assina com seu Apple ID grátis, revalida a cada 7 dias.
- **Xcode** — abra `ios/App/App.xcworkspace`, escolha seu time em *Signing & Capabilities*,
  rode no aparelho conectado (mesma validade de 7 dias com conta grátis).
- **Apple Developer Program** (US$ 99/ano) — TestFlight e App Store, sem expiração.

### Linux

```bash
sudo dpkg -i Lamina-Arcana-1.0.0-amd64.deb     # PCs x86_64
sudo dpkg -i Lamina-Arcana-1.0.0-arm64.deb     # Raspberry/ARM
```

### Windows

`Lamina-Arcana-1.0.0-setup.exe` (instalador) ou `Lamina-Arcana-1.0.0-portable-win.zip`
(descompactar e rodar `Lâmina Arcana.exe`, sem instalar).

---

## 2. Sobre "nativo" — o ponto honesto

O `.apk` e o `.ipa` acima são **apps instaláveis de verdade**, com ícone, nome e
empacotamento nativo (Capacitor). Mas por dentro eles abrem o jogo numa **WebView**
(Chromium no Android, WKWebView no iOS). Ou seja: **não é HTML aberto no navegador**,
mas também **não é código nativo** — é a mesma engine JS rodando dentro da casca nativa.

Para ser 100% nativo, o motor precisa ser reescrito numa stack nativa. Caminhos reais:

| Caminho | O que é | Custo |
|---|---|---|
| **Godot 4 (GDScript)** | exporta binário nativo `.apk`/`.aab` e `.ipa`; game engine, não navegador | port completo do jogo (semanas) |
| **Kotlin + Compose Canvas** (Android) e **Swift + SpriteKit** (iOS) | 100% nativo, duas bases de código | 2× o port anterior |
| Capacitor (atual) | casca nativa + WebView | já pronto |

Enquanto isso, a release atual já entrega apps instaláveis nas duas lojas possíveis.

---

## 3. Site

Já está no ar automaticamente via GitHub Actions (`deploy-site`) a cada push na `main`:

- https://sysarchx.github.io/lamina-arcana/
- https://is.gd/laminaarcana

Para republicar manualmente:

```bash
cd /home/lazaro/rpg-project
git add -A && git commit -m "ajuste" && git push     # o Pages atualiza sozinho
gh workflow run deploy-site                           # ou forçar
gh run watch $(gh run list --workflow=deploy-site --limit 1 --json databaseId --jq '.[0].databaseId')
```

Olink do túnel Cloudflare (`trycloudflare.com`) era **temporário** e morreu com a sessão.
O is.gd bloqueia esse domínio; por isso o link curto usa `github.io`.

---

## 4. Regerar builds

Tudo pelo CI (não precisa de SDK na sua máquina):

```bash
gh workflow run builds
gh run list --workflow=builds --limit 1
gh run download <run-id> -D apps
```

Localmente:

```bash
npm install
node scripts/smoke.js                # teste headless do jogo
bash scripts/build-deb.sh            # .deb arm64 (sem fpm)
bash scripts/build-win-portable.sh   # .exe portátil (sem Wine)
node scripts/build-single-file.js    # HTML único em dist/site/
```

APK local exige Android SDK + JDK 17; IPA exige macOS + Xcode.

---

## 5. Checklist

- [x] `gh auth login` feito (conta `SysArchX`, escopos `repo`, `workflow`, `gist`)
- [x] Repositório público criado e recebendo push em `main`
- [x] Pages ativo (**Settings → Pages → GitHub Actions**)
- [x] Workflow `deploy-site` verde
- [x] Site responde HTTP 200 com o título correto
- [x] Link curto is.gd criado
- [x] Workflow `builds` com APK, IPA, .deb e .exe verdes
- [x] Release `v1.0.0` com 6 arquivos
- [ ] APK instalado e jogado no celular
- [ ] `.ipa` assinado e instalado no iPhone
- [ ] Playtest: chefe da fase 1 derrotado e portal cruzado

---

## 6. Se der problema

| Sintoma | Causa | Solução |
|---|---|---|
| Push recusado: "workflow scope" | token sem escopo `workflow` | `gh auth refresh -s workflow,repo` |
| `electron-builder` falha: "GitHub Personal Access Token is not set" | tentou publicar em CI | já corrigido com `--publish never` |
| `fpm ... Exec format error` | fpm é x86 e a máquina é ARM | use `scripts/build-deb.sh` |
| `wine is required` | build NSIS no Linux | use `scripts/build-win-portable.sh` |
| Pages 404 nos primeiros minutos | deploy inicial em andamento | aguarde o workflow |
| APK não instala | assinatura/versão anterior | desinstale a versão anterior e reinstale |
| Jogo abre preto | erro de JS | F12 → console; há overlay vermelho na tela |

---

## 7. Estrutura do projeto

```
index.html  styles.css  favicon.svg  manifest.webmanifest
js/core.js      utilidades, input, áudio, save
js/data.js      classes, armas, inimigos, chefes, fases, loja
js/art.js       sprites procedurais e animações
js/game.js      física, combate, IA, chefes, fases
js/ui.js        menus, HUD, mochila, loja, telas finais
js/main.js      loop principal
electron/main.js               janela desktop
capacitor.config.json          Android/iOS
android/                       projeto Android (Capacitor)
ios/                           projeto Xcode (Capacitor)
scripts/servir.js              servidor local
scripts/smoke.js               teste headless
scripts/build-deb.sh           .deb sem fpm
scripts/build-win-portable.sh  .exe sem Wine
scripts/build-single-file.js   HTML único
.github/workflows/pages.yml    deploy do site
.github/workflows/build.yml    APK/.ipa/.deb/.exe
release/                       cópias renomeadas dos instaladores
COMECE-AQUI.md                 este arquivo
GUIA-COMPLETO.md               documentação técnica
PROGRESSO.md                   histórico de decisões e correções
```

---

## 8. O que já foi validado

- `node --check` nos 9 arquivos JS/main: OK.
- `node scripts/smoke.js`: 4.705 frames, 0 erros — menus, 3 classes, 5 fases, hordas,
  5 chefes, portal, loja, mochila, pausa, game over e vitória.
- Site: HTTP 200 e `<title>LÂMINA ARCANA — O Selo do Abismo</title>`.
- `is.gd/laminaarcana`: redirect 200.
- CI: jobs `APK (Android)`, `.ipa (iOS)`, `.deb (Linux)` e `.exe (Windows)` concluídos
  com sucesso no run `47595744877`.
- APK contém `classes.dex`, `AndroidManifest.xml` e `assets/public/index.html`.
- IPA contém `Payload/App.app/App` (binário Mach-O) e os storyboards nativos.
