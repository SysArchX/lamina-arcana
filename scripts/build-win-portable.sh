#!/usr/bin/env bash
# Gera dist/lamina-arcana_<versao>_win-x64_portable.zip com "Lâmina Arcana.exe".
# Não usa Wine: baixa o Electron win32-x64 e monta o pacote à mão.

set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

VERSION=$(node -p "require('./package.json').version")
EV=$(node -p "require('./node_modules/electron/package.json').version")
WORK="$ROOT/dist/win-portable"
CACHE="$ROOT/.cache-electron"
ZIP="dist/lamina-arcana_${VERSION}_win-x64_portable.zip"
URL="https://github.com/electron/electron/releases/download/v${EV}/electron-v${EV}-win32-x64.zip"

mkdir -p "$CACHE" "$WORK"
if [ ! -f "$CACHE/electron-win-x64.zip" ]; then
  echo "Baixando Electron $EV para Windows..."
  curl -fL --retry 2 -o "$CACHE/electron-win-x64.zip" "$URL"
fi

rm -rf "$WORK"
mkdir -p "$WORK"
( cd "$WORK" && unzip -q "$CACHE/electron-win-x64.zip" )

rm -rf "$WORK/resources/default_app.asar"
mkdir -p "$WORK/resources/app"
cp -a index.html styles.css favicon.svg manifest.webmanifest "$WORK/resources/app/"
cp -a js "$WORK/resources/app/js"
cp -a electron "$WORK/resources/app/electron"

cat > "$WORK/resources/app/package.json" <<JSON
{
  "name": "lamina-arcana",
  "productName": "Lâmina Arcana",
  "version": "$VERSION",
  "main": "electron/main.js"
}
JSON

mv "$WORK/electron.exe" "$WORK/Lamina Arcana.exe"

ZIPPER=""
for cand in node_modules/7zip-bin/linux/arm64/7za node_modules/7zip-bin/linux/x64/7za node_modules/7zip-bin/linux/arm/7za; do
  [ -x "$cand" ] && ZIPPER="$ROOT/$cand" && break
done
if [ -n "$ZIPPER" ]; then
  ( cd "$WORK" && "$ZIPPER" a -tzip "$ROOT/$ZIP" . >/dev/null )
elif command -v zip >/dev/null; then
  ( cd "$WORK" && zip -qr "$ROOT/$ZIP" . )
else
  python3 -c "import shutil,os; shutil.make_archive(os.path.abspath('$ROOT/${ZIP%.zip}'), 'zip', os.path.abspath('$WORK'))"
fi

echo "Gerado: $ZIP"
ls -lh "$ZIP"
unzip -l "$ZIP" | grep -i "\.exe" | head -3
