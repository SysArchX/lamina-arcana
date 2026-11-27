# LÂMINA ARCANA — GUIA COMPLETO DO PROJETO

> Documento único de handoff: o que foi feito, como está montado, o que falta,
> o que fazer agora e como resolver os problemas mais prováveis.
> Última atualização: 27/11/2026.

---

## 1. Resumo executivo

**Nome do jogo:** LÂMINA ARCANA — O Selo do Abismo
**Gênero:** RPG de ação 2D, side-scroller, no estilo *Magic Rampage*
**Estado:** código completo e jogável no navegador; **não executado nem compilado**
neste ambiente porque o terminal está inoperante.
**Arte:** 100% procedural (canvas) — sem imagens, sem sons externos, sem assets.
**Distribuição configurada:** `.exe`, `.deb` (Electron), `.apk` (Capacitor/Gradle),
`.ipa` (Capacitor/Xcode, exige macOS), além de workflow de CI que gera os quatro.

O jogo tem 5 fases, 5 chefes, 11 tipos de inimigos, 3 classes, 14 armas,
progressão de nível, loot, baús, mochila, loja entre fases, save automático,
áudio sintetizado e controles de toque.

---

## 2. Arquivos do projeto

### 2.1 Jogo

| Arquivo | Linhas aprox. | Responsabilidade |
|---|---|---|
| `index.html` | 45 | canvas 960×540, ordem dos scripts, D-pad e botões touch |
| `styles.css` | 150 | layout fullscreen, letterbox, safe-area, botões de toque |
| `js/core.js` | 430 | utilidades, entrada (teclado/toque/clique), áudio WebAudio, save |
| `js/data.js` | 300 | classes, armas, inimigos, chefes, fases, loja, tabela de XP |
| `js/art.js` | 1202 | sprites procedurais, animações, chefes, cenários, projéteis, itens |
| `js/game.js` | 1386 | física, combate, IA, chefes, fases, câmera, loot, save |
| `js/ui.js` | 637 | menus, HUD, pausa, mochila, loja, game over, vitória |
| `js/main.js` | 110 | bootstrap, escala/DPR, loop de passo fixo, overlay de erro |

### 2.2 Empacotamento e projeto

| Arquivo | Função |
|---|---|
| `package.json` | dependências (Electron, electron-builder, Capacitor) e scripts |
| `electron/main.js` | janela nativa do desktop, sandbox, F11/F12, menu removido |
| `capacitor.config.json` | appId `com.laminaarcana.game`, webDir `www` |
| `scripts/copy-web.js` | copia `index.html`, `styles.css`, `js/` para `www/` |
| `scripts/servir.js` | servidor estático sem dependências para testar |
| `scripts/publicar-github.sh` | cria repositório novo e faz push com `gh` |
| `.github/workflows/build.yml` | CI: APK, .deb, .exe e .ipa sem assinatura |
| `.gitignore` | ignora `node_modules`, `www`, `dist`, `android`, `ios` |
| `README.md` | visão geral resumida, controles e builds |
| `PROGRESSO.md` | registro curto de progresso |
| `GUIA-COMPLETO.md` | este documento |
| `LICENSE` | MIT |

---

## 3. Conteúdo do jogo (implementado)

### 3.1 Classes

| Classe | Vida | Mana | Força | Destreza | Arcana | Habilidade (K) |
|---|---|---|---|---|---|---|
| Guerreiro | 150 | 45 | 13 | 6 | 3 | Impacto Sísmico (AoE ao redor) |
| Mago | 95 | 110 | 4 | 5 | 15 | Orbe Ígneo (projétil explosivo) |
| Ladino | 115 | 60 | 8 | 13 | 5 | Chuva de Facas (+ pulo duplo) |

### 3.2 Fases e chefes

| # | Fase | Chefe | Identidade visual |
|---|---|---|---|
| 1 | Cemitério Esquecido | Gorgar, o Coveiro | lápides, névoa, marrom/roxo |
| 2 | Salões de Gelo | Viúva, Rainha das Teias | pilares, azul gelado |
| 3 | Floresta Corrompida | Malakar, o Necromante | árvores, verde doentio |
| 4 | Catacumbas de Osso | Cavaleiro do Abismo | caveiras, vermelho quente |
| 5 | Fortaleza do Abismo | O Devorador | estandartes, carmesim |

