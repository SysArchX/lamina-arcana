/* Copia os arquivos web para www/ (usado pelo Capacitor) */
'use strict';

const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'www');

function copy(src, dst) {
  const s = path.join(root, src);
  if (!fs.existsSync(s)) return;
  fs.cpSync(s, path.join(out, dst), { recursive: true });
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
copy('index.html', 'index.html');
copy('styles.css', 'styles.css');
copy('js', 'js');

console.log('www/ pronto para Capacitor (Lâmina Arcana).');
