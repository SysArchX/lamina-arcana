# LÂMINA ARCANA — LEIA ISTO AO CHEGAR EM CASA

**Projeto:** `/home/lazaro/rpg-project`
**Jogo:** LÂMINA ARCANA — O Selo do Abismo
**Repo configurado:** `https://github.com/SysArchX/lamina-arcana.git` (remote `origin`, branch `main`)
**Estado:** jogo completo, verificado e jogável. Faltam só **3 coisas** (abaixo), e duas dependem de conta/SDK, não de código.

---

## 0. Resumo em 10 segundos

| Item | Estado |
|---|---|
| Jogo (código) | ✅ completo e testado (4.705 frames sem erro) |
| Site (arquivos) | ✅ pronto; já rodou público por túnel |
| Site (link fixo) | ❌ falta autenticar no GitHub e dar push |
| `.deb` (Linux) | ✅ gerado: `dist/lamina-arcana_1.0.0_arm64.deb` |
| `.exe` (Windows) | ✅ gerado: `dist/lamina-arcana_1.0.0_win-x64_portable.zip` |
| `.apk` | ❌ falta Android SDK (aqui é ARM64 e as tools são x86_64) |
| `.ipa` | ❌ exige macOS + Xcode |
| Link curto (is.gd) | ❌ depende do link fixo do site |

> O link `trycloudflare.com` que eu te passei **morreu** quando a sessão terminou.
> Para ligar de novo: `./scripts/tunel.sh` (temporário, some ao fechar o terminal).

---

## 1. O QUE FALTA (ordem recomendada)

### Falta 1 — Publicar no GitHub (desbloqueia o resto)

O repositório local já existe, com 3 commits e o `origin` apontando para
`SysArchX/lamina-arcana`. Falta **autenticação** (não há `gh` nem token nesta
máquina).

```bash
cd /home/lazaro/rpg-project

# opção A: GitHub CLI (instala sem sudo, ARM64)
mkdir -p ~/bin && cd ~/bin
curl -fsSL -o gh.tar.gz https://github.com/cli/cli/releases/latest/download/gh_2.62.0_linux_arm64.tar.gz
tar -xzf gh.tar.gz && export PATH="$HOME/bin/$(ls -d gh_* | head -1)/bin:$PATH"
gh auth login          # escolha GitHub.com → HTTPS → login pelo navegador
cd /home/lazaro/rpg-project
gh repo create lamina-arcana --public --source=. --remote=origin --push
```

```bash
# opção B: token (crie em github.com/settings/tokens, escopo "repo")
cd /home/lazaro/rpg-project
git push -u origin main
# usuário: SysArchX    senha: <cole o token>
```

Se o repositório já existir no site, use só a opção B (ou
`git remote set-url origin https://github.com/SysArchX/lamina-arcana.git`).

### Falta 2 — Ligar o site (GitHub Pages)

Depois do push:

1. GitHub → repositório `lamina-arcana` → **Settings → Pages**.
2. Em *Source*, escolha **GitHub Actions**.
3. Aba **Actions** → workflow **deploy-site** → deve rodar sozinho no push.
4. Link: **https://sysarchx.github.io/lamina-arcana/**

Ou, com `gh` autenticado:

```bash
./scripts/deploy-site.sh        # cria/empurra e ativa o Pages
```

### Falta 3 — Encurtar com is.gd

Só depois que o Pages estiver no ar:

```bash
./scripts/encurtar.sh https://sysarchx.github.io/lamina-arcana/ laminaarcana
# esperado: https://is.gd/laminaarcana
```

> `trycloudflare.com` é bloqueado pelo is.gd (e v.gd/TinyURL/da.gd).
> Domínio `github.io` funciona normalmente.

---

## 2. O que NÃO dá para fazer nesta máquina (e a saída)

### 2.1 APK

Motivo real, verificado:

```
uname -m  →  aarch64
sdkmanager → não instalado
sudo      → indisponível
qemu/box64 → não instalado
```

As *command-line tools* oficiais do Android são **x86_64**; sem emulação não
rodam aqui. O projeto Android nativo **já foi gerado** em `android/`.

Três caminhos:

**A) PC com Android Studio (mais direto)**

```bash
cd /home/lazaro/rpg-project
npm install
npm run web
npx cap sync android
npx cap open android     # Android Studio → Build → Build APK(s)
```

**B) Linha de comando, com SDK instalado**

```bash
npm run apk
# saída: android/app/build/outputs/apk/debug/app-debug.apk
```

**C) GitHub Actions (não precisa de SDK na sua máquina)**

Depois do push: **Actions → builds → Run workflow**.
Baixe o artefato `lamina-arcana-apk`.
O mesmo workflow gera `.deb`, `.exe` e `.ipa` (sem assinatura).

### 2.2 IPA

Exige **macOS + Xcode** e, para instalar em iPhone, conta Apple Developer.

```bash
npm run cap:add:ios
npm run ios
npx cap open ios        # Xcode → Product → Archive → Distribute
```

No CI sai `lamina-arcana-ipa-unsigned` — serve para inspeção, **não instala**
sem re-assinatura.

### 2.3 "Nativo" de verdade

