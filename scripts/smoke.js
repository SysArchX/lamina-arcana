/* Smoke test headless: executa update + draw sem navegador. */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');

/* ---------- canvas 2D falso (encadeável) ---------- */
/* métodos cujos argumentos o canvas exige finitos (NaN/undefined estoura no
   navegador real e derruba o loop, mas passava batido neste fake) */
const NUMERIC = new Set([
  'createLinearGradient', 'createRadialGradient',
  'arc', 'arcTo', 'ellipse', 'rect', 'fillRect', 'strokeRect', 'clearRect',
  'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo',
  'translate', 'scale', 'rotate', 'setTransform', 'roundRect'
]);

function makeCtx() {
  const props = {};
  const proxy = new Proxy(props, {
    get(t, k) {
      if (k === 'canvas') return { width: 960, height: 540 };
      if (k === 'measureText') return () => ({ width: 10 });
      if (k in t) return t[k];
      if (NUMERIC.has(k)) {
        return function () {
          for (let i = 0; i < arguments.length; i++) {
            const a = arguments[i];
            if (typeof a !== 'number' || !isFinite(a)) {
              throw new TypeError('ctx.' + String(k) + ': argumento ' + (i + 1) +
                ' não é um valor numérico finito (' + a + ')');
            }
          }
          return proxy;
        };
      }
      return () => proxy;
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  return proxy;
}

/* ---------- DOM falso ---------- */
function makeEl() {
  const el = {
    style: {}, textContent: '', innerHTML: '', width: 960, height: 540,
    classList: { add() {}, remove() {}, contains() { return false; } },
    addEventListener() {}, removeEventListener() {},
    appendChild() {}, removeChild() {}, setAttribute() {}, getAttribute() { return ''; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 540 }; },
    getContext() { return makeCtx(); },
    focus() {}, parentNode: null
  };
  return el;
}

const canvasEl = makeEl();
global.document = {
  body: makeEl(),
  hidden: false,
  getElementById(id) { return id === 'game' ? canvasEl : makeEl(); },
  querySelectorAll() { return []; },
  createElement() { return makeEl(); },
  addEventListener() {}
};

const store = new Map();
global.localStorage = {
  getItem(k) { return store.has(k) ? store.get(k) : null; },
  setItem(k, v) { store.set(k, String(v)); },
  removeItem(k) { store.delete(k); }
};

Object.defineProperty(global, 'navigator', {
  value: { maxTouchPoints: 0, userAgent: 'node' },
  writable: true, configurable: true
});
global.window = global;
global.addEventListener = function () {};
global.removeEventListener = function () {};
global.devicePixelRatio = 1;
global.requestAnimationFrame = () => 0;
global.cancelAnimationFrame = () => {};
global.performance = global.performance || { now: () => Date.now() };

/* ---------- WebAudio falso ---------- */
class Param {
  constructor(v) { this.value = v || 0; }
  setValueAtTime() { return this; }
  exponentialRampToValueAtTime() { return this; }
  linearRampToValueAtTime() { return this; }
}
class Node2 {
  constructor() {
    this.frequency = new Param(440);
    this.gain = new Param(0.1);
    this.Q = new Param(1);
    this.playbackRate = new Param(1);
    this.type = 'sine';
    this.buffer = null;
  }
  connect() { return this; }
  disconnect() {}
  start() {}
  stop() {}
}
class FakeAudioContext {
  constructor() {
    this.currentTime = 0;
    this.sampleRate = 44100;
    this.destination = {};
    this.state = 'running';
  }
  createGain() { return new Node2(); }
  createOscillator() { return new Node2(); }
  createBiquadFilter() { return new Node2(); }
  createBufferSource() { return new Node2(); }
  createBuffer() { return { getChannelData: () => new Float32Array(16) }; }
  resume() {}
}
global.AudioContext = FakeAudioContext;
window.AudioContext = FakeAudioContext;

/* ---------- carrega os scripts na ordem do index.html ---------- */
const arquivos = ['js/core.js', 'js/data.js', 'js/art.js', 'js/game.js', 'js/ui.js', 'js/main.js'];
for (const f of arquivos) {
  const code = fs.readFileSync(path.join(root, f), 'utf8');
  try {
    vm.runInThisContext(code, { filename: f });
  } catch (e) {
    console.error('FALHA ao carregar ' + f + ':\n' + (e && e.stack));
    process.exit(1);
  }
}

const G = global.G;
const ctx = makeCtx();
let frames = 0;

function passo(n, opts) {
  opts = opts || {};
  for (let i = 0; i < n; i++) {
    frames++;
    try {
      G.time += 1 / 60;
      if (opts.update !== false) G.ui.update(1 / 60);
      G.ui.draw(ctx, G.time);
      G.input.endFrame();
    } catch (e) {
      console.error('\nERRO no frame ' + frames + ' (tela: ' + G.ui.screen + ')');
      console.error(e && e.stack ? e.stack : e);
      process.exit(1);
    }
  }
}

const etapas = [];

function etapa(nome, fn) {
  try {
    fn();
    etapas.push('OK  ' + nome);
  } catch (e) {
    console.error('\nERRO na etapa "' + nome + '":');
    console.error(e && e.stack ? e.stack : e);
    process.exit(1);
  }
}

/* 1. menus */
etapa('tela título', () => { G.ui.screen = 'title'; passo(40); });
etapa('seleção de classe', () => { G.ui.screen = 'select'; passo(20); });
etapa('livro do selo', () => {
  G.ui.screen = 'book';
  for (let p = 0; p < G.BOOK.chapters.length; p++) {
    G.ui.bookPage = p; G.ui.bookFlip = 1; passo(4);
  }
  G.ui.bookIndex = true; passo(4); G.ui.bookIndex = false;
});
etapa('configurações', () => { G.ui.screen = 'settings'; passo(5); });
etapa('como jogar', () => { G.ui.screen = 'help'; passo(5); });
etapa('créditos', () => { G.ui.screen = 'credits'; passo(5); });

/* 2. cada classe joga */
['guerreiro', 'mago', 'ladino'].forEach(function (cls) {
  etapa('partida ' + cls, () => {
    G.game.newRun(cls, null);
    G.ui.screen = 'play';
    G.input.down.right = true;
    passo(240);
    G.input.down.attack = true;
    passo(60);
    G.input.justDown.skill = true;
    passo(30);
    G.input.down.attack = false;
    G.input.down.right = false;
    G.input.justDown.dash = true;
    passo(30);
  });
});

/* 3. todas as fases + desenho */
etapa('carregar as 5 fases', () => {
  for (let i = 0; i < G.STAGES.length; i++) {
    G.game.loadStage(i, true);
    G.ui.screen = 'play';
    passo(45);
  }
});

/* 4. hordas: teleporta até cada sala */
etapa('salas de horda', () => {
  G.game.loadStage(0, true);
  G.ui.screen = 'play';
  const run = G.game.run;
  for (const room of run.rooms) {
    run.player.x = room.x - 320;
    passo(90);
    run.player.x = room.x;
    G.input.down.attack = true;
    passo(240);
    G.input.down.attack = false;
    G.game.run.enemies.forEach(e => { if (!e.dead) G.game.hitEnemy(e, 99999, {}); });
    passo(120);
  }
});

/* 5. chefe de cada fase */
etapa('chefes', () => {
  for (let i = 0; i < G.STAGES.length; i++) {
    G.game.loadStage(i, true);
    G.ui.screen = 'play';
    const run = G.game.run;
    run.player.x = run.bossArenaX - 300;
    G.game.spawnBoss();
    passo(120);
    if (!run.boss) throw new Error('chefe não spawnou na fase ' + (i + 1));
    G.game.bossSpecial(run.boss);
    passo(60);
    G.game.hitEnemy(run.boss, 999999, {});
    if (!run.portals.length) throw new Error('portal não apareceu na fase ' + (i + 1));

    var faseAntes = run.stageIndex;
    run.player.x = run.portals[0].x + 10;
    run.player.y = run.portals[0].y + 20;
    passo(150);

    var avancou = run.stageIndex !== faseAntes;
    if (!avancou && !run.won) {
      throw new Error('portal não avançou a fase ' + (i + 1) +
        ' (fase=' + run.stageIndex + ', won=' + run.won + ', screen=' + G.ui.screen + ')');
    }
  }
});

/* 6. loja, mochila, pausa */
etapa('loja e mochila', () => {
  G.game.newRun('guerreiro', null);
  G.ui.screen = 'play';
  G.game.run.player.gold = 9999;
  G.ui.screen = 'shop'; passo(20);
  G.ui.screen = 'bag'; passo(20);
  G.game.paused = true; G.ui.screen = 'play'; passo(20);
  G.game.paused = false;
});

/* 7. morte e vitória */
etapa('game over e vitória', () => {
  G.game.newRun('mago', null);
  G.ui.screen = 'play';
  G.game.run.player.iframe = 0;   /* remove a invulnerabilidade de spawn */
  G.game.hitPlayer(99999, 0);
  passo(240);
  if (G.ui.screen !== 'gameover') throw new Error('game over não apareceu (tela: ' + G.ui.screen + ')');
  G.game.newRun('mago', null);
  G.ui.screen = 'play';
  G.game.run.won = true;
  passo(30);
  if (G.ui.screen !== 'win') throw new Error('tela de vitória não apareceu (tela: ' + G.ui.screen + ')');
});

console.log('\n=== RESULTADO ===');
etapas.forEach(e => console.log(e));
console.log('\n' + frames + ' frames executados sem erro.');
console.log('Fases: ' + G.STAGES.length + ' | classes: ' + Object.keys(G.CLASSES).length +
  ' | armas: ' + Object.keys(G.WEAPONS).length +
  ' | inimigos: ' + Object.keys(G.ENEMIES).length +
  ' | chefes: ' + Object.keys(G.BOSSES).length);
process.exit(0);
