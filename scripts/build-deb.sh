#!/usr/bin/env bash
# Gera dist/lamina-arcana_<versao>_<arch>.deb usando dpkg-deb.
# Motivo: o fpm embutido no electron-builder é x86 e falha em ARM64.

set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

VERSION=$(node -p "require('./package.json').version")
ARCH=$(dpkg --print-architecture)
SRC="dist/linux-$ARCH-unpacked"
OUT="dist/lamina-arcana_${VERSION}_${ARCH}.deb"

if [ ! -x "$SRC/lamina-arcana" ]; then
  echo "Empacotando Electron (target dir)..."
  npx electron-builder --linux dir >/dev/null
fi

STAGE="dist/deb-stage"
rm -rf "$STAGE"
mkdir -p "$STAGE/DEBIAN" "$STAGE/opt/lamina-arcana" "$STAGE/usr/bin" \
         "$STAGE/usr/share/applications"

cp -a "$SRC/." "$STAGE/opt/lamina-arcana/"
chmod 4755 "$STAGE/opt/lamina-arcana/chrome-sandbox" 2>/dev/null || true

printf '#!/bin/sh\nexec /opt/lamina-arcana/lamina-arcana "$@"\n' > "$STAGE/usr/bin/lamina-arcana"
chmod 755 "$STAGE/usr/bin/lamina-arcana"

ICON_DIR="$ROOT/node_modules/app-builder-lib/templates/icons/electron-linux"
for size in 16 32 48 64 128 256; do
  if [ -f "$ICON_DIR/${size}x${size}.png" ]; then
    install -Dm644 "$ICON_DIR/${size}x${size}.png" \
      "$STAGE/usr/share/icons/hicolor/${size}x${size}/apps/lamina-arcana.png"
  fi
done

cat > "$STAGE/usr/share/applications/lamina-arcana.desktop" <<'DESKTOP'
[Desktop Entry]
Name=Lâmina Arcana
Comment=RPG de ação 2D
Exec=/usr/bin/lamina-arcana
Icon=lamina-arcana
Terminal=false
Type=Application
Categories=Game;ArcadeGame;
DESKTOP

SIZE_KB=$(du -sk "$STAGE/opt" | cut -f1)

cat > "$STAGE/DEBIAN/control" <<CONTROL
Package: lamina-arcana
Version: $VERSION
Section: games
Priority: optional
Architecture: $ARCH
Installed-Size: $SIZE_KB
Maintainer: Lâmina Arcana <dev@lamina-arcana.local>
Depends: libgtk-3-0, libnotify4, libnss3, libxss1, libxtst6, xdg-utils, libatspi2.0-0, libuuid1, libsecret-1-0
Description: RPG de ação 2D
 Lâmina Arcana: RPG de ação side-scroller com chefes, armas e progressão.
CONTROL

dpkg-deb --build --root-owner-group "$STAGE" "$OUT" >/dev/null
rm -rf "$STAGE"

echo "Gerado: $OUT"
ls -lh "$OUT"
dpkg-deb -I "$OUT" | sed -n '1,12p'