Electron e Capacitor geram **executáveis nativos**, sem navegador e sem servidor,
mas desenham o jogo num Chromium/WebView. Para UI 100% nativa (Kotlin/Swift/C++)
seria preciso reescrever o jogo em outra engine — o caminho mais curto é Godot 4
(exporta `.exe`, `.apk` e, via macOS, `.ipa`). É um port completo, não um ajuste
de build.

---

## 3. Rodar e testar em casa

```bash
cd /home/lazaro/rpg-project

# jogar no navegador
node scripts/servir.js          # http://localhost:8080

# teste automático (roda o jogo headless)
node scripts/smoke.js

# checar sintaxe de tudo
for f in js/*.js scripts/*.js electron/main.js; do node --check "$f"; done
```

Site num arquivo só (abre com duplo clique, funciona offline):

```bash
node scripts/build-single-file.js
xdg-open dist/site/lamina-arcana.html
```

---

## 4. Artefatos já prontos (não committados: `dist/` está no .gitignore)

```
dist/lamina-arcana_1.0.0_arm64.deb              80 MB   → sudo dpkg -i
dist/lamina-arcana_1.0.0_win-x64_portable.zip  103 MB   → descompactar, rodar "Lamina Arcana.exe"
dist/site/                                              → pasta pronta p/ Netlify Drop
dist/site/lamina-arcana.html                   164 KB   → arquivo único do jogo
dist/linux-arm64-unpacked/                              → árvore do app Electron
```

Se quiser guardar no repositório, crie uma release:

```bash
gh release create v1.0.0 dist/lamina-arcana_1.0.0_arm64.deb \
  dist/lamina-arcana_1.0.0_win-x64_portable.zip \
  --title "Lâmina Arcana 1.0.0" --notes "Primeira versão jogável"
```

### Regerar

```bash
npm install
bash scripts/build-deb.sh            # .deb (funciona em ARM64, sem fpm)
bash scripts/build-win-portable.sh   # .exe portátil (sem Wine)
```

---

## 5. Checklist

- [ ] `gh auth login` (ou token) feito
- [ ] `git push -u origin main` concluído
- [ ] Repositório `SysArchX/lamina-arcana` visível
- [ ] Pages ativado em **Settings → Pages → GitHub Actions**
- [ ] Workflow `deploy-site` verde
- [ ] Site abre em `https://sysarchx.github.io/lamina-arcana/`
- [ ] `./scripts/encurtar.sh ... laminaarcana` devolve `https://is.gd/laminaarcana`
- [ ] Workflow `builds` rodado (gera APK, .deb, .exe, .ipa)
- [ ] APK instalado no celular
- [ ] (Opcional) `.ipa` assinado com conta Apple
- [ ] Playtest: chefe da fase 1 derrotado e portal cruzado

---

## 6. Se der problema

| Sintoma | Causa | Solução |
|---|---|---|
| `gh: command not found` | CLI não instalado | opção A (download) ou use token |
| `remote: Permission denied` | token/senha errada | refaça `gh auth login` ou use PAT |
| `git push` pede senha | autenticação HTTPS | senha = **token pessoal**, não a do site |
| Pages 404 por 1–2 min | primeiro deploy em andamento | espere o workflow terminar |
| `npm run apk` falha | sem JDK 17 / Android SDK | use Android Studio ou o CI |
| `fpm ... Exec format error` | já resolvido | use `scripts/build-deb.sh`, não `npm run dist:deb` |
| `wine is required` | já resolvido | use `scripts/build-win-portable.sh` |
| Jogo abre preto | erro de JS | F12 → console; há overlay vermelho na tela |
| Sem áudio | bloqueio do navegador | clique/toque uma vez |
| Túnel `trycloudflare` caiu | processo encerrado | `./scripts/tunel.sh` de novo |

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
electron/main.js            janela desktop
capacitor.config.json       Android/iOS
scripts/servir.js           servidor local
scripts/smoke.js            teste headless
scripts/build-deb.sh        .deb sem fpm
scripts/build-win-portable.sh  .exe sem Wine
scripts/build-single-file.js   HTML único
scripts/deploy-site.sh      repo + Pages
scripts/encurtar.sh         is.gd
scripts/tunel.sh            link temporário
.github/workflows/pages.yml   deploy automático
.github/workflows/build.yml   APK/.deb/.exe/.ipa
GUIA-COMPLETO.md            documentação técnica completa
PROGRESSO.md                registro de progresso
```

**Histórico git local (3 commits, branch `main`):**

```
5aa1e0f Publica o site por túnel e adiciona build do site em arquivo único
0111787 Verifica o jogo headless e gera artefatos nativos
be4682f Lâmina Arcana: RPG de ação com chefes, armas e progressão
```

---

## 8. Resumo do que já foi validado (para não refazer)

- `node --check` em 9 arquivos: OK.
- `node scripts/smoke.js`: 4.705 frames, 0 erros — menus, 3 classes, 5 fases,
  hordas com portões, 5 chefes, portal/avanço de fase, loja, mochila, pausa,
  game over e vitória.
- Servidor local: HTTP 200 em `/`, CSS, JS, favicon e manifest.
- Túnel público: HTTP 200 e título correto (link já expirou).
- `.deb`: `dpkg-deb -I` válido, 80 MB, arm64.
- Windows portátil: zip com `Lamina Arcana.exe`.
- Projeto Android: `cap add android` concluído.

Bom descanso — quando voltar, comece pela **Falta 1**. 🙂