Cada fase tem 3–4 salas de horda (com portão que fecha até limpar) e depois a
arena do chefe. Ao derrotá-lo, surge um portal para a fase seguinte.

### 3.3 Inimigos (11)

goblin, morcego, esqueleto, gosma (saltador), carniçal, diabrete (à distância),
guarda negro (pesado), espectro (voador, à distância), aranha (rápida),
conjurador (invoca/projétil), guarda do abismo (elite).

### 3.4 Armas (14)

Espadas (4), machados (2), adagas (3), cajados (3, projétil), arcos (2, projétil).
Cada arma tem dano, cadência, alcance, raridade (comum/raro/épico/lendário) e,
algumas, elemento (fogo, gelo, veneno, sombra).

### 3.5 Sistemas

- **Combate:** combo de 3 golpes (o 3º causa mais dano e empurra), crítico por
  destreza, dano elemental com status (queimadura, lentidão, veneno).
- **Progressão:** XP, nível, +vida/+mana/+atributos por nível, cura ao subir.
- **Economia:** ouro, poções de vida/mana, baús, loja entre fases.
- **Equipamento:** mochila, troca de arma, arma equipada aparece na mão.
- **Chefes:** 2 fases (aceleram abaixo de 45% de vida), ataques telegrafados
  (brilho vermelho antes), invocação de lacaios, barra de vida própria.
- **Save:** automático em `localStorage` (checkpoint após cada chefe).
- **Acessibilidade de plataforma:** botões de toque aparecem só em dispositivos
  com toque; teclado sempre disponível.

---

## 4. Controles

| Ação | Teclado | Toque |
|---|---|---|
| Mover | `A`/`D` ou ← → | D-pad |
| Pular | `Espaço`, `W`, `Z` | PULO |
| Golpe | `J` ou `X` (segure = combo) | GOLPE |
| Magia | `K` ou `C` | MAGIA |
| Esquiva | `L` ou `Shift` | DASH |
| Poção de vida | `1` ou `Q` | — |
| Poção de mana | `2` ou `R` | — |
| Mochila | `I` ou `Tab` | — |
| Pausa | `Esc` ou `P` | II |

---

## 5. Arquitetura técnica

```
index.html
  ├─ js/core.js    → window.G (utils, input, audio, settings, store)
  ├─ js/data.js    → G.CLASSES, G.WEAPONS, G.ENEMIES, G.BOSSES, G.STAGES, G.SHOP
  ├─ js/art.js     → G.art (desenho puro; recebe entidades e desenha)
  ├─ js/game.js    → G.game (estado da partida, física, IA, regras)
  ├─ js/ui.js      → G.ui (telas, HUD, botões, roteamento de input de menu)
  └─ js/main.js    → loop, canvas, DPR, erro visível
```

