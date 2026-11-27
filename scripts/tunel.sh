#!/usr/bin/env bash
# Publica o jogo localmente com um túnel Cloudflare (link público TEMPORÁRIO).
# O link morre quando este processo termina.
#
#   ./scripts/tunel.sh            # porta 8099
#   PORT=9000 ./scripts/tunel.sh

set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PORT="${PORT:-8099}"
BIN="$ROOT/cloudflared"

if [ ! -x "$BIN" ]; then
  ARCH=$(uname -m)
  case "$ARCH" in
    aarch64|arm64) ASSET="cloudflared-linux-arm64" ;;
    x86_64)        ASSET="cloudflared-linux-amd64" ;;
    *) echo "arquitetura não suportada: $ARCH"; exit 1 ;;
  esac
  echo "Baixando $ASSET..."
  curl -fsSL -o "$BIN" "https://github.com/cloudflare/cloudflared/releases/latest/download/$ASSET"
  chmod +x "$BIN"
fi

PORT="$PORT" node scripts/servir.js > /tmp/lamina-serv.log 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null || true' EXIT

echo "Jogo em http://localhost:$PORT (log: /tmp/lamina-serv.log)"
echo "Abrindo túnel... (Ctrl+C encerra)"
"$BIN" tunnel --url "http://localhost:$PORT" --no-autoupdate 2>&1 | tee /tmp/lamina-tunel.log
