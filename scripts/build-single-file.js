/* Gera dist/site/ (pasta pronta para Netlify Drop) e dist/site/lamina-arcana.html
   (arquivo único, com CSS e JS embutidos). */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'dist', 'site');

const SCRIPTS = ['js/core.js', 'js/i18n.js', 'js/bg.js', 'js/sfxdata.js', 'js/musicdata.js', 'js/spritesimg.js', 'js/net.js', 'js/data.js', 'js/book.js', 'js/art.js', 'js/sprites.js', 'js/game.js', 'js/ui.js', 'js/main.js'];

const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

/* ---- 1. pasta pronta para arrastar ---- */
const copiar = ['index.html', 'styles.css', 'favicon.svg', 'manifest.webmanifest'];
copiar.forEach(f => fs.copyFileSync(path.join(root, f), path.join(outDir, f)));
fs.cpSync(path.join(root, 'js'), path.join(outDir, 'js'), { recursive: true });

/* ---- 2. arquivo único ---- */
let html = read('index.html');
const css = read('styles.css');
const icone = fs.readFileSync(path.join(root, 'favicon.svg'), 'utf8');
const iconeData = 'data:image/svg+xml;base64,' + Buffer.from(icone).toString('base64');

html = html.replace(
  '<link rel="stylesheet" href="styles.css">',
  '<style>\n' + css + '\n</style>'
);

html = html.replace(
  '<link rel="icon" type="image/svg+xml" href="favicon.svg">',
  '<link rel="icon" type="image/svg+xml" href="' + iconeData + '">'
);
html = html.replace('<link rel="apple-touch-icon" href="favicon.svg">',
  '<link rel="apple-touch-icon" href="' + iconeData + '">');
html = html.replace('<link rel="manifest" href="manifest.webmanifest">', '');

for (const s of SCRIPTS) {
  const tag = '<script src="' + s + '"></script>';
  if (html.indexOf(tag) < 0) throw new Error('tag não encontrada: ' + tag);
  html = html.replace(tag, '<script>\n' + read(s) + '\n</script>');
}

fs.writeFileSync(path.join(outDir, 'lamina-arcana.html'), html);

const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log('dist/site/            -> pasta para arrastar no Netlify Drop');
console.log('dist/site/lamina-arcana.html -> arquivo único (' + kb(html.length) + ')');