Sem bundler e sem ES modules de propósito: os scripts carregam em ordem e
funcionam até abrindo `index.html` direto do disco (file://), o que também
facilita o empacotamento em WebView.

### 5.1 Loop

- Passo fixo de `1/60 s` com acumulador e no máximo 4 subpassos por frame.
- `G.input.justDown` é zerado a cada subpasso para não repetir comandos.
- Desenho acontece uma vez por frame, após a atualização.

### 5.2 Física

- AABB, gravidade 2150 px/s², pulo 700 px/s.
- Chão sólido por fase (`groundY = 468`), plataformas atravessáveis (one-way).
- Portões são sólidos horizontais quando ativos; inimigos são presos aos
  limites da arena para não escaparem.

### 5.3 Animação

Cada entidade tem `anim` + `animT`, e `G.art.pose()` converte isso em ângulos de
quadril, ombro, tronco e arma. Isso gera idle, corrida, pulo, queda, combo,
magia, dano, morte e esquiva sem sprite sheet. Chefes e criaturas não humanoides
(morcego, gosma, aranha, espectro, diabrete) têm desenho próprio.

### 5.4 Áudio

WebAudio puro: osciladores + ruído filtrado para ~20 efeitos e uma trilha
procedural com 5 temas (menu, masmorra, floresta, abismo, boss). Precisa de um
gesto do usuário para iniciar (regra dos navegadores) — por isso o primeiro
clique/tecla libera o áudio.

---

## 6. Verificação feita

**O que foi feito:** revisão estática completa, conferência de dependências
cruzadas, checagem de APIs chamadas pela UI no motor e duas rodadas de correção.

**O que NÃO foi feito:** execução, teste em navegador, `node --check`, builds,
push. Nada disso foi simulado.

### 6.1 Bugs encontrados e corrigidos

| # | Bug | Impacto | Correção |
|---|---|---|---|
| 1 | Itens de loot ficavam suspensos no ar | impossível pegar armas dropadas | todos os pickups caem |
| 2 | Game over disparava no mesmo frame da morte | sem animação de morte | `run.over` só após 1,6 s |
| 3 | Retrato do HUD desenhado fora do círculo | ícone cortado | entidade do retrato reposicionada |
| 4 | Teclas `1`/`2` não mapeadas | poções inacessíveis no teclado | adicionadas ao mapa |
| 5 | Portões terminavam em y=400 (chão 468) | salas nunca trancavam | altura 540 |
| 6 | Salas chegavam até `width-980` | chefe e última horda juntos | limite `width-1500` |
| 7 | Inimigos arremessados atravessavam portão | sala podia nunca limpar | `arenaBounds()` |
| 8 | `justDown` lido a cada subpasso | pausa alternando em FPS baixo | consumo por subpasso |
| 9 | Música não retornava após o chefe | tema de boss eterno | retoma tema da fase |
| 10 | Rastro do golpe atrás dos inimigos | feedback confuso | desenhado na frente |

---

## 7. Bloqueio de ambiente (leia antes de tudo)

O terminal desta máquina falha em **qualquer** comando:

```
Terminal command broker failed: terminal command broker protocol response was missing
The temp directory /tmp is full.
```

Foram 4 tentativas, inclusive `echo ok`. Consequências diretas:

- não foi possível instalar dependências;
- não foi possível compilar `.exe`, `.deb`, `.apk`, `.ipa`;
- não foi possível criar repositório nem fazer `git push`;
- não foi possível abrir o jogo para ver se roda.

**Nada foi enviado ao GitHub.** Os arquivos existem apenas nesta pasta.

Para destravar: liberar espaço em `/tmp` (ou apontar `TMPDIR` para um diretório
gravável) e reiniciar a sessão do agente/terminal.

---

## 8. PASSO A PASSO — o que você precisa fazer

### Passo 0 — Testar o jogo (5 minutos, o mais importante)

Não precisa de nada instalado além de um navegador:

```bash
# opção A: servidor local
node scripts/servir.js
# abrir http://localhost:8080

# opção B: abrir o arquivo direto
# clique duas vezes em index.html
```

Roteiro de teste:

1. Menu → NOVO JOGO → escolher Guerreiro.
2. Andar até a primeira sala: os portões devem fechar e os inimigos surgirem.
3. Matar todos: o portão deve abrir.
4. Testar pulo, combo (segurar J), magia (K), esquiva (L).
5. Pegar moedas e baú; abrir mochila (I) e trocar arma.
6. Chegar ao chefe: barra de vida no topo, ataques telegrafados.
7. Matar o chefe: portal aparece; entrar nele → loja → próxima fase.
8. Fechar e reabrir: CONTINUAR deve carregar o checkpoint.

Se aparecer uma faixa vermelha de erro no rodapé, **tire print**: ela mostra
arquivo e linha.

### Passo 1 — Instalar dependências

```bash
npm install
```

Precisa de Node 18+ (ideal 20). O `npm install` baixa Electron, electron-builder
e Capacitor. Se estiver offline, os builds nativos não funcionam.

### Passo 2 — Rodar como app de desktop (opcional)

```bash
npm start          # abre a janela Electron
```

### Passo 3 — Gerar `.deb` (Linux)

```bash
npm run dist:deb
# saída: dist/lamina-arcana_1.0.0_amd64.deb
sudo dpkg -i dist/lamina-arcana_1.0.0_amd64.deb
```

### Passo 4 — Gerar `.exe` (Windows)

Rodar **no Windows** (mais simples) ou em Linux com Wine:

```bash
npm run dist:win
# saída: dist/Lâmina Arcana Setup 1.0.0.exe
```

### Passo 5 — Gerar `.apk` (Android)

Pré-requisitos: **JDK 17** e **Android SDK** (Android Studio), com
`ANDROID_HOME` configurado.

```bash
npm run cap:add:android   # gera a pasta android/ (uma vez só)
npm run apk               # www/ + cap sync + gradlew assembleDebug
# saída: android/app/build/outputs/apk/debug/app-debug.apk
```

Para um APK assinado de loja:

```bash
npm run apk:release
# gera android/app/build/outputs/apk/release/app-release-unsigned.apk
# assinar com apksigner e sua keystore
```

Instalar no celular:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

### Passo 6 — iOS / `.ipa` (somente macOS)

O `.ipa` **não pode ser gerado em Linux nem em Windows**. A Apple exige macOS +
Xcode e, para instalar em aparelho real, assinatura de desenvolvedor.

```bash
npm run cap:add:ios
npm run ios
npx cap open ios       # Xcode → Product → Archive → Distribute
```

Sem conta Apple Developer, o máximo possível é o `.ipa` **sem assinatura**
gerado pelo CI (serve para inspeção, não instala em iPhone).

### Passo 7 — Publicar no GitHub

```bash
gh auth login
chmod +x scripts/publicar-github.sh
./scripts/publicar-github.sh lamina-arcana
```

O script: inicializa git (se preciso), faz commit de tudo, cria o repo
`lamina-arcana` e envia para `origin/main`. Para repo privado:
`PRIVATE=1 ./scripts/publicar-github.sh lamina-arcana`.

Se preferir manual:

```bash
git init -b main
git add .
git commit -m "Lâmina Arcana"
gh repo create lamina-arcana --public --source=. --remote=origin --push
```

### Passo 8 — Builds na nuvem (jeito mais fácil de ter os 4 arquivos)

1. Suba o repositório (Passo 7).
2. No GitHub: **Actions → builds → Run workflow**.
3. Ao terminar, baixe os artefatos:
   - `lamina-arcana-apk`
   - `lamina-arcana-deb`
   - `lamina-arcana-exe`
   - `lamina-arcana-ipa-unsigned`

O workflow roda em Ubuntu (APK e .deb), Windows (.exe) e macOS (.ipa).

---

## 9. Checklist final

- [ ] Terminal/shell voltou a funcionar
- [ ] `node scripts/servir.js` e jogo abre sem erro no console
- [ ] Primeira sala tranca e destranca corretamente
- [ ] Combo, magia, esquiva e poções respondem
- [ ] Chefe da fase 1 morre e libera portal
- [ ] Loja entre fases abre e cobra ouro
- [ ] CONTINUAR carrega o checkpoint
- [ ] `npm install` sem erro
- [ ] `.deb` gerado
- [ ] `.exe` gerado
- [ ] `.apk` gerado e instalado no celular
- [ ] Repositório criado e código no GitHub
- [ ] Workflow `builds` executado com os 4 artefatos
- [ ] (Opcional) `.ipa` assinado com conta Apple

---

## 10. Problemas prováveis e solução

| Sintoma | Causa provável | Solução |
|---|---|---|
| Tela preta e nada acontece | erro de JS antes do primeiro frame | abrir DevTools (F12), ver overlay vermelho |
| Sem som | áudio bloqueado antes de gesto | clicar/toque uma vez na tela |
| Botões de toque não aparecem | desktop sem toque | normal; use teclado, ou teste no celular |
| Jogo esticado / com barras | proporção 16:9 fixa | é intencional (letterbox) |
| `npm run apk` falha em `gradlew` | falta JDK 17 / Android SDK | instalar Android Studio e definir `ANDROID_HOME` |
| `electron-builder` falha no Windows em Linux | NSIS precisa de Wine | rodar no Windows ou instalar Wine |
| `npx cap add ios` falha | não está em macOS | usar runner macOS (CI) |
| `.ipa` não instala no iPhone | sem assinatura Apple | requer conta de desenvolvedor |
| Push rejeitado | remote já existe | `git push -u origin HEAD` ou `git remote set-url` |
| Save não carrega | localStorage limpo / modo privado | abrir em janela normal |

---

## 11. Roadmap sugerido (depois de validar o básico)

1. **Balanceamento** com playtest: vida dos chefes, dano por segundo, curva de XP.
2. **Mais conteúdo:** segunda habilidade por classe, armas exclusivas de chefe,
   fase 6 (arena infinita).
3. **Feedback de impacto:** hit-stop curto, tremor localizado, números de dano
   com escala.
4. **Acessibilidade:** remapeamento de teclas, escala de dificuldade, opção de
   reduzir partículas/tremor.
5. **Mobile:** vibração no golpe (Capacitor Haptics), pausa automática ao perder
   foco, botões reposicionáveis.
6. **Publicação:** ícone próprio (1024×1024), splash screen, keystore Android,
   assinatura Apple, página de download.
7. **Testes:** smoke test automatizado com Playwright abrindo a página e
   verificando ausência de erros + screenshot.

---

## 12. Cheat sheet de comandos

```bash
# testar
node scripts/servir.js
npm start

# desktop
npm run dist:deb
npm run dist:win

# mobile
npm run cap:add:android && npm run apk
npm run apk:release
npm run cap:add:ios && npm run ios

# publicar
gh auth login
./scripts/publicar-github.sh lamina-arcana

# inspecionar o CI
gh run list
gh run watch
gh run download
```

---

## 13. Observações finais e honestidade técnica

- O jogo **não foi visto rodando** por mim. A revisão foi estática e cuidadosa,
  mas o primeiro teste real é o Passo 0 — é esperado que apareça algum ajuste
  fino (principalmente dificuldade e posicionamento de plataformas).
- O pedido original incluía builds nativos de fato. O que existe aqui são
  **projetos e pipelines nativos prontos** (Electron gera binários `.exe`/`.deb`;
  Capacitor gera um APK Android real com Gradle). A compilação em si depende de
  um ambiente com shell, JDK/SDK e, para iOS, macOS.
- Nada foi enviado ao GitHub; nenhum artefato binário foi produzido.
- Se algo falhar no primeiro teste, o overlay de erro + o console dão o arquivo e
  a linha exata — com essa informação a correção é rápida.

---

## 14. Rebrand: o nome agora é LÂMINA ARCANA

O nome **Cripta Arcana** foi descartado. O jogo agora se chama apenas
**LÂMINA ARCANA — O Selo do Abismo**, em todos os lugares:

| Onde | Antes | Agora |
|---|---|---|
| `<title>` / boot | CRIPTA ARCANA | LÂMINA ARCANA |
| tela-título | CRIPTA / A LÂMINA DO ABISMO | LÂMINA / ARCANA / O SELO DO ABISMO |
| jogo (`package.json`) | cripta-arcana | lamina-arcana |
| appId | com.criptaarcana.game | com.laminaarcana.game |
| Electron | Cripta Arcana | Lâmina Arcana |
| saves (`localStorage`) | cripta-arcana-* | lamina-arcana-* |
| fase 2 | Criptas de Gelo | Salões de Gelo |
| artefatos do CI | cripta-arcana-* | lamina-arcana-* |
| docs, licença, scripts | Cripta Arcana | Lâmina Arcana |

Verificação: busca case-insensitive por `cripta` em todo o projeto retorna
**0 resultados**. Não existem dois jogos — só um, renomeado.

> Atenção: como as chaves de save mudaram, saves antigos (se existissem) não são
> carregados. Não há jogadores ainda, então não é problema.

---

## 15. Site, deploy e link curto

### 15.1 O que foi melhorado no site

- `index.html` com `title`, `description`, Open Graph/Twitter Card, `theme-color`,
  `color-scheme: dark` e `apple-mobile-web-app-title`.
- `favicon.svg` — lâmina dourada com selo arcano.
- `manifest.webmanifest` — permite instalar como app (fullscreen, landscape).
- `netlify.toml` — deploy estático com cabeçalhos de segurança.
- `.github/workflows/pages.yml` — publica no GitHub Pages a cada push na `main`.
- `scripts/deploy-site.sh` — cria repo, faz push, ativa Pages e imprime a URL.
- `scripts/encurtar.sh` — encurta a URL com a API do is.gd.

### 15.2 Como publicar (escolha uma)

**A) GitHub Pages (recomendado, automático)**

