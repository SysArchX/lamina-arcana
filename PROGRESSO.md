# LÂMINA ARCANA — progresso do projeto

> Documento completo (arquitetura, passo a passo de build, checklist e
troubleshooting): **`GUIA-COMPLETO.md`**.

Jogo: **LÂMINA ARCANA — O Selo do Abismo**
RPG de ação 2D side-scroller no estilo *Magic Rampage*: hordas por sala, chefe
no fim de cada fase, portal, armas, níveis, ouro, baús e loja.
Arte e áudio 100% procedurais (sem imagens/sons externos).

## Concluído

| Arquivo | Estado | Conteúdo |
|---|---|---|
| `index.html` | pronto | canvas 960×540, ordem dos scripts, D-pad e botões de toque |
| `styles.css` | pronto | layout responsivo, letterbox, safe-area, botões touch |
| `js/core.js` | pronto | utilidades, teclado/toque, SFX e trilha sintetizados, save |
| `js/data.js` | pronto | 3 classes, 14 armas, 11 inimigos, 5 chefes, 5 fases, loja |
| `js/art.js` (1202 linhas) | pronto | sprites procedurais animados (poses por estado), 5 chefes, cenários com parallax, projéteis, itens, ícones |
| `js/game.js` (1402 linhas) | pronto | física, combos, habilidades, IA (melee/voador/distância/saltador), chefes com fases, projéteis, drops, baús, portais, câmera, partículas, save |
| `js/ui.js` (637 linhas) | pronto | título, seleção de classe, como jogar, créditos, HUD, pausa, mochila, loja, game over, vitória |
| `js/main.js` | pronto | bootstrap, DPR/escala, loop com passo fixo, primeiro gesto para áudio |
| `package.json` | pronto | Electron + electron-builder + Capacitor, scripts de build |
| `electron/main.js` | pronto | janela nativa (`.exe`/`.deb`), F11/F12, sandbox |
| `capacitor.config.json` | pronto | appId `com.laminaarcana.game`, webDir `www` |
| `scripts/copy-web.js` | pronto | copia assets para `www/` antes do build mobile |
| `scripts/publicar-github.sh` | pronto | cria repo novo e faz push via `gh` |
| `.github/workflows/build.yml` | pronto | CI que gera APK, .deb, .exe e .ipa (sem assinatura) |
| `README.md` | pronto | controles, builds, publicação, estrutura |
| `.gitignore` | pronto | ignora `node_modules`, `www`, `dist`, `android`, `ios` |
| `scripts/servir.js` | pronto | servidor local sem dependências para testar |
| `favicon.svg` | pronto | ícone do jogo |
| `manifest.webmanifest` | pronto | instalação como app no celular |
| `netlify.toml` | pronto | deploy estático alternativo |
| `.github/workflows/pages.yml` | pronto | publica o site no GitHub Pages |
| `scripts/deploy-site.sh` | pronto | cria repo, push e ativa o Pages |
| `scripts/encurtar.sh` | pronto | encurta a URL no is.gd |

### Rebrand

O jogo passou a se chamar **LÂMINA ARCANA — O Selo do Abismo**. Busca por
`cripta` (case-insensitive) no projeto retorna 0 resultados. appId
`com.laminaarcana.game`, saves `lamina-arcana-*`, fase 2 agora “Salões de Gelo”.

## Conteúdo de jogo implementado

- **Classes**: Guerreiro (Impacto Sísmico), Mago (Orbe Ígneo), Ladino (Chuva de
  Facas, pulo duplo, mais rápido).
- **Armas**: espadas, machados, adagas, cajados (projétil) e arcos (projétil),
  com raridade (comum/raro/épico/lendário), elemento e alcance.
- **Inimigos**: goblin, morcego, esqueleto, gosma, carniçal, diabrete,
  guarda negro, espectro, aranha, conjurador, guarda do abismo.
- **Chefes**: Gorgar (ondas de choque + invocação), Viúva (teias + aranhas),
  Malakar (crânios + teleporte mágico), Cavaleiro do Abismo (investida e
  lâminas), O Devorador (rajada radial + morcegos).
- **Sistemas**: XP/nível, atributos, crítico, dano elemental (fogo/gelo/veneno),
  loot, baús, ouro, mochila, loja entre fases, save automático, pausa.

## Verificação feita

- Revisão estática de todos os arquivos e junções dos blocos gerados.
- Conferência de dependências entre arquivos (ordem de scripts, funções
  chamadas pela UI existem no motor: `interact`, `equipWeapon`, `usePotion`,
  `nextStage`, `saveProgressAt`).
- Correções aplicadas na revisão: itens de loot suspensos no ar (agora caem),
  morte instantânea (agora toca a animação antes do game over), retrato do HUD
  fora da moldura, teclas de poção (`1`/`2`) adicionadas ao mapa de entrada.
- Segunda rodada de revisão (execução lógica, sem rodar):
  - **portões das salas não bloqueavam** (hitbox terminava em y=400, acima do
    chão em 468) — altura corrigida para 540;
  - **arena do chefe invadia a última sala** — limite das salas recalculado
    para `width - 1500`, separando horda e chefe;
  - **inimigos arremessados atravessavam o portão** e podiam impedir a sala de
    limpar — agora são presos aos limites da arena (`arenaBounds`);
  - **pausa podia alternar várias vezes** no mesmo frame em quedas de FPS —
    `justDown` é consumido a cada passo fixo;
  - **música não voltava** após a morte do chefe — voltou a tocar o tema da
    fase;
  - **rastro do golpe desenhado atrás dos inimigos** — movido para a frente;
  - aviso visual de erro na tela (para diagnosticar sem console).
- `scripts/servir.js`: servidor estático sem dependências (`node scripts/servir.js`).

## Não executado (bloqueio de ambiente)

O terminal desta máquina está inoperante: `/tmp` está cheio e o broker de
comandos não inicia processo algum. Portanto:

- não foi possível rodar `node --check`, testes ou o jogo em navegador;
- não foi possível compilar `.apk`, `.ipa`, `.deb` ou `.exe`;
- não foi possível criar o repositório nem fazer `git push`.

Nada disso foi simulado: os scripts e o CI estão prontos para executar o
trabalho assim que houver shell funcional.

## Próximas etapas (para executar com terminal/rede)

1. Abrir o jogo (`node scripts/servir.js` → http://localhost:8080) e jogar uma
   fase para validar sensação de combate, colisões e dificuldade. Como não foi
   possível executar nada aqui, este é o primeiro teste de verdade.
2. `npm install` e depois `npm run dist:deb` / `npm run dist:win`.
3. `npm run cap:add:android && npm run apk`.
4. iOS: `npm run cap:add:ios && npm run ios` em macOS + Xcode (o `.ipa` exige
   assinatura Apple para instalar em aparelho).
5. Publicar: `chmod +x scripts/publicar-github.sh && ./scripts/publicar-github.sh lamina-arcana`.
6. Em Actions, rodar o workflow `builds` e baixar os quatro artefatos.
