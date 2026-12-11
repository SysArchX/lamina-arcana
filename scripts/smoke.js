/* Smoke test headless: executa update + draw sem navegador. */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');

/* ---------- contadores de performance ----------
   O requisito é não criar gradientes/sombras dentro do loop. O teste falha
   se algum for criado durante frames de gameplay. */
const counts = { lin: 0, rad: 0, shadow: 0 };

const NUMERIC = new Set([
  'arc', 'arcTo', 'ellipse', 'rect', 'fillRect', 'strokeRect', 'clearRect',
  'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo',
  'translate', 'scale', 'rotate', 'setTransform', 'roundRect', 'drawImage'
]);

function makeCtx() {
  const props = {};
  const proxy = new Proxy(props, {
    get(t, k) {
      if (k === '__counts') return counts;
      if (k === 'canvas') return { width: 960, height: 540 };
      if (k === 'measureText') return () => ({ width: 10 });
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') {
        return function () {
          if (k === 'createLinearGradient') counts.lin++; else counts.rad++;
          for (let i = 0; i < arguments.length; i++) {
            const a = arguments[i];
            if (typeof a !== 'number' || !isFinite(a)) {
              throw new TypeError('ctx.' + k + ': argumento ' + (i + 1) + ' não finito (' + a + ')');
            }
          }
          return proxy;
        };
      }
      if (NUMERIC.has(k)) {
        return function () {
          for (let i = 0; i < arguments.length; i++) {
            const a = arguments[i];
            if (typeof a === 'number' && !isFinite(a)) {
              throw new TypeError('ctx.' + String(k) + ': argumento ' + (i + 1) + ' não é finito (' + a + ')');
            }
          }
          return proxy;
        };
      }
      return () => proxy;
    },
    set(t, k, v) {
      if (k === 'shadowBlur' && v > 0) counts.shadow++;
      t[k] = v;
      return true;
    }
  });
  return proxy;
}