```bash
gh auth login
chmod +x scripts/deploy-site.sh scripts/encurtar.sh
./scripts/deploy-site.sh
```

URL resultante: `https://SEU-USUARIO.github.io/lamina-arcana/`

**B) Netlify Drop (sem CLI, sem git)**

1. Acesse `https://app.netlify.com/drop`.
2. Arraste a pasta do projeto (sem `node_modules`).
3. Copie a URL gerada.

**C) Vercel**

```bash
npx vercel --prod
```

### 15.3 Encurtar com is.gd

```bash
./scripts/encurtar.sh https://SEU-USUARIO.github.io/lamina-arcana/ laminaarcana
# → https://is.gd/laminaarcana
```

O script chama `https://is.gd/create.php` com `format=simple`; precisa de
`curl` e internet. Se o apelido estiver ocupado, rode sem o segundo argumento
para receber um código aleatório.

### 15.4 Por que isso ainda não está no ar

Duas limitações independentes do código:

1. **O terminal desta máquina falha em qualquer comando** (`/tmp` cheio), então
   não há `git push`, `npx`, `curl` nem `gh`.
2. **Não existe ferramenta de deploy no meu conjunto de ferramentas** desta
   sessão — só arquivos, busca, serviço de catálogo e terminal.

Portanto o deploy real precisa ser disparado por você (uma das opções acima) ou
depois que o shell voltar a funcionar. O repositório já está 100% preparado para
publicar sozinho no primeiro push.

