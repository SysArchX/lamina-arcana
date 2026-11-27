#!/usr/bin/env bash
# Cria um repositório novo no GitHub e envia o projeto.
# Pré-requisitos: git e gh autenticado (gh auth login).
#
# Uso:
#   ./scripts/publicar-github.sh                 # repo "lamina-arcana" público
#   ./scripts/publicar-github.sh meu-repo        # nome customizado
#   PRIVATE=1 ./scripts/publicar-github.sh       # repositório privado

set -euo pipefail

REPO="${1:-lamina-arcana}"
VISIBILITY="--public"
if [ "${PRIVATE:-0}" = "1" ]; then VISIBILITY="--private"; fi

command -v git >/dev/null || { echo "git não encontrado"; exit 1; }
command -v gh  >/dev/null || { echo "gh (GitHub CLI) não encontrado: https://cli.github.com"; exit 1; }

if ! gh auth status >/dev/null 2>&1; then
  echo "Faça login primeiro: gh auth login"
  exit 1
fi

if [ ! -d .git ]; then
  git init -b main
fi

git add -A
if git diff --cached --quiet; then
  echo "Nada novo para commitar."
else
  git commit -m "Lâmina Arcana: RPG de ação com chefes, armas e progressão"
fi

if git remote get-url origin >/dev/null 2>&1; then
  echo "Remote 'origin' já existe, apenas enviando..."
  git push -u origin HEAD
else
  gh repo create "$REPO" "$VISIBILITY" --source=. --remote=origin --push
fi

echo "Pronto: $(gh repo view --json url -q .url 2>/dev/null || echo "repositório $REPO criado")"
echo "Os builds (.apk/.deb/.exe/.ipa) são gerados em Actions > builds > Run workflow."