/* ---------- DOM falso ---------- */
function makeEl() {
  const el = {
    style: { setProperty() {} },
    textContent: '', innerHTML: '', width: 960, height: 540,
    classList: { add() {}, remove() {}, contains() { return false; }, toggle() {} },
    addEventListener() {}, removeEventListener() {},
    appendChild() {}, removeChild() {}, setAttribute() {}, getAttribute() { return ''; },
    querySelector() { return null; }, querySelectorAll() { return []; },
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
    this.detune = new Param(0);
    this.playbackRate = new Param(1);
    this.delayTime = new Param(0);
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
  createDelay() { return new Node2(); }
  createBuffer() { return { getChannelData: () => new Float32Array(16) }; }
  resume() {}
}
global.AudioContext = FakeAudioContext;
window.AudioContext = FakeAudioContext;

/* ---------- carrega os scripts na ordem do index.html ---------- */
const arquivos = ['js/core.js', 'js/i18n.js', 'js/bg.js', 'js/sfxdata.js', 'js/musicdata.js', 'js/spritesimg.js', 'js/net.js', 'js/data.js', 'js/book.js', 'js/art.js', 'js/sprites.js', 'js/game.js', 'js/ui.js', 'js/main.js'];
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
const etapas = [];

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

function assert(cond, msg) { if (!cond) throw new Error(msg); }
function soltar() {
  for (const k in G.input.down) G.input.down[k] = false;
  for (const k in G.input.virtual) G.input.virtual[k] = false;
}

const GROUND = G.STAGES[0].groundY;

/* 1. menus */
etapa('tela título', () => { G.ui.screen = 'title'; passo(30); });
etapa('seleção de classe', () => { G.ui.screen = 'select'; passo(15); });
etapa('livro do selo (13 capítulos)', () => {
  assert(G.BOOK.chapters.length === 13, 'livro deveria ter 13 capítulos');
  G.ui.screen = 'book';
  for (let p = 0; p < G.BOOK.chapters.length; p++) {
    G.ui.bookPage = p; G.ui.bookFlip = 1; passo(3);
  }
  G.ui.bookIndex = true; passo(3); G.ui.bookIndex = false;
});
etapa('configurações', () => { G.ui.screen = 'settings'; passo(4); });
etapa('como jogar', () => { G.ui.screen = 'help'; passo(4); });
etapa('créditos', () => { G.ui.screen = 'credits'; passo(4); });

/* 2. arquitetura de fases */
etapa('10 fases com andares, escadas e fossos', () => {
  assert(G.STAGES.length === 10, 'esperava 10 fases');
  const bossStages = G.STAGES.filter(s => s.isBoss).map(s => s.id);
  assert(bossStages.join(',') === '5,10', 'chefes só nas fases 5 e 10, achei ' + bossStages.join(','));
  for (const st of G.STAGES) {
    assert(st.solids.length >= 2, 'fase ' + st.id + ' sem chão segmentado');
    assert(st.pits.length >= 1, 'fase ' + st.id + ' sem fossos');
    assert(st.ladders.length >= 2, 'fase ' + st.id + ' sem escadas');
    assert(st.platforms.length >= 2, 'fase ' + st.id + ' sem plataformas');
    if (!st.isBoss) assert(st.exitX > 0, 'fase ' + st.id + ' sem portal de saída');
  }
});

/* 3. cada classe joga, arremessa e usa habilidade */
['guerreiro', 'mago', 'ladino'].forEach(function (cls) {
  etapa('partida ' + cls, () => {
    G.game.newRun(cls, null);
    G.ui.screen = 'play';
    G.ui._touchOn = null;
    G.input.down.right = true;
    passo(150);
    G.input.down.attack = true;
    passo(50);
    G.input.down.attack = false;
    passo(6);
    G.input.justDown.skill = true;
    passo(20);
    G.input.justDown.dash = true;
    passo(20);
    soltar();
  });
});

/* 4. chão firme, armadilha e respawn */
etapa('chão não some e armadilha devolve ao ponto seguro', () => {
  G.game.newRun('guerreiro', null);
  G.ui.screen = 'play';
  passo(90);
  const p = G.game.run.player;
  assert(Math.abs((p.y + p.h) - GROUND) < 2, 'jogador não está no chão (' + (p.y + p.h) + ')');

  const pit = G.game.run.pits[0];
  p.lastSafe = { x: 220, y: GROUND - p.h };
  p.x = pit.x + 30; p.y = GROUND - p.h; p.vx = 0; p.vy = 0; p.iframe = 0;
  const hpAntes = p.hp;
  passo(70);
  assert(p.hp < hpAntes, 'fosso não causou dano');
  assert(Math.abs(p.x - 220) < 4, 'jogador não voltou ao ponto seguro');
  p.iframe = 0;
});

/* 5. escada leva ao andar de cima */
etapa('escada sobe para o andar', () => {
  G.game.newRun('guerreiro', null);
  G.ui.screen = 'play';
  const run = G.game.run, p = run.player;
  const lad = run.ladders[0];
  p.x = lad.x + lad.w / 2 - p.w / 2;
  p.y = GROUND - p.h; p.vx = 0; p.vy = 0;
  const y0 = p.y;
  G.input.down.up = true;
  passo(120);
  soltar();
  passo(20);
  assert(p.y < y0 - 60, 'não subiu pela escada (y ' + p.y + ' de ' + y0 + ')');
});

/* 6. chave abre a porta */
etapa('chave coleta e abre a porta trancada', () => {
  G.game.newRun('guerreiro', null);
  G.ui.screen = 'play';
  const run = G.game.run, p = run.player;
  const key = run.keys[0], door = run.doors[0];
  assert(key && door, 'fase 1 precisa de chave e porta');
  p.x = key.x; p.y = key.y + key.h - p.h;
  G.game.touchWorld(1 / 60);
  assert(key.taken, 'chave não foi coletada');
  assert(p.keysHeld[door.keyId], 'chave não entrou no inventário');
  p.x = door.x - 20;
  G.game.touchWorld(1 / 60);
  assert(door.open, 'porta não abriu com a chave');
});

/* 7. parede falsa + anel secreto */
etapa('parede falsa revela acessório secreto', () => {
  G.game.newRun('guerreiro', { player: { cls: 'guerreiro' }, stageIndex: 1, stars: {} });
  G.game.loadStage(1, true);
  const run = G.game.run;
  const sec = run.secrets[0];
  assert(sec, 'fase 2 precisa de parede falsa');
  for (let i = 0; i < 6 && !sec.broken; i++) G.game.damageSecret(sec, 999);
  assert(sec.broken, 'parede falsa não quebrou');
  assert(run.secretsFound === 1, 'segredo não contabilizado');
  const ring = G.RINGS.anel_abismo;
  assert(ring && ring.doubleJump, 'Anel do Abismo ausente');
});

/* 8. caixa reforçada exige arma pesada */
etapa('caixa reforçada exige martelo/machado', () => {
  const run = G.game.run;
  run.player.weaponId = 'espada_ferro';
  G.game.computeStats(run.player);
  const box = run.breakables.find(b => b.type === 'reinforced');
  assert(box, 'fase precisa de caixa reforçada');
  const hp0 = box.hp;
  G.game.damageBreakable(box, 50, { heavy: false });
  assert(box.hp === hp0, 'arma leve quebrou caixa reforçada');
  G.game.equipWeapon('martelo_pedra');
  for (let i = 0; i < 6 && !box.broken; i++) G.game.damageBreakable(box, 50, { heavy: true });
  assert(box.broken, 'martelo não quebrou a caixa reforçada');
});

/* 9. sinergia elemental completa */
etapa('sinergia elemental completa (fogo)', () => {
  const p = G.game.run.player;
  G.game.equipArmor('manto_fogo');
  G.game.equipWeapon('lamina_fogo');
  G.game.equipRing('anel_chamas');
  const st = G.game.computeStats(p);
  assert(st.synergy, 'sinergia não ativou');
  assert(st.synergyEl === 'fogo', 'elemento da sinergia errado');
  assert(st.immune === 'lava', 'sinergia de fogo deveria dar imunidade a lava');
  assert(G.game.playerDamage() > 0, 'dano inválido');
});

/* 10. todas as fases desenham */
etapa('carregar e desenhar as 10 fases', () => {
  for (let i = 0; i < G.STAGES.length; i++) {
    G.game.loadStage(i, true);
    G.ui.screen = 'play';
    passo(24);
  }
});

/* 11. chefes somente nas fases 5 e 10 */
etapa('chefes das fases 5 e 10', () => {
  [4, 9].forEach(function (i) {
    G.game.loadStage(i, true);
    G.ui.screen = 'play';
    const run = G.game.run;
    run.player.x = run.stage.bossArenaX + 30;
    passo(4);
    assert(run.boss, 'chefe não spawnou na fase ' + (i + 1));
    G.game.bossSpecial(run.boss);
    passo(20);
    G.game.hitEnemy(run.boss, 9999999, {});
    passo(80);
    assert(run.boss === null, 'chefe não morreu na fase ' + (i + 1));
    assert(run.portals.length > 0, 'portal não apareceu na fase ' + (i + 1));
  });
});

/* 12. portal gera resultado com estrelas */
etapa('resultado com estrelas', () => {
  G.game.loadStage(0, true);
  G.ui.screen = 'play';
  const run = G.game.run;
  const po = run.portals[0];
  run.player.x = po.x + 10;
  run.player.y = po.y + 30;
  passo(80);
  assert(run.results, 'resultado não foi gerado');
  assert(run.results.stars >= 1 && run.results.stars <= 3, 'estrelas fora de 1..3');
  assert(G.ui.screen === 'results', 'tela de resultado não abriu (tela: ' + G.ui.screen + ')');
  passo(10);
});

/* 13. zero gradientes/sombras por frame no gameplay */
etapa('nenhum gradiente ou sombra criado por frame', () => {
  G.game.loadStage(0, true);
  G.ui.screen = 'play';
  passo(30);
  counts.lin = 0; counts.rad = 0; counts.shadow = 0;
  G.input.down.right = true;
  G.input.down.attack = true;
  passo(180);
  soltar();
  assert(counts.lin === 0, counts.lin + ' createLinearGradient no loop');
  assert(counts.rad === 0, counts.rad + ' createRadialGradient no loop');
  assert(counts.shadow === 0, counts.shadow + ' shadowBlur no loop');
});

/* 14. loja, inventário e pausa */
etapa('loja, inventário e pausa', () => {
  G.game.newRun('guerreiro', null);
  G.ui.screen = 'play';
  G.game.run.player.gold = 9999;
  G.ui.screen = 'shop'; passo(10);
  G.ui.screen = 'inventory';
  G.ui.bagTab = 'weapon'; passo(6);
  G.ui.bagTab = 'armor'; passo(4);
  G.ui.bagTab = 'ring'; passo(4);
  G.game.paused = true; G.ui.screen = 'play'; passo(10);
  G.game.paused = false;
});

/* 15. morte e vitória */
etapa('game over e vitória', () => {
  G.game.newRun('mago', null);
  G.ui.screen = 'play';
  const p = G.game.run.player;
  p.iframe = 0;
  G.game.hitPlayer(99999, 0);
  passo(200);
  assert(G.ui.screen === 'gameover', 'game over não apareceu (tela: ' + G.ui.screen + ')');
  G.game.newRun('mago', null);
  G.ui.screen = 'play';
  G.game.run.won = true;
  passo(20);
  assert(G.ui.screen === 'win', 'tela de vitória não apareceu (tela: ' + G.ui.screen + ')');
});

console.log('\n=== RESULTADO ===');
etapas.forEach(e => console.log(e));
console.log('\n' + frames + ' frames executados sem erro.');
console.log('Fases: ' + G.STAGES.length + ' | classes: ' + Object.keys(G.CLASSES).length +
  ' | armas: ' + Object.keys(G.WEAPONS).length +
  ' | armaduras: ' + Object.keys(G.ARMORS).length +
  ' | anéis: ' + Object.keys(G.RINGS).length +
  ' | inimigos: ' + Object.keys(G.ENEMIES).length +
  ' | chefes: ' + Object.keys(G.BOSSES).length);
process.exit(0);