---

## 16. ATUALIZAÇÃO — terminal voltou, projeto verificado e empacotado

O `/tmp` foi liberado e o terminal voltou. Tudo abaixo foi **executado de fato**.

### 16.1 Verificação

```bash
node --check js/*.js scripts/*.js electron/main.js   # 9 arquivos OK
node scripts/smoke.js                                 # 4.705 frames, 0 erros
PORT=8099 node scripts/servir.js                      # HTTP 200 em todos os assets
```

O `scripts/smoke.js` é um teste headless: cria DOM, canvas 2D e WebAudio falsos e
roda o jogo em Node, exercitando `update` + `draw` de todas as telas, as 3
classes, as 5 fases, as salas de horda, os 5 chefes, o portal, a loja, a mochila,
o game over e a vitória. Foi ele que provou que o gameplay fecha o ciclo.

### 16.2 Artefatos nativos gerados

| Artefato | Comando | Tamanho | Estado |
|---|---|---|---|
| `dist/lamina-arcana_1.0.0_arm64.deb` | `bash scripts/build-deb.sh` | 80 MB | instalável |
| `dist/lamina-arcana_1.0.0_win-x64_portable.zip` | `bash scripts/build-win-portable.sh` | 103 MB | contém `Lamina Arcana.exe` |
| `android/` (projeto nativo) | `npx cap add android` | — | gerado, pronto para Gradle |

