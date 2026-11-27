#!/usr/bin/env bash
# Encurta a URL do jogo com is.gd.
#
# Uso:
#   ./scripts/encurtar.sh https://usuario.github.io/lamina-arcana/
#   ./scripts/encurtar.sh https://usuario.github.io/lamina-arcana/ laminaarcana
#
# Requer curl e internet. O segundo argumento (opcional) é o final desejado;
# se estiver ocupado, o is.gd devolve erro e o script mostra a mensagem.

set -euo pipefail

URL="${1:?uso: ./scripts/encurtar.sh <url> [apelido]}"
APELIDO="${2:-}"

command -v curl >/dev/null || { echo "curl não encontrado"; exit 1; }

if [ -n "$APELIDO" ]; then
  RESPOSTA=$(curl -fsS --get \
    --data-urlencode "url=$URL" \
    --data-urlencode "shorturl=$APELIDO" \
    --data-urlencode "format=simple" \
    https://is.gd/create.php) || {
      echo "Falha ao encurtar. Apelido '$APELIDO' pode estar em uso."
      exit 1
    }
else
  RESPOSTA=$(curl -fsS --get \
    --data-urlencode "url=$URL" \
    --data-urlencode "format=simple" \
    https://is.gd/create.php)
fi

echo "$RESPOSTA"
