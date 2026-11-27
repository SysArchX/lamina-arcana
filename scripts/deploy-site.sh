#!/usr/bin/env bash
# Publica o site (GitHub Pages) e mostra a URL final.
#
# Uso:
#   ./scripts/deploy-site.sh                 # repo lamina-arcana, público
#   ./scripts/deploy-site.sh meu-nome        # nome customizado
#   PRIVATE=1 ./scripts/deploy-site.sh       # repositório privado
#
# Pré-requisitos: git, gh autenticado (gh auth login) e internet.

set -euo pipefail

REPO="${1:-lamina-arcana}"
VISIBILITY="--public"
[ "${PRIVATE:-0}" = "1" ] && VISIBILITY="--private"

command -v git >/dev/null || { echo "git não encontrado"; exit 1; }
command -v gh  >/dev/null || { echo "gh não encontrado: https://cli.github.com"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Faça login: gh auth login"; exit 1; }

OWNER=$(gh api user -q .login)

if [ ! -d .git ]; then git init -b main; fi
git add -A
if git diff --cached --quiet; then
  echo "Nada novo para commitar."
else
  git commit -m "Lâmina Arcana: RPG de ação com chefes, armas e progressão"
fi

if git remote get-url origin >/dev/null 2>&1; then
  git push -u origin HEAD
else
  gh repo create "$REPO" "$VISIBILITY" --source=. --remote=origin --push
fi

# Ativa o Pages com o workflow (idempotente)
gh api -X POST "repos/$OWNER/$REPO/pages" \
  -f build_type=workflow >/dev/null 2>&1 || true

SITE="https://$OWNER.github.io/$REPO/"

echo ""
echo "Repositório: https://github.com/$OWNER/$REPO"
echo "Site:        $SITE"
echo ""
echo "O Pages leva ~1 minuto para o primeiro deploy (workflow 'deploy-site')."
echo "Para encurtar:  ./scripts/encurtar.sh $SITE laminaarcana"