Problemas de build resolvidos no caminho:

1. **`.deb` pedia e-mail de mantenedor** → `author` virou objeto com `email`.
2. **`fpm` embutido é x86 e a máquina é ARM64** (`Exec format error`) →
   `scripts/build-deb.sh` monta o pacote com `dpkg-deb`, sem fpm.
3. **`.exe` exige Wine** no electron-builder → `scripts/build-win-portable.sh`
   baixa o Electron win32-x64 e monta o pacote portátil à mão.
4. **sem `zip`** no sistema → usa o `7za` que vem no `node_modules/7zip-bin`.

### 16.3 O que ainda não sai daqui

| Item | Bloqueio real |
|---|---|
| `.apk` | sem Android SDK; `sdkmanager` oficial só existe x86_64 e a máquina é aarch64 |
| `.ipa` | exige macOS + Xcode |
| push / Pages | sem `gh` e sem token do GitHub nesta máquina |
| is.gd | depende da URL pública do deploy |

Nada disso é limitação do código: o workflow `builds` compila APK (e `.ipa` sem
assinatura) em runners x86_64/macOS assim que o repositório for publicado.

### 16.4 Sobre “nativo”

Electron e Capacitor produzem **executáveis nativos** (sem navegador, sem
servidor, sem runtime para baixar), mas a renderização é o canvas HTML dentro de
Chromium/WebView. Para “100% nativo” (Kotlin/Swift/C++ desenhando de verdade)
seria necessário reescrever o jogo em outra engine — Godot 4 é o caminho mais
curto (exporta `.exe`, `.apk` e, via macOS, `.ipa`), mas é um port completo, não
um ajuste de build.
